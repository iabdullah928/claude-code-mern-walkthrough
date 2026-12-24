# CLAUDE.md — project context for Claude Code

## What this is
A small MERN notes app: create, edit, pin, search and delete notes.
It exists to demonstrate a disciplined AI-assisted workflow, so keep changes small and reviewable.

## Stack
- **Database:** MongoDB via Mongoose 8
- **API:** Node 18+, Express 4 (CommonJS)
- **Client:** React 18 + Vite 6 (ES modules, plain CSS, no UI library)
- **Tests:** Jest + Supertest + mongodb-memory-server (server only)

## Folder map
```
server/src/index.js          entry point: loads .env, connects Mongo, starts Express
server/src/app.js            createApp(): middleware, routes, central error handler
server/src/models/Note.js    Mongoose schema (validation lives HERE)
server/src/routes/notes.js   REST routes for /api/notes
server/tests/notes.test.js   API tests (in-memory MongoDB)
client/src/api.js            the ONLY place that calls fetch
client/src/App.jsx           state + data loading
client/src/components/       NoteForm.jsx, NoteList.jsx (presentational)
client/src/styles.css        all styles (design tokens at the top)
client/public/fonts/         self-hosted Newsreader + Hanken Grotesk
```

## Commands
| Task | Command (run from repo root) |
|---|---|
| Install | `npm install` |
| Run API + client | `npm run dev` (API :5000, client :5173) |
| Run tests | `npm test` |
| Build client | `npm run build` |

## API contract
- `GET /api/notes?q=` → array, pinned first, then newest `updatedAt`
- `POST /api/notes` `{title, body?, pinned?}` → 201
- `PATCH /api/notes/:id` → only fields in `ALLOWED_UPDATE_FIELDS` can change
- `DELETE /api/notes/:id` → 204
- Errors are always `{ "error": "message" }` with 400 (bad input) / 404 / 500.
- Notes are returned with `id` (never `_id`, never `__v`).

## Coding rules
1. **Plan before code.** For any feature, first list the files you will touch per layer (DB → API → UI → tests) and wait for approval.
2. **Validate on the server.** Client-side checks are for UX only; the Mongoose schema and routes must reject bad data on their own.
3. When adding a field to the model, also update `ALLOWED_UPDATE_FIELDS` in `routes/notes.js` if it should be editable.
4. Every new or changed API behaviour gets a test in `server/tests/`.
5. Components never call `fetch`; add a function to `client/src/api.js`.
6. No new npm dependencies without asking first.
7. Keep the existing style: 2-space indent, single quotes, async/await, no TypeScript.
8. Never commit `.env` or secrets.

## Git workflow
- One feature per commit, message in imperative form: `Add tags to notes`.
- Run `npm test` before every commit.
- Undo a pushed/committed mistake with `git revert <sha>`, never by rewriting shared history.
