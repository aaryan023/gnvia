/**
 * gnvia Core Model v3.0 — Text-First, Docs-Aware, Trilingual & Self-Learning Engine
 * - 100% browser-side, zero API keys, zero visual overlays on host UI
 * - Phonetic & Indian spelling/typo normalization (kese->kaise, kahan->kaha, invoic->invoice)
 * - Rich spatial text-based guides: location, element type & label, action, and expected outcome
 * - Docs-Aware Knowledge Fusion (Markdown / llms.txt / inline docs + live DOM controls)
 * - SelfLearner integration (learned synonyms, reformulation affinity boosts, negative feedback filtering)
 */

const PHONETIC_MAP = {
  // Hinglish spelling & phonetic variants
  kahan: 'kaha',
  kha: 'kaha',
  khan: 'kaha',
  kidhar: 'kaha',
  kese: 'kaise',
  kaese: 'kaise',
  kaisa: 'kaise',
  kaisy: 'kaise',
  batayou: 'batao',
  btao: 'batao',
  bataiye: 'batao',
  btaiye: 'batao',
  bataiyea: 'batao',
  bnaye: 'banaye',
  banae: 'banaye',
  banayein: 'banaye',
  banau: 'banaye',
  bnao: 'banaye',
  nikaale: 'nikale',
  nikalne: 'nikale',
  nikal: 'nikale',
  dkhao: 'dikhao',
  dikhaoo: 'dikhao',
  dikhaiye: 'dikhao',
  chahie: 'chahiye',
  chaiye: 'chahiye',
  chhiye: 'chahiye',
  mujko: 'mujhe',
  mjhe: 'mujhe',
  krna: 'karna',
  kre: 'kare',
  karein: 'kare',
  krne: 'karna',
  kro: 'karo',
  nhi: 'nahi',
  ni: 'nahi',
  rha: 'raha',
  rhi: 'rahi',
  dikat: 'dikkat',
  samjh: 'samajh',
  smjh: 'samajh',
  madd: 'madad',
  hisaab: 'hisaab',
  hisab: 'hisaab',
  khata: 'khata',
  khatabook: 'khata',
  pese: 'paise',
  paisa: 'paise',
  // Common English SaaS typos
  invoic: 'invoice',
  invoce: 'invoice',
  invioce: 'invoice',
  pament: 'payment',
  paymnt: 'payment',
  paymet: 'payment',
  seting: 'settings',
  setting: 'settings',
  settng: 'settings',
  setings: 'settings',
  downlod: 'download',
  dwnload: 'download',
  downlaod: 'download',
  apointment: 'appointment',
  appoinment: 'appointment',
  pricng: 'pricing',
  prise: 'pricing',
  registr: 'register',
  regester: 'register',
  pasword: 'password',
  passwrd: 'password',
  dashbord: 'dashboard',
  deshboard: 'dashboard',
  upgarde: 'upgrade',
  contct: 'contact',
  suport: 'support',
  logn: 'login',
  signp: 'signup',
  exprot: 'export',
  reprt: 'report',
  inventry: 'inventory',
  stck: 'stock',
  trail: 'trial',
  triel: 'trial',
  discont: 'discount',
  featur: 'feature',
  featurs: 'features',
  shukriya: 'shukriya',
  dhanyawad: 'dhanyawad',
  namaskar: 'namaste',
};

const GREETING_PATTERNS = /^(?:hi|hii+|hello|hey+|helo|namaste|namaskar|good\s*(?:morning|afternoon|evening)|salam|hola|नमस्ते|नमस्कार|हेलो|हाय)[!.\s?]*$/i;
const THANKS_PATTERNS = /^(?:thanks|thank\s*you|thx|ty|shukriya|dhanyawad|bohot\s*shukriya|bahut\s*accha|great|awesome|nice|perfect|धन्यवाद|शुक्रिया)[!.\s?]*$/i;
const IDENTITY_PATTERNS = /(?:who are you|what are you|what can you do|tum kaun ho|aap kaun ho|kaun ho tum|kya kar sakte ho|आप कौन हैं|तुम क्या कर सकते हो)/i;

const STOP_WORDS = new Set([
  // English stop words
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it', 'its', 'this', 'that',
  'how', 'do', 'does', 'did', 'can', 'could', 'would', 'should', 'will',
  'where', 'when', 'why', 'what', 'which', 'who', 'to', 'of', 'in', 'on',
  'at', 'for', 'from', 'with', 'about', 'into', 'by', 'as', 'or', 'and',
  'then', 'after', 'please', 'tell', 'show', 'find', 'want', 'need', 'like',
  'get', 'go', 'page', 'site', 'website', 'here', 'there', 'button', 'link',
  'section', 'not', 'working',
  // Hinglish filler words
  'kaise', 'kaha', 'karo', 'karna', 'kare', 'karen', 'karu', 'karke',
  'hai', 'hain', 'mein', 'me', 'ko', 'ka', 'ki', 'ke', 'mujhe', 'batao',
  'dikhao', 'chahiye', 'banaye', 'bana', 'kar', 'khole', 'kitna', 'kitni',
  'kya', 'kyu', 'wala', 'wali', 'ho', 'ye', 'yeh', 'par', 'pe', 'se',
  'iska', 'iske', 'aur', 'phir', 'fir', 'baad', 'nahi', 'raha', 'rahi',
  'abhi', 'bhi', 'aa', 'gaya', 'lagaye', 'laga', 'lagana',
  // Hindi Devanagari filler words
  'कैसे', 'करें', 'करना', 'करके', 'कहाँ', 'कहां', 'है', 'हैं', 'में', 'को', 'का',
  'की', 'के', 'मुझे', 'बताओ', 'बताएं', 'दिखाओ', 'दिखाएं', 'चाहिए',
  'कितना', 'कितनी', 'क्या', 'क्यों', 'यह', 'ये', 'पर', 'से', 'और', 'पेज',
  'फिर', 'बाद', 'नहीं', 'रहा', 'रही', 'बना', 'बनाकर', 'आ', 'लगाएं',
]);

const HINGLISH_MARKERS = new Set([
  'kaise', 'kaha', 'karo', 'karna', 'kare', 'karen', 'karu', 'karke',
  'hai', 'hain', 'mujhe', 'batao', 'dikhao', 'chahiye', 'banaye', 'bana', 'khole',
  'kitna', 'kitni', 'kya', 'kyu', 'wala', 'wali', 'madad', 'paise',
  'kharidna', 'andar', 'jaye', 'baat', 'karni', 'apna', 'apni',
  'aur', 'phir', 'fir', 'nahi', 'raha', 'rahi', 'dikkat', 'samajh', 'hisaab',
  'khata', 'baaki', 'bakaya', 'maal', 'jode', 'jodein', 'nikale', 'naya', 'lagaye',
  'shukriya', 'dhanyawad', 'namaste', 'farq', 'fark', 'isme', 'usko', 'uska', 'bhi',
]);

const SYNONYM_GROUPS = [
  {
    intent: 'billing',
    terms: [
      'invoice', 'bill', 'gst', 'tax', 'receipt', 'pdf', 'print', 'challan', 'quotation',
      'bill kaise banaye', 'gst invoice', 'bill download', 'generate bill', 'tax invoice',
      'बिल', 'रसीद', 'जीएसटी', 'इनवॉइस', 'चालान',
    ],
  },
  {
    intent: 'create',
    terms: [
      'add', 'create', 'new', 'patient', 'customer', 'client', 'lead', 'entry',
      'naya jodein', 'naya add', 'add kaise kare', 'naya', 'jodein', 'jode',
      'नया जोड़ें', 'जोड़ें', 'नया',
    ],
  },
  {
    intent: 'team',
    terms: [
      'staff', 'team', 'member', 'user', 'employee', 'role', 'permission', 'access', 'invite',
      'staff add', 'team kaise jode', 'change role',
      'स्टाफ', 'कर्मचारी', 'टीम', 'रोल',
    ],
  },
  {
    intent: 'reports',
    terms: [
      'report', 'export', 'csv', 'excel', 'download', 'analytics', 'summary', 'statement', 'ledger',
      'hisaab', 'khata', 'report kaise nikale', 'nikale',
      'रिपोर्ट', 'हिसाब', 'डाउनलोड', 'खाता',
    ],
  },
  {
    intent: 'inventory',
    terms: [
      'stock', 'inventory', 'item', 'product', 'sku', 'warehouse', 'quantity',
      'maal', 'stock update',
      'स्टॉक', 'सामान',
    ],
  },
  {
    intent: 'payments',
    terms: [
      'payment', 'pay', 'upi', 'refund', 'pending', 'due', 'dues', 'payout', 'wallet',
      'baaki', 'bakaya', 'payment fail',
      'पेमेंट', 'बकाया', 'रिफंड',
    ],
  },
  {
    intent: 'signup',
    terms: [
      'signup', 'sign up', 'register', 'join', 'create account', 'get started', 'start building', 'onboard',
      'account banaye', 'naya account', 'register kaise kare', 'id banaye',
      'खाता बनाएं', 'साइन अप', 'रजिस्टर', 'नया अकाउंट', 'अकाउंट बनाएं', 'खाता',
    ],
  },
  {
    intent: 'login',
    terms: [
      'login', 'log in', 'signin', 'sign in', 'auth', 'authenticate', 'member',
      'login kaise kare', 'andar jaye',
      'लॉगिन', 'साइन इन', 'लॉग इन',
    ],
  },
  {
    intent: 'pricing',
    terms: [
      'price', 'pricing', 'cost', 'plan', 'plans', 'fee', 'fees', 'charges', 'rate', 'billing', 'upgrade', 'pro', 'enterprise', 'monthly', 'annual', 'free',
      'kitna paisa', 'price kya hai', 'rate batao', 'fees kitni hai', 'paise',
      'कीमत', 'फीस', 'चार्ज', 'प्लान', 'रेट', 'पैसे', 'मूल्य', 'अपग्रेड',
    ],
  },
  {
    intent: 'book',
    terms: [
      'book', 'appointment', 'schedule', 'buy', 'order', 'cart', 'checkout', 'purchase', 'slot', 'select',
      'book kaise kare', 'appointment chahiye', 'order karna hai', 'kharidna hai',
      'बुक करें', 'अपॉइंटमेंट', 'ऑर्डर', 'खरीदें', 'बुक', 'खरीदना',
    ],
  },
  {
    intent: 'contact',
    terms: [
      'contact', 'support', 'help', 'call', 'whatsapp', 'phone', 'number', 'address', 'location', 'message', 'talk', 'demo', 'sales',
      'office', 'clinic', 'store', 'branch',
      'baat karni hai', 'number chahiye', 'madad', 'address kaha hai', 'office kaha hai', 'location kaha hai',
      'संपर्क', 'मदद', 'सहायता', 'नंबर', 'पता', 'कॉल', 'संदेश',
    ],
  },
  {
    intent: 'services',
    terms: [
      'services', 'features', 'about', 'doctors', 'treatment', 'products', 'documentation', 'docs',
      'kya kya hai', 'service dikhao', 'features dikhao',
      'सुविधाएं', 'सेवाएं', 'फीचर्स', 'जानकारी',
    ],
  },
  {
    intent: 'settings',
    terms: [
      'settings', 'config', 'configuration', 'profile', 'dashboard', 'password', 'notification', 'api', 'webhook', 'whatsapp', 'integration',
      'project', 'region', 'autoscaling', 'auto-scaling', 'save',
      'setting kaha hai', 'settings kaha hai', 'rls', 'policy', 'security',
      'सेटिंग', 'सेटिंग्स', 'प्रोफाइल', 'डैशबोर्ड',
    ],
  },
];

const TROUBLESHOOT_TRIGGERS = [
  'nahi ho raha', 'nahi ho rahi', 'samajh nahi', 'dikkat', 'error', 'fail', 'failed',
  'not working', 'stuck', 'confused', 'problem', 'issue', 'broken', 'trouble', "can't", 'cannot', 'unable',
  'kaam nahi', 'kuch nahi',
  'समस्या', 'एरर', 'समझ नहीं', 'काम नहीं', 'दिक्कत', 'फेल',
];

const OVERVIEW_TRIGGERS = [
  'what is this page',
  'what is this site',
  'what is this website',
  'what can i do',
  'overview',
  'summarize',
  'summary',
  'explain this page',
  'help me',
  'help',
  'ye page kya hai',
  'kya hai ye',
  'page ke baare mein',
  'samjhao',
  'यह पेज क्या है',
  'पेज के बारे में',
  'सहायता',
  'मदद करें',
];

const UI_STRINGS = {
  en: {
    noMatchSuggestions: 'I could not find one exact button for that, so here are the closest places on this page to start:',
    troubleshootReply: 'It looks like something is blocking you — try these options or reach support directly:',
    singleSummary: (label, location) => `You can head straight to **${label}** in the **${location}** — clicking it opens what you need.`,
    multiFormSummary: (heading, count) => `Here is how to complete **${heading}** cleanly in ${count} quick steps:`,
    multiActionSummary: (count, label) => `Start with **${label}** and follow these ${count} steps in order:`,
    chainSummary: (count) => `Here are the ${count} steps in sequence to finish your request:`,
    docsSummary: (title) => `Based on **${title}**, follow these steps:`,
    stillStuckLabel: 'Still stuck?',
    stuckReply: 'Here are alternative actions and support paths available on this page:',
    helpfulLabel: 'Helpful',
    notClearLabel: 'Not clear',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    notClearReply: 'Got it — I saved your feedback and adjusted suggestions. Try one of these options instead:',
    overviewReply: (title, h1Part, count, navPart) =>
      `You are on **${title}**${h1Part} with ${count} interactive controls available.${navPart} Pick any quick topic below to get started.`,
  },
  hinglish: {
    noMatchSuggestions: 'Iska exact single button nahi mila, par aap inme se sabse close option try kar sakte hain:',
    troubleshootReply: 'Lagta hai koi dikkat aa rahi hai — solution ke liye yeh options ya support check karein:',
    singleSummary: (label, location) => `**${location}** mein **${label}** par click karein — seedhe yahi se aap apna kaam kar sakte hain.`,
    multiFormSummary: (heading, count) => `**${heading}** poora karne ke liye yeh ${count} aasan steps follow karein:`,
    multiActionSummary: (count, label) => `**${label}** se shuru karke yeh ${count} steps follow karein:`,
    chainSummary: (count) => `Apna kaam poora karne ke liye yeh ${count} steps sequence mein follow karein:`,
    docsSummary: (title) => `**${title}** guide ke hisaab se yeh steps follow karein:`,
    stillStuckLabel: 'Still stuck?',
    stuckReply: 'Aap inme se koi dusra option ya direct support try kar sakte hain:',
    helpfulLabel: 'Helpful',
    notClearLabel: 'Not clear',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    notClearReply: 'Samajh gaya — maine feedback note kar liya hai. Ab yeh dusre options try karein:',
    overviewReply: (title, h1Part, count, navPart) =>
      `Aap abhi **${title}**${h1Part} par hain (${count} interactive controls available).${navPart} Guide ke liye niche koi topic chunein.`,
  },
  hi: {
    noMatchSuggestions: 'सटीक मिलान नहीं मिला, लेकिन आप इस पेज पर नीचे दिए गए सबसे उपयुक्त विकल्प आज़मा सकते हैं:',
    troubleshootReply: 'लगता है कोई समस्या आ रही है — समाधान के लिए नीचे दिए गए विकल्प या सहायता देखें:',
    singleSummary: (label, location) => `**${location}** में **${label}** पर क्लिक करें — यहीं से आपका कार्य सीधे पूरा हो जाएगा।`,
    multiFormSummary: (heading, count) => `**${heading}** पूरा करने के लिए यह ${count}-चरणीय प्रक्रिया अपनाएं:`,
    multiActionSummary: (count, label) => `**${label}** से शुरू करते हुए ये ${count} आसान स्टेप्स क्रम से फॉलो करें:`,
    chainSummary: (count) => `अपना कार्य पूरा करने के लिए नीचे दिए गए ${count} स्टेप्स क्रम से करें:`,
    docsSummary: (title) => `**${title}** गाइड के अनुसार यह प्रक्रिया अपनाएं:`,
    stillStuckLabel: 'अभी भी समस्या है?',
    stuckReply: 'आप नीचे दिए गए वैकल्पिक बटन या सहायता विकल्प आज़मा सकते हैं:',
    helpfulLabel: 'मददगार',
    notClearLabel: 'स्पष्ट नहीं',
    copyLabel: 'कॉपी करें',
    copiedLabel: 'कॉपी हो गया',
    notClearReply: 'धन्यवाद — मैंने यह फीडबैक सेव कर लिया है। कृपया नीचे दिए गए वैकल्पिक सुझाव आज़माएं:',
    overviewReply: (title, h1Part, count, navPart) =>
      `आप अभी **${title}**${h1Part} देख रहे हैं (${count} इंटरैक्टिव विकल्प उपलब्ध हैं)।${navPart} मार्गदर्शन के लिए नीचे किसी विषय पर क्लिक करें।`,
  },
};

export class LocalEngine {
  /**
   * @param {Object} [deps]
   * @param {import('./docsEngine.js').DocsEngine} [deps.docsEngine]
   * @param {import('./selfLearner.js').SelfLearner} [deps.selfLearner]
   */
  constructor({ docsEngine = null, selfLearner = null } = {}) {
    this.docsEngine = docsEngine;
    this.selfLearner = selfLearner;
  }

  /**
   * Normalizes phonetic Indian spelling variants & common English typos
   */
  normalizePhonetic(word) {
    if (!word) return '';
    return PHONETIC_MAP[word] || word;
  }

  /**
   * Detects query language: 'hi' (Devanagari), 'hinglish' (Romanized Hindi), or 'en' (English)
   */
  detectLanguage(query = '') {
    const str = String(query || '').trim();
    if (!str) return 'en';

    if (/[\u0900-\u097F]/.test(str)) {
      return 'hi';
    }

    const words = str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => this.normalizePhonetic(w));

    if (words.some((w) => HINGLISH_MARKERS.has(w))) {
      return 'hinglish';
    }

    return 'en';
  }

  /**
   * Normalizes text into clean lowercase tokens preserving Devanagari characters
   * and applying phonetic/typo normalization.
   */
  tokenize(text, removeStopWords = true) {
    if (!text) return [];
    const normalized = String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097F\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!normalized) return [];
    const words = normalized.split(' ').map((w) => this.normalizePhonetic(w));
    if (!removeStopWords) return words;
    return words.filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  }

  /**
   * Computes normalized Levenshtein similarity between two words (0..1)
   */
  similarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (/[\u0900-\u097F]/.test(a) !== /[\u0900-\u097F]/.test(b)) return 0;

    const lenA = a.length;
    const lenB = b.length;
    if (Math.abs(lenA - lenB) > 3 && !b.includes(a) && !a.includes(b)) return 0;

    const dp = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
    for (let i = 0; i <= lenA; i++) dp[i][0] = i;
    for (let j = 0; j <= lenB; j++) dp[0][j] = j;

    for (let i = 1; i <= lenA; i++) {
      for (let j = 1; j <= lenB; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }

    const dist = dp[lenA][lenB];
    return 1 - dist / Math.max(lenA, lenB);
  }

  /**
   * Expands query tokens with phonetic normalization, cross-lingual synonyms, and SelfLearner synonyms
   */
  expandQuery(rawQuery) {
    const rawLower = String(rawQuery || '').toLowerCase().trim();
    const baseTokens = this.tokenize(rawQuery, true);
    const normalizedPhrase = this.tokenize(rawQuery, false).join(' ');
    const expandedTerms = new Set(baseTokens);
    const matchedIntents = [];

    for (const group of SYNONYM_GROUPS) {
      let groupMatched = false;

      for (const term of group.terms) {
        if (rawLower.includes(term) || normalizedPhrase.includes(term)) {
          groupMatched = true;
          break;
        }
        for (const tok of baseTokens) {
          if (tok === term) {
            groupMatched = true;
            break;
          }
          if (tok.length >= 3 && !term.includes(' ') && this.similarity(tok, term) >= 0.78) {
            groupMatched = true;
            break;
          }
        }
        if (groupMatched) break;
      }

      if (groupMatched) {
        matchedIntents.push(group.intent);
        group.terms.forEach((t) => expandedTerms.add(t));
      }
    }

    if (matchedIntents.length === 0 && baseTokens.length === 0 && normalizedPhrase.includes('kaha hai')) {
      matchedIntents.push('contact');
      ['contact', 'address', 'location', 'support'].forEach((t) => expandedTerms.add(t));
    }

    // Add learned contextual synonyms from SelfLearner
    if (this.selfLearner) {
      this.selfLearner.getLearnedSynonyms(baseTokens).forEach((s) => expandedTerms.add(s));
    }

    return {
      rawLower,
      normalizedPhrase,
      baseTokens,
      expandedTerms: Array.from(expandedTerms),
      matchedIntents,
    };
  }

  splitCompoundQuery(prompt) {
    const raw = String(prompt || '').trim();
    if (!raw) return [];

    const connectorRegex = /(?:\s*(?:,|ke baad|bana\s*kar|banakar|kar\s*ke|karke|के बाद|बना\s*कर|बनाकर|करके)\s*|\s+(?:and|then|after|aur|phir|fir|और|फिर)\s+)/gi;
    const parts = raw
      .split(connectorRegex)
      .map((p) => p.replace(/[?।!]+$/g, '').trim())
      .filter(Boolean);

    const meaningful = parts.filter((part) => {
      const tokens = this.tokenize(part, true);
      const info = this.expandQuery(part);
      return tokens.length > 0 || info.matchedIntents.length > 0;
    });

    if (meaningful.length >= 2) {
      return meaningful.slice(0, 4);
    }

    return [raw];
  }

  isTroubleshootingQuery(normalizedPhrase, rawLower) {
    return TROUBLESHOOT_TRIGGERS.some((t) => rawLower.includes(t) || normalizedPhrase.includes(t));
  }

  isOverviewQuery(rawLower, queryInfo) {
    if (queryInfo.matchedIntents.length > 0 && !queryInfo.matchedIntents.every((i) => i === 'contact')) {
      return false;
    }

    const specificContactTerms = ['contact', 'support', 'call', 'phone', 'number', 'address', 'message', 'sales', 'संपर्क', 'नंबर', 'पता', 'कॉल', 'baat'];
    if (specificContactTerms.some((t) => rawLower.includes(t) || queryInfo.normalizedPhrase.includes(t))) {
      return false;
    }

    if (OVERVIEW_TRIGGERS.some((t) => rawLower === t || rawLower.includes(t) || queryInfo.normalizedPhrase.includes(t))) {
      if (queryInfo.baseTokens.length <= 2 || rawLower.includes('page') || rawLower.includes('पेज') || rawLower.includes('overview') || rawLower.includes('summarize')) {
        return true;
      }
    }
    return false;
  }

  generateQuickChips(domSnapshot = []) {
    const detectedIntents = new Map();
    const prominentButtons = [];

    for (const el of domSnapshot) {
      const combined = `${el.label || el.text || ''} ${el.nearbyHeading || ''} ${el.region || ''}`.toLowerCase();

      if (!detectedIntents.has('billing') && (combined.includes('invoice') || combined.includes('bill') || combined.includes('gst'))) {
        detectedIntents.set('billing', el);
      }
      if (!detectedIntents.has('create') && (combined.includes('add ') || combined.includes('new ') || combined.includes('create ') || combined.includes('invite'))) {
        detectedIntents.set('create', el);
      }
      if (!detectedIntents.has('reports') && (combined.includes('report') || combined.includes('export') || combined.includes('download') || combined.includes('csv'))) {
        detectedIntents.set('reports', el);
      }
      if (!detectedIntents.has('signup') && (combined.includes('sign up') || combined.includes('create account') || combined.includes('get started') || combined.includes('register'))) {
        detectedIntents.set('signup', el);
      }
      if (!detectedIntents.has('pricing') && (el.region === 'pricing' || combined.includes('pricing') || combined.includes('upgrade') || combined.includes('plan'))) {
        detectedIntents.set('pricing', el);
      }
      if (!detectedIntents.has('contact') && (combined.includes('contact') || combined.includes('support') || combined.includes('sales') || combined.includes('message'))) {
        detectedIntents.set('contact', el);
      }
      if (!detectedIntents.has('settings') && (combined.includes('setting') || combined.includes('configure') || combined.includes('dashboard'))) {
        detectedIntents.set('settings', el);
      }
      if (!detectedIntents.has('login') && (combined.includes('log in') || combined.includes('sign in'))) {
        detectedIntents.set('login', el);
      }
      if (!detectedIntents.has('services') && (combined.includes('features') || combined.includes('services') || combined.includes('doc'))) {
        detectedIntents.set('services', el);
      }

      if (!el.isFormField && el.label && el.label.length >= 2 && el.label.length <= 32) {
        prominentButtons.push(el.label.split('—')[0].trim());
      }
    }

    const enTemplates = {
      billing: 'How do I create or download a GST invoice?',
      create: 'How do I add a new entry?',
      reports: 'How do I export or download reports?',
      signup: 'How do I sign up?',
      pricing: 'How do I view pricing and upgrade plans?',
      contact: 'How can I contact support?',
      settings: 'Where are the project settings?',
      login: 'Where do I log in?',
      services: 'Show me the features',
    };

    const hinglishTemplates = {
      billing: 'GST bill kaise banaye?',
      reports: 'Report kaise download kare?',
      pricing: 'Pricing plans kaise dekhe?',
      signup: 'Account kaise banaye?',
      contact: 'Contact kaise kare?',
      settings: 'Settings kaha hai?',
      create: 'Naya entry kaise add kare?',
      login: 'Login kaise kare?',
      services: 'Features dikhao',
    };

    const hiTemplates = {
      reports: 'रिपोर्ट कैसे डाउनलोड करें?',
      billing: 'जीएसटी बिल कैसे बनाएं?',
      contact: 'संपर्क कैसे करें?',
      signup: 'नया अकाउंट कैसे बनाएं?',
      pricing: 'कीमत और प्लान दिखाएं',
      settings: 'सेटिंग्स कहाँ हैं?',
      create: 'नया जोड़ें कैसे?',
      login: 'लॉगिन कैसे करें?',
      services: 'सुविधाएं दिखाएं',
    };

    const availableKeys = Array.from(detectedIntents.keys());
    const usedKeys = new Set();

    let chipEn = null;
    for (const k of ['billing', 'create', 'signup', 'pricing', 'reports', 'contact', 'settings', 'login', 'services']) {
      if (availableKeys.includes(k) && !usedKeys.has(k)) {
        usedKeys.add(k);
        chipEn = enTemplates[k];
        break;
      }
    }
    if (!chipEn) {
      chipEn = prominentButtons[0] ? `Show me "${prominentButtons[0]}"` : 'What is this page?';
    }

    let chipHinglish = null;
    for (const k of ['pricing', 'billing', 'reports', 'contact', 'create', 'signup', 'settings', 'login', 'services']) {
      if (availableKeys.includes(k) && !usedKeys.has(k)) {
        usedKeys.add(k);
        chipHinglish = hinglishTemplates[k];
        break;
      }
    }
    if (!chipHinglish) {
      const btn = prominentButtons[1] || prominentButtons[0];
      chipHinglish = btn ? `"${btn}" kaha hai?` : 'Ye page kya hai?';
    }

    let chipHi = null;
    for (const k of ['contact', 'settings', 'reports', 'billing', 'pricing', 'create', 'signup', 'login', 'services']) {
      if (availableKeys.includes(k) && !usedKeys.has(k)) {
        usedKeys.add(k);
        chipHi = hiTemplates[k];
        break;
      }
    }
    if (!chipHi) {
      const btn = prominentButtons[2] || prominentButtons[0];
      chipHi = btn ? `"${btn}" कहाँ है?` : 'यह पेज क्या है?';
    }

    return [chipEn, chipHinglish, chipHi];
  }

  toSet(val) {
    if (val instanceof Set) return val;
    if (Array.isArray(val)) return new Set(val);
    return new Set();
  }

  /**
   * Normalizes light English plural suffixes so "features" <-> "feature", "doctors" <-> "doctor" match accurately
   */
  stemToken(tok) {
    if (!tok || tok.length <= 3 || /[\u0900-\u097F]/.test(tok)) return tok;
    if (tok.endsWith('ies') && tok.length > 5) return `${tok.slice(0, -3)}y`;
    if (tok.endsWith('ses') && tok.length > 5) return tok.slice(0, -2);
    if (tok.endsWith('s') && !tok.endsWith('ss') && !tok.endsWith('us') && tok.length > 4) {
      return tok.slice(0, -1);
    }
    return tok;
  }

  hasWholeWord(haystack, word) {
    if (!haystack || !word) return false;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9\\u0900-\\u097F])${escaped}(?:$|[^a-z0-9\\u0900-\\u097F])`, 'i').test(haystack);
  }

  /**
   * Resolves short follow-up pronoun queries using recent conversation history
   */
  resolveFollowUpPrompt(prompt = '', history = []) {
    const raw = String(prompt || '').trim();
    if (!raw || !Array.isArray(history) || history.length === 0) return raw;

    const tokens = this.tokenize(raw, true);
    const hasFollowUpCue = /(?:where|kaha|kaise|how|next|agla|phir|isme|usko|uska|it|that|this|कहाँ|कैसे)/i.test(raw);
    if (tokens.length > 1 || !hasFollowUpCue) return raw;

    for (let i = history.length - 1; i >= 0; i--) {
      const msg = history[i];
      if (msg?.role === 'assistant') {
        const prevTopic =
          msg.content?.topMatchLabel ||
          msg.content?.steps?.[0]?.elementLabel ||
          '';
        if (prevTopic) {
          return `${raw} ${prevTopic}`;
        }
      }
    }
    return raw;
  }

  /**
   * Matches visible host page sections (heading + descriptive paragraph) for factual answers
   */
  matchPageSection(queryInfo, pageSections = []) {
    if (!Array.isArray(pageSections) || pageSections.length === 0) return null;
    let best = null;
    let bestScore = 0;

    for (const sec of pageSections) {
      const titleLower = String(sec.title || '').toLowerCase();
      const summaryLower = String(sec.summary || '').toLowerCase();
      let score = 0;

      for (const tok of queryInfo.baseTokens) {
        const stemmed = this.stemToken(tok);
        if (this.hasWholeWord(titleLower, tok) || this.hasWholeWord(titleLower, stemmed)) score += 10;
        else if (this.hasWholeWord(summaryLower, tok) || this.hasWholeWord(summaryLower, stemmed)) score += 6;
      }
      for (const term of queryInfo.expandedTerms) {
        if (queryInfo.baseTokens.includes(term)) continue;
        if (this.hasWholeWord(titleLower, term)) score += 5;
        else if (this.hasWholeWord(summaryLower, term)) score += 3;
      }

      if (score > bestScore && sec.summary) {
        bestScore = score;
        best = { section: sec, score };
      }
    }

    return bestScore >= 10 ? best : null;
  }

  generateFollowUpChips(domSnapshot = [], excludePrompt = '', topLabel = '') {
    const chips = this.generateQuickChips(domSnapshot);
    const lowerPrompt = String(excludePrompt || '').toLowerCase();
    const lowerTop = String(topLabel || '').toLowerCase();
    return chips
      .filter((c) => {
        const lc = c.toLowerCase();
        return lc !== lowerPrompt && (!lowerTop || !lc.includes(lowerTop));
      })
      .slice(0, 2);
  }

  getTargetKey(el) {
    return (el?.label || el?.text || el?.gnviaId || '')
      .split('—')[0]
      .trim()
      .toLowerCase();
  }

  /**
   * Scores DOM elements against query tokens, cross-lingual synonyms, active modals, and SelfLearner affinities
   */
  scoreElements(queryInfo, domSnapshot, excludeTargetKeys = new Set()) {
    const safeExcludes = this.toSet(excludeTargetKeys);
    const scored = [];
    const hasActiveModal = Array.isArray(domSnapshot) && domSnapshot.some((el) => el.inActiveModal);

    for (const el of domSnapshot || []) {
      const targetKey = this.getTargetKey(el);
      if (safeExcludes?.has(targetKey)) continue;

      const label = (el.label || el.text || '').toLowerCase();
      const heading = (el.nearbyHeading || '').toLowerCase();
      const region = (el.region || '').toLowerCase();
      const inputType = (el.inputType || '').toLowerCase();
      const combined = `${label} ${heading} ${region} ${inputType}`;

      let score = 0;

      // 1. Direct, whole-word, stem, & fuzzy query token matches
      for (const tok of queryInfo.baseTokens) {
        const stem = this.stemToken(tok);
        if (label === tok || label === stem) {
          score += 24;
        } else if (this.hasWholeWord(label, tok) || (stem !== tok && this.hasWholeWord(label, stem))) {
          score += 16;
        } else if (tok.length > 3 && label.includes(tok)) {
          score += 10;
        } else if (this.hasWholeWord(heading, tok) || (stem !== tok && this.hasWholeWord(heading, stem))) {
          score += 10;
        } else if (tok.length > 3 && heading.includes(tok)) {
          score += 7;
        } else if (this.hasWholeWord(region, tok)) {
          score += 6;
        } else {
          const targetWords = this.tokenize(`${label} ${heading}`, false);
          for (const tw of targetWords) {
            const sim = this.similarity(stem, this.stemToken(tw));
            if (sim >= 0.78) {
              score += Math.round(sim * 9);
              break;
            }
          }
        }
      }

      // 2. Cross-lingual & learned synonym matches (whole-word preferred)
      for (const term of queryInfo.expandedTerms) {
        if (queryInfo.baseTokens.includes(term)) continue;
        if (this.hasWholeWord(label, term)) score += 9;
        else if (term.length > 3 && label.includes(term)) score += 6;
        else if (this.hasWholeWord(heading, term)) score += 6;
        else if (term.length > 3 && heading.includes(term)) score += 4;
        else if (this.hasWholeWord(region, term)) score += 4;
      }

      // 3. Intent-region & workflow affinity bonus
      if (queryInfo.matchedIntents.includes('pricing') && region === 'pricing') score += 6;
      if (queryInfo.matchedIntents.includes('settings') && (region === 'form' || heading.includes('setting'))) score += 6;
      if (queryInfo.matchedIntents.includes('contact') && (combined.includes('contact') || combined.includes('support') || combined.includes('sales'))) score += 6;
      if (queryInfo.matchedIntents.includes('signup') && (combined.includes('sign up') || combined.includes('get started') || combined.includes('register') || combined.includes('create account'))) score += 6;
      if (queryInfo.matchedIntents.includes('book') && (combined.includes('book') || combined.includes('select') || combined.includes('order') || combined.includes('buy'))) score += 5;
      if (queryInfo.matchedIntents.includes('services') && (combined.includes('feature') || combined.includes('service') || combined.includes('doc'))) score += 5;
      if (queryInfo.matchedIntents.includes('billing') && (combined.includes('invoice') || combined.includes('bill') || combined.includes('gst'))) score += 6;
      if (queryInfo.matchedIntents.includes('team') && (combined.includes('staff') || combined.includes('team') || combined.includes('role') || combined.includes('member'))) score += 6;
      if (queryInfo.matchedIntents.includes('reports') && (combined.includes('report') || combined.includes('export') || combined.includes('download') || combined.includes('csv'))) score += 6;
      if (queryInfo.matchedIntents.includes('payments') && (combined.includes('payment') || combined.includes('upi') || combined.includes('pay') || combined.includes('due'))) score += 6;
      if (queryInfo.matchedIntents.includes('inventory') && (combined.includes('stock') || combined.includes('inventory') || combined.includes('product') || combined.includes('sku'))) score += 6;

      // 4. SelfLearner affinity boost (from reformulations & Helpful/Not clear reinforcement)
      if (this.selfLearner) {
        score += this.selfLearner.getAffinityBoost(queryInfo.baseTokens, targetKey);
      }

      // 5. Boost active modal / dialog controls when open
      if (score > 0 && hasActiveModal && el.inActiveModal) {
        score += 15;
      }

      if (score > 0 && !el.isFormField) {
        score += 2;
      }

      if (score > 0) {
        scored.push({ element: el, score, targetKey });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  /**
   * Formats human-friendly screen region description in the user's detected language
   */
  formatSpatialLocation(el, lang = 'en') {
    const region = (el.region || 'main').toLowerCase();
    const hint = (el.spatialHint || '').trim();
    const heading = (el.nearbyHeading || '').trim();
    const isRight = hint.toLowerCase().includes('right');
    const isLeft = hint.toLowerCase().includes('left');
    const isSidebar = hint.toLowerCase().includes('sidebar');

    if (lang === 'hi') {
      if (el.inActiveModal || region === 'modal') return heading ? `खुला हुआ पॉपअप मोडल — ${heading}` : 'खुला हुआ पॉपअप मोडल';
      if (region === 'navbar') {
        if (isSidebar) return 'बाईं साइडबार मेन्यू';
        if (isRight) return 'ऊपर नेविगेशन बार (दाईं ओर)';
        if (isLeft) return 'ऊपर नेविगेशन बार (बाईं ओर)';
        return 'ऊपर नेविगेशन बार';
      }
      if (region === 'hero') return 'हीरो सेक्शन (पेज के ऊपर बीच में)';
      if (region === 'pricing') return heading ? `प्राइसिंग सेक्शन — ${heading}` : 'प्राइसिंग सेक्शन';
      if (region === 'form') return heading ? `मुख्य फॉर्म — ${heading}` : 'मुख्य फॉर्म सेक्शन';
      if (region === 'footer') return 'पेज के सबसे नीचे (फ़ुटर)';
      return heading ? `मुख्य पेज — ${heading}` : 'मुख्य पेज सेक्शन';
    }

    if (lang === 'hinglish') {
      if (el.inActiveModal || region === 'modal') return heading ? `Khula hua Popup Modal — ${heading}` : 'Khula hua Popup Modal';
      if (region === 'navbar') {
        if (isSidebar) return 'Left Sidebar Menu';
        if (isRight) return 'Top Navigation Bar (Right side)';
        if (isLeft) return 'Top Navigation Bar (Left side)';
        return 'Top Navigation Bar';
      }
      if (region === 'hero') return 'Hero Section (Page ke upar beech mein)';
      if (region === 'pricing') return heading ? `Pricing Section — ${heading}` : 'Pricing Section';
      if (region === 'form') return heading ? `Main Form — ${heading}` : 'Main Form Section';
      if (region === 'footer') return 'Page ke sabse neeche (Footer)';
      return heading ? `Main Screen — ${heading}` : `Main Screen (${hint || 'Center'})`;
    }

    // English
    if (el.inActiveModal || region === 'modal') return heading ? `Active Popup Modal — ${heading}` : 'Active Popup Modal';
    if (region === 'navbar') {
      if (isSidebar) return 'Left Sidebar Menu';
      if (isRight) return 'Top Navigation Bar (Right side)';
      if (isLeft) return 'Top Navigation Bar (Left side)';
      return 'Top Navigation Bar';
    }
    if (region === 'hero') return 'Hero Section (Top Center)';
    if (region === 'pricing') return heading ? `Pricing Section — ${heading}` : 'Pricing Section';
    if (region === 'form') return heading ? `Main Form — ${heading}` : 'Main Form Section';
    if (region === 'footer') return 'Page Footer (Bottom)';
    return heading ? `Main Content — ${heading}` : `Main Page (${hint || 'Center'})`;
  }

  /**
   * Formats localized element type badge
   */
  formatElementType(el, lang = 'en') {
    if (el.isFormField) {
      if (el.inputType === 'select') return lang === 'hi' ? 'ड्रॉपडाउन' : 'Dropdown';
      if (el.inputType === 'checkbox' || el.inputType === 'switch' || el.inputType === 'radio') {
        return lang === 'hi' ? 'टॉगल / विकल्प' : 'Toggle';
      }
      return lang === 'hi' ? 'इनपुट फ़ील्ड' : 'Input Field';
    }
    if (el.inputType === 'link') return lang === 'hi' ? 'लिंक' : 'Link';
    if (el.role === 'tab') return lang === 'hi' ? 'टैब' : 'Tab';
    return lang === 'hi' ? 'बटन' : 'Button';
  }

  /**
   * Builds a rich spatial text-based step card for a DOM element
   */
  buildRichDomStep(el, lang = 'en', stepNumber = 1, isFormFlow = false) {
    const cleanLabel = (el.label || el.text || 'Control').split('—')[0].trim();
    const location = this.formatSpatialLocation(el, lang);
    const elementType = this.formatElementType(el, lang);
    const targetKey = this.getTargetKey(el);

    let action = '';
    let outcome = '';

    if (lang === 'hi') {
      if (el.isFormField) {
        if (el.inputType === 'select') {
          action = `**${cleanLabel}** ड्रॉपडाउन खोलें और सही विकल्प चुनें।`;
        } else if (el.inputType === 'checkbox' || el.inputType === 'switch' || el.inputType === 'radio') {
          action = `अपनी ज़रूरत के अनुसार **${cleanLabel}** को सेट करें।`;
        } else {
          action = `**${cleanLabel}** फ़ील्ड में अपनी जानकारी भरें।`;
        }
      } else if (el.inputType === 'submit' || (isFormFlow && el.tag === 'BUTTON')) {
        action = `सारी जानकारी जांचकर **${cleanLabel}** पर क्लिक करें।`;
      } else {
        action = `${location} में **${cleanLabel}** पर क्लिक करें।`;
      }
    } else if (lang === 'hinglish') {
      if (el.isFormField) {
        if (el.inputType === 'select') {
          action = `**${cleanLabel}** dropdown open karke sahi option select karein.`;
        } else if (el.inputType === 'checkbox' || el.inputType === 'switch' || el.inputType === 'radio') {
          action = `Apni zaroorat ke hisaab se **${cleanLabel}** ko toggle karein.`;
        } else {
          action = `**${cleanLabel}** field mein apni detail bharein.`;
        }
      } else if (el.inputType === 'submit' || (isFormFlow && el.tag === 'BUTTON')) {
        action = `Details check karke **${cleanLabel}** par click karein.`;
      } else {
        action = `${location} mein **${cleanLabel}** par click karein.`;
      }
    } else {
      // English
      if (el.isFormField) {
        if (el.inputType === 'select') {
          action = `Open the **${cleanLabel}** dropdown and choose your preferred option.`;
        } else if (el.inputType === 'checkbox' || el.inputType === 'switch' || el.inputType === 'radio') {
          action = `Toggle **${cleanLabel}** to match your preference.`;
        } else {
          action = `Fill in the **${cleanLabel}** field.`;
        }
      } else if (el.inputType === 'submit' || (isFormFlow && el.tag === 'BUTTON')) {
        action = `Review your entries and click **${cleanLabel}**.`;
      } else {
        action = `Click **${cleanLabel}** in the ${location}.`;
      }
    }

    return {
      stepNumber,
      source: 'dom',
      gnviaId: el.gnviaId,
      targetKey,
      location,
      elementType,
      elementLabel: cleanLabel,
      action,
      outcome,
      instruction: action,
      spatialHint: location,
    };
  }

  /**
   * Builds structured text steps from a DocsEngine Knowledge Chunk
   */
  buildDocsSteps(docChunk, lang = 'en', startStep = 1) {
    const docSteps = docChunk.steps && docChunk.steps.length > 0
      ? docChunk.steps.slice(0, 4)
      : [docChunk.rawText.slice(0, 180)];

    const locationLabel = `Docs: ${docChunk.section}`;
    const typeLabel = lang === 'hi' ? 'गाइड स्टेप' : 'Doc Step';

    return docSteps.map((stepText, i) => ({
      stepNumber: startStep + i,
      source: 'docs',
      targetKey: docChunk.title.toLowerCase(),
      location: locationLabel,
      elementType: typeLabel,
      elementLabel: docChunk.title,
      action: stepText,
      outcome: '',
      instruction: stepText,
      spatialHint: locationLabel,
    }));
  }

  /**
   * Builds a sequential multi-step text walkthrough for a form
   */
  buildFormWalkthrough(formId, domSnapshot, lang = 'en') {
    const formElements = domSnapshot.filter((el) => el.formId === formId);
    const fields = formElements.filter((el) => el.isFormField);
    const submitButtons = formElements.filter(
      (el) => !el.isFormField && (el.inputType === 'submit' || el.tag === 'BUTTON')
    );

    const ordered = [...fields, ...submitButtons];
    return ordered.map((el, idx) => this.buildRichDomStep(el, lang, idx + 1, true));
  }

  /**
   * Builds top 3 clickable Smart Suggestion Cards when a query is vague, troubleshooting, or unmatched
   */
  buildSmartSuggestions(prompt, domSnapshot = [], lang = 'en', excludeIds = new Set(), excludeTargetKeys = new Set()) {
    const safeExcludeIds = this.toSet(excludeIds);
    const safeExcludeKeys = this.toSet(excludeTargetKeys);
    const queryInfo = this.expandQuery(prompt || '');
    const scored = this.scoreElements(queryInfo, domSnapshot, safeExcludeKeys);
    const scoreMap = new Map(scored.map((s) => [s.element.gnviaId, s.score]));

    const ranked = (domSnapshot || [])
      .filter((el) => el?.label && el.label.length > 1 && !safeExcludeIds?.has(el.gnviaId) && !safeExcludeKeys?.has(this.getTargetKey(el)))
      .map((el) => {
        let rank = scoreMap.get(el.gnviaId) || 0;
        if (el.inActiveModal) rank += 12;
        if (!el.isFormField) rank += 4;
        if (el.region === 'main' || el.region === 'navbar' || el.region === 'form' || el.region === 'pricing') rank += 3;
        if (el.region === 'footer') rank -= 3;

        const lower = `${el.label} ${el.nearbyHeading || ''}`.toLowerCase();
        if (lower.includes('support') || lower.includes('contact') || lower.includes('help') || lower.includes('billing') || lower.includes('payment')) {
          rank += 2;
        }
        return { el, rank };
      })
      .sort((a, b) => b.rank - a.rank);

    const picked = [];
    const seenLabels = new Set();

    for (const item of ranked) {
      if (picked.length >= 3) break;
      const cleanTitle = (item.el.label || '').split('—')[0].trim();
      const key = cleanTitle.toLowerCase();
      if (!cleanTitle || seenLabels.has(key)) continue;
      seenLabels.add(key);

      const location = this.formatSpatialLocation(item.el, lang);
      const richStep = this.buildRichDomStep(item.el, lang, 1, false);
      const hintText =
        lang === 'hi'
          ? `${location} में उपलब्ध है`
          : lang === 'hinglish'
            ? `${location} mein try karein`
            : `Available in ${location}`;

      picked.push({
        gnviaId: item.el.gnviaId,
        targetKey: richStep.targetKey,
        title: cleanTitle,
        hint: hintText,
        spatialHint: location,
        step: richStep,
      });
    }

    return picked;
  }

  getStuckHelp(lastQuery = '', domSnapshot = [], lang = 'en', shownTargetKeys = []) {
    const strings = UI_STRINGS[lang] || UI_STRINGS.en;
    const excludeKeys = this.toSet(shownTargetKeys);

    const supportCandidates = (domSnapshot || [])
      .filter((el) => {
        if (excludeKeys?.has(this.getTargetKey(el))) return false;
        const text = `${el.label || ''} ${el.nearbyHeading || ''}`.toLowerCase();
        if (text.includes('integration')) return false;
        return text.includes('support') || text.includes('contact') || text.includes('help') || text.includes('whatsapp') || text.includes('sales');
      })
      .sort((a, b) => {
        const aText = (a.label || '').toLowerCase();
        const bText = (b.label || '').toLowerCase();
        const aDirect = aText.includes('contact') || aText.includes('support') || aText.includes('help') ? 1 : 0;
        const bDirect = bText.includes('contact') || bText.includes('support') || bText.includes('help') ? 1 : 0;
        return bDirect - aDirect;
      });

    const suggestions = this.buildSmartSuggestions(lastQuery, domSnapshot, lang, new Set(), excludeKeys);

    if (supportCandidates.length > 0) {
      const sup = supportCandidates[0];
      const supTitle = (sup.label || '').split('—')[0].trim();
      const supKey = this.getTargetKey(sup);
      if (!suggestions.some((s) => s.targetKey === supKey)) {
        const location = this.formatSpatialLocation(sup, lang);
        const supHint =
          lang === 'hi'
            ? 'सीधे सपोर्ट टीम से मदद लें'
            : lang === 'hinglish'
              ? 'Seedhe support / help se baat karein'
              : 'Get direct assistance from support';
        suggestions.unshift({
          gnviaId: sup.gnviaId,
          targetKey: supKey,
          title: supTitle,
          hint: supHint,
          spatialHint: location,
          step: this.buildRichDomStep(sup, lang, 1, false),
        });
      }
    }

    return {
      language: lang,
      reply: strings.stuckReply,
      steps: [],
      suggestions: suggestions.slice(0, 3),
      feedbackLabels: {
        helpful: strings.helpfulLabel,
        notClear: strings.notClearLabel,
        copy: strings.copyLabel,
        copied: strings.copiedLabel,
      },
    };
  }

  /**
   * Main analysis entry point returning structured Text-First, Docs-Aware, Self-Learning Guide
   */
  analyze(prompt, domSnapshot = [], pageMeta = {}, langOverride = 'auto', excludeTargetKeys = new Set(), history = []) {
    const safeExcludes = this.toSet(excludeTargetKeys);
    const safeSnapshot = Array.isArray(domSnapshot) ? domSnapshot : [];
    const effectivePrompt = this.resolveFollowUpPrompt(prompt || '', history);
    const detected = this.detectLanguage(prompt || '');
    const lang = langOverride && langOverride !== 'auto' ? langOverride : detected;
    const strings = UI_STRINGS[lang] || UI_STRINGS.en;

    const feedbackLabels = {
      helpful: strings.helpfulLabel,
      notClear: strings.notClearLabel,
      copy: strings.copyLabel,
      copied: strings.copiedLabel,
    };

    const rawLower = String(effectivePrompt || '').toLowerCase().trim();
    const rawOrigLower = String(prompt || '').toLowerCase().trim();

    // 0. Natural conversational Greetings, Thanks, or Identity Questions
    if (THANKS_PATTERNS.test(rawOrigLower)) {
      const thanksReply =
        lang === 'hi'
          ? 'आपका स्वागत है! अगर पेज पर किसी और फीचर या स्टेप में मदद चाहिए, तो बेझिझक पूछें।'
          : lang === 'hinglish'
            ? 'You are welcome! Is page par kisi bhi aur option ya step ke baare mein poochhna ho toh bataiye.'
            : "You're welcome! Let me know anytime if you need help navigating anything else on this page.";
      return {
        language: lang,
        queryTokens: [],
        targetKey: '',
        reply: thanksReply,
        steps: [],
        quickChips: this.generateQuickChips(safeSnapshot).slice(0, 2),
        matched: true,
        topMatchLabel: 'Assistant',
        suggestionsShown: true,
        feedbackLabels,
      };
    }

    if (GREETING_PATTERNS.test(rawOrigLower) || IDENTITY_PATTERNS.test(rawOrigLower)) {
      const pageTitle = pageMeta.pageTitle || (typeof document !== 'undefined' ? document.title : '') || 'this page';
      const greetingReply =
        lang === 'hi'
          ? `नमस्ते! मैं **gnvia** हूँ, **${pageTitle}** के लिए आपका AI गाइड। आप मुझसे किसी भी बटन, प्राइसिंग, या वर्कफ़्लो के बारे में पूछ सकते हैं:`
          : lang === 'hinglish'
            ? `Hey! Main **gnvia** hoon, **${pageTitle}** par aapka AI guide. Aap kisi bhi button, pricing, ya workflow ke baare mein seedhe pooch sakte hain:`
            : `Hi! I'm **gnvia**, your on-page AI co-pilot for **${pageTitle}**. Ask me where anything is or how any workflow works:`;
      return {
        language: lang,
        queryTokens: [],
        targetKey: '',
        reply: greetingReply,
        steps: [],
        quickChips: this.generateQuickChips(safeSnapshot),
        matched: true,
        topMatchLabel: pageTitle,
        suggestionsShown: true,
        feedbackLabels,
      };
    }

    const queryInfo = this.expandQuery(effectivePrompt);

    // 1. Page Overview / Help query
    if (this.isOverviewQuery(rawLower, queryInfo)) {
      return this.buildOverviewResponse(safeSnapshot, pageMeta, lang, feedbackLabels);
    }

    // 2. Search DocsEngine (if docs are loaded) & Visible Page Sections
    const docMatches = this.docsEngine
      ? this.docsEngine.search(queryInfo.baseTokens, queryInfo.expandedTerms, (a, b) => this.similarity(a, b), 2)
      : [];
    const topDoc = docMatches.length > 0 && docMatches[0].score >= 8 ? docMatches[0] : null;
    const topSection = this.matchPageSection(queryInfo, pageMeta.pageSections);

    // 3. Multi-Intent Compound Query Chaining
    const clauses = this.splitCompoundQuery(effectivePrompt);
    if (clauses.length >= 2) {
      const chainedSteps = [];
      const usedKeys = new Set();

      for (const sub of clauses) {
        const subScored = this.scoreElements(this.expandQuery(sub), safeSnapshot, safeExcludes);
        const match = subScored.find((s) => !usedKeys?.has(s.targetKey));
        if (match && match.score >= 6) {
          usedKeys.add(match.targetKey);
          chainedSteps.push(this.buildRichDomStep(match.element, lang, chainedSteps.length + 1, false));
        }
      }

      if (chainedSteps.length >= 2) {
        const primaryTargetKey = chainedSteps[0].targetKey;
        const primaryLabel = chainedSteps[0].elementLabel;
        if (this.selfLearner) {
          this.selfLearner.recordQueryOutcome({ query: prompt, tokens: queryInfo.baseTokens, matched: true, targetKey: primaryTargetKey });
        }
        return {
          language: lang,
          queryTokens: queryInfo.baseTokens,
          targetKey: primaryTargetKey,
          reply: strings.chainSummary(chainedSteps.length),
          steps: chainedSteps,
          docSource: topDoc ? topDoc.chunk.section : null,
          matched: true,
          topMatchLabel: primaryLabel,
          suggestionsShown: false,
          stillStuckLabel: strings.stillStuckLabel,
          feedbackLabels,
        };
      }
    }

    // 4. Score DOM elements
    const scored = this.scoreElements(queryInfo, safeSnapshot, safeExcludes);
    const isTroubleshooting = this.isTroubleshootingQuery(queryInfo.normalizedPhrase, rawLower);

    // 5. Pure or Fused Docs Knowledge Response when docs match strongly
    if (topDoc && (scored.length === 0 || topDoc.score >= (scored[0]?.score || 0) * 0.7)) {
      const fusedSteps = [];
      if (scored.length > 0 && scored[0].score >= 8) {
        fusedSteps.push(this.buildRichDomStep(scored[0].element, lang, 1, false));
      }
      const docSteps = this.buildDocsSteps(topDoc.chunk, lang, fusedSteps.length + 1);
      fusedSteps.push(...docSteps);

      const targetKey = scored[0]?.targetKey || topDoc.chunk.title.toLowerCase();
      if (this.selfLearner) {
        this.selfLearner.recordQueryOutcome({ query: prompt, tokens: queryInfo.baseTokens, matched: true, targetKey });
      }

      return {
        language: lang,
        queryTokens: queryInfo.baseTokens,
        targetKey,
        reply: strings.docsSummary(topDoc.chunk.title),
        steps: fusedSteps,
        docSource: topDoc.chunk.section,
        matched: true,
        topMatchLabel: topDoc.chunk.title,
        suggestionsShown: false,
        stillStuckLabel: strings.stillStuckLabel,
        feedbackLabels,
      };
    }

    // 5b. Visible Page Section factual knowledge answer when no exact button matches
    if (topSection && (scored.length === 0 || scored[0].score < 6) && !isTroubleshooting) {
      const followUps = this.generateFollowUpChips(safeSnapshot, prompt, topSection.section.title);
      return {
        language: lang,
        queryTokens: queryInfo.baseTokens,
        targetKey: topSection.section.title.toLowerCase(),
        reply: `**${topSection.section.title}** — ${topSection.section.summary}`,
        steps: [],
        quickChips: followUps,
        matched: true,
        topMatchLabel: topSection.section.title,
        suggestionsShown: followUps.length > 0,
        feedbackLabels,
      };
    }

    // 6. Vague, troubleshooting, low-confidence, or zero-match -> Smart Suggestion Cards (no dead ends)
    if (scored.length === 0 || isTroubleshooting || scored[0].score < 6) {
      const suggestions = this.buildSmartSuggestions(prompt, safeSnapshot, lang, new Set(), safeExcludes);
      if (this.selfLearner) {
        this.selfLearner.recordQueryOutcome({ query: prompt, tokens: queryInfo.baseTokens, matched: false, targetKey: '' });
      }
      return {
        language: lang,
        queryTokens: queryInfo.baseTokens,
        targetKey: suggestions[0]?.targetKey || '',
        reply: isTroubleshooting ? strings.troubleshootReply : strings.noMatchSuggestions,
        steps: [],
        suggestions,
        matched: false,
        topMatchLabel: suggestions[0]?.title || null,
        suggestionsShown: suggestions.length > 0,
        feedbackLabels,
      };
    }

    const topMatch = scored[0].element;
    const topTargetKey = scored[0].targetKey;
    const topLabel = (topMatch.label || topMatch.text || 'element').split('—')[0].trim();

    // 7. Automatic Multi-Step Form Text Guide if top candidate belongs to a form
    const topFormCandidate = scored.find(
      (s) => s.score >= scored[0].score * 0.75 && s.element.formId
    );

    if (topFormCandidate) {
      const formSteps = this.buildFormWalkthrough(topFormCandidate.element.formId, domSnapshot, lang);
      if (formSteps.length > 1) {
        const formHeading = topFormCandidate.element.nearbyHeading || 'Form';
        if (this.selfLearner) {
          this.selfLearner.recordQueryOutcome({ query: prompt, tokens: queryInfo.baseTokens, matched: true, targetKey: topTargetKey });
        }
        return {
          language: lang,
          queryTokens: queryInfo.baseTokens,
          targetKey: topTargetKey,
          reply: strings.multiFormSummary(formHeading, formSteps.length),
          steps: formSteps,
          docSource: topDoc ? topDoc.chunk.section : null,
          matched: true,
          topMatchLabel: topLabel,
          suggestionsShown: false,
          stillStuckLabel: strings.stillStuckLabel,
          feedbackLabels,
        };
      }
    }

    // 8. Select up to 3 distinct top-scoring targets & build detailed spatial text steps
    const selected = [];
    const seenLabels = new Set();

    for (const item of scored) {
      if (selected.length >= 3) break;
      if (item.score < Math.max(4, scored[0].score * 0.45)) break;

      if (seenLabels.has(item.targetKey)) continue;
      seenLabels.add(item.targetKey);
      selected.push(item.element);
    }

    const steps = selected.map((el, idx) => this.buildRichDomStep(el, lang, idx + 1, false));
    if (topDoc) {
      const docSteps = this.buildDocsSteps(topDoc.chunk, lang, steps.length + 1).slice(0, 2);
      steps.push(...docSteps);
    }

    const primaryLoc = steps[0]?.location || this.formatSpatialLocation(topMatch, lang);
    let reply =
      steps.length === 1
        ? strings.singleSummary(topLabel, primaryLoc)
        : strings.multiActionSummary(steps.length, topLabel);

    const isExplanatoryQuery = /(?:explain|what is|how does|difference|compare|trial|discount|kya hai|kya hota|farq|fark|kaise kaam|क्या है|कैसे काम)/i.test(rawLower);
    if (topSection?.section?.summary && (isExplanatoryQuery || topSection.score >= 16)) {
      reply = `${topSection.section.summary} ${reply}`;
    }

    const followUpChips = this.generateFollowUpChips(safeSnapshot, prompt, topLabel);

    if (this.selfLearner) {
      this.selfLearner.recordQueryOutcome({ query: prompt, tokens: queryInfo.baseTokens, matched: true, targetKey: topTargetKey });
    }

    return {
      language: lang,
      queryTokens: queryInfo.baseTokens,
      targetKey: topTargetKey,
      reply,
      steps,
      quickChips: followUpChips,
      docSource: topDoc ? topDoc.chunk.section : null,
      matched: true,
      topMatchLabel: topLabel,
      suggestionsShown: false,
      stillStuckLabel: strings.stillStuckLabel,
      feedbackLabels,
    };
  }

  buildOverviewResponse(domSnapshot = [], pageMeta = {}, lang = 'en', feedbackLabels = {}) {
    const strings = UI_STRINGS[lang] || UI_STRINGS.en;

    const title = pageMeta.pageTitle || (typeof document !== 'undefined' ? document.title : '') || 'this website';
    const h1 = pageMeta.pageH1 || '';
    const navItems =
      pageMeta.navItems && pageMeta.navItems.length > 0
        ? pageMeta.navItems
        : domSnapshot
            .filter((el) => el.region === 'navbar' && el.label)
            .map((el) => el.label.split('—')[0].trim())
            .slice(0, 5);

    const navPart = navItems.length > 0 ? ` (${navItems.join(', ')})` : '';
    const h1Part = h1 && !title.toLowerCase().includes(h1.toLowerCase()) ? ` — "${h1}"` : '';

    const reply = strings.overviewReply(title, h1Part, domSnapshot.length, navPart);
    const quickChips = this.generateQuickChips(domSnapshot);

    return {
      language: lang,
      queryTokens: [],
      targetKey: '',
      reply,
      steps: [],
      quickChips,
      matched: true,
      topMatchLabel: title,
      suggestionsShown: true,
      feedbackLabels,
    };
  }
}
