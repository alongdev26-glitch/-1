import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatRefHe, gematria, hebrewNumeralLetters, parseRefString, sefariaRef, stripNikud, stripTaamim, tokenize, cleanSefariaHtml } from './hebrew.ts';

const VERSE = 'וַיְהִ֞י בְּי֨וֹם כַּלּ֣וֹת מֹשֶׁ֗ה לְהָקִ֣ים אֶת־הַמִּשְׁכָּ֡ן';

test('strip cantillation keeps vowels', () => {
  assert.equal(stripTaamim(VERSE), 'וַיְהִי בְּיוֹם כַּלּוֹת מֹשֶׁה לְהָקִים אֶת־הַמִּשְׁכָּן');
});

test('strip nikud leaves bare letters and maqaf', () => {
  assert.equal(stripNikud(VERSE), 'ויהי ביום כלות משה להקים את־המשכן');
});

test('tokenize splits on maqaf', () => {
  const t = tokenize(stripNikud(VERSE));
  assert.equal(t.length, 7);
  assert.deepEqual(t[5], { text: 'את־', joined: true });
  assert.deepEqual(t[6], { text: 'המשכן', joined: false });
});

test('numerals', () => {
  assert.equal(hebrewNumeralLetters(15), 'טו');
  assert.equal(hebrewNumeralLetters(16), 'טז');
  assert.equal(gematria(25), 'כ״ה');
  assert.equal(gematria(1), 'א׳');
  assert.equal(gematria(787), 'תשפ״ז');
});

test('refs', () => {
  const r = { k: 'Numbers', b: '7:1', e: '7:17' };
  assert.equal(sefariaRef(r), 'Numbers.7.1-7.17');
  assert.equal(formatRefHe(r), 'במדבר ז, א–יז');
  assert.equal(formatRefHe({ k: 'Genesis', b: '37:1', e: '40:23' }), 'בראשית לז, א – מ, כג');
  assert.deepEqual(parseRefString('Zechariah 2:14-4:7'), { k: 'Zechariah', b: '2:14', e: '4:7' });
  assert.deepEqual(parseRefString('I Kings 7:40-50'), { k: 'I Kings', b: '7:40', e: '7:50' });
  assert.equal(sefariaRef({ k: 'I Kings', b: '7:40', e: '7:50' }), 'I_Kings.7.40-7.50');
});

test('clean sefaria html', () => {
  assert.equal(cleanSefariaHtml('אָמֵן׃ <span class="mam-spi-pe">{פ}</span><br>'), 'אָמֵן׃');
  assert.equal(cleanSefariaHtml('א<sup class="footnote-marker">*</sup><i class="footnote">note</i> ב'), 'א ב');
});
