/**
 * Local, rule-based review insights.
 *
 * This intentionally uses NO external AI service and NO new dependencies or
 * environment variables: it derives sentiment, common complaints, praised
 * items and improvement recommendations purely from the stored reviews using
 * keyword heuristics. That keeps the feature self-contained and within the
 * project's existing configuration.
 */

const POSITIVE_MIN = 4; // 4–5 stars = positive
const NEGATIVE_MAX = 2; // 1–2 stars = negative

const STOPWORDS = new Set([
  "the", "and", "for", "was", "were", "are", "with", "you", "your", "our",
  "his", "her", "its", "they", "them", "this", "that", "these", "those",
  "from", "have", "has", "had", "not", "but", "too", "also", "very", "just",
  "get", "got", "all", "any", "can", "out", "up", "down", "when", "what",
  "which", "who", "will", "would", "could", "should", "then", "than", "there",
  "here", "about", "into", "over", "some", "such", "only", "own", "same",
  "been", "being", "did", "does", "doing", "how", "why", "where", "please",
  "pls", "sir", "madam", "food", "order", "ordered", "restaurant", "chef",
  "station", "really", "much", "more", "most", "one", "two", "like", "want",
  "would", "make", "made", "time", "again", "well", "good", "bad", "great",
]);

// Topic dictionary used to translate raw keywords into understandable themes.
const TOPICS = [
  {
    key: "delivery",
    label: "Delivery speed / rider",
    words: ["delivery", "deliver", "delivered", "rider", "late", "delay", "delayed", "slow", "fast", "quick", "quickly", "waiting", "wait", "timing", "arrived", "arrive"],
  },
  {
    key: "taste",
    label: "Taste & flavour",
    words: ["taste", "tasty", "tasteless", "flavour", "flavor", "flavourful", "delicious", "yummy", "bland", "spicy", "savoury", "savory"],
  },
  {
    key: "quality",
    label: "Food quality",
    words: ["quality", "fresh", "freshness", "stale", "burnt", "burned", "raw", "undercooked", "oily", "greasy", "soggy"],
  },
  {
    key: "portion",
    label: "Portion size",
    words: ["portion", "size", "quantity", "small", "less", "enough", "tiny", "huge", "big"],
  },
  {
    key: "price",
    label: "Value for money",
    words: ["price", "pricey", "expensive", "cheap", "value", "worth", "cost", "affordable", "reasonable"],
  },
  {
    key: "service",
    label: "Staff & service",
    words: ["staff", "service", "behaviour", "behavior", "rude", "polite", "friendly", "helpful", "manager", "rider"],
  },
  {
    key: "packaging",
    label: "Packaging",
    words: ["packaging", "packing", "pack", "box", "leaking", "leaked", "spilled", "spill", "sealed"],
  },
  {
    key: "temperature",
    label: "Food temperature",
    words: ["cold", "hot", "warm", "tepid", "temperature", "heat"],
  },
  {
    key: "accuracy",
    label: "Order accuracy",
    words: ["wrong", "missing", "incomplete", "forgot", "forgotten", "incorrect", "mistake", "mixed"],
  },
];

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));
}

function rankWords(comments) {
  const counts = new Map();
  for (const comment of comments) {
    for (const word of tokenize(comment)) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }
  return [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );
}

function summarizeTopics(comments, rankedWords) {
  const tokenCache = comments.map((comment) => tokenize(comment));
  const results = [];

  for (const topic of TOPICS) {
    let count = 0;
    let sample = "";
    for (let i = 0; i < comments.length; i += 1) {
      const tokens = tokenCache[i];
      if (topic.words.some((word) => tokens.includes(word))) {
        count += 1;
        if (!sample && String(comments[i] || "").trim()) {
          sample = comments[i].trim();
        }
      }
    }
    if (count > 0) {
      const keywords = rankedWords
        .filter(([word]) => topic.words.includes(word))
        .slice(0, 4)
        .map(([word, freq]) => `${word} (${freq})`);
      results.push({ topic: topic.label, count, keywords, sample });
    }
  }

  return results.sort((a, b) => b.count - a.count).slice(0, 5);
}

const TOPIC_RECOMMENDATIONS = {
  "Delivery speed / rider":
    "Delivery times are a recurring theme — review rider dispatch and set clearer estimated-time expectations.",
  "Food temperature":
    "Multiple comments mention temperature — improve insulation/packaging so food arrives hot.",
  "Order accuracy":
    "Order accuracy is mentioned — add a double-check step before every handoff.",
  "Staff & service":
    "Staff/service is mentioned — a short customer-service refresher may help.",
  "Portion size":
    "Portion size is mentioned — verify portions match what the menu promises.",
  "Value for money":
    "Pricing/value is mentioned — review deal pricing or add clearer value bundles.",
  Packaging:
    "Packaging is mentioned — reinforce leak-proof, spill-safe packing.",
  "Food quality":
    "Food quality is mentioned — audit prep consistency and ingredient freshness.",
  "Taste & flavour":
    "Taste/flavour is mentioned — revisit seasoning and recipe consistency.",
};

function buildRecommendations({ total, average, positive, neutral, negative, complaintTopics }) {
  if (!total) {
    return ["Not enough reviews yet to generate insights."];
  }

  const recommendations = [];

  if (average >= 4.5) {
    recommendations.push(
      "Ratings are excellent — keep it up and consider featuring your best reviews on the website."
    );
  } else if (average >= 4) {
    recommendations.push(
      "Overall sentiment is positive. Addressing the recurring issues below can push you toward a 4.5+ average."
    );
  } else if (average >= 3) {
    recommendations.push(
      "Ratings are mixed — prioritise the most common complaints to lift the average."
    );
  } else {
    recommendations.push(
      "Ratings are low — urgently review food quality, order accuracy and delivery times."
    );
  }

  const negativePercent = total ? (negative / total) * 100 : 0;
  if (negativePercent >= 30) {
    recommendations.push(
      `${Math.round(negativePercent)}% of reviews are 1–2 stars — investigate these recurring problems before they spread.`
    );
  }

  if (positive >= total * 0.6 && total >= 5) {
    recommendations.push(
      "A strong majority of customers are happy — ask them to leave reviews to build social proof."
    );
  }

  for (const topic of complaintTopics || []) {
    const suggestion = TOPIC_RECOMMENDATIONS[topic];
    if (suggestion) recommendations.push(suggestion);
  }

  // De-duplicate while preserving order.
  return [...new Set(recommendations)].slice(0, 6);
}

function buildReviewInsights(reviews) {
  const list = Array.isArray(reviews) ? reviews.filter(Boolean) : [];
  const total = list.length;
  const average = total
    ? list.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / total
    : 0;

  let positive = 0;
  let neutral = 0;
  let negative = 0;
  for (const review of list) {
    const rating = Number(review.rating) || 0;
    if (rating >= POSITIVE_MIN) positive += 1;
    else if (rating <= NEGATIVE_MAX) negative += 1;
    else neutral += 1;
  }

  const percent = (value) => (total ? Math.round((value / total) * 1000) / 10 : 0);

  const negativeComments = list
    .filter((review) => Number(review.rating) <= NEGATIVE_MAX)
    .map((review) => review.comment || "");
  const positiveComments = list
    .filter((review) => Number(review.rating) >= POSITIVE_MIN)
    .map((review) => review.comment || "");

  const complaintWords = rankWords(negativeComments);
  const praiseWords = rankWords(positiveComments);

  const commonComplaints = summarizeTopics(negativeComments, complaintWords);
  const praisedItems = summarizeTopics(positiveComments, praiseWords);

  return {
    total,
    average: Math.round(average * 10) / 10,
    sentiment: {
      positive,
      neutral,
      negative,
      positivePercent: percent(positive),
      neutralPercent: percent(neutral),
      negativePercent: percent(negative),
    },
    commonComplaints,
    praisedItems,
    recommendations: buildRecommendations({
      total,
      average,
      positive,
      neutral,
      negative,
      complaintTopics: commonComplaints.map((item) => item.topic),
    }),
  };
}

module.exports = {
  buildReviewInsights,
};
