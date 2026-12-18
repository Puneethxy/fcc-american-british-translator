const chai = require('chai');
const chaiHttp = require('chai-http');
const assert = chai.assert;
const server = require('../server.js');

chai.use(chaiHttp);

suite('Functional Tests', () => {
  const text = 'Dr. Grosh likes yogurt at 12:15.';
  const locale = 'american-to-british';
  const highlight = (value) => '<span class="highlight">' + value + '</span>';
  const cases = [
    ['Translation with text and locale fields', { text, locale }, {
      text,
      translation: highlight('Dr') + ' Grosh likes ' + highlight('yoghurt') + ' at ' + highlight('12.15') + '.'
    }],
    ['Translation with text and invalid locale field', { text, locale: 'invalid' },
      { error: 'Invalid value for locale field' }],
    ['Translation with missing text field', { locale }, { error: 'Required field(s) missing' }],
    ['Translation with missing locale field', { text }, { error: 'Required field(s) missing' }],
    ['Translation with empty text', { text: '', locale }, { error: 'No text to translate' }],
    ['Translation with text that needs no translation', { text: 'Hello world!', locale },
      { text: 'Hello world!', translation: 'Everything looks good to me!' }]
  ];

  for (const [name, body, expected] of cases) {
    test(name, () => chai.request(server).post('/api/translate').send(body).then((res) => {
      assert.strictEqual(res.status, 200);
      assert.deepEqual(res.body, expected);
    }));
  }
});
