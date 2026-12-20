
type CategoryScore = {
  id: number;
  score: number;
};

export type ArticleOrigin =
  | 'india'
  | 'international'
  | 'uncertain';

export interface ArticleClassification {
  categoryId: number | null;
  status: 'automatic' | 'review' | 'unclassified';
  scores: Record<number, number>;
  origin: ArticleOrigin;
}

const rules: {
  categoryId: number;
  weight: number;
  pattern: RegExp;
}[] = [
  // Army
  {
    categoryId: 1,
    weight: 5,
    pattern:
      /\bindian army\b|\barmy chief\b|\barmy corps\b|\barmy regiment\b|\barmy troops\b/,
  },
  {
    categoryId: 1,
    weight: 3,
    pattern:
      /\barmy\b|\binfantry\b|\bartillery\b|\bregiment\b|\btank\b|\barmoured corps\b/,
  },

  // Navy
  {
    categoryId: 2,
    weight: 5,
    pattern:
      /\bindian navy\b|\bnavy chief\b|\bnaval forces\b|\bnaval vessel\b/,
  },
  {
    categoryId: 2,
    weight: 3,
    pattern:
      /\bnavy\b|\bnaval\b|\bsubmarine\b|\bfrigate\b|\bdestroyer\b|\baircraft carrier\b/,
  },

  // Air Force
  {
    categoryId: 3,
    weight: 5,
    pattern:
      /\bindian air force\b|\biaf\b|\bair force chief\b|\blca tejas\b|\btejas(?:\s+mk[- ]?1a)?\b/,
  },
  {
    categoryId: 3,
    weight: 3,
    pattern:
      /\bair force\b(?!\s+one\b)|\bfighter jet\b|\bfighter aircraft\b|\bfighter squadron\b|\bairbase\b|\bair combat\b/,
  },

  // Defence Technology
  {
    categoryId: 4,
    weight: 5,
    pattern:
      /\bdrdo\b|\bmissile system\b|\bhypersonic\b|\belectronic warfare\b|\bdefence research\b|\bdefense research\b/,
  },
  {
    categoryId: 4,
    weight: 3,
    pattern:
      /\bdrone\b|\buav\b|\bradar\b|\bweapon system\b|\bdefence technology\b|\bdefense technology\b|\btechnology transfer\b|\banti-drone\b|\bcounter-drone\b|\bmissile\b/,
  },

  // Geopolitics
  {
    categoryId: 5,
    weight: 5,
    pattern:
      /\bbilateral defence cooperation\b|\bbilateral defense cooperation\b|\bdefence agreement\b|\bdefense agreement\b|\bmilitary alliance\b|\bstrategic partnership\b/,
  },
  {
    categoryId: 5,
    weight: 3,
    pattern:
      /\bdiplomatic\b|\bdiplomacy\b|\bgeopolitic\b|\bborder tensions\b|\bsanctions\b|\binternational cooperation\b|\bdefence pact\b|\bdefense pact\b/,
  },
];

const indiaPatterns = [
  /\bindia\b/,
  /\bindian\b/,
  /\bindian army\b/,
  /\bindian navy\b/,
  /\bindian air force\b/,
  /\biaf\b/,
  /\bdrdo\b/,
  /\bhal\b/,
  /\bisro\b/,
  /\bmodi\b/,
  /\bministry of defence\b/,
  /\bministry of defense\b/,
  /\btejas\b/,
];

const internationalPatterns = [
  /\bunited states\b/,
  /\busa\b/,
  /\bus army\b/,
  /\bus navy\b/,
  /\bus air force\b/,
  /\bamerican\b/,
  /\bchina\b/,
  /\bchinese\b/,
  /\brussia\b/,
  /\brussian\b/,
  /\bukraine\b/,
  /\bukrainian\b/,
  /\btaiwan\b/,
  /\btaiwanese\b/,
  /\bpakistan\b/,
  /\bpakistani\b/,
  /\bturkey\b/,
  /\bturkish\b/,
  /\biran\b/,
  /\biranian\b/,
  /\bisrael\b/,
  /\bisraeli\b/,
  /\bnorth korea\b/,
  /\bsouth korea\b/,
  /\bsouth korean\b/,
  /\bvietnam\b/,
  /\bvietnamese\b/,
  /\bunited kingdom\b/,
  /\bbritish\b/,
  /\bfrance\b/,
  /\bfrench\b/,
  /\bgermany\b/,
  /\bgerman\b/,
  /\bjapan\b/,
  /\bjapanese\b/,
  /\baustralia\b/,
  /\baustralian\b/,
  /\bnato\b/,
  /\buae\b/,
  /\bunited arab emirates\b/,
];

const bilateralActivityPatterns = [
  /\bjoint\b/,
  /\bbilateral\b/,
  /\bcooperation\b/,
  /\bcollaboration\b/,
  /\bco-development\b/,
  /\bagreement\b/,
  /\bpact\b/,
  /\bdiscuss(?:es|ed|ing)?\b/,
  /\bdiscussion(?:s)?\b/,
  /\bmeeting\b/,
  /\btalks\b/,
  /\bjoint exercise\b/,
  /\bconduct(?:s|ed|ing)? jointly\b/,
];

// Helper: check whether any pattern matches.
function matchesAny(
  text: string,
  patterns: RegExp[]
): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

// Detect whether an article is Indian or international.
export function detectArticleOrigin(
  title: string,
  summary: string | null
): ArticleOrigin {
  const text = `${title} ${summary ?? ''}`.toLowerCase();

  const mentionsIndia = matchesAny(text, indiaPatterns);

  const mentionsInternational = matchesAny(
    text,
    internationalPatterns
  );

  const indicatesBilateralActivity = matchesAny(
    text,
    bilateralActivityPatterns
  );

  if (mentionsIndia && mentionsInternational) {
    return indicatesBilateralActivity
      ? 'international'
      : 'india';
  }

  if (mentionsIndia) {
    return 'india';
  }

  if (mentionsInternational) {
    return 'international';
  }

  return 'uncertain';
}

// Classify an article and calculate its category scores.
export function classifyArticleDetailed(
  title: string,
  summary: string | null
): ArticleClassification {
  const text = `${title} ${summary ?? ''}`.toLowerCase();

  const origin = detectArticleOrigin(title, summary);

  // Detect the three military services.
  // Air Force One is deliberately excluded.
  const servicePatterns = [
    /\barmy\b|\binfantry\b/,
    /\bnavy\b|\bnaval\b/,
    /\bair force\b(?!\s+one\b)|\biaf\b/,
  ];

  const mentionedServices = servicePatterns.filter(
    (pattern) => pattern.test(text)
  ).length;

  // Detect joint-service stories.
  const isJointServiceStory =
    mentionedServices >= 2 ||
    /\btri-service\b|\bthree services\b|\bjoint services\b|\bjoint military exercise\b|\bintegrated defence\b|\bintegrated defense\b/.test(
      text
    );

  const scores: CategoryScore[] = [
    { id: 1, score: 0 },
    { id: 2, score: 0 },
    { id: 3, score: 0 },
    { id: 4, score: 0 },
    { id: 5, score: 0 },
  ];

  // Calculate category scores.
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      const category = scores.find(
        (item) => item.id === rule.categoryId
      );

      if (category) {
        category.score += rule.weight;
      }
    }
  }

  const sortedScores = [...scores].sort(
    (a, b) => b.score - a.score
  );

  const highest = sortedScores[0];
  const secondHighest = sortedScores[1];

  const scoreMap = Object.fromEntries(
    scores.map((item) => [item.id, item.score])
  );

  // Joint-service articles always require manual review.
  if (isJointServiceStory) {
    return {
      categoryId: null,
      status: 'review',
      scores: scoreMap,
      origin,
    };
  }

  // No sufficiently strong category match.
  if (highest.score < 3) {
    return {
      categoryId: null,
      status: 'unclassified',
      scores: scoreMap,
      origin,
    };
  }

  // International articles always require manual review.
  if (origin === 'international') {
    return {
      categoryId: highest.id,
      status: 'review',
      scores: scoreMap,
      origin,
    };
  }

  // Uncertain origin must not be automatically accepted.
  if (origin === 'uncertain') {
    return {
      categoryId: highest.id,
      status: 'review',
      scores: scoreMap,
      origin,
    };
  }

  // Require a strong score and clear category separation.
  if (
    highest.score < 5 ||
    highest.score - secondHighest.score < 3
  ) {
    return {
      categoryId: highest.id,
      status: 'review',
      scores: scoreMap,
      origin,
    };
  }

  return {
    categoryId: highest.id,
    status: 'automatic',
    scores: scoreMap,
    origin,
  };
}

// Preserve the original function for existing callers.
export function classifyArticle(
  title: string,
  summary: string | null
): number | null {
  const result = classifyArticleDetailed(title, summary);

  return result.status === 'automatic'
    ? result.categoryId
    : null;
}