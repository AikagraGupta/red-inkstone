# Red Inkstone 脂硯

A story studio for Chinese and Hong Kong cultural IP. Entry for the Hong Kong AI Agents Challenge, scenario 14, Oriental Story Workshop.

An agent writes a story in one of five forms: short drama, children’s story, short video, podcast or comic. Every line is marked sourced, argued over or made up (attested, disputed or invented in the files). The same mark drives the fact check and the rights ledger.

## [Open the studio](https://red-inkstone.vercel.app/)

Pick a legend and play. To change a story, press **Change this story** on your ticket, then **Direct this shot** to compare two versions of a picture. Set the lighting for the scene, change a costume across the story or direct a single expression. Drag the divider to compare, then apply or close. Changes are saved in this browser. Use **Undo** before leaving the session to reverse an edit.

**Make your own → Watch one being written** replays a writing run. Live writing and Gemini revisions require the studio password. The Vercel deployment uses the server-side environment variables `GEMINI_API_KEY` and `APP_PASSWORD`. The web build runs `node tools/build-web.js`. Run the MCP and A2A servers separately using the instructions below.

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

### Start here

1. **Pick** a legend on the first page. There are seven, and each one opens with a question.
2. **Dress** your hero. The arrows sit beside the hat, hair and clothes they change. The outfit shows up in every shot of the film and on your ticket.
3. **Watch** the film, or skip it.
4. **Guess** what’s real. Five things from the film, three answers: it’s real, nobody agrees, or we made it up. Every answer says why and links to the source. `core/quiz.js` holds the questions, and `npm test` checks each answer against `core/kb.js`.
5. Get your **ticket** stamped. Save it as a picture, go on to the next legend, or press **Change this story** to open the tools below. None of this needs a key.

Scroll down the first page to see how it works: the mistake we’re fixing, the six steps of the pipeline with a real example in each, and the story label. `home.js` builds it from the app’s own facts and labels, so the numbers always match.

Between the steps of the game there’s a short moment: the fire dragon builds itself when you arrive, each legend’s ticket builds itself when you pick it, and a seal stamps your ticket. `veil.js` draws them. They set the pace and don’t stand for work being done, the facts and lines on them are real, and a tap or any key skips them. Each one is shorter the second time, and they’re off for anyone who asks their device for less motion.

**Sixty-Seven Metres** is a second fire dragon story with nothing made up: 9 of its 11 lines rest on facts the sources agree on, and the other 2 say where they don’t. With the fire dragon selected, press **Or see the version with nothing made up** on the first page. It opens on its story label. There’s nobody to dress and nothing to guess.

**Make your own**, the last ticket on the first page, asks four questions, one at a time: which legend, what kind of story, who it’s for and who’s in it. **Watch one being written** shows the real agent running on saved answers: the first drafts are Gemini’s, unedited, and the better ones come from the edited story. The checks run for real, send three drafts back and repair two lines. With a key, **Write it** sends the brief and story context to the model. One run makes several billable requests, and the run page shows each one. A new story then goes down the same path, with guesses made from its own lines.

### The tools behind each story

- **Change it** is the script. **Check it** answers four questions: is it true, does the story add up, is it OK to show in other countries, and who owns it. **Download it** is where you ask for opinions, get files and note permissions. The story’s name, on the left, opens the pictures.
- **How it works** explains the steps and the three circles. **Try the tools**, on the same page, runs each tool by hand. Type a claim, break a plot, draw a shot.
- In **Script**, choose **All scenes** for the current episode or select a scene beside its heading. For example, open episode 3 of **The Grass Dragon**, choose **Change this scene** beside scene 3.2 and ask “Make it a storm. Give Cho a yellow coat.” Scene selection limits script, weather and acting edits. Clothes and other appearance changes follow the character throughout the story. The studio retries an out-of-scope proposal once and rejects it if it still exceeds the selection. Review the before and after pictures and text, then press **Use the new version** or **Keep the old version**. The example above was tested with live Gemini.
- **Characters** starts from anyone in any story, or from nobody. Change age, height, build, skin, 18 hairstyles, face paint, glasses, hats, clothes, patterns, layers, colours, pose and mood. **Swap them in** redraws every shot of a finished story, and can change the name in every line. **Write a new story with them** sends up to three to the writer, who must use them; their names and looks are put back exactly as you made them.
- **Activity**, at the top right, lists everything done on the page. Every edit runs the checks again.

The server defaults to Gemini 3.1 Flash-Lite. It requests structured data for the world, episodes and revisions, then validates the proposed edits locally. A run carries on while you look at other pages, and a button brings you back to it. Use the status button to return to a failed run and resume using the completed outline and parts. Starting a new run replaces the previous retry point. Stopping, reloading or closing the page loses this temporary progress. A request already sent may still consume quota.

**Your Own Story** uses Google Search if available. Only text segments with linked search metadata enter the Gemini research pack. When search is unavailable, open **Use my own research** and supply up to 14 notes, one per line. They bypass search and are sent to the writing provider. Keep sensitive material out of prompts. Web and supplied notes start unverified. Automated checks cannot determine whether a citation supports the meaning of a claim.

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

For an optional browser regression test, install Chrome and Python Playwright and run `python tools/check_ui.py`. It starts an isolated local server with a dummy key and mocked model responses. The test covers draft persistence, failed-run recovery, history and replay after local edits.

## The nine tools

| Tool | Handbook requirement |
|---|---|
| `culture_lookup` | Cultural knowledge base, with sources for controversial content |
| `world_check` | IP worldview, long-term consistency of characters and plot |
| `story_template` | Story genre templates |
| `culture_verify` | Cultural accuracy verification |
| `culture_translate` | Cultural translation in Chinese, English and Portuguese, with a glossary |
| `guofeng_draw` | Guofeng visuals with cross-scene character consistency |
| `market_review` | Market adaptation, compliance pre-review, IP licensing |
| `storyboard_plan` | Shot list, timing and framing for the storyboard |
| `script_export` | Script and storyboard engine, standard formats |

The model writes the three languages together. `culture_translate` checks the result and supplies the glossary.

No tool contains a language model, so results are repeatable and the server works with any model that can call MCP.

## How marks are decided

A fact in the knowledge base has a status: `agreed`, `settled`, `primary`, `single`, `conflict` or `web`. A line can be attested only if every fact it cites is agreed, settled or primary. Numbers in a line must appear in a cited fact. Classical quotations must match the source text character for character. The model does not vote on any of this.

## How the plot is checked

Each scene lists what changes for good: who gets, gives, loses or breaks something, who learns or reveals a secret, who dies, leaves or returns, who makes a promise and keeps it. `RI.plot` replays these in order and flags contradictions. It also compares what people hold in the pictures with what the story says they have. `RI.form` counts what each form requires, such as length, scenes, words per caption or a repeated refrain.

This catches contradictions between listed events. It does not judge whether a plot is good, and it cannot see an event the writer left out.

## Your stories

Every story you write is kept in the browser and shown below the tickets on the first page. **Tell it another way** takes a finished world into another form and keeps its cast, rules and core idea. The project file opens again on any computer from **Open a story you saved**, at the bottom of Download it.

## How the record works

`agent.js` reports every step through `ui.log({ who, tool, text })`, which returns a function that closes the entry with its result and timing. The page draws those entries. `RI.agent.audit(project, ui)` is the full set of checks, and the same code runs during a run, after each edit and on Making of. `core/replay.js` stands in for the model during the full run.

The quick checks take milliseconds, so the page shows them one after another. The times printed are the real ones.

When writing with saved characters, the studio checks the storyboard for each selected character. If any are missing, it asks for a revised final part. A second omission stops the run with the missing names so you can retry the unfinished part.

## How the pictures are made

A character is one small object, `look`. `RI.stage.LOOK` lists every choice, and `cleanLook` drops anything not on the list.

`core/print.js` is the ticket press: flat inks, one dark key line, five layouts, and two ink sets for the seven built-in subjects and the blank ticket. `core/stage.js` draws every storyboard frame from the same inks. `art/` holds printed plates for the built-in stories. A story written live gets its tickets drawn on the spot.

The film plays full screen, wide on a computer and upright on a phone, with ticket title cards between episodes. `sound.js` makes the ambience in the browser from each shot's sound note. The voices are recordings made ahead of time with Kokoro, one for each line. Keys: Space pauses, arrows change shot, M mutes, Esc closes.

On the path everybody sees, the gold ticket-shaped button always moves you on and sits on the left under the words. In the tools, the main button is white or red. The app supports higher contrast, less transparency and less motion.

## Limits

- Seven legends are built in, with 143 sourced facts. Custom subjects use web research or writer-supplied notes, which require human review.
- Period and custom checks are pattern rules. They catch listed mistakes, not every mistake.
- Character consistency is exact because frames are drawn from one puppet. That says nothing about a separate image or video model used later.
- The Cantonese and Portuguese need a native reader before release, and the Hakka line needs the troupe.
- Six examples were written with Claude during development. Fire Dragon Night began as a Gemini draft from a live run. The draft left 21 of 25 lines without a speaker and called an 1880 dance a thousand years old, so it was edited with Claude. Its project file lists the edits. The checks below were added because of it.
- The title, summary and core idea are checked for period claims, numbers and Simplified Chinese. Speech with no speaker is flagged. A first draft with these faults goes back to the model once.
- The updated workflow generated a six-shot short video storyboard with live Gemini. Automated tests use saved or simulated answers to exercise retries and corrections without billing.
- The built-in brief and revision workflows were tested live with Gemini. Search returned a quota error during testing, so successful source mapping was tested using a fixture.
- The rights report organises evidence for a lawyer. It is not legal advice.

## Disclosure

The original studio and artwork were created with Claude. Codex assisted with the Gemini integration, validation, editing, exports and tests. No image model was used. Classical texts come from Project Gutenberg (ebooks 23962, 24114, 24141, 25288). Modern sources are paraphrased and linked in `core/kb.js`. The look pays tribute to 1980s Chinese admission tickets and to Liu Sheng's series [Ticket Design for Ancient Chinese Architecture](https://www.behance.net/gallery/237263161/Ticket-Design-for-Ancient-Chinese-Architecture-01). No artwork was copied or traced. Fonts: Reggae One for titles, Zen Maru Gothic for text, Potta One for Chinese titles; WDXL Lubrifont TC, Yuji Boku, Amarante, Federo and IM Fell Double Pica SC for ticket lettering; Noto Sans HK in PDFs. All web fonts are from Google Fonts. The conversion tables in core/hant.js adapt character pairs from [OpenCC](https://github.com/BYVoid/OpenCC) with additional context rules for Hong Kong forms. See the [Apache 2.0 license](OPENCC-LICENSE.txt). Libraries: MCP SDK, zod, JSZip, jsPDF.
