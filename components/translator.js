const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
const britishOnly = require('./british-only.js');

const reverse = (entries) => Object.fromEntries(
  Object.entries(entries).map(([from, to]) => [to.toLowerCase(), from])
);

const escapePattern = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escapeHtml = (value) => value.replace(/[&<>]/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
})[character]);

function prepare(words, titles, timeSeparator) {
  const phrases = Object.keys(words)
    .sort((left, right) => right.length - left.length)
    .map(escapePattern)
    .join('|');
  const honorifics = Object.keys(titles).map(escapePattern).join('|');
  const alreadyPunctuated = timeSeparator === '.' ? '(?!\\.)' : '';
  const boundary = '[\\p{L}\\p{N}_]';
  const time = '(?:[01]?\\d|2[0-3])' + escapePattern(timeSeparator) + '[0-5]\\d';
  const pattern = new RegExp(
    '(?<!' + boundary + ')(?:(?<time>(?<!\\d[.:])' + time + '(?![.:]\\d))'
      + '|(?<title>' + honorifics + ')' + alreadyPunctuated
      + '|(?<word>' + phrases + '))(?!' + boundary + ')',
    'giu'
  );

  return { words, titles, pattern, timeSeparator };
}

const locales = new Map([
  ['american-to-british', prepare(
    { ...americanToBritishSpelling, ...americanOnly }, americanToBritishTitles, ':'
  )],
  ['british-to-american', prepare(
    { ...reverse(americanToBritishSpelling), ...britishOnly }, reverse(americanToBritishTitles), '.'
  )]
]);

function matchCase(source, replacement) {
  if (/^[A-Z.\s-]{2,}$/.test(source)) return replacement.toUpperCase();
  if (/^\p{Lu}/u.test(source)) return replacement[0].toUpperCase() + replacement.slice(1);
  return replacement;
}

class Translator {
  supports(locale) {
    return locales.has(locale);
  }

  translate(text, locale, highlight = false) {
    const { words, titles, pattern, timeSeparator } = locales.get(locale);
    const encode = highlight ? escapeHtml : (value) => value;
    let translated = '';
    let end = 0;

    for (const match of text.matchAll(pattern)) {
      const original = match[0];
      const key = original.toLowerCase();
      const { time, title } = match.groups;
      const replacement = time
        ? original.replace(timeSeparator, timeSeparator === ':' ? '.' : ':')
        : matchCase(original, (title ? titles : words)[key]);

      if (replacement === original) continue;
      translated += encode(text.slice(end, match.index));
      translated += highlight ? '<span class="highlight">' + encode(replacement) + '</span>' : replacement;
      end = match.index + original.length;
    }

    return end ? translated + encode(text.slice(end)) : text;
  }
}

module.exports = Translator;
