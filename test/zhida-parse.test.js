// Regression test for the raw-JSON-in-card bug (lib/zhihu.js).
// zhida returning truncated/malformed JSON must NEVER surface the raw
// output as a summary. Expected: one fast-model retry on a parse failure,
// then a throw if it still does not parse.
// Stubs global.fetch; never touches the network, never uses a real secret.
// Run: node test/zhida-parse.test.js  (exit 0 = all pass)
'use strict';
const assert = require('node:assert');

process.env.ZHIHU_ACCESS_SECRET = 'test-secret-for-unit-test-only';
const zhihu = require('../lib/zhihu');

const FAST = 'zhida-fast-1p5';
const THINKING = 'zhida-thinking-1p5';

const TRUNCATED = '{"summary": "中俄两国都对未成年人合同设限", "china": [{"text": "中国法规定不满8周岁的未成年人为无民事行为能力人。", "provision": "民法典第20条", "sources": ["http://example.invalid/"]}], "russia": [{"ru": "Несовершеннолетние от 6 до 14 лет могут самостоятельно совершать мел';
const MALFORMED = '{"summary": "a"b", "china": [], "russia": []}';
const FOREIGN_JSON = JSON.stringify({
  summary: 'ok summary', china: [{ text: 'c', provision: 'p', sources: [] }],
  russia: [{ ru: 'r', zh: 'z', provision: 'p', sources: [] }],
  common: [], differences: [],
});
const COMPARE_JSON = JSON.stringify({
  summary: 'ok summary', consensus: [{ text: 'c', sources: [1] }], divergence: [],
});
const ANSWERS = [{ summary: 'answer one', url: 'https://www.zhihu.com/question/1/answer/1' }];

function okResponse(content) {
  return {
    ok: true, status: 200,
    json: async () => ({ choices: [{ message: { content, reasoning_content: '' } }] }),
  };
}

function stubFetch(steps) {
  const calls = [];
  global.fetch = async (url, opts) => {
    calls.push(JSON.parse(opts.body).model);
    const step = steps.shift();
    if (!step) throw new Error('unexpected extra fetch call');
    return step(url, opts);
  };
  return calls;
}

async function main() {
  // 1. foreign: thinking returns truncated JSON -> fast retry returns valid
  // JSON -> success, model=fast, fallback=true, summary is prose, no raw.
  let calls = stubFetch([() => okResponse(TRUNCATED), () => okResponse(FOREIGN_JSON)]);
  let out = await zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  assert.strictEqual(out.model, FAST);
  assert.strictEqual(out.fallback, true);
  assert.strictEqual(out.summary, 'ok summary');
  assert.strictEqual(out.china.length, 1);
  assert.strictEqual('raw' in out, false);
  console.log('PASS 1: foreign truncated -> fast retry parses, no raw JSON in summary');

  // 2. foreign: both models return truncated JSON -> throws, exactly 2 calls.
  calls = stubFetch([() => okResponse(TRUNCATED), () => okResponse(MALFORMED)]);
  await assert.rejects(
    zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' }),
    /could not be parsed as JSON/,
  );
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  console.log('PASS 2: foreign unparseable twice -> throws after exactly one retry');

  // 3. foreign: fast model itself returns truncated JSON -> throws, 1 call.
  calls = stubFetch([() => okResponse(TRUNCATED)]);
  await assert.rejects(
    zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'fast' }),
    /could not be parsed as JSON/,
  );
  assert.deepStrictEqual(calls, [FAST]);
  console.log('PASS 3: fast truncated -> throws, no further retry');

  // 4. compare: thinking returns malformed JSON -> fast retry parses.
  calls = stubFetch([() => okResponse(MALFORMED), () => okResponse(COMPARE_JSON)]);
  out = await zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  assert.strictEqual(out.summary, 'ok summary');
  assert.strictEqual(out.consensus.length, 1);
  assert.strictEqual('raw' in out, false);
  console.log('PASS 4: compare malformed -> fast retry parses, no raw JSON in summary');

  // 5. compare: both unparseable -> throws.
  calls = stubFetch([() => okResponse(TRUNCATED), () => okResponse(TRUNCATED)]);
  await assert.rejects(
    zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'thinking' }),
    /could not be parsed as JSON/,
  );
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  console.log('PASS 5: compare unparseable twice -> throws');

  // 6. valid JSON passes through unchanged (no retry).
  calls = stubFetch([() => okResponse(FOREIGN_JSON)]);
  out = await zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING]);
  assert.strictEqual(out.summary, 'ok summary');
  assert.strictEqual(out.fallback, false);
  console.log('PASS 6: valid JSON passes through, no retry');

  console.log('ALL PARSE TESTS PASSED');
}

main().catch((e) => { console.error('FAIL', e); process.exit(1); });
