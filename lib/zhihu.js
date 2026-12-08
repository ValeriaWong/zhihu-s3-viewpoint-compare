// Zhihu official API client.
// Only the API shapes verified on 2026-11-21 are used.
// Auth: the Access Secret is read ONLY from process.env.ZHIHU_ACCESS_SECRET.
// It is never logged, never written to disk, and never sent to the browser.
'use strict';

const API_BASE = 'https://developer.zhihu.com';
const ZHIDA_URL = 'https://developer.zhihu.com/v1/chat/completions';

// Quota group names returned by /api/v1/quota, mapped from our calls.
const QUOTA_GROUP = {
  search: 'zhihu_search',
  answers: 'question_answers',
  zhida: 'zhida_openai',
};

function hasSecret() {
  return Boolean(process.env.ZHIHU_ACCESS_SECRET);
}

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.ZHIHU_ACCESS_SECRET}`,
    'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
    'Content-Type': 'application/json',
  };
}

function pick(obj, names) {
  for (const n of names) {
    if (obj && obj[n] !== undefined && obj[n] !== null) return obj[n];
  }
  return undefined;
}

// ---- tiny in-memory cache (per process, TTL in ms) ----
const cache = new Map();
function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}
function cacheSet(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  if (cache.size > 500) {
    cache.delete(cache.keys().next().value);
  }
}

// ---- quota ----
let quotaCache = { at: 0, data: null };
const QUOTA_CACHE_TTL_MS = 5 * 60 * 1000;

async function getQuota() {
  const now = Date.now();
  if (quotaCache.data && now - quotaCache.at < QUOTA_CACHE_TTL_MS) return quotaCache.data;
  const res = await fetch(`${API_BASE}/api/v1/quota`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`quota HTTP ${res.status}`);
  const data = await res.json();
  quotaCache = { at: now, data };
  return data;
}

// Remaining quota for a group, or null when it cannot be determined.
// A null result must NOT block a call; only an explicit 0 triggers degradation.
async function quotaRemaining(group) {
  try {
    const data = await getQuota();
    const raw = data?.Data ?? data?.data ?? data;
    const arr = Array.isArray(raw) ? raw : (raw?.Items || raw?.items || Object.values(raw || {}));
    const list = Array.isArray(arr) ? arr : [];
    const hit = list.find((it) => it && (it.APIID === group || it.ApiId === group || it.Name === group || it.ApiID === group));
    if (!hit) return null;
    const remaining = pick(hit, ['RemainingQuota', 'Remaining', 'remaining']);
    return typeof remaining === 'number' ? remaining : null;
  } catch (e) {
    return null;
  }
}

// ---- response normalization ----
// The exact response envelope was not spelled out in the verified docs,
// so extraction is tolerant: Data.Items, Data array, or top-level array.
function extractItems(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  const d = data.Data ?? data.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    if (Array.isArray(d.Items)) return d.Items;
    if (Array.isArray(d.items)) return d.items;
  }
  if (Array.isArray(data.Items)) return data.Items;
  return [];
}

function normalizeSearchItem(raw) {
  return {
    title: pick(raw, ['Title', 'title']) || '',
    contentType: pick(raw, ['ContentType', 'contentType']) || '',
    contentId: pick(raw, ['ContentID', 'ContentId', 'contentId']) || '',
    contentText: pick(raw, ['ContentText', 'contentText', 'Summary', 'summary']) || '',
    url: pick(raw, ['Url', 'url']) || '',
    commentCount: pick(raw, ['CommentCount', 'commentCount']) ?? 0,
    voteUpCount: pick(raw, ['VoteUpCount', 'voteUpCount']) ?? 0,
    authorName: pick(raw, ['AuthorName', 'authorName']) || '',
    authorAvatar: pick(raw, ['AuthorAvatar', 'authorAvatar']) || '',
    authorBadge: pick(raw, ['AuthorBadge', 'authorBadge']) || '',
    editTime: pick(raw, ['EditTime', 'editTime']) || null,
    authorityLevel: pick(raw, ['AuthorityLevel', 'authorityLevel']) ?? null,
    rankingScore: pick(raw, ['RankingScore', 'rankingScore']) ?? null,
  };
}

function normalizeAnswerItem(raw) {
  return {
    contentType: pick(raw, ['ContentType', 'contentType']) || '',
    contentToken: pick(raw, ['ContentToken', 'contentToken']) || '',
    url: pick(raw, ['Url', 'url']) || '',
    summary: pick(raw, ['Summary', 'summary', 'ContentText', 'contentText']) || '',
  };
}

// zhihu_search: Query (required), Count (default 10, max 10).
// Verified: HasMore is always false, no pagination, max 10 per call.
async function zhihuSearch(query, count = 10) {
  const n = Math.min(Math.max(parseInt(count, 10) || 10, 1), 10);
  const key = `search:${query}:${n}`;
  const hit = cacheGet(key);
  if (hit) return { ...hit, cached: true };
  const url = new URL(`${API_BASE}/api/v1/content/zhihu_search`);
  url.searchParams.set('Query', query);
  url.searchParams.set('Count', String(n));
  const res = await fetch(url.toString(), { headers: authHeaders() });
  if (!res.ok) throw new Error(`zhihu_search HTTP ${res.status}`);
  const data = await res.json();
  const out = {
    items: extractItems(data).map(normalizeSearchItem),
    hasMore: false,
  };
  cacheSet(key, out, 60 * 60 * 1000);
  return out;
}

// question_answers: QuestionUrl (full question URL), Offset, Limit (1-50, default 20).
async function questionAnswers(questionUrl, offset = 0, limit = 20) {
  const lim = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
  const off = Math.max(parseInt(offset, 10) || 0, 0);
  const key = `answers:${questionUrl}:${off}:${lim}`;
  const hit = cacheGet(key);
  if (hit) return { ...hit, cached: true };
  const url = new URL(`${API_BASE}/api/v1/content/question_answers`);
  url.searchParams.set('QuestionUrl', questionUrl);
  url.searchParams.set('Offset', String(off));
  url.searchParams.set('Limit', String(lim));
  const res = await fetch(url.toString(), { headers: authHeaders() });
  if (!res.ok) throw new Error(`question_answers HTTP ${res.status}`);
  const data = await res.json();
  const d = data?.Data ?? data?.data ?? {};
  const paging = d?.Paging ?? d?.paging ?? {};
  const out = {
    items: extractItems(data).map(normalizeAnswerItem),
    paging: {
      isEnd: pick(paging, ['IsEnd', 'isEnd']) ?? true,
      nextOffset: pick(paging, ['NextOffset', 'nextOffset']) ?? null,
      totals: pick(paging, ['Totals', 'totals']) ?? null,
    },
  };
  cacheSet(key, out, 60 * 60 * 1000);
  return out;
}

// ---- zhida (OpenAI-compatible chat completions) ----
const ZHIDA_MODELS = {
  fast: 'zhida-fast-1p5',
  thinking: 'zhida-thinking-1p5',
  agent: 'zhida-agent',
};

function extractJsonObject(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch (e) {
    return null;
  }
}

// One zhida chat-completions call with the given model id. Throws on a
// non-200 response or a network/stream failure; the error carries `status`
// (HTTP status when known) so the caller can decide about a retry.
async function callZhidaOnce(modelId, prompt) {
  const res = await fetch(ZHIDA_URL, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
    }),
  });
  if (!res.ok) {
    const err = new Error(`zhida HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || '';
  const reasoning = data?.choices?.[0]?.message?.reasoning_content || '';
  return { content, reasoning };
}

// Whether an error is a quota/balance signal: never retry those. The quota
// guard in lib/api.js owns degradation to mock data instead.
function isQuotaError(err) {
  if (!err) return false;
  if (err.status === 402 || err.status === 403 || err.status === 429) return true;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('quota') || msg.includes('insufficient') || msg.includes('balance');
}

// Call zhida with the requested model; on an upstream failure (non-200,
// upstream error, stream terminated) retry exactly once with the fast model.
// Returns { content, reasoning, model, fallback } where `model` is the
// model that actually answered and `fallback` is true only when the retry
// ran. Quota errors and a failing fast model are never retried.
async function callZhida({ model = 'thinking', prompt }) {
  const firstId = ZHIDA_MODELS[model] || ZHIDA_MODELS.thinking;
  try {
    const out = await callZhidaOnce(firstId, prompt);
    return { ...out, model: firstId, fallback: false };
  } catch (e) {
    if (firstId === ZHIDA_MODELS.fast || isQuotaError(e)) throw e;
    const out = await callZhidaOnce(ZHIDA_MODELS.fast, prompt);
    return { ...out, model: ZHIDA_MODELS.fast, fallback: true };
  }
}

// Parse zhida's reply as a JSON object. A reply that is not parseable JSON
// (truncated or malformed output) must NEVER be surfaced as a summary: an
// earlier version fell back to `summary: <raw model output>`, which rendered
// raw JSON source inside the comparison cards. On a parse failure, retry
// once with the fast model (shorter output, less likely to truncate); if
// that also fails to parse, throw so the API answers 502 and the frontend
// shows a clean error with a retry button instead of raw JSON.
async function parseZhidaJson({ model = 'thinking', prompt }) {
  const first = await callZhida({ model, prompt });
  let parsed = extractJsonObject(first.content);
  if (parsed && typeof parsed === 'object') {
    return { parsed, model: first.model, fallback: first.fallback };
  }
  if (first.model !== ZHIDA_MODELS.fast) {
    const retry = await callZhida({ model: 'fast', prompt });
    parsed = extractJsonObject(retry.content);
    if (parsed && typeof parsed === 'object') {
      return { parsed, model: retry.model, fallback: true };
    }
  }
  throw new Error('zhida output could not be parsed as JSON');
}

// Retrieved legal provisions (from the built-in knowledge base) formatted
// as a "法条依据" context block for zhida prompts. Prompt assembly only:
// the model still answers from the same zhida call. Empty input -> ''.
function formatProvisions(provisions) {
  if (!Array.isArray(provisions) || provisions.length === 0) return '';
  const lines = provisions.slice(0, 4).map((p) => {
    const cite = [p.law, p.article].filter(Boolean).join(' ');
    const text = String(p.text || '').slice(0, 500);
    const orig = p.text_original ? String(p.text_original).slice(0, 500) : '';
    if (text) return `- ${cite}: ${text}${orig ? ` (Russian original: ${orig})` : ''}`;
    if (orig) return `- ${cite} (Russian original): ${orig}`;
    return `- ${cite}`;
  });
  return [
    'Verified legal provisions retrieved for this question (use as the legal basis; do not contradict them):',
    ...lines,
  ].join('\n');
}

// Ask zhida to compare viewpoints and return structured JSON.
// Sources come back as 1-based indices into the answers array; the server
// resolves them to URLs before responding to the browser.
async function zhidaCompare({ question, answers, language, model = 'thinking', provisions = [] }) {
  const langName = { zh: 'Chinese', en: 'English', ru: 'Russian' }[language] || 'Chinese';
  const numbered = answers
    .map((a, i) => `[${i + 1}] ${a.summary || ''}\nSource: ${a.url || ''}`)
    .join('\n\n');
  const provisionsBlock = formatProvisions(provisions);
  const prompt = [
    `You are a legal viewpoint comparison assistant. The user asked (in ${langName}): ${question}`,
    'Below are several answer summaries from Zhihu on this question. Compare the viewpoints.',
    ...(provisionsBlock ? [provisionsBlock] : []),
    `Reply in ${langName}.`,
    'Return ONLY a JSON object with this shape, no other text:',
    '{"summary": "one-paragraph overview", "consensus": [{"text": "...", "sources": [1, 2]}], "divergence": [{"text": "...", "sources": [1, 3]}]}',
    'Each consensus/divergence item must cite the answer numbers it is based on in "sources".',
    '',
    numbered,
  ].join('\n');
  const { parsed, model: usedModel, fallback } = await parseZhidaJson({ model, prompt });
  return {
    summary: parsed.summary || '',
    consensus: Array.isArray(parsed.consensus) ? parsed.consensus : [],
    divergence: Array.isArray(parsed.divergence) ? parsed.divergence : [],
    model: usedModel,
    fallback,
  };
}

// Ask zhida to compare Chinese law vs Russian law on the question.
// The prompt grounds the model in the verified provisions and source URLs
// from docs/foreign-law-sources.md; it must not invent other sources.
// The result is AI-generated and must always be shown with the disclaimer.
async function zhidaForeignCompare({ question, language, model = 'thinking', provisions = [] }) {
  const langName = { zh: 'Chinese', en: 'English', ru: 'Russian' }[language] || 'Chinese';
  const provisionsBlock = formatProvisions(provisions);
  const prompt = [
    `You are a comparative-law assistant. The user asked (in ${langName}): ${question}`,
    'Compare how Chinese law and Russian law treat this question.',
    'Use these verified provisions as the Chinese-law basis: PRC Civil Code Art. 18 (minors 16+ living on their own labour income are deemed fully capable), Art. 19 (minors 8+ have restricted capacity), Art. 20 (minors under 8 have no capacity), Art. 144 (acts of persons without capacity are void), Art. 145 (restricted-capacity minors: purely beneficial or age-appropriate contracts are valid; others take effect after a legal representative consents or ratifies).',
    'Use these verified provisions as the Russian-law basis: Russian Civil Code Art. 26 (minors 14-18: written consent of legal representatives, or subsequent written approval; independent disposal of earnings, scholarships, IP rights, bank deposits, small everyday transactions), Art. 27 (emancipation: at 16, if working under a labour contract or engaged in entrepreneurial activity with consent, by decision of the guardianship authority or a court), Art. 28 (minors aged 6-14 may independently conclude small everyday transactions and other permitted transactions; under 6, transactions are concluded by legal representatives), Art. 172 (transactions by minors under 14 are void, with bilateral restitution; a court may declare such a transaction valid at a representative’s request if it benefits the minor), Art. 175 (transactions by minors 14-18 without required consent are voidable at the representative’s request).',
    ...(provisionsBlock ? [provisionsBlock] : []),
    'Verified Russian-law sources (cite only these URLs as sources): the Chinese Embassy in Russia “Russian Law Garden” (Chinese translation of the Civil Code, 2018-06-03 edition) http://ru.china-embassy.gov.cn/zfhz_0/elsflyd_142851/ ; the Civil Code in Russian on pravo.gov.ru http://pravo.gov.ru/proxy/ips/?docbody=&nd=102033239 ; the Belt and Road Rule-of-Law Map Russia page https://qhsk.sz.gov.cn/qhbr/nation/list/5 . Do not invent other sources.',
    `Reply in ${langName}.`,
    'Return ONLY a JSON object with this shape, no other text:',
    '{"summary": "...", "china": [{"text": "...", "provision": "...", "sources": ["<url>"]}], "russia": [{"ru": "...", "zh": "...", "provision": "...", "sources": ["<url>"]}], "common": [{"text": "...", "sources": ["<url>"]}], "differences": [{"text": "...", "sources": ["<url>"]}]}',
    'For every russia item, give the SAME point in BOTH Russian ("ru", the original language) and Chinese ("zh", the translation). If you cannot produce the Russian version, repeat the Chinese text in "ru" rather than leaving it empty. "china", "common" and "differences" items stay in the reply language.',
    'Every item must carry at least one source URL from the verified list above. For Chinese-law items, cite the Civil Code article in "provision".',
  ].join('\n');
  const { parsed, model: usedModel, fallback } = await parseZhidaJson({ model, prompt });
  const arr = (v) => (Array.isArray(v) ? v : []);
  return {
    summary: parsed.summary || '',
    china: arr(parsed.china),
    russia: arr(parsed.russia),
    common: arr(parsed.common),
    differences: arr(parsed.differences),
    model: usedModel,
    fallback,
  };
}

module.exports = {
  hasSecret,
  getQuota,
  quotaRemaining,
  zhihuSearch,
  questionAnswers,
  zhidaCompare,
  zhidaForeignCompare,
  QUOTA_GROUP,
  ZHIDA_MODELS,
};
