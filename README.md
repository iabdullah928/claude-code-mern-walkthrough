# Claude Code MERN Walkthrough

A small MERN notes app plus a recorded walkthrough of adding a real feature with **Claude Code**: context, plan, build layer by layer, review the AI's diff, test, commit, and roll back with Git.

> Own demo project built by Muhammad Abdullah. Not client work.

## Demo
▶️ **Loom walkthrough:** _add link after recording_

🎬 **Demo video:** [docs/demo.mp4](docs/demo.mp4) · **Case study:** [CASE_STUDY.md](CASE_STUDY.md)

![The notes app](docs/app.png)

## What it shows
- A `CLAUDE.md` that gives Claude the stack, folder map, commands and coding rules
- Planning a feature before any code, split into **database → API → UI → tests**
- Reviewing Claude's diff on screen and catching a real mistake (server-side validation / update whitelist)
- Running tests, committing one feature per commit, and undoing a bad change with `git revert`
- A repeatable [5-step checklist](docs/CHECKLIST.md)

## The app
Create, edit, pin, search and delete notes. Pinned notes sit in their own section, edits happen in place, a deleted note can be brought back from the toast, and the keyboard works throughout (`n` new note, `/` search, `Ctrl+Enter` save, `Esc` cancel). Loading, empty, no-results and error states are all designed, and the layout works down to phone width.

| Layer | Tech |
|---|---|
| Database | MongoDB + Mongoose 8 (schema-level validation) |
| API | Node 18+, Express 4, central error handler, `{error}` responses |
| Client | React 18 + Vite 6, plain CSS, self-hosted fonts (no UI library) |
| Tests | Jest + Supertest + in-memory MongoDB |

```
server/src/models/Note.js     schema + validation
server/src/routes/notes.js    REST routes (/api/notes)
server/src/app.js             app factory + error handling
server/tests/                 API tests
client/src/api.js             all fetch calls
client/src/components/        NoteForm, NoteList
```

## How to run
Requirements: Node 18+, and MongoDB running locally (or a free MongoDB Atlas URI).

```bash
git clone <this-repo-url>
cd claude-code-mern-walkthrough
cp .env.example .env          # edit MONGODB_URI if not using local Mongo
npm install
npm test                      # API tests use an in-memory MongoDB (downloads once)
# or against a real MongoDB: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/notes_test npm test
npm run dev                   # API on :5000, app on http://localhost:5173
```

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/notes?q=` | pinned first, then most recently updated; `q` searches title + body |
| POST | `/api/notes` | `{ title, body?, pinned? }` → 201 |
| PATCH | `/api/notes/:id` | whitelisted fields only |
| DELETE | `/api/notes/:id` | 204 |

Errors are always `{ "error": "..." }` with status 400, 404 or 500.

## Results
API test suite: **14/14 passing** (in-memory MongoDB on Windows, and against a MongoDB-compatible server in CI-style runs).

_Fill in from the recording: time to ship the feature, number of Claude prompts, issues caught in review, tests added._

| Metric | Value |
|---|---|
| Time from plan to merged feature | |
| Prompts used | |
| Issues caught in diff review | |
| Tests before → after | 14 → |
