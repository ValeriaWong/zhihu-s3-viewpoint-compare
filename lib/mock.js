// Mock data for demo mode (no Access Secret configured).
// Structurally identical to the real API shapes; content is demo-only.
// Every mock response is flagged mock: true by the server.
'use strict';

const SAMPLE_QUESTION_URL = 'https://www.zhihu.com/question/600000001';
const SAMPLE_QUESTION_TITLE = '未成年人签订的合同有效吗？';

function mockSearch(_query) {
  return {
    items: [
      {
        title: '未成年人签订的合同有效吗？',
        contentType: 'Answer',
        contentId: '900000001',
        contentText: '关键看年龄：不满 8 周岁是无民事行为能力人，合同无效；8 周岁以上是限制民事行为能力人，纯获利益或与其年龄、智力相适应的合同有效，其余合同效力待定，须法定代理人追认……',
        url: 'https://www.zhihu.com/question/600000001/answer/900000001',
        commentCount: 412,
        voteUpCount: 3284,
        authorName: '民法小讲堂',
        authorAvatar: '',
        authorBadge: '法律领域答主',
        editTime: 1763000000,
        authorityLevel: 3,
        rankingScore: 0.92,
      },
      {
        title: '民法典第 145 条：限制民事行为能力人的合同效力全解析',
        contentType: 'Article',
        contentId: '900000002',
        contentText: '本文逐句拆解民法典第 145 条：效力待定不是无效，追认、催告与撤销权的行使规则，以及相对人如何保护自己的交易安全……',
        url: 'https://www.zhihu.com/question/600000002',
        commentCount: 187,
        voteUpCount: 1521,
        authorName: '法言法语',
        authorAvatar: '',
        authorBadge: '法学博士',
        editTime: 1762500000,
        authorityLevel: 4,
        rankingScore: 0.88,
      },
      {
        title: '16 岁打工签劳动合同有效吗？',
        contentType: 'Answer',
        contentId: '900000003',
        contentText: '16 周岁以上不满 18 周岁，以自己的劳动收入为主要生活来源的，视为完全民事行为能力人，劳动合同原则上有效；但用人单位仍须遵守未成年工特殊保护规定……',
        url: 'https://www.zhihu.com/question/600000003/answer/900000003',
        commentCount: 96,
        voteUpCount: 986,
        authorName: '劳动法观察',
        authorAvatar: '',
        authorBadge: '',
        editTime: 1762000000,
        authorityLevel: 2,
        rankingScore: 0.81,
      },
      {
        title: '未成年人直播打赏的钱能追回吗？',
        contentType: 'Answer',
        contentId: '900000004',
        contentText: '打赏行为的效力同样按年龄分段判断；实践中追回的关键是举证：证明打赏人是未成年人、打赏金额与其年龄智力不相适应，以及法定代理人事后未追认……',
        url: 'https://www.zhihu.com/question/600000004/answer/900000004',
        commentCount: 523,
        voteUpCount: 2740,
        authorName: '民法小讲堂',
        authorAvatar: '',
        authorBadge: '法律领域答主',
        editTime: 1761500000,
        authorityLevel: 3,
        rankingScore: 0.85,
      },
    ],
    hasMore: false,
  };
}

function mockAnswers(_questionUrl) {
  return {
    items: [
      {
        contentType: 'Answer',
        contentToken: '900000001',
        url: 'https://www.zhihu.com/question/600000001/answer/900000001',
        summary: '按《民法典》第 145 条分段判断：不满 8 周岁是无民事行为能力人，合同无效；8 周岁以上是限制民事行为能力人，纯获利益或与其年龄、智力相适应的合同有效。',
        stance: 'affirmative',
      },
      {
        contentType: 'Answer',
        contentToken: '900000005',
        url: 'https://www.zhihu.com/question/600000001/answer/900000005',
        summary: '其余合同属于效力待定，不是当然无效；经法定代理人追认后有效，追认前相对人可以催告，法定代理人在一个月内未作表示的视为拒绝追认。',
        stance: 'conditional',
      },
      {
        contentType: 'Answer',
        contentToken: '900000006',
        url: 'https://www.zhihu.com/question/600000001/answer/900000006',
        summary: '不满 8 周岁的未成年人没有民事行为能力，签订的合同一律无效；法定代理人可以要求返还财产，恢复原状。',
        stance: 'negative',
      },
      {
        contentType: 'Answer',
        contentToken: '900000007',
        url: 'https://www.zhihu.com/question/600000001/answer/900000007',
        summary: '“效力待定”不等于“无效”：未经追认的合同在追认之前效力未定，善意相对人享有催告权和撤销权，撤销权行使后合同才确定不生效。',
        stance: 'nuanced',
      },
      {
        contentType: 'Answer',
        contentToken: '900000008',
        url: 'https://www.zhihu.com/question/600000001/answer/900000008',
        summary: '实务关键在举证：年龄证明、法定代理人是否书面追认、合同金额是否与未成年人年龄智力相适应；直播打赏等场景已有法院支持返还的判例。',
        stance: 'practical',
      },
    ],
    paging: { isEnd: true, nextOffset: null, totals: 5 },
  };
}

// Mock viewpoint synthesis, built from the mock answers' stances.
// Same JSON shape as the live zhida path. Sources are URLs.
const MOCK_COMPARISON = {
  zh: {
    summary: '五条回答都以《民法典》第 145 条为判断核心：未成年人合同的效力首先按年龄分段；分歧集中在“效力待定”与“无效”的边界、追认期限与相对人权利，以及实务中的举证责任。',
    consensus: [
      { text: '各方都以《民法典》第 145 条为共同判断依据，年龄是决定合同效力的第一道门槛。', sources: [0, 1, 2, 3, 4] },
      { text: '纯获利益的合同对未成年人始终有效，这一点没有分歧。', sources: [0] },
    ],
    divergence: [
      { text: '其余合同是“效力待定”还是“无效”：一方认为须法定代理人追认、追认前效力未定，另一方对不满 8 周岁坚持合同一律无效。', sources: [1, 2] },
      { text: '追认期限与相对人权利的边界：催告后一个月未表示视为拒绝追认，善意相对人在此期间享有撤销权。', sources: [1, 3] },
      { text: '实务举证责任与返还范围：年龄证明、书面追认证据、金额是否相适应，是法院支持返还的关键。', sources: [4] },
    ],
  },
  en: {
    summary: 'All five answers use Article 145 of the Civil Code as the core test: a minor\'s contract is first judged by age. The disagreements are about the boundary between "pending validity" and "invalid", the ratification deadline and the counterparty\'s rights, and the burden of proof in practice.',
    consensus: [
      { text: 'All sides use Article 145 of the Civil Code as the common test; age is the first threshold for a contract\'s validity.', sources: [0, 1, 2, 3, 4] },
      { text: 'Contracts that purely benefit the minor are always valid; there is no disagreement on this point.', sources: [0] },
    ],
    divergence: [
      { text: 'Whether other contracts are "pending validity" or "invalid": one side says they need a legal representative\'s ratification, while another insists contracts signed by children under 8 are void.', sources: [1, 2] },
      { text: 'The ratification deadline and the counterparty\'s rights: no reply within one month of notice counts as refusal, and a good-faith counterparty holds a right of revocation in the meantime.', sources: [1, 3] },
      { text: 'Burden of proof and scope of restitution in practice: age evidence, written ratification, and whether the amount fits the minor\'s age and intellect decide whether courts order refunds.', sources: [4] },
    ],
  },
  ru: {
    summary: 'Все пять ответов опираются на статью 145 Гражданского кодекса как на главный критерий: действительность договора несовершеннолетнего в первую очередь зависит от возраста. Разногласия касаются границы между «отложенной действительностью» и «недействительностью», срока подтверждения и прав контрагента, а также бремени доказывания на практике.',
    consensus: [
      { text: 'Все стороны используют статью 145 Гражданского кодекса как общий критерий; возраст — первый порог действительности договора.', sources: [0, 1, 2, 3, 4] },
      { text: 'Договоры, которые только выгодны несовершеннолетнему, всегда действительны; по этому пункту разногласий нет.', sources: [0] },
    ],
    divergence: [
      { text: 'Являются ли остальные договоры «отложенно действительными» или «недействительными»: одна сторона требует подтверждения законным представителем, другая настаивает, что договоры детей младше 8 лет недействительны.', sources: [1, 2] },
      { text: 'Срок подтверждения и права контрагента: отсутствие ответа в течение месяца после уведомления считается отказом, а добросовестный контрагент в это время имеет право на отказ от договора.', sources: [1, 3] },
      { text: 'Бремя доказывания и объём возврата на практике: подтверждение возраста, письменное согласие представителя и соответствие суммы возрасту и интеллекту решают, вернёт ли суд деньги.', sources: [4] },
    ],
  },
};

function mockCompare(answers, language) {
  const lang = MOCK_COMPARISON[language] ? language : 'zh';
  const tpl = MOCK_COMPARISON[lang];
  const urls = (answers || []).map((a) => a.url || '');
  const resolve = (indices) => indices.map((i) => urls[i]).filter(Boolean);
  return {
    summary: tpl.summary,
    consensus: tpl.consensus.map((c) => ({ text: c.text, sources: resolve(c.sources) })),
    divergence: tpl.divergence.map((d) => ({ text: d.text, sources: resolve(d.sources) })),
    model: 'mock',
  };
}

function mockQuota() {
  const item = (id, total, used) => ({ APIID: id, TotalQuota: total, TotalUsed: used, RemainingQuota: total - used });
  return {
    items: [
      item('global_search', 5000, 4),
      item('zhihu_search', 10000, 12),
      item('hot_list', 100, 2),
      item('question_answers', 100, 3),
      item('user_data', 100, 0),
      item('creator', 100, 0),
      item('zhida_openai', 200000, 1500),
      item('knowledge', 500, 0),
      item('tools', 100, 0),
    ],
  };
}

// ---- foreign-law comparison (China vs Russia) ----
// Sources: only the verified-open sources from docs/foreign-law-sources.md.
// No ascertainment center is linked as a data source and none is claimed
// to be connected: centers provide commissioned (paid) services only.
const ZH_ANS_1 = 'https://www.zhihu.com/question/600000001/answer/900000001';
const ZH_ANS_5 = 'https://www.zhihu.com/question/600000001/answer/900000005';
const ZH_ANS_6 = 'https://www.zhihu.com/question/600000001/answer/900000006';
const ZH_ANS_16 = 'https://www.zhihu.com/question/600000003/answer/900000003';
const EMBASSY_GARDEN = 'http://ru.china-embassy.gov.cn/zfhz_0/elsflyd_142851/';
const PRAVO_CIVIL = 'http://pravo.gov.ru/proxy/ips/?docbody=&nd=102033239';
const RULEMAP_RU = 'https://qhsk.sz.gov.cn/qhbr/nation/list/5';
const MOFCOM_GUIDE = 'https://fec.mofcom.gov.cn/channel/gbdqzn.shtml';

const FOREIGN_SOURCES = [
  { label: '中国驻俄罗斯大使馆“俄罗斯法律园地”（民法典中文译文，2018-06-03 版）', url: EMBASSY_GARDEN },
  { label: '俄罗斯联邦民法典（俄文原文，pravo.gov.ru）', url: PRAVO_CIVIL },
  { label: '“一带一路”法治地图 · 俄罗斯', url: RULEMAP_RU },
  { label: '商务部《对外投资合作国别（地区）指南·俄罗斯》（背景）', url: MOFCOM_GUIDE },
];

const FOREIGN_DISCLAIMER = {
  zh: 'AI 生成，仅供参考，以官方文本为准。俄文译文依据中国驻俄罗斯大使馆“俄罗斯法律园地”2018 年 6 月 3 日版民法典译文；现行有效版本请以 pravo.gov.ru 俄文原文为准。',
  en: 'AI-generated, for reference only; the official texts prevail. The Russian translation follows the 3 June 2018 edition of the Civil Code translation in the “Russian Law Garden” of the Chinese Embassy in Russia; for the currently effective version, consult the Russian original on pravo.gov.ru.',
  ru: 'Создано ИИ, только для справки; официальные тексты имеют приоритет. Перевод основан на издании перевода Гражданского кодекса от 3 июня 2018 года в «Саду российского права» Посольства Китая в России; действующую редакцию проверяйте по русскому оригиналу на pravo.gov.ru.',
};

const FOREIGN_SAMPLE_PREFIX = {
  zh: '示例内容 · ',
  en: 'Sample content · ',
  ru: 'Пример · ',
};

function foreignDisclaimer(language, sample) {
  const lang = FOREIGN_DISCLAIMER[language] ? language : 'zh';
  return (sample ? FOREIGN_SAMPLE_PREFIX[lang] : '') + FOREIGN_DISCLAIMER[lang];
}

// Static sample comparison for the sample question only (minors' contracts).
// Clearly labeled as a sample, never presented as live data.
const MOCK_FOREIGN = {
  zh: {
    summary: '中俄两国都对未成年人合同设限，但年龄分段与效力机制不同：中国以 8 周岁划线，采用“效力待定 + 追认”；俄罗斯以 14 周岁划线：14 周岁以下交易无效，14–18 周岁须书面同意、否则可由法院确认无效。',
    note: '本示例仅针对示例问题“未成年人签订的合同有效吗？”；其他问题请接通真实数据后生成对照。',
    china: [
      { text: '不满 8 周岁的未成年人为无民事行为能力人，其签订的合同无效。', provision: '《中华人民共和国民法典》第 20 条、第 144 条', sources: [ZH_ANS_6] },
      { text: '8 周岁以上未成年人为限制民事行为能力人：纯获利益或与其年龄、智力相适应的合同有效；其余合同经法定代理人同意或者追认后有效，追认前效力待定。', provision: '《中华人民共和国民法典》第 19 条、第 145 条', sources: [ZH_ANS_1, ZH_ANS_5] },
      { text: '16 周岁以上未成年人以自己的劳动收入为主要生活来源的，视为完全民事行为能力人，其签订的合同原则上有效。', provision: '《中华人民共和国民法典》第 18 条', sources: [ZH_ANS_16] },
    ],
    russia: [
      { text: '6 至 14 周岁的未成年人可独立订立日常小额交易等法律允许的交易，不满 6 周岁的交易由法定代理人代为订立；超出允许范围的交易无效，适用双向返还，但法院可应法定代理人请求确认其有效（如对未成年人有利）。', provision: '《俄罗斯联邦民法典》第 28 条、第 172 条', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: '14 至 18 周岁未成年人订立合同，须经法定代理人书面同意（事后书面追认亦可使合同有效）；未经同意的合同，经法定代理人请求可由法院确认无效。', provision: '《俄罗斯联邦民法典》第 26 条、第 175 条', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: '14 至 18 周岁未成年人可独立处分自己的劳动报酬、奖学金，行使知识产权，向银行存款，订立日常小额交易；年满 16 周岁且以劳动合同工作或经同意从事经营活动的，可经监护机关（父母同意）或法院决定取得完全行为能力（解放）。', provision: '《俄罗斯联邦民法典》第 26 条、第 27 条', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
    ],
    common: [
      { text: '两国都以年龄分段保护未成年人：低龄未成年人的合同原则上无效或受限，须法定代理人参与。', sources: [ZH_ANS_6, EMBASSY_GARDEN] },
      { text: '两国都允许未成年人独立订立日常小额交易和纯获利益的合同。', sources: [ZH_ANS_1, EMBASSY_GARDEN] },
    ],
    differences: [
      { text: '中国用“效力待定 + 追认”处理 8–18 周岁未成年人的其余合同；俄罗斯用“须书面同意，否则可撤销”处理 14–18 周岁未成年人的合同，制度逻辑不同。', sources: [ZH_ANS_5, EMBASSY_GARDEN] },
      { text: '年龄分段不同：中国以 8 周岁和 18 周岁为界；俄罗斯以 14 周岁和 18 周岁为界；中国 16 周岁以劳动收入为主要生活来源者视为完全民事行为能力人，俄罗斯则须经 16 周岁“解放”程序（工作或经营活动 + 监护机关或法院决定）。', sources: [ZH_ANS_16, EMBASSY_GARDEN] },
    ],
  },
  en: {
    summary: 'China and Russia both restrict minors’ contracts, but the age bands and validity mechanisms differ: China draws the line at 8 with “pending validity + ratification”; Russia draws it at 14 — transactions under 14 are void, and for ages 14–18 written consent is required, otherwise a court may declare the contract void.',
    note: 'This sample covers only the sample question “Are contracts signed by minors valid?”; for other questions, connect live data to generate a comparison.',
    china: [
      { text: 'Minors under 8 have no civil capacity; contracts they sign are void.', provision: 'Civil Code of the PRC, Arts. 20, 144', sources: [ZH_ANS_6] },
      { text: 'Minors aged 8 and above have restricted capacity: contracts that purely benefit them or suit their age and intellect are valid; other contracts take effect only with a legal representative’s consent or ratification, and are pending validity until then.', provision: 'Civil Code of the PRC, Arts. 19, 145', sources: [ZH_ANS_1, ZH_ANS_5] },
      { text: 'Minors aged 16 and above whose own labour income is their main source of livelihood are deemed to have full civil capacity, and their contracts are generally valid.', provision: 'Civil Code of the PRC, Art. 18', sources: [ZH_ANS_16] },
    ],
    russia: [
      { text: 'Minors aged 6 to 14 may independently conclude small everyday transactions and other transactions the law allows (for children under 6, transactions are concluded by legal representatives); other transactions are void, with bilateral restitution — but a court may declare such a transaction valid at a representative’s request if it benefits the minor.', provision: 'Civil Code of the Russian Federation, Arts. 28, 172', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: 'Minors aged 14 to 18 need written consent from a legal representative to conclude a contract (subsequent written approval also validates it); without it, the contract may be declared void by a court at the representative’s request.', provision: 'Civil Code of the Russian Federation, Arts. 26, 175', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: 'Minors aged 14 to 18 may independently dispose of their earnings and scholarships, exercise intellectual-property rights, make bank deposits, and conclude small everyday transactions; at 16, if working under a labour contract or engaged in entrepreneurial activity with consent, they may be declared fully capable (emancipation) by the guardianship authority or a court.', provision: 'Civil Code of the Russian Federation, Arts. 26, 27', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
    ],
    common: [
      { text: 'Both countries protect minors by age bands: contracts of younger minors are generally void or restricted and require a legal representative.', sources: [ZH_ANS_6, EMBASSY_GARDEN] },
      { text: 'Both allow minors to conclude small everyday transactions and contracts that purely benefit them on their own.', sources: [ZH_ANS_1, EMBASSY_GARDEN] },
    ],
    differences: [
      { text: 'China handles other contracts of minors aged 8–18 with “pending validity + ratification”; Russia handles contracts of minors aged 14–18 with “written consent, otherwise voidable” — a different mechanism.', sources: [ZH_ANS_5, EMBASSY_GARDEN] },
      { text: 'The age bands differ: China uses 8 and 18; Russia uses 14 and 18. China deems 16-year-olds living on their own labour income fully capable; Russia requires the emancipation procedure at 16 (work or entrepreneurial activity plus a guardianship-authority or court decision).', sources: [ZH_ANS_16, EMBASSY_GARDEN] },
    ],
  },
  ru: {
    summary: 'Китай и Россия ограничивают договоры несовершеннолетних, но возрастные пороги и механизмы действительности различаются: в Китае граница — 8 лет, «отложенная действительность + подтверждение»; в России — 14 лет: сделки младше 14 лет ничтожны, а от 14 до 18 лет требуется письменное согласие, иначе суд может признать договор недействительным.',
    note: 'Этот пример относится только к образцу вопроса «Действителен ли договор, подписанный несовершеннолетним?»; для других вопросов подключите реальные данные.',
    china: [
      { text: 'Несовершеннолетние младше 8 лет недееспособны; подписанные ими договоры недействительны.', provision: 'Гражданский кодекс КНР, ст. 20, 144', sources: [ZH_ANS_6] },
      { text: 'Несовершеннолетние от 8 лет ограниченно дееспособны: договоры, которые только выгодны им или соответствуют их возрасту и интеллекту, действительны; остальные вступают в силу с согласия или подтверждения законного представителя, а до этого их действительность отложена.', provision: 'Гражданский кодекс КНР, ст. 19, 145', sources: [ZH_ANS_1, ZH_ANS_5] },
      { text: 'Несовершеннолетние от 16 лет, чей трудовой доход является основным источником средств к существованию, считаются полностью дееспособными, и их договоры, как правило, действительны.', provision: 'Гражданский кодекс КНР, ст. 18', sources: [ZH_ANS_16] },
    ],
    russia: [
      { text: 'Несовершеннолетние от 6 до 14 лет могут самостоятельно совершать мелкие бытовые сделки и другие сделки, разрешённые законом (за детей младше 6 лет сделки совершают законные представители); остальные сделки ничтожны, с двусторонней реституцией, но суд может по требованию представителя признать такую сделку действительной, если она совершена к выгоде несовершеннолетнего.', provision: 'Гражданский кодекс РФ, ст. 28, 172', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: 'Несовершеннолетним от 14 до 18 лет для заключения договора требуется письменное согласие законного представителя (действительно также последующее письменное одобрение); без него договор может быть признан недействительным судом по требованию представителя.', provision: 'Гражданский кодекс РФ, ст. 26, 175', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
      { text: 'Несовершеннолетние от 14 до 18 лет могут самостоятельно распоряжаться своим заработком и стипендией, осуществлять права интеллектуальной собственности, вносить вклады в кредитные организации и совершать мелкие бытовые сделки; с 16 лет, если они работают по трудовому договору или с согласия занимаются предпринимательской деятельностью, они могут быть объявлены полностью дееспособными (эмансипация) по решению органа опеки и попечительства или суда.', provision: 'Гражданский кодекс РФ, ст. 26, 27', sources: [EMBASSY_GARDEN, PRAVO_CIVIL] },
    ],
    common: [
      { text: 'Обе страны защищают несовершеннолетних по возрастным группам: договоры младших несовершеннолетних, как правило, недействительны или ограничены и требуют участия законного представителя.', sources: [ZH_ANS_6, EMBASSY_GARDEN] },
      { text: 'Обе страны разрешают несовершеннолетним самостоятельно совершать мелкие бытовые сделки и договоры, которые только выгодны им.', sources: [ZH_ANS_1, EMBASSY_GARDEN] },
    ],
    differences: [
      { text: 'В Китае остальные договоры несовершеннолетних 8–18 лет регулируются механизмом «отложенная действительность + подтверждение»; в России договоры несовершеннолетних 14–18 лет — механизмом «письменное согласие, иначе оспоримость». Логика различается.', sources: [ZH_ANS_5, EMBASSY_GARDEN] },
      { text: 'Возрастные пороги различаются: в Китае — 8 и 18 лет, в России — 14 и 18 лет. В Китае 16-летние, живущие на свой трудовой доход, считаются полностью дееспособными; в России с 16 лет требуется процедура эмансипации (работа или предпринимательская деятельность плюс решение органа опеки и попечительства или суда).', sources: [ZH_ANS_16, EMBASSY_GARDEN] },
    ],
  },
};

// Bilingual Russian-law points: each russia item carries the same point in
// Russian ("ru", the original) and Chinese ("zh", the translation); the
// frontend renders per the 原文/译文 toggle. The Chinese texts are the zh
// version's and the Russian texts the ru version's; the en version reuses
// the same ru/zh pair so the toggle works in every language.
(function () {
  const zhRu = MOCK_FOREIGN.zh.russia.map((it) => it.text);
  const ruRu = MOCK_FOREIGN.ru.russia.map((it) => it.text);
  for (const lang of ['zh', 'en', 'ru']) {
    MOCK_FOREIGN[lang].russia.forEach((it, i) => {
      it.ru = ruRu[i] || it.text;
      it.zh = zhRu[i] || it.text;
    });
  }
})();

function mockForeignCompare(language) {
  const lang = MOCK_FOREIGN[language] ? language : 'zh';
  const tpl = MOCK_FOREIGN[lang];
  return {
    language: lang,
    appliesTo: { url: SAMPLE_QUESTION_URL, title: SAMPLE_QUESTION_TITLE },
    summary: tpl.summary,
    disclaimer: foreignDisclaimer(lang, true),
    note: tpl.note,
    china: tpl.china,
    russia: tpl.russia,
    common: tpl.common,
    differences: tpl.differences,
    sources: FOREIGN_SOURCES,
  };
}

module.exports = {
  SAMPLE_QUESTION_URL,
  SAMPLE_QUESTION_TITLE,
  mockSearch,
  mockAnswers,
  mockCompare,
  mockQuota,
  mockForeignCompare,
  foreignDisclaimer,
  FOREIGN_SOURCES,
};
