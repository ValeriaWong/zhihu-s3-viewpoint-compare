'use strict';
// Unit test for the zhida fast-model retry (lib/zhihu.js).
// Stubs global.fetch; never touches the network, never uses a real secret.
// Run: node test/zhida-retry.test.js  (exit 0 = all pass)
const assert = require('node:assert');

process.env.ZHIHU_ACCESS_SECRET = 'test-dummy-secret';
const zhihu = require('../lib/zhihu');

const FAST = 'zhida-fast-1p5';
const THINKING = 'zhida-thinking-1p5';

const COMPARE_JSON = JSON.stringify({
  summary: 's',
  consensus: [{ text: 'c', sources: [1] }],
  divergence: [],
});
const FOREIGN_JSON = JSON.stringify({
  summary: 's', china: [], russia: [], common: [], differences: [],
});
const ANSWERS = [{ summary: 'answer one', url: 'https://www.zhihu.com/question/1/answer/1' }];

function okResponse(content) {
  return {
    ok: true, status: 200,
    json: async () => ({ choices: [{ message: { content, reasoning_content: '' } }] }),
  };
}
function errResponse(status) {
  return { ok: false, status, json: async () => ({ error: 'upstream error' }) };
}

// steps: functions returning a response or throwing. Records requested models.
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
  // 1. thinking terminated mid-stream -> retry with fast succeeds (compare).
  let calls = stubFetch([
    () => { throw new Error('terminated'); },
    () => okResponse(COMPARE_JSON),
  ]);
  let out = await zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  assert.strictEqual(out.model, FAST);
  assert.strictEqual(out.fallback, true);
  assert.strictEqual(out.summary, 's');
  console.log('PASS 1: thinking terminated -> fast retry succeeds, fallback true');

  // 2. thinking HTTP 500 -> retry with fast succeeds (foreign-compare).
  calls = stubFetch([
    () => errResponse(500),
    () => okResponse(FOREIGN_JSON),
  ]);
  out = await zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  assert.strictEqual(out.model, FAST);
  assert.strictEqual(out.fallback, true);
  console.log('PASS 2: thinking HTTP 500 -> fast retry succeeds, fallback true');

  // 3. thinking HTTP 402 (quota/balance) -> no retry, error propagates.
  calls = stubFetch([() => errResponse(402)]);
  await assert.rejects(
    zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'thinking' }),
    /zhida HTTP 402/,
  );
  assert.deepStrictEqual(calls, [THINKING]);
  console.log('PASS 3: HTTP 402 not retried');

  // 4. thinking HTTP 429 (rate limit) -> no retry, error propagates.
  calls = stubFetch([() => errResponse(429)]);
  await assert.rejects(
    zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' }),
    /zhida HTTP 429/,
  );
  assert.deepStrictEqual(calls, [THINKING]);
  console.log('PASS 4: HTTP 429 not retried');

  // 5. fast requested and fails -> no second attempt.
  calls = stubFetch([() => { throw new Error('terminated'); }]);
  await assert.rejects(
    zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'fast' }),
    /terminated/,
  );
  assert.deepStrictEqual(calls, [FAST]);
  console.log('PASS 5: failing fast model not retried');

  // 6. thinking succeeds first try -> no retry, fallback false.
  calls = stubFetch([() => okResponse(COMPARE_JSON)]);
  out = await zhihu.zhidaCompare({ question: 'q', answers: ANSWERS, language: 'zh', model: 'thinking' });
  assert.deepStrictEqual(calls, [THINKING]);
  assert.strictEqual(out.model, THINKING);
  assert.strictEqual(out.fallback, false);
  console.log('PASS 6: first-try success, fallback false');

  // 7. thinking fails and fast also fails -> exactly one retry, error propagates.
  calls = stubFetch([
    () => { throw new Error('terminated'); },
    () => errResponse(502),
  ]);
  await assert.rejects(
    zhihu.zhidaForeignCompare({ question: 'q', language: 'zh', model: 'thinking' }),
    /zhida HTTP 502/,
  );
  assert.deepStrictEqual(calls, [THINKING, FAST]);
  console.log('PASS 7: double failure -> one retry only, error propagates');

  console.log('ALL 7 RETRY TESTS PASSED');
}

main().catch((e) => {
  console.error('FAIL:', e);
  process.exit(1);
});
