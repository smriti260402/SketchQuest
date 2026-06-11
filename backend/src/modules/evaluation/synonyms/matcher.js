const synonymsData = require('./synonyms.json');

function normalize(word) {
  return (word || '').trim().toLowerCase().replace(/_/g, ' ');
}

function getSynonyms(word) {
  const key = normalize(word);
  return synonymsData[key] || [];
}

function getMatchType(expected, predicted) {
  const a = normalize(expected);
  const b = normalize(predicted);
  if (!a || !b) return 'none';
  if (a === b) return 'exact';
  if (getSynonyms(a).map(normalize).includes(b)) return 'synonym';
  if (getSynonyms(b).map(normalize).includes(a)) return 'synonym';
  return 'none';
}

function wordsMatch(expected, predicted) {
  return getMatchType(expected, predicted) !== 'none';
}

module.exports = {
  synonymsData,
  normalize,
  getSynonyms,
  getMatchType,
  wordsMatch,
};
