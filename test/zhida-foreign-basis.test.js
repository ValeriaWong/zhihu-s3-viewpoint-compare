// Regression test for the foreign-compare topic drift (lib/zhihu.js).
// The foreign-compare prompt used to hard-code the minors' capacity
// articles (PRC Civil Code Arts. 18/19/20/144/145, GK RF Arts.
// 26/27/28/172/175) as the legal basis for EVERY question, so a comparison
// picked for a different question (e.g. "signed yet void") still came back
// about minors. Expected: the prompt's legal basis comes only from the
// provisions passed in (retrieved for the picked question); with no
// provisions it says so generically instead of substituting another
// topic's articles. Stubs global.fetch; never touches the network, never
// uses a real secret.
// Run: node test/zhida-foreign-basis.test.js  (exit 0 = all pass)
'use strict';
const assert = require('node:assert');

process.env.ZHIHU_ACCESS_SECRET = 'test-only-fake-secret';
const zhihu = require('../lib/zhihu');

const FOREIGN_JSON = JSON.stringify({
  summary: 'ok summary', china: [{ text: 'c', provision: 'p', sources: [] }],
  russia: [{ ru: 'r', zh: 'z', provision: 'p', sources: [] }],
  common: [], differences: [],
});

const INVALIDITY_PROVISIONS = [
  { id: 'cn-144', law: '《中华人民共和国民法典》', article: '第一百四十四条', text: '无民事行为能力人实施的民事法律行为无效。', text_original: '' },
  { id: 'ru-172', law: '《俄罗斯联邦民法典》', article: '第 172 条', text: '', text_original: 'Сделка, совершенная несовершеннолетним, не достигшим четырнадцати лет, ничтожна.' },
];

// The hard-coded minors basis that must never appear in a prompt again.
const BANNED_PHRASES = [
  'minors 16+ living on their own labour income',
  'minors under 8 have no capacity',
  'emancipation: at 16',
  'Art. 18 (minors',
  'Art. 20 (minors',
  'Art. 27 (emancipation',
  'Art. 28 (minors aged 6-14',
];

function stubFetchCapture() {
  const prompts = [];
  global.fetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    prompts.push(body.messages[0].content);
    return {
      ok: true, status: 200,
      json: async () => ({ choices: [{ message: { content: FOREIGN_JSON, reasoning_content: '' } }] }),
    };
  };
  return prompts;
}

async function main() {
  // 1. Foreign compare for the "signed yet void" question, with invalidity
  // provisions passed in: the prompt must carry the question and the passed
  // provisions, and none of the hard-coded minors basis.
  let prompts = stubFetchCapture();
  let out = await zhihu.zhidaForeignCompare({
    question: '为什么合同已经签字,仍可能被认定无效?',
    language: 'zh', model: 'thinking', provisions: INVALIDITY_PROVISIONS,
  });
  assert.strictEqual(prompts.length, 1);
  const p1 = prompts[0];
  assert.ok(p1.includes('为什么合同已经签字,仍可能被认定无效?'), 'prompt carries the picked question');
  assert.ok(p1.includes('第一百四十四条'), 'prompt carries the passed Chinese provision');
  assert.ok(p1.includes('第 172 条'), 'prompt carries the passed Russian provision');
  for (const banned of BANNED_PHRASES) {
    assert.ok(!p1.includes(banned), `prompt must not contain hard-coded minors basis: ${banned}`);
  }
  assert.ok(p1.includes('pravo.gov.ru'), 'verified source list still present');
  assert.ok(p1.includes('BOTH Russian ("ru", the original language) and Chinese ("zh", the translation)'), 'bilingual ru/zh instruction still present');
  assert.strictEqual(out.summary, 'ok summary');
  console.log('PASS 1: foreign prompt follows the picked question + passed provisions, no hard-coded minors basis');

  // 2. Same question, no provisions at all: the prompt must fall back to a
  // generic basis, still with no hard-coded topic.
  prompts = stubFetchCapture();
  out = await zhihu.zhidaForeignCompare({
    question: '为什么合同已经签字,仍可能被认定无效?',
    language: 'zh', model: 'thinking', provisions: [],
  });
  assert.strictEqual(prompts.length, 1);
  const p2 = prompts[0];
  assert.ok(p2.includes('Base the comparison on the PRC Civil Code and the Russian Civil Code'),
    'empty provisions -> generic basis');
  for (const banned of BANNED_PHRASES) {
    assert.ok(!p2.includes(banned), `empty-provisions prompt must not contain hard-coded minors basis: ${banned}`);
  }
  assert.ok(p2.includes('pravo.gov.ru'), 'verified source list still present with empty provisions');
  console.log('PASS 2: empty provisions -> generic basis, no hard-coded topic');

  // 3. The sample minors question still gets its provisions through the
  // normal retrieved-provisions path (not a hard-coded prompt line).
  prompts = stubFetchCapture();
  const minorsProvisions = [
    { id: 'cn-18', law: '《中华人民共和国民法典》', article: '第十八条', text: '十六周岁以上的未成年人，以自己的劳动收入为主要生活来源的，视为完全民事行为能力人。', text_original: '' },
  ];
  out = await zhihu.zhidaForeignCompare({
    question: '未成年人签订的合同有效吗？',
    language: 'zh', model: 'thinking', provisions: minorsProvisions,
  });
  assert.strictEqual(prompts.length, 1);
  const p3 = prompts[0];
  assert.ok(p3.includes('第十八条'), 'minors question still grounded via passed provisions');
  assert.ok(p3.includes('未成年人签订的合同有效吗？'), 'prompt carries the minors question');
  for (const banned of BANNED_PHRASES) {
    assert.ok(!p3.includes(banned), `minors prompt must not contain hard-coded basis either: ${banned}`);
  }
  console.log('PASS 3: minors question grounded via passed provisions, not a hard-coded line');

  console.log('All zhida-foreign-basis tests passed.');
}

main().catch((e) => { console.error(e); process.exit(1); });
