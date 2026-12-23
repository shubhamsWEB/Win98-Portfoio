# Shubham 98

Windows 98 themed personal portfolio: real window management, responsive down to phones.

```sh
npm install
npm run dev    # local dev
npm run build  # outputs to build/
npm test       # window manager checks
```

All visitor-facing copy lives in `src/content.js`.

- **Project pictures** go in `src/assets/projects/<id>.jpg` (560 x 373).
- **The Murmur film** in Media Player streams from usemurmur.org, so a new film there shows here without a change. If its length changes, update `film.seconds`.
- **The share picture** for links to the site is `public/og.jpg` (1200 x 630).

## Floppy, the AI assistant

Needs `ANTHROPIC_API_KEY` set in Netlify's environment variables. Spending is capped in code: 5 requests a minute per IP, 20 a day per IP, and 200 a day in total (`src/assistant.js`). Without it, Floppy still shows updates and says the AI is offline. Use `npx netlify-cli dev` to run the chat locally, because `npm run dev` doesn't serve functions.

To post an update, add an entry to `src/updates.json` and push to `master`. Floppy pops it up once for each visitor and can answer questions about it:

```json
{
  "id": "unique-id",
  "date": "2026-11-05",
  "source": "LinkedIn",
  "title": "Short headline",
  "text": "A sentence or two.",
  "url": "https://www.linkedin.com/posts/..."
}
```
 Deep links work: `/#projects`, `/#about`, `/#contact`.
