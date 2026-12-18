# American British Translator

A full-stack [freeCodeCamp project](https://www.freecodecamp.org/learn/quality-assurance/quality-assurance-projects/american-british-translator) that translates British and American spelling, terminology, honorifics, and times.

Run `npm ci` to install dependencies and `npm start` to launch the app. Set `PORT` in a local `.env` file to use a port other than 3000. Run `npm test` for the 24 unit tests and 6 functional tests, or set `NODE_ENV=test` to run them at startup.

The `POST /api/translate` endpoint accepts `text` and `locale` fields. The locale can be `american-to-british` or `british-to-american`. The response includes the original text and a translation with highlighted changes.
