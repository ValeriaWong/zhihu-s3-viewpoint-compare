// Frontend for the Zhihu S3 viewpoint comparison assistant.
// Flow: ask -> zhihu_search -> pick a question -> question_answers ->
// compare (zhida) -> consensus / divergence with source links.
'use strict';

const I18N = {
  zh: {
    title: '观澜 · 法律观点对比助手',
    tagline: '用知乎真实问答，对比法律观点，处处可溯源',
    language: '回答语言',
    model: '归纳模型',
    modelThinking: '深度思考（默认）',
    modelFast: '快速',
    modelAgent: '智能思考',
    searchPlaceholder: '输入法律问题，例如：未成年人签订的合同有效吗？',
    searchBtn: '搜索知乎问答',
    searchHint: '知乎内容以中文为主；提问可用中文、英文或俄文，对比结果按上方选择的语言呈现。',
    answersTitle: '同一问题下的多条回答摘要',
    selectAnswers: '勾选要参与对比的回答，点击重新生成观点对比；自动流程已按前 5 条生成过一次。',
    compareBtn: '重新生成观点对比',
    compareTitle: '观点对比',
    consensus: '共识',
    divergence: '分歧',
    sources: '来源',
    votes: '赞同',
    comments: '评论',
    originLabel: '原文（中文）',
    synthesisLabel: '归纳（提问语言）',
    stanceAffirmative: '支持',
    stanceConditional: '有条件',
    stanceNegative: '否定',
    stanceNuanced: '细化',
    stancePractical: '实务',
    foreignTitle: '外国法对照 · 中国法 vs 俄罗斯法',
    foreignHint: '同一法律问题，中国法与俄罗斯法如何规定。俄罗斯法一侧引用公开中文译本与俄文原文。',
    foreignBtn: '生成外国法对照',
    chinaLaw: '中国法',
    russiaLaw: '俄罗斯法',
    foreignCommon: '共同点',
    foreignDiff: '差异',
    foreignSources: '来源与核对',
    foreignFooter: '说明：外国法查明中心提供委托制查明服务，无公开数据库；本栏目数据来自上方公开来源，不连接任何查明中心。',
    mockBadge: '模拟模式',
    liveBadge: '真实数据模式',
    mockNote: '模拟模式：未配置 Access Secret，展示模拟数据。接通真实数据：在 developer.zhihu.com/profile 生成 Access Secret，交给 MK，设置为 Vercel 环境变量 ZHIHU_ACCESS_SECRET 后重新部署即可。',
    quota: '剩余额度',
    noResults: '没有找到相关结果，换个问法试试。',
    noAnswers: '该条目暂无可对比的回答。',
    staleResultNote: '以下结果属于上一问题「{q}」，与当前打开的条目不同；勾选回答后可重新生成。',
    mainQuestion: '主线问题：{q}',
    loading: '加载中…',
    error: '请求失败',
    pickFirst: '先搜索并点一个问题，拉取它的多条回答摘要。',
    needAnswers: '请至少勾选一条回答。',
    degraded: '额度已用完，当前展示模拟数据。',
    sortLabel: '排序',
    sortZhihu: '知乎排序',
    sortVotes: '按赞同数',
    sortRelevance: '按相关度',
    sortNoteZhihu: '当前按知乎官方排序（RankingScore）列出，本站未做二次排序。',
    sortNoteVotes: '当前按赞同数从高到低排序，赞同数相同按 RankingScore。',
    sortNoteRelevance: '当前按相关度从高到低排序：相关度 = 标题命中×0.5 + 摘要命中×0.3 + 知乎 RankingScore（归一化）×0.2。',
    relevance: '相关度',
    foreignOriginal: '原文',
    foreignTranslated: '译文',
    foreignOriginalNote: '中方要点以中文呈现，因中国法原文即为中文；俄方要点在原文版为俄文、译文版为中文。',
    provisionOriginal: '原文',
    provisionTranslated: '译文',
    noChineseTranslation: '暂无中文译文',
    stepSearch: '提问',
    stepAnswers: '回答',
    stepCompare: '对比',
    stepForeign: '外国法对照',
    stepPending: '待开始',
    stepRunning: '进行中…',
    stepDone: '完成',
    stepFailed: '失败',
    autoRetry: '重试',
    noQuestionFound: '搜索结果中没有可对比的问题，换个问法试试。',
    noUsableAnswers: '尝试过的问题都没有回答，换个问法试试。',
    provisionsTitle: '检索到的法条',
    relatedTitle: '相关研究',
    noRelated: '暂无相关论文',
    none: '无',
    fallbackNote: '上游响应较慢，已改用快速模型完成本次生成。',
    badFormat: '生成结果格式异常，请重试。',
    stepSearchTitle: '提问',
    stepSearchDesc: '问一个法律问题，自动跑完搜索、对比与外国法对照。',
    stepAnswersTitle: '知乎回答',
    stepAnswersDesc: '相关问题与同一问题下的多条回答摘要。',
    stepCompareDesc: '多方回答的共识与分歧，每条结论都可溯源回知乎原文。',
    mainResultTag: '主线结果',
    foreignBtnAgain: '重新生成外国法对照',
    evidenceTitle: '证据与支撑',
    evidenceDesc: '支撑对比结论的法条与相关研究，供核对，不参与主线叙事。',
    collapse: '收起',
    expand: '展开',
    emptyResultsTitle: '还没有搜索结果',
    emptyResultsDesc: '在上方输入法律问题并搜索，相关知乎问答会出现在这里。',
    emptyCompareTitle: '对比尚未生成',
    emptyCompareDesc: '搜索后将自动生成观点对比；也可以在回答列表里勾选回答后手动生成。',
    emptyForeignTitle: '外国法对照尚未生成',
    emptyForeignDesc: '观点对比完成后将自动生成；也可以点下方按钮手动生成。默认显示俄文原文，可切换到中文译文。',
    noProvisions: '暂无相关法条',
    traceHint: '点 [n] 打开知乎原文，同时在上方回答列表中标亮该条来源。',
    printBtn: '打印本页对照（A4）',
    resultsFound: '共找到 N 条相关结果',
    foot: '赛道：AI × 知识与探索 · 知乎黑客松 S3 湾区共创季 · 每个结论都带溯源链接回知乎原文',
  },
  en: {
    title: '观澜 · Legal Viewpoint Compare',
    tagline: 'Compare legal viewpoints using real Zhihu Q&A, every claim traceable',
    language: 'Answer language',
    model: 'Synthesis model',
    modelThinking: 'Thinking (default)',
    modelFast: 'Fast',
    modelAgent: 'Agent',
    searchPlaceholder: 'Ask a legal question, e.g. Are contracts signed by minors valid?',
    searchBtn: 'Search Zhihu Q&A',
    searchHint: 'Zhihu content is mainly Chinese; ask in Chinese, English or Russian. The comparison is shown in the language above.',
    answersTitle: 'Answer summaries under the same question',
    selectAnswers: 'Tick the answers to compare, then regenerate; the auto flow already generated once from the first 5.',
    compareBtn: 'Regenerate comparison',
    compareTitle: 'Viewpoint comparison',
    consensus: 'Consensus',
    divergence: 'Divergence',
    sources: 'Sources',
    votes: 'upvotes',
    comments: 'comments',
    originLabel: 'Original text (Chinese)',
    synthesisLabel: 'Synthesis (query language)',
    stanceAffirmative: 'Supportive',
    stanceConditional: 'Conditional',
    stanceNegative: 'Opposing',
    stanceNuanced: 'Nuanced',
    stancePractical: 'Practical',
    foreignTitle: 'Foreign-law comparison · Chinese law vs Russian law',
    foreignHint: 'How Chinese law and Russian law treat the same legal question. The Russian side cites open Chinese translations and the Russian original.',
    foreignBtn: 'Generate foreign-law comparison',
    chinaLaw: 'Chinese law',
    russiaLaw: 'Russian law',
    foreignCommon: 'Common ground',
    foreignDiff: 'Differences',
    foreignSources: 'Sources & verification',
    foreignFooter: 'Note: foreign-law ascertainment centers provide commissioned services and no public database; this section uses the public sources above and is not connected to any center.',
    mockBadge: 'Mock mode',
    liveBadge: 'Live data mode',
    mockNote: 'Mock mode: no Access Secret configured; showing mock data. For live data, generate an Access Secret at developer.zhihu.com/profile, hand it to MK, and it will be set as the Vercel env var ZHIHU_ACCESS_SECRET and redeployed.',
    quota: 'Remaining quota',
    noResults: 'No results found; try a different phrasing.',
    noAnswers: 'This item has no answers to compare.',
    staleResultNote: 'These results belong to the previous question “{q}” and differ from the item just opened; tick answers to regenerate.',
    mainQuestion: 'Main question: {q}',
    loading: 'Loading…',
    error: 'Request failed',
    pickFirst: 'Search first, then open a question to load its answer summaries.',
    needAnswers: 'Please tick at least one answer.',
    degraded: 'Quota exhausted; showing mock data.',
    sortLabel: 'Sort',
    sortZhihu: 'Zhihu ranking',
    sortVotes: 'Most upvoted',
    sortRelevance: 'By relevance',
    sortNoteZhihu: 'Currently in Zhihu’s official order (RankingScore); no re-ranking applied.',
    sortNoteVotes: 'Currently sorted by upvotes, highest first; ties broken by RankingScore.',
    sortNoteRelevance: 'Currently sorted by relevance, highest first: relevance = title hits × 0.5 + summary hits × 0.3 + normalized Zhihu RankingScore × 0.2.',
    relevance: 'Relevance',
    foreignOriginal: 'Original',
    foreignTranslated: 'Translation',
    foreignOriginalNote: 'Chinese-law points are shown in Chinese, as Chinese is the original language of Chinese law; Russian-law points are in Russian in the original view and in Chinese in the translation view.',
    provisionOriginal: 'Original',
    provisionTranslated: 'Translation',
    noChineseTranslation: 'No Chinese translation yet',
    stepSearch: 'Ask',
    stepAnswers: 'Answers',
    stepCompare: 'Compare',
    stepForeign: 'Foreign law',
    stepPending: 'Pending',
    stepRunning: 'Running…',
    stepDone: 'Done',
    stepFailed: 'Failed',
    autoRetry: 'Retry',
    noQuestionFound: 'No comparable question in the results; try a different phrasing.',
    noUsableAnswers: 'None of the tried questions had answers; try a different phrasing.',
    provisionsTitle: 'Retrieved provisions',
    relatedTitle: 'Related research',
    noRelated: 'No related papers yet',
    none: 'n/a',
    fallbackNote: 'The upstream response was slow, so this result was generated with the fast model instead.',
    badFormat: 'The generated result was malformed; please retry.',
    stepSearchTitle: 'Ask',
    stepSearchDesc: 'Ask a legal question; search, comparison and foreign-law comparison run automatically.',
    stepAnswersTitle: 'Zhihu answers',
    stepAnswersDesc: 'Related questions and answer summaries under the same question.',
    stepCompareDesc: 'Consensus and divergence across answers; every claim links back to its Zhihu source.',
    mainResultTag: 'Main result',
    foreignBtnAgain: 'Regenerate foreign-law comparison',
    evidenceTitle: 'Evidence & support',
    evidenceDesc: 'Provisions and related research behind the comparison, for verification; not part of the main narrative.',
    collapse: 'Collapse',
    expand: 'Expand',
    emptyResultsTitle: 'No search results yet',
    emptyResultsDesc: 'Ask a legal question above; related Zhihu Q&A will appear here.',
    emptyCompareTitle: 'Comparison not generated yet',
    emptyCompareDesc: 'It is generated automatically after a search; you can also tick answers below and generate it manually.',
    emptyForeignTitle: 'Foreign-law comparison not generated yet',
    emptyForeignDesc: 'It is generated automatically after the comparison; you can also generate it with the button below. The Russian original is shown by default; switch to the Chinese translation anytime.',
    noProvisions: 'No related provisions yet',
    traceHint: 'Click [n] to open the Zhihu source; the matching answer is highlighted in the list above.',
    printBtn: 'Print this comparison (A4)',
    resultsFound: 'N related results found',
    foot: 'Track: AI x Knowledge & Exploration · Zhihu Hackathon S3 Bay Area Co-creation · every conclusion links back to its Zhihu source',
  },
  ru: {
    title: '观澜 · Сравнение правовых позиций',
    tagline: 'Сравнение правовых позиций по реальным вопросам и ответам Zhihu, каждый вывод с источником',
    language: 'Язык ответа',
    model: 'Модель обобщения',
    modelThinking: 'Глубокое мышление (по умолчанию)',
    modelFast: 'Быстрая',
    modelAgent: 'Умная',
    searchPlaceholder: 'Задайте правовой вопрос, например: действителен ли договор, подписанный несовершеннолетним?',
    searchBtn: 'Искать на Zhihu',
    searchHint: 'Контент Zhihu в основном на китайском; спрашивайте на китайском, английском или русском. Сравнение показывается на выбранном выше языке.',
    answersTitle: 'Краткие ответы на один вопрос',
    selectAnswers: 'Отметьте ответы для сравнения и нажмите «Сравнить заново»; авто-процесс уже сравнил первые 5 ответов.',
    compareBtn: 'Сравнить заново',
    compareTitle: 'Сравнение позиций',
    consensus: 'Консенсус',
    divergence: 'Разногласия',
    sources: 'Источники',
    votes: 'голосов',
    comments: 'комментариев',
    originLabel: 'Оригинал (китайский)',
    synthesisLabel: 'Обобщение (язык запроса)',
    stanceAffirmative: 'Поддерживает',
    stanceConditional: 'Условно',
    stanceNegative: 'Отрицает',
    stanceNuanced: 'С нюансами',
    stancePractical: 'Практический',
    foreignTitle: 'Сравнение с иностранным правом · Китайское право vs российское право',
    foreignHint: 'Как китайское и российское право регулируют один и тот же вопрос. Российская сторона ссылается на открытые китайские переводы и русский оригинал.',
    foreignBtn: 'Сравнить с иностранным правом',
    chinaLaw: 'Китайское право',
    russiaLaw: 'Российское право',
    foreignCommon: 'Общее',
    foreignDiff: 'Различия',
    foreignSources: 'Источники и проверка',
    foreignFooter: 'Примечание: центры установления иностранного права оказывают услуги по запросу и не имеют открытой базы данных; этот раздел использует только открытые источники выше и не подключён ни к одному центру.',
    mockBadge: 'Демо-режим',
    liveBadge: 'Реальные данные',
    mockNote: 'Демо-режим: Access Secret не настроен; показаны демонстрационные данные. Для реальных данных создайте Access Secret на developer.zhihu.com/profile, передайте его MK: он будет задан как переменная окружения Vercel ZHIHU_ACCESS_SECRET, после чего будет выполнен повторный деплой.',
    quota: 'Остаток квоты',
    noResults: 'Ничего не найдено; попробуйте другую формулировку.',
    noAnswers: 'У этого материала нет ответов для сравнения.',
    staleResultNote: 'Эти результаты относятся к предыдущему вопросу «{q}» и не связаны с только что открытым материалом; отметьте ответы, чтобы создать заново.',
    mainQuestion: 'Основной вопрос: {q}',
    loading: 'Загрузка…',
    error: 'Ошибка запроса',
    pickFirst: 'Сначала выполните поиск и откройте вопрос, чтобы загрузить краткие ответы.',
    needAnswers: 'Отметьте хотя бы один ответ.',
    degraded: 'Квота исчерпана; показаны демонстрационные данные.',
    sortLabel: 'Сортировка',
    sortZhihu: 'Рейтинг Zhihu',
    sortVotes: 'По голосам',
    sortRelevance: 'По релевантности',
    sortNoteZhihu: 'Сейчас в официальном порядке Zhihu (RankingScore), без дополнительной сортировки.',
    sortNoteVotes: 'Сейчас по числу голосов, по убыванию; при равенстве — по RankingScore.',
    sortNoteRelevance: 'Сейчас по релевантности, по убыванию: релевантность = совпадения в заголовке × 0,5 + совпадения в аннотации × 0,3 + нормализованный RankingScore Zhihu × 0,2.',
    relevance: 'Релевантность',
    foreignOriginal: 'Оригинал',
    foreignTranslated: 'Перевод',
    foreignOriginalNote: 'Пункты по китайскому праву показаны на китайском языке, так как это язык оригинала китайского права; пункты по российскому праву в виде оригинала — на русском, в переводе — на китайском.',
    provisionOriginal: 'Оригинал',
    provisionTranslated: 'Перевод',
    noChineseTranslation: 'Китайского перевода пока нет',
    stepSearch: 'Вопрос',
    stepAnswers: 'Ответы',
    stepCompare: 'Сравнение',
    stepForeign: 'Иностранное право',
    stepPending: 'Не начат',
    stepRunning: 'Выполняется…',
    stepDone: 'Готово',
    stepFailed: 'Ошибка',
    autoRetry: 'Повторить',
    noQuestionFound: 'В результатах нет вопроса для сравнения; попробуйте другую формулировку.',
    noUsableAnswers: 'У опробованных вопросов нет ответов; попробуйте другую формулировку.',
    provisionsTitle: 'Найденные нормы',
    relatedTitle: 'Связанные исследования',
    noRelated: 'Подходящих работ пока нет',
    none: 'нет',
    fallbackNote: 'Ответ внешнего сервиса был медленным, поэтому результат сгенерирован быстрой моделью.',
    badFormat: 'Результат сгенерирован с ошибкой формата; повторите попытку.',
    stepSearchTitle: 'Вопрос',
    stepSearchDesc: 'Задайте правовой вопрос — поиск, сравнение и сравнение с иностранным правом запустятся автоматически.',
    stepAnswersTitle: 'Ответы на Zhihu',
    stepAnswersDesc: 'Похожие вопросы и краткие ответы на один вопрос.',
    stepCompareDesc: 'Консенсус и разногласия между ответами; каждый вывод ссылается на источник на Zhihu.',
    mainResultTag: 'Главный результат',
    foreignBtnAgain: 'Сравнить заново',
    evidenceTitle: 'Доказательства и источники',
    evidenceDesc: 'Нормы и связанные исследования, подтверждающие сравнение; для проверки, вне основной линии.',
    collapse: 'Свернуть',
    expand: 'Развернуть',
    emptyResultsTitle: 'Результатов пока нет',
    emptyResultsDesc: 'Задайте правовой вопрос выше; похожие вопросы и ответы на Zhihu появятся здесь.',
    emptyCompareTitle: 'Сравнение ещё не создано',
    emptyCompareDesc: 'Оно создаётся автоматически после поиска; можно также отметить ответы ниже и создать его вручную.',
    emptyForeignTitle: 'Сравнение с иностранным правом ещё не создано',
    emptyForeignDesc: 'Оно создаётся автоматически после сравнения позиций; можно также нажать кнопку ниже. По умолчанию показан русский оригинал, перевод — переключателем.',
    noProvisions: 'Подходящих норм пока нет',
    traceHint: 'Нажмите [n], чтобы открыть источник на Zhihu; соответствующий ответ подсветится в списке выше.',
    printBtn: 'Печать сравнения (А4)',
    resultsFound: 'Найдено результатов: N',
    foot: 'Трек: ИИ × знания и исследования · Хакатон Zhihu S3, Большой залив · каждый вывод ссылается на источник на Zhihu',
  },
};

const state = {
  lang: 'zh',
  mode: 'mock',
  results: [],
  resultsRaw: [],
  sortMode: 'relevance',
  question: '',
  questionUrl: '',
  answers: [],
  selected: new Set(),
  // Auto flow: one run at a time; a newer search/manual open cancels the old chain.
  autoRunId: 0,
  auto: { running: false, failedStep: null, candidates: [], tryIdx: 0, steps: {} },
  // Built-in knowledge bases (loaded once, cached; fetch failure -> empty).
  provisions: [],
  papers: [],
  kbPromise: null,
  retrievedProvisions: [],
  matchedPapers: [],
  // Bilingual display: foreign-law panel (original/translated, default
  // original) and per-provision original/translation choice (default
  // original for Russian provisions; Chinese provisions have no translation).
  foreignLang: 'original',
  lastForeign: null,
  lastCompare: null,
  lastCompareFallback: false,
  // Provenance of the displayed main-line results: which question each card
  // was generated for. openQuestion never clears a generated card; when the
  // opened question differs, the card stays but is labelled as belonging to
  // the previous question (renderStaleNotes), so the step rail and the
  // content never contradict each other.
  compareQuestionUrl: '',
  compareQuestionTitle: '',
  foreignQuestionUrl: '',
  foreignQuestionTitle: '',
  provisionLang: {},
  evidenceOpen: true,
};

const $ = (id) => document.getElementById(id);
const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : state.lang;
}

// Render guard: only real strings reach the DOM. Anything else (object,
// number, null) becomes an empty string — a malformed payload can never
// surface as raw JSON or "[object Object]".
const str = (v) => (typeof v === 'string' ? v : '');
const arr = (v) => (Array.isArray(v) ? v : []);

function esc(s) {
  return str(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// A summary that is really a JSON blob (raw model output) must never be
// rendered as card text. The server now throws on unparseable zhida output,
// but this guard keeps a malformed payload from ever reaching the page:
// a genuine one-paragraph summary never starts with "{" or "[".
function looksLikeJson(s) {
  const str = String(s || '').trim();
  return str.startsWith('{') || str.startsWith('[');
}

// Clear a previous generation's rendered content when a new search /
// question / generation starts, so a stale result can never resurface
// (e.g. through the foreign-lang toggle) under a different question.
// Clear only the foreign card's rendered DOM (not state, not status).
function clearForeignDom() {
  const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const setHtml = (id) => { const el = $(id); if (el) el.innerHTML = ''; };
  setText('foreignSummary', '');
  ['chinaList', 'russiaList', 'foreignCommonList', 'foreignDiffList', 'foreignSourceList'].forEach(setHtml);
  if ($('foreignBody')) $('foreignBody').hidden = true;
  if ($('foreignDisclaimer')) $('foreignDisclaimer').hidden = true;
  if ($('foreignNote')) $('foreignNote').hidden = true;
}

function resetForeignView() {
  state.lastForeign = null;
  state.foreignQuestionUrl = '';
  state.foreignQuestionTitle = '';
  const el = $('foreignStatus');
  if (el) el.textContent = '';
  clearForeignDom();
  if ($('foreignEmpty')) $('foreignEmpty').hidden = false;
  if ($('foreignBtn')) $('foreignBtn').textContent = t('foreignBtn');
  if ($('foreignStaleNote')) $('foreignStaleNote').hidden = true;
  if ($('foreignMainQuestion')) $('foreignMainQuestion').hidden = true;
}

function resetCompareView() {
  state.lastCompare = null;
  state.lastCompareFallback = false;
  state.compareQuestionUrl = '';
  state.compareQuestionTitle = '';
  const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const setHtml = (id) => { const el = $(id); if (el) el.innerHTML = ''; };
  setText('compareSummary', '');
  setText('compareStatus', '');
  ['consensusList', 'divergenceList'].forEach(setHtml);
  if ($('compareEmpty')) $('compareEmpty').hidden = false;
  if ($('compareBody')) $('compareBody').hidden = true;
  if ($('compareFallback')) $('compareFallback').hidden = true;
  if ($('compareStaleNote')) $('compareStaleNote').hidden = true;
  if ($('compareMainQuestion')) $('compareMainQuestion').hidden = true;
  // Evidence lists are left alone here: doSearch / openQuestion re-run
  // retrieval and re-render them for the new question.
}

function avatarLetter(name) {
  return esc((name || '?').trim().slice(0, 1));
}

// ---- Built-in knowledge bases (RAG provisions + SAG papers) ----
// Loaded once from public/data/*.json; a failed load degrades to empty lists.
function loadKbData() {
  if (!state.kbPromise) {
    state.kbPromise = (async () => {
      try {
        const res = await fetch('/data/legal-provisions.json');
        const data = await res.json();
        state.provisions = Array.isArray(data.provisions) ? data.provisions : [];
      } catch (e) { state.provisions = []; }
      try {
        const res = await fetch('/data/sag-papers.json');
        const data = await res.json();
        state.papers = Array.isArray(data.papers) ? data.papers : [];
      } catch (e) { state.papers = []; }
    })();
  }
  return state.kbPromise;
}

// Simple keyword retrieval: substring match of each item's keywords against
// the query (lowercased; works for Chinese substrings and latin words).
// No vector library, no new dependency. Returns at most `limit` items.
function scoreByKeywords(query, keywords) {
  const q = (query || '').toLowerCase();
  if (!q) return 0;
  let score = 0;
  for (const kw of keywords || []) {
    if (kw && q.includes(String(kw).toLowerCase())) score += 1;
  }
  return score;
}

function retrieveProvisions(query) {
  const scored = state.provisions.map((p, i) => {
    let score = scoreByKeywords(query, p.keywords);
    // An explicit article-number mention (e.g. "145" or "第145条") counts double.
    const nums = String(query || '').match(/\d+/g) || [];
    const articleNums = p.articleNum != null ? [String(p.articleNum)]
      : (String(p.article || '').match(/\d+/g) || []);
    if (nums.some((n) => articleNums.includes(n))) score += 2;
    return { p, score, i };
  }).filter((s) => s.score > 0);
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
  // Top 4 by score, but at most 2 per jurisdiction so both sides of the
  // China/Russia comparison have a basis; fill leftovers by overall score.
  const out = [];
  const perJur = {};
  for (const s of scored) {
    if (out.length >= 4) break;
    const jur = s.p.jurisdiction;
    if ((perJur[jur] || 0) >= 2) continue;
    out.push(s.p);
    perJur[jur] = (perJur[jur] || 0) + 1;
  }
  for (const s of scored) {
    if (out.length >= 4) break;
    if (!out.includes(s.p)) out.push(s.p);
  }
  return out;
}

function retrievePapers(query) {
  const scored = state.papers.map((p, i) => {
    const score = scoreByKeywords(query, p.keywords)
      + scoreByKeywords(query, [p.title]);
    return { p, score, i };
  }).filter((s) => s.score > 0);
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
  return scored.slice(0, 5).map((s) => s.p);
}

// ---- Relevance ranking (frontend only; the backend returns Zhihu's order) ----
// Query tokens: split on whitespace/punctuation, deduped, compared as-is
// (no stemming; case-insensitive for latin/cyrillic, which does not affect
// Chinese). Title coverage x 0.5 + summary coverage x 0.3 + normalized
// RankingScore x 0.2, shown as an integer 0-100.
const TOKEN_SPLIT = /[\s,;:.!?？！。、，；：·\-–—()（）\[\]{}"'«»„“”]+/;
function tokenizeQuery(query) {
  const seen = new Set();
  const out = [];
  for (const raw of String(query || '').split(TOKEN_SPLIT)) {
    const tok = raw.trim().toLowerCase();
    if (tok && !seen.has(tok)) { seen.add(tok); out.push(tok); }
  }
  return out;
}

function coverage(text, tokens) {
  if (tokens.length === 0) return 0;
  const hay = String(text || '').toLowerCase();
  let hit = 0;
  for (const tok of tokens) if (hay.includes(tok)) hit += 1;
  return hit / tokens.length;
}

function relevanceScore(item, tokens, maxRank) {
  const titleCov = coverage(item.title, tokens);
  const sumCov = coverage(item.contentText, tokens);
  const rank = item.rankingScore == null ? 0 : item.rankingScore;
  const normRank = maxRank > 0 ? rank / maxRank : 0;
  return Math.round((0.5 * titleCov + 0.3 * sumCov + 0.2 * normRank) * 100);
}

function sortedResults() {
  const tokens = tokenizeQuery(state.question);
  const maxRank = state.resultsRaw.reduce((m, it) => Math.max(m, it.rankingScore ?? 0), 0);
  const items = state.resultsRaw.map((it, i) => ({ it, i, rel: relevanceScore(it, tokens, maxRank) }));
  if (state.sortMode === 'votes') {
    items.sort((a, b) =>
      (b.it.voteUpCount ?? 0) - (a.it.voteUpCount ?? 0)
      || (b.it.rankingScore ?? -1) - (a.it.rankingScore ?? -1)
      || a.i - b.i);
  } else if (state.sortMode === 'relevance') {
    items.sort((a, b) =>
      b.rel - a.rel
      || (b.it.rankingScore ?? -1) - (a.it.rankingScore ?? -1)
      || a.i - b.i);
  }
  return items.map((x) => ({ ...x.it, _rel: x.rel }));
}

function updateSortNote() {
  const el = $('sortNote');
  if (!el) return;
  el.textContent = state.sortMode === 'votes' ? t('sortNoteVotes')
    : state.sortMode === 'relevance' ? t('sortNoteRelevance') : t('sortNoteZhihu');
  el.hidden = state.resultsRaw.length === 0;
  const rel = $('sortRelevanceBtn');
  const zh = $('sortZhihuBtn');
  const vo = $('sortVotesBtn');
  if (rel) rel.classList.toggle('active', state.sortMode === 'relevance');
  if (zh) zh.classList.toggle('active', state.sortMode === 'zhihu');
  if (vo) vo.classList.toggle('active', state.sortMode === 'votes');
}

function setSortMode(mode) {
  if (mode !== 'zhihu' && mode !== 'votes' && mode !== 'relevance') return;
  state.sortMode = mode;
  state.results = sortedResults();
  renderResults();
  updateSortNote();
}

async function loadStatus() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    state.mode = data.mode || 'mock';
    const badge = $('modeBadge');
    badge.textContent = state.mode === 'live' ? t('liveBadge') : t('mockBadge');
    badge.className = 'badge ' + (state.mode === 'live' ? 'live' : 'mock');
    $('mockNote').hidden = state.mode !== 'mock';
    if (data.sampleQuestion) {
      $('query').value = data.sampleQuestion.title || '';
    }
  } catch (e) {
    $('modeBadge').textContent = t('mockBadge');
  }
  try {
    const res = await fetch('/api/quota');
    const data = await res.json();
    const items = data.items || (data.raw && (data.raw.Data || data.raw.data)) || [];
    const list = Array.isArray(items) ? items : [];
    const pick = (id) => list.find((it) => it.APIID === id || it.ApiId === id);
    const s = pick('zhihu_search');
    const a = pick('question_answers');
    const z = pick('zhida_openai');
    const parts = [];
    if (s) parts.push(`search ${s.RemainingQuota ?? s.Remaining ?? '?'}`);
    if (a) parts.push(`answers ${a.RemainingQuota ?? a.Remaining ?? '?'}`);
    if (z) parts.push(`zhida ${z.RemainingQuota ?? z.Remaining ?? '?'}`);
    $('quotaLine').textContent = parts.length ? `${t('quota')}: ${parts.join(' · ')}` : '';
  } catch (e) {
    $('quotaLine').textContent = '';
  }
}

function renderResults() {
  const items = state.results;
  if (items.length === 0) {
    $('results').innerHTML = `<p class="empty">${esc(t('noResults'))}</p>`;
    return;
  }
  $('results').innerHTML = items.map((it, i) => `
      <article class="result" data-idx="${i}">
        <div class="avatar">${avatarLetter(it.authorName)}</div>
        <div class="result-body">
          <h3><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a></h3>
          <p class="summary-text">${esc(it.contentText)}</p>
          <p class="meta">${esc(it.authorName)} · ${it.voteUpCount ?? 0} ${esc(t('votes'))} · ${it.commentCount ?? 0} ${esc(t('comments'))}<span class="rel-score">${esc(t('relevance'))} ${it._rel ?? ''}</span></p>
          <button class="open-btn" data-idx="${i}"><span class="chev">▾</span> ${esc(t('answersTitle'))}</button>
        </div>
      </article>`).join('');
  document.querySelectorAll('.open-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.open-btn').forEach((b) => b.classList.remove('open'));
      btn.classList.add('open');
      openQuestion(parseInt(btn.dataset.idx, 10));
    });
  });
}

async function doSearch() {
  const query = $('query').value.trim();
  if (!query) return;
  // A new search cancels any running auto flow.
  state.autoRunId += 1;
  state.auto.running = false;
  state.auto.failedStep = null;
  state.auto.steps = {};
  setAutoButtonsDisabled(false);
  renderSteps();
  state.question = query;
  $('searchStatus').textContent = t('loading');
  $('results').innerHTML = '';
  $('resultsEmpty').hidden = true;
  $('resultsBody').hidden = true;
  $('answersWrap').hidden = true;
  if ($('resultsCount')) $('resultsCount').hidden = true;
  setStep('search', 'running');
  resetCompareView();
  resetForeignView();
  try {
    const res = await fetch(`/api/search?query=${encodeURIComponent(query)}&count=10`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.error || res.status);
    $('searchStatus').textContent = data.degraded ? t('degraded') : '';
    const items = data.items || [];
    state.resultsRaw = items;
    state.results = sortedResults();
    if ($('resultsCount')) {
      $('resultsCount').hidden = items.length === 0;
      $('resultsCount').textContent = t('resultsFound').replace('N', String(items.length));
    }
    $('resultsBody').hidden = false;
    $('resultsEmpty').hidden = true;
    renderResults();
    updateSortNote();
    await loadKbData();
    state.retrievedProvisions = retrieveProvisions(query);
    state.matchedPapers = retrievePapers(query);
    renderProvisions();
    renderRelated();
    setStep('search', 'done');
    if (items.length === 0) {
      $('results').innerHTML = `<p class="empty">${esc(t('noResults'))}</p>`;
      return;
    }
    // Auto flow: search -> answers -> compare -> foreign-compare, no clicks.
    runAutoFlow('answers');
  } catch (e) {
    autoFail('search', `${t('error')}: ${e.message}`);
  }
}

// Derive a bare question URL from any Zhihu URL containing /question/<id>/.
// The answers endpoint takes a QuestionUrl; answer/article URLs are derived.
function deriveQuestionUrl(url) {
  const m = String(url || '').match(/\/question\/(\d+)/);
  return m ? `https://www.zhihu.com/question/${m[1]}` : null;
}

async function openQuestion(idx, opts = {}) {
  const item = state.results[idx];
  if (!item || !item.url) return false;
  // A manual open cancels any running auto flow.
  if (!opts.auto) {
    state.autoRunId += 1;
    state.auto.running = false;
    setAutoButtonsDisabled(false);
    renderSteps();
  }
  const qurl = opts.questionUrl || deriveQuestionUrl(item.url) || item.url;
  state.questionUrl = qurl;
  state.question = item.title || state.question;
  $('compareStatus').textContent = t('loading');
  $('answers').innerHTML = '';
  $('answersWrap').hidden = false;
  document.querySelectorAll('.result').forEach((el) => el.classList.toggle('active', parseInt(el.dataset.idx, 10) === idx));
  // Opening a question only inspects its answers: it must NOT reset the
  // generated compare/foreign cards. The old code unconditionally called
  // resetCompareView()/resetForeignView() here, so expanding an answer list
  // wiped both cards while the step rail still showed all ✓. A generated
  // card now survives until it is regenerated (doCompare/doForeign) or a
  // new search starts (doSearch); renderStaleNotes() labels it when it
  // belongs to another question, so the rail and the content never disagree.
  try {
    const res = await fetch(`/api/answers?questionUrl=${encodeURIComponent(qurl)}&limit=20`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.error || res.status);
    if (looksLikeJson(data.summary)) throw new Error(t('badFormat'));
    $('compareStatus').textContent = data.degraded ? t('degraded') : '';
    const items = data.items || [];
    if (items.length === 0) {
      // Precise copy: this item (e.g. a column article) simply has no
      // answers to compare — this is not a failed search. Keep the
      // previously loaded answer list, the generated compare/foreign cards
      // and the step rail exactly as they are; only the answers panel says
      // so. Regeneration is disabled until an item with answers is opened
      // (manual opens only — the auto flow owns the button state while it
      // runs, so a 0-answer candidate must not touch it).
      $('answers').innerHTML = `<p class="empty">${esc(t('noAnswers'))}</p>`;
      const cb = $('compareBtn');
      if (cb && !opts.auto) cb.disabled = true;
      renderStaleNotes();
      return false;
    }
    state.answers = items;
    state.selected = new Set(items.map((_, i) => i));
    const cb2 = $('compareBtn');
    if (cb2 && !opts.auto) cb2.disabled = false;
    renderAnswers();
    // Evidence belongs to the current question: re-run retrieval so the
    // provisions/papers shown match the opened question, not the last search.
    state.retrievedProvisions = retrieveProvisions(state.question);
    state.matchedPapers = retrievePapers(state.question);
    renderProvisions();
    renderRelated();
    renderStaleNotes();
    return true;
  } catch (e) {
    $('compareStatus').textContent = `${t('error')}: ${esc(e.message)}`;
    // A failed fetch must not blank the answers panel when an earlier
    // question's answers are still loaded.
    if (state.answers.length) renderAnswers();
    renderStaleNotes();
    return false;
  }
}

function renderAnswers() {
  const items = state.answers;
  if (!items || items.length === 0) {
    $('answers').innerHTML = `<p class="empty">${esc(t('noAnswers'))}</p>`;
    return;
  }
  $('answers').innerHTML = items.map((a, i) => `
      <label class="answer" data-url="${esc(a.url)}">
        <input type="checkbox" data-idx="${i}" checked>
        <span class="answer-body">
          <span class="answer-top"><span class="origin-label">${esc(t('originLabel'))}</span>${stanceBadge(a.stance)}</span>
          <span class="summary-text">${esc(a.summary)}</span>
          <span class="meta"><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.url)}</a></span>
        </span>
      </label>`).join('');
  document.querySelectorAll('#answers input[type=checkbox]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const i = parseInt(cb.dataset.idx, 10);
      if (cb.checked) state.selected.add(i);
      else state.selected.delete(i);
    });
  });
}

function stanceBadge(stance) {
  const key = { affirmative: 'stanceAffirmative', conditional: 'stanceConditional', negative: 'stanceNegative', nuanced: 'stanceNuanced', practical: 'stancePractical' }[stance];
  if (!key) return '';
  return `<span class="stance stance-${esc(stance)}">${esc(t(key))}</span>`;
}

function renderPoints(listEl, items) {
  if (!items || items.length === 0) {
    listEl.innerHTML = '<li class="empty">—</li>';
    return;
  }
  listEl.innerHTML = items.map((it) => {
    const links = (it.sources || []).map((u, i) =>
      `<a class="src-link" data-src="${esc(u)}" href="${esc(u)}" target="_blank" rel="noopener">[${i + 1}]</a>`).join(' ');
    return `<li><p>${esc(it.text)}</p><p class="meta">${esc(t('sources'))}: ${links || '—'}</p></li>`;
  }).join('');
  bindTraceLinks(listEl);
}

function renderLawPoints(listEl, items) {
  if (!items || items.length === 0) {
    listEl.innerHTML = '<li class="empty">—</li>';
    return;
  }
  listEl.innerHTML = items.map((it) => {
    const links = (it.sources || []).map((u, i) =>
      `<a class="src-link" data-src="${esc(u)}" href="${esc(u)}" target="_blank" rel="noopener">[${i + 1}]</a>`).join(' ');
    return `<li><p>${it.provision ? `<strong>${esc(it.provision)}</strong> — ` : ''}${esc(it.text)}</p><p class="meta">${esc(t('sources'))}: ${links || '—'}</p></li>`;
  }).join('');
  bindTraceLinks(listEl);
}

// 溯源标亮（奇川“每项可追溯”的交互落点）：点 [n] 打开原文的同时，
// 上方回答列表里对应的回答卡片被标亮。链接本身仍正常打开原文新页。
function bindTraceLinks(rootEl) {
  if (!rootEl || !rootEl.querySelectorAll) return;
  rootEl.querySelectorAll('a.src-link').forEach((a) => {
    a.addEventListener('click', () => markTraced([a.dataset.src]));
  });
}
function markTraced(urls) {
  document.querySelectorAll('#answers .answer').forEach((el) => {
    if (arr(urls).some((u) => u && el.dataset && el.dataset.url === u)) el.classList.add('traced');
  });
}

function provisionsPayload() {
  return (state.retrievedProvisions || []).slice(0, 4).map((p) => ({
    id: p.id, law: p.law, article: p.article, text: p.text,
    text_original: p.text_original || '',
  }));
}

// Russian provisions show the Russian original by default, with a per-item
// 原文/译文 toggle; Chinese provisions have no translation (Chinese is the
// original) and show no toggle. Bulk Russian provisions have no verified
// Chinese translation (text is empty, zh_verified is false): they show the
// original with a "no Chinese translation" note and no toggle, never blank.
function provisionDisplayText(p) {
  if (p.jurisdiction !== 'ru') return p.text;
  const mode = state.provisionLang[p.id] || 'original';
  if (mode === 'translated' && p.text) return p.text;
  if (p.text_original) return p.text_original;
  return p.text;
}

function renderProvisions() {
  const list = $('provisionsList');
  if (!list) return;
  const items = state.retrievedProvisions || [];
  if (items.length === 0) {
    list.innerHTML = `<li class="empty">${esc(t('noProvisions'))}</li>`;
    return;
  }
  list.innerHTML = items.map((p) => {
    const links = (p.sources || []).map((s) =>
      `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' · ');
    let toggle = '';
    if (p.jurisdiction === 'ru' && p.text_original && p.text) {
      const showingOriginal = (state.provisionLang[p.id] || 'original') === 'original';
      toggle = ` <button type="button" class="prov-toggle" data-id="${esc(p.id)}">${esc(t(showingOriginal ? 'provisionTranslated' : 'provisionOriginal'))}</button>`;
    } else if (p.jurisdiction === 'ru' && p.text_original && !p.text) {
      toggle = ` <span class="prov-no-translation">${esc(t('noChineseTranslation'))}</span>`;
    }
    return `<li><p>${p.law ? `<strong>${esc(p.law)}${esc(p.article)}</strong> — ` : ''}${esc(provisionDisplayText(p))}${toggle}</p>${links ? `<p class="meta">${esc(t('sources'))}: ${links}</p>` : ''}</li>`;
  }).join('');
  list.querySelectorAll('.prov-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const cur = state.provisionLang[id] || 'original';
      state.provisionLang[id] = cur === 'original' ? 'translated' : 'original';
      renderProvisions();
    });
  });
}

function renderRelated() {
  const list = $('relatedList');
  if (!list) return;
  const items = state.matchedPapers || [];
  if (items.length === 0) {
    list.innerHTML = `<li class="empty">${esc(t('noRelated'))}</li>`;
    return;
  }
  list.innerHTML = items.map((p) => {
    const authors = (p.authors && p.authors.length) ? p.authors.slice(0, 3).join(', ') : t('none');
    const meta = [authors, p.year || t('none'), p.venue || t('none')].join(' · ');
    const title = p.link
      ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.title)}</a>`
      : esc(p.title);
    return `<li><p>${title}</p><p class="meta">${esc(meta)}</p><p>${esc(p.relevance)}</p></li>`;
  }).join('');
}

async function doCompare(opts = {}) {
  if (state.selected.size === 0) {
    $('compareStatus').textContent = t('needAnswers');
    return false;
  }
  $('compareStatus').textContent = t('loading');
  resetCompareView();
  resetForeignView();
  const answers = [...state.selected].sort((a, b) => a - b).map((i) => state.answers[i]);
  try {
    const res = await fetch('/api/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: state.question,
        questionUrl: state.questionUrl,
        answers: answers.map((a) => ({ summary: a.summary, url: a.url })),
        language: state.lang,
        model: $('model').value,
        provisions: provisionsPayload(),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.error || res.status);
    $('compareStatus').textContent = data.degraded ? t('degraded') : '';
    state.lastCompare = data;
    state.lastCompareFallback = data.fallback === true;
    state.compareQuestionUrl = state.questionUrl;
    state.compareQuestionTitle = state.question;
    renderFallbackNotes();
    $('compareSummary').textContent = data.summary || '';
    renderPoints($('consensusList'), data.consensus);
    renderPoints($('divergenceList'), data.divergence);
    renderProvisions();
    renderRelated();
    $('compareEmpty').hidden = true;
    $('compareBody').hidden = false;
    $('foreignEmpty').hidden = false;
    $('foreignBody').hidden = true;
    // Foreign content was cleared at the start of this regeneration, so its
    // rail step goes back to pending until doForeign runs again. (In the
    // auto flow the foreign branch sets it running right after.)
    setStep('compare', 'done');
    setStep('foreign', 'pending');
    renderStaleNotes();
    if (!opts.auto) $('compareStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  } catch (e) {
    $('compareStatus').textContent = `${t('error')}: ${esc(e.message)}`;
    // Both cards were cleared at the start; the rail must not keep showing
    // them as done. (runAutoFlow overrides the compare step with 'failed'
    // right after, via autoFail.)
    setStep('compare', 'pending');
    setStep('foreign', 'pending');
    return false;
  }
}

// Bilingual foreign-law rendering. Russian-law points carry both a Russian
// original ("ru") and a Chinese translation ("zh"); the panel toggle picks
// which one to show (default: original). Chinese-law points are always
// Chinese (Chinese is their original). If a point has neither "ru" nor
// "zh" (older single-language data), fall back to its "text" so the panel
// never renders blank.
function foreignRuText(it) {
  if (!it) return '';
  if (state.foreignLang === 'original') return it.ru || it.text || '';
  return it.zh || it.text || '';
}

function renderForeignRussia(listEl, items) {
  if (!items || items.length === 0) {
    listEl.innerHTML = '<li class="empty">—</li>';
    return;
  }
  listEl.innerHTML = items.map((it) => {
    const links = (it.sources || []).map((u, i) =>
      `<a class="src-link" data-src="${esc(u)}" href="${esc(u)}" target="_blank" rel="noopener">[${i + 1}]</a>`).join(' ');
    return `<li><p>${it.provision ? `<strong>${esc(it.provision)}</strong> — ` : ''}${esc(foreignRuText(it))}</p><p class="meta">${esc(t('sources'))}: ${links || '—'}</p></li>`;
  }).join('');
  bindTraceLinks(listEl);
}

function renderForeign() {
  const data = state.lastForeign;
  if (!data) return;
  // Never render a raw JSON blob as the summary: if the payload's summary
  // looks like JSON source, treat the generation as failed instead.
  if (looksLikeJson(data.summary)) {
    state.lastForeign = null;
    setStep('foreign', 'pending');
    clearForeignDom();
    if ($('foreignEmpty')) $('foreignEmpty').hidden = false;
    $('foreignStatus').textContent = `${t('error')}: ${t('badFormat')}`;
    return;
  }
  $('foreignStatus').textContent = data.degraded ? t('degraded') : '';
  $('foreignDisclaimer').hidden = false;
  $('foreignDisclaimer').textContent = data.disclaimer || '';
  if (data.note) {
    $('foreignNote').hidden = false;
    $('foreignNote').textContent = data.note;
  } else {
    $('foreignNote').hidden = true;
  }
  $('foreignSummary').textContent = data.summary || '';
  renderLawPoints($('chinaList'), data.china);
  renderForeignRussia($('russiaList'), data.russia);
  renderPoints($('foreignCommonList'), data.common);
  renderPoints($('foreignDiffList'), data.differences);
  $('foreignSourceList').innerHTML = (data.sources || []).map((s) =>
    `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  renderFallbackNotes();
  $('foreignBody').hidden = false;
}

function setForeignLang(mode) {
  if (mode !== 'original' && mode !== 'translated') return;
  state.foreignLang = mode;
  const o = $('foreignOriginalBtn');
  const tr = $('foreignTranslatedBtn');
  if (o) o.classList.toggle('active', mode === 'original');
  if (tr) tr.classList.toggle('active', mode === 'translated');
  renderForeign();
}

// Label a generated card that belongs to a different question than the one
// currently opened. The card stays visible (with this note) instead of
// being silently cleared, so the step rail (still ✓) and the content agree.
//
// Each card also names its main-line question ("主线问题：<title>") whenever
// it has content. The label and the stale note are mutually exclusive per
// card: when the opened item IS the main-line question the label shows and
// the stale note hides; when it differs, the stale note (which already names
// that question) shows and the label hides — so the title appears exactly
// once and the two can never contradict or duplicate each other. The rail
// keeps meaning "the main-line flow completed"; the label says which
// question it completed for.
function renderStaleNotes() {
  const c = $('compareStaleNote');
  const cq = $('compareMainQuestion');
  if (c) {
    const stale = Boolean(state.lastCompare && state.questionUrl && state.compareQuestionUrl && state.questionUrl !== state.compareQuestionUrl);
    c.hidden = !stale;
    if (stale) c.textContent = t('staleResultNote').replace('{q}', state.compareQuestionTitle || state.compareQuestionUrl);
  }
  if (cq) {
    const show = Boolean(state.lastCompare && !(c && !c.hidden));
    cq.hidden = !show;
    if (show) cq.textContent = t('mainQuestion').replace('{q}', state.compareQuestionTitle || state.compareQuestionUrl);
  }
  const f = $('foreignStaleNote');
  const fq = $('foreignMainQuestion');
  if (f) {
    const stale = Boolean(state.lastForeign && state.questionUrl && state.foreignQuestionUrl && state.questionUrl !== state.foreignQuestionUrl);
    f.hidden = !stale;
    if (stale) f.textContent = t('staleResultNote').replace('{q}', state.foreignQuestionTitle || state.foreignQuestionUrl);
  }
  if (fq) {
    const show = Boolean(state.lastForeign && !(f && !f.hidden));
    fq.hidden = !show;
    if (show) fq.textContent = t('mainQuestion').replace('{q}', state.foreignQuestionTitle || state.foreignQuestionUrl);
  }
}

// Fallback note: shown above a card when its result came from the fast-model
// retry after the requested model failed upstream. Driven by state (not by
// a one-off textContent write) so it survives the foreign-lang toggle and
// follows the UI language on switch. Only updated on a successful
// generation, so it always describes the result currently displayed.
function renderFallbackNotes() {
  const c = $('compareFallback');
  if (c) {
    c.hidden = !state.lastCompareFallback;
    if (state.lastCompareFallback) c.textContent = t('fallbackNote');
  }
  const f = $('foreignFallback');
  if (f) {
    const show = Boolean(state.lastForeign && state.lastForeign.fallback);
    f.hidden = !show;
    if (show) f.textContent = t('fallbackNote');
  }
}

async function doForeign(opts = {}) {
  resetForeignView();
  $('foreignStatus').textContent = t('loading');
  try {
    const res = await fetch('/api/foreign-compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: state.question,
        language: state.lang,
        model: $('model').value,
        provisions: provisionsPayload(),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.error || res.status);
    if (looksLikeJson(data.summary)) throw new Error(t('badFormat'));
    state.lastForeign = data;
    state.foreignQuestionUrl = state.questionUrl;
    state.foreignQuestionTitle = state.question;
    $('foreignEmpty').hidden = true;
    $('foreignBody').hidden = false;
    $('foreignBtn').textContent = t('foreignBtnAgain');
    renderForeign();
    setStep('foreign', 'done');
    renderStaleNotes();
    if (!opts.auto) $('foreignStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  } catch (e) {
    $('foreignStatus').textContent = `${t('error')}: ${esc(e.message)}`;
    // The card was cleared at the start; the rail must not keep showing
    // it as done. (runAutoFlow overrides with 'failed' via autoFail.)
    setStep('foreign', 'pending');
    return false;
  }
}

// ---- Step rail (the main line, always visible) ----
// Replaces the old auto-flow panel that lived inside the search card: the
// four steps are now a sticky rail at the top, with live status per step.
// A failed step stops the chain with a clear error and a manual retry
// button; the chain never retries by itself.
const AUTO_STEPS = ['search', 'answers', 'compare', 'foreign'];

function stepLabel(s) {
  return { search: 'stepSearch', answers: 'stepAnswers', compare: 'stepCompare', foreign: 'stepForeign' }[s] || s;
}

function renderSteps() {
  const list = $('stepRail');
  if (!list) return;
  list.innerHTML = AUTO_STEPS.map((s) => {
    const st = state.auto.steps[s] || 'pending';
    const idx = AUTO_STEPS.indexOf(s) + 1;
    const stateKey = st === 'running' ? 'stepRunning' : st === 'done' ? 'stepDone' : st === 'failed' ? 'stepFailed' : 'stepPending';
    const done = st === 'done';
    const target = { search: 'searchStage', answers: 'resultsStage', compare: 'compareStage', foreign: 'foreignStage' }[s];
    return '<li class="step ' + st + (done ? ' clickable' : '') + '" data-step="' + s + '" data-target="' + target + '">'
      + '<span class="step-dot">' + (done ? '✓' : idx) + '</span>'
      + '<span class="step-name">' + esc(t(stepLabel(s))) + '</span>'
      + '<span class="step-state">' + esc(t(stateKey)) + '</span></li>';
  }).join('');
  list.querySelectorAll('.step.clickable').forEach((li) => {
    li.addEventListener('click', () => {
      const target = $(li.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  const retry = $('stepRetryBtn');
  if (retry) retry.hidden = !state.auto.failedStep;
}

function setStep(step, st) {
  state.auto.steps[step] = st;
  renderSteps();
}

function setAutoButtonsDisabled(disabled) {
  const c = $('compareBtn');
  const f = $('foreignBtn');
  const fe = $('foreignBtnEmpty');
  const s = $('searchBtn');
  if (c) c.disabled = disabled;
  if (f) f.disabled = disabled;
  if (fe) fe.disabled = disabled;
  if (s) s.disabled = disabled;
}

function autoFail(step, msg) {
  // Set failedStep BEFORE setStep: renderSteps() reads it to decide whether
  // the retry button is visible.
  state.auto.failedStep = step;
  state.auto.running = false;
  setStep(step, 'failed');
  const el = $('searchStatus');
  if (el) el.textContent = msg;
  setAutoButtonsDisabled(false);
}

function pickAutoCandidates() {
  // Prefer items whose contentType is a question; otherwise any item whose
  // URL contains /question/<id>/ (answers and articles carry it too).
  const withUrl = state.results.map((it, idx) => ({
    idx,
    qurl: deriveQuestionUrl(it.url),
    isQ: String(it.contentType || '').toLowerCase() === 'question',
  })).filter((c) => c.qurl);
  const seen = new Set();
  const ordered = [...withUrl.filter((c) => c.isQ), ...withUrl.filter((c) => !c.isQ)]
    .filter((c) => (seen.has(c.qurl) ? false : (seen.add(c.qurl), true)));
  return ordered.slice(0, 3);
}

async function runAutoFlow(fromStep) {
  const runId = ++state.autoRunId;
  const stale = () => runId !== state.autoRunId;
  const start = fromStep || 'answers';
  state.auto.running = true;
  state.auto.failedStep = null;
  renderSteps();
  if (start === 'answers') {
    state.auto.steps = { search: 'done' };
    state.auto.candidates = pickAutoCandidates();
    state.auto.tryIdx = 0;
    if (state.auto.candidates.length === 0) {
      autoFail('answers', t('noQuestionFound'));
      return;
    }
  }
  renderSteps();
  setAutoButtonsDisabled(true);

  if (start === 'answers') {
    setStep('answers', 'running');
    let ok = false;
    while (state.auto.tryIdx < state.auto.candidates.length) {
      const cand = state.auto.candidates[state.auto.tryIdx];
      document.querySelectorAll('.open-btn').forEach((b) => b.classList.toggle('open', parseInt(b.dataset.idx, 10) === cand.idx));
      ok = await openQuestion(cand.idx, { auto: true, questionUrl: cand.qurl });
      if (stale()) return;
      if (ok) break;
      state.auto.tryIdx += 1;
    }
    if (!ok) {
      autoFail('answers', t('noUsableAnswers'));
      return;
    }
    setStep('answers', 'done');
  }

  if (start === 'answers' || start === 'compare') {
    setStep('compare', 'running');
    // Auto-select at most the first 5 answers for the comparison.
    state.selected = new Set(state.answers.slice(0, 5).map((_, i) => i));
    document.querySelectorAll('#answers input[type=checkbox]').forEach((cb) => {
      cb.checked = state.selected.has(parseInt(cb.dataset.idx, 10));
    });
    const ok = await doCompare({ auto: true });
    if (stale()) return;
    if (!ok) {
      autoFail('compare', $('compareStatus').textContent || t('error'));
      return;
    }
    setStep('compare', 'done');
  }

  if (start === 'answers' || start === 'compare' || start === 'foreign') {
    setStep('foreign', 'running');
    const ok = await doForeign({ auto: true });
    if (stale()) return;
    if (!ok) {
      autoFail('foreign', $('foreignStatus').textContent || t('error'));
      return;
    }
    setStep('foreign', 'done');
  }

  state.auto.running = false;
  setAutoButtonsDisabled(false);
  $('compareStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Sample chips / evidence toggle / language ----
const SAMPLE_CHIPS = [
  '未成年人签订的合同有效吗？',
  '16岁可以自己签劳动合同吗？',
  '网购商品有质量问题可以退货吗？',
];

function renderSampleChips() {
  const box = $('sampleChips');
  if (!box) return;
  box.innerHTML = SAMPLE_CHIPS.map((q, i) => '<button type="button" class="chip" data-idx="' + i + '">' + esc(q) + '</button>').join('');
  box.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('query').value = SAMPLE_CHIPS[parseInt(chip.dataset.idx, 10)];
      doSearch();
    });
  });
}

function setEvidenceOpen(open) {
  state.evidenceOpen = open;
  const body = $('evidenceBody');
  const btn = $('evidenceToggle');
  if (body) body.hidden = !open;
  if (btn) {
    btn.textContent = t(open ? 'collapse' : 'expand');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
}

// Re-render every data-driven section from cached state when the UI
// language changes (labels via applyI18n; content from the last generation).
function rerenderAll() {
  applyI18n();
  renderSteps();
  renderSampleChips();
  updateSortNote();
  if ($('foreignBtn')) $('foreignBtn').textContent = state.lastForeign ? t('foreignBtnAgain') : t('foreignBtn');
  if (state.resultsRaw.length) {
    state.results = sortedResults();
    renderResults();
  }
  if (state.answers.length) renderAnswers();
  if (state.lastCompare) {
    $('compareSummary').textContent = state.lastCompare.summary || '';
    renderPoints($('consensusList'), state.lastCompare.consensus);
    renderPoints($('divergenceList'), state.lastCompare.divergence);
  }
  if (state.lastForeign) renderForeign();
  renderStaleNotes();
  renderProvisions();
  renderRelated();
  renderFallbackNotes();
  setEvidenceOpen(state.evidenceOpen);
}

// ---- Events ----
$('searchBtn').addEventListener('click', doSearch);
$('query').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') doSearch();
});
$('compareBtn').addEventListener('click', () => doCompare());
$('foreignBtn').addEventListener('click', () => doForeign());
$('foreignBtnEmpty').addEventListener('click', () => doForeign());
$('sortRelevanceBtn').addEventListener('click', () => setSortMode('relevance'));
$('sortZhihuBtn').addEventListener('click', () => setSortMode('zhihu'));
$('sortVotesBtn').addEventListener('click', () => setSortMode('votes'));
$('foreignOriginalBtn').addEventListener('click', () => setForeignLang('original'));
$('foreignTranslatedBtn').addEventListener('click', () => setForeignLang('translated'));
$('stepRetryBtn').addEventListener('click', () => {
  if (!state.auto.failedStep) return;
  // A search-step failure restarts the whole search; later failures resume
  // the chain from the failed step.
  if (state.auto.failedStep === 'search') doSearch();
  else runAutoFlow(state.auto.failedStep);
});
$('evidenceToggle').addEventListener('click', () => setEvidenceOpen(!state.evidenceOpen));
$('printBtn').addEventListener('click', () => {
  if (typeof window !== 'undefined' && window.print) window.print();
});
$('lang').addEventListener('change', (e) => {
  state.lang = e.target.value;
  rerenderAll();
  loadStatus();
});
$('model').addEventListener('change', () => {});

// ---- Init ----
applyI18n();
loadStatus();
renderSteps();
renderSampleChips();
renderProvisions();
renderRelated();
setEvidenceOpen(true);
// KB data files (legal-provisions.json 11MB + sag-papers.json 5MB) are NOT
// loaded at startup: they are fetched lazily on the first search
// (doSearch awaits loadKbData before retrieval), so the homepage stays fast.
