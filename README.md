# Red Inkstone 脂硯

A story studio for Chinese and Hong Kong cultural IP. Entry for the Hong Kong AI Agents Challenge, scenario 14, Oriental Story Workshop.

An agent writes a story in one of five forms: short drama, children’s story, short video, podcast or comic. Every line is marked attested, disputed or invented. The same mark drives the fact check and the rights ledger.

## Run it as an app on your own computer

You need Node.js 20 or later.

```
npm ci              # install the export libraries and MCP dependencies
npm run setup       # paste a Gemini API key when asked. It stays hidden and is saved in .env here
npm start           # then open http://127.0.0.1:8080
```

Get a key from Google AI Studio. For a Claude key from the Claude Console instead, use `npm run setup claude`. Without a key, every finished story still plays, checks and exports.

The key stays on the server. The browser never receives it, and `.env` is ignored by git and Docker. If a key is ever pasted into a chat, email or repository, delete it and make a new one.

Settings, all optional, go in `.env`: `GEMINI_MODEL`, `PORT`, `HOST`, `RUNS_PER_HOUR` (a limit per visitor) and `APP_PASSWORD`.

### Try the Gemini workflow

1. Open **Stories** and choose a subject. **Change** selects a format, audience, market and creative angle. **Write with Gemini** sends the brief and relevant story context to the configured model. A run can make multiple billable requests.
2. Try **Tai Hang Fire Dragon**, short drama, with the angle “A young drummer remembers a promise on the eve of the festival.” The finished example **Fire Dragon Night** is on the shelf under **Ready to watch**. You can play it without a key.
3. In **Script**, ask for a change to one episode. Compare the old and new lines, expand the other languages and apply or discard. Use **Undo** to revert an accepted change. **Check evidence** shows the facts a line cites.
4. Choose **Share** to save a project, PDFs, subtitles and production files. Use **Open a Story File** to bring a saved project back.

The server defaults to Gemini 3.1 Flash-Lite. It requests structured data for the world, episodes and revisions, then validates the proposed edits locally. A failed generation can resume using the completed outline and parts while the run screen remains open. Stopping or reloading loses this temporary progress. A request already sent may still consume quota.

**Your Own Story** uses Google Search if available. Only text segments with linked search metadata enter the Gemini research pack. When search is unavailable, choose **Use my own research** and supply up to 14 notes, one per line. They bypass search and are sent to the writing provider. Keep sensitive material out of prompts. Web and supplied notes start unverified. Automated checks cannot determine whether a citation supports the meaning of a claim.

### Put it online

A `Dockerfile` is included. On a host such as Cloud Run, Render or Fly, set `GEMINI_API_KEY` as a secret in the host’s own settings. Set `APP_PASSWORD` too, because anyone who can reach the page can spend your key.

## Run the tools for other agents

```
npm ci
npm test            # local checks with a simulated provider
npm run mcp         # MCP server over stdio
npm run a2a         # A2A endpoint on http://127.0.0.1:8787
```

```json
{ "mcpServers": { "red-inkstone": { "command": "node", "args": ["/full/path/to/red-inkstone/server.js"] } } }
```

## The eight tools

| Tool | Handbook requirement |
|---|---|
| `culture_lookup` | Cultural knowledge base, with sources for controversial content |
| `world_check` | IP worldview, long-term consistency of characters and plot |
| `story_template` | Story genre templates |
| `culture_verify` | Cultural accuracy verification |
| `culture_translate` | Cultural translation in Chinese, English and Portuguese, with a glossary |
| `guofeng_draw` | Guofeng visuals with cross-scene character consistency |
| `market_review` | Market adaptation, compliance pre-review, IP licensing |
| `script_export` | Script and storyboard engine, standard formats |

The model writes the three languages together. `culture_translate` checks the result and supplies the glossary.

No tool contains a language model, so results are repeatable and the server works with any model that can call MCP.

## How marks are decided

A fact in the knowledge base has a status: `agreed`, `settled`, `primary`, `single`, `conflict` or `web`. A line can be attested only if every fact it cites is agreed, settled or primary. Numbers in a line must appear in a cited fact. Classical quotations must match the source text character for character. The model does not vote on any of this.

## How the plot is checked

Each scene lists what changes for good: who gets, gives, loses or breaks something, who learns or reveals a secret, who dies, leaves or returns, who makes a promise and keeps it. `RI.plot` replays these in order and flags contradictions. It also compares what people hold in the pictures with what the story says they have. `RI.form` counts what each form requires, such as length, scenes, words per caption or a repeated refrain.

This catches contradictions between listed events. It does not judge whether a plot is good, and it cannot see an event the writer left out.

## The story shelf

Every story you write is kept in the browser and shown on Stories. Retell It takes a finished world into another form and keeps its cast, rules and core idea. The project file under Share reopens from the shelf, on any computer.

## How the pictures are made

`core/print.js` is the ticket press: flat inks, one dark key line, five layouts, and two ink sets for the five built-in subjects and the blank ticket. `core/stage.js` draws every storyboard frame from the same inks. `art/` holds printed plates for the built-in stories. A story written live gets its tickets drawn on the spot.

The app has four places: Stories, Film, Script and Share. The film plays full screen, wide on a computer and upright on a phone, with ticket title cards between episodes. `sound.js` makes the ambience in the browser from each shot's sound note, with no recordings. Keys: Space pauses, arrows change shot, M mutes, Esc closes.

Controls are white or clear glass, so the pictures carry the colour. Red is kept for proof marks and warnings. The app supports higher contrast, less transparency and less motion.

## Limits

- Five subjects are built in, with 102 sourced facts. Custom subjects use web research or writer-supplied notes, which require human review.
- Period and custom checks are pattern rules. They catch listed mistakes, not every mistake.
- Character consistency is exact because frames are drawn from one puppet. That says nothing about a separate image or video model used later.
- The Cantonese and Portuguese need a native reader before release, and the Hakka line needs the troupe.
- Six examples were written with Claude during development. Fire Dragon Night is a saved Gemini draft from a live run, with three episodes and 14 shots. It is a creative example and needs editorial review before publication.
- The built-in brief and revision workflows were tested live with Gemini. Search returned a quota error during testing, so successful source mapping was tested using a fixture.
- The rights report organises evidence for a lawyer. It is not legal advice.

## Disclosure

The original studio and artwork were created with Claude. Codex assisted with the Gemini integration, validation, editing, exports and tests. No image model was used. Classical texts come from Project Gutenberg (ebooks 23962, 24114, 24141, 25288). Modern sources are paraphrased and linked in `core/kb.js`. The look pays tribute to 1980s Chinese admission tickets and to Liu Sheng's series [Ticket Design for Ancient Chinese Architecture](https://www.behance.net/gallery/237263161/Ticket-Design-for-Ancient-Chinese-Architecture-01). No artwork was copied or traced. Fonts: the device's system font for controls; Potta One, Reggae One, WDXL Lubrifont TC, Yuji Boku, Amarante, Federo and IM Fell Double Pica SC for ticket lettering; Noto Sans HK in PDFs. All web fonts are from Google Fonts. Libraries: MCP SDK, zod, JSZip, jsPDF.
