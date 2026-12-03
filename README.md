# UserMap

UserMap is a local tool for keeping notes about yourself and your work ("context") in one place: a map of categories and facts that you edit in the browser, plus a small local server that stores imported documents in SQLite and makes them searchable. Everything runs on your own machine; there is no account, no sign-in and no hosted service to set up.

## Quick start

Needs Node.js and npm (tested with Node 22 and npm 10). `npm install` builds or downloads the native SQLite module, so on unusual platforms it may need a C++ toolchain.

```bash
git clone https://github.com/mhkr9100/UserMap.git
cd UserMap
npm install

npm run dev:server   # terminal 1: local API server on http://localhost:5185
npm run dev          # terminal 2: web app on http://localhost:3000
```

Open http://localhost:3000. On first run a dialog offers to set up an AI engine; choose "Skip for now" unless you want the chat page. No `.env` file is needed.

To serve a production build instead of the dev server: `npm run build && npm run preview` (http://localhost:4173, still needs `npm run dev:server`).

## What you can do

- **Build a map.** In Data Studio, add categories and facts, edit and delete them, and look at the same map as a mind map, a tree, a flow chart or a sortable list.
- **Search the map.** The Context page filters facts by keyword, importance and category.
- **Import documents.** Paste text or upload a `.txt`, `.md`, `.csv` or `.json` file. The server stores it, indexes it for full-text search and runs a rule-based extractor that picks out sentences that look like decisions, preferences, milestones, problems or feelings. No language model is involved.
- **See what happened.** User Files lists imports; Logs lists every event the server recorded.
- **Query imported text over HTTP**, for example from your own scripts or agents:

  ```bash
  curl -X POST http://localhost:5185/api/context \
    -H 'Content-Type: application/json' -d '{"query": "sqlite"}'
  curl 'http://localhost:5185/api/prism/memories?q=sqlite'
  ```

- **Chat (optional).** The Prism Agent page is a chat that can look up the map and imported documents. It needs a language model that you provide (see below).

## Where data is stored

There are two stores and they are not synchronised with each other.

| What | Where |
|---|---|
| The map (categories and facts) | The browser's `localStorage`, key `usermap_local_tree`. Per browser; the server is not involved. |
| Imports, extracted items, logs, connector settings, chat sessions | SQLite file `~/.usermap/usermap.db`, written by the local server. Set `USERMAP_DATA_DIR` to use another folder. |
| AI engine key or URL chosen in the chat setup dialog | The browser's `localStorage`. |

Nothing is encrypted. Tokens, webhook URLs and keys saved on the Connectors page sit in the SQLite file as plain text. Imports do not appear in the map, and the Context page does not search them; use the API calls above, the server panel (below) or the chat.

Network use: the server listens on `127.0.0.1` only and makes no outbound calls on its own. The web app loads two fonts from Google Fonts (`index.css`) and falls back to system fonts when offline. If you connect a hosted AI engine, your chat messages and the looked-up context go from the browser to that provider.

## Optional connectors

All of these are optional, and each uses credentials you supply yourself. Nothing is pre-configured.

| Connector | State in this version |
|---|---|
| AI engine for chat: local Ollama, or your own API key for one of three hosted providers | Works from the chat setup dialog. Requests go directly from the browser to the provider. |
| Slack, Instagram, Facebook ("Pull" tab) | Settings only: saves a token and an interval. Nothing is fetched. |
| n8n, Make, custom webhook ("Push" tab) | Settings only: saves a URL. No events are sent. |
| Custom APIs | Settings only: saves endpoint definitions. They are not called. |
| Slack OAuth in the server panel | Stores an OAuth token from your own Slack app (`SLACK_*` in `apps/server/.env.example`). Messages are not synced. |
| Slack, GitHub and Gmail adapters in `services/integrations/` | Code only: no screen uses them, and the token-exchange routes they call do not exist on the server. |

Environment variables are listed, with placeholders only, in `.env.example` (web app) and `apps/server/.env.example` (server).

## Repository layout

```
App.tsx, index.tsx, components/, hooks/, services/, types.ts
                     The app: a Vite + React web app (port 3000). This is the
                     one to run.
apps/server/         Local API server: Express + SQLite (better-sqlite3), port 5185.
  src/routes/        HTTP routes (import, context search, logs, connectors, chat sessions)
  src/services/      Rule-based extractor
  tests/             Server tests
apps/desktop/        A second, much smaller web page (port 5173): server status,
                     the Slack OAuth button and a search box over imported
                     documents. Run with `npm run dev --workspace=apps/desktop`.
electron/            Electron wrapper that opens the web app in a desktop window
                     (`npm run dev:app`, `npm run build:app`).
```

## Scripts and tests

```bash
npm test             # vitest: 42 tests (server database and extractor, list/flow views, context merge)
npm run lint         # type-check the whole repo
npm run build        # type-check and build the web app
npm run build:server # compile the server to apps/server/dist
npm run build:desktop
```

The tests use a temporary data folder and do not touch `~/.usermap`.

## Status

Checked on Linux with Node 22, in headless Chromium, with no environment variables set.

**Works**

- Install, type-check, all three builds and the test suite.
- Map: add a category and a fact, see them in the mind map, tree, flow chart and list, find them on the Context page, and still have them after a reload.
- Import of pasted text and of `.md` files; listing in User Files and Logs; full-text search through `POST /api/context` and `GET /api/prism/memories?q=`; the search box in `apps/desktop`.
- Connectors page: saving and clearing settings.

**Partly works**

- PDF, DOCX and XLSX uploads are accepted, but text is only extracted if you install `pdf-parse`, `mammoth` or `xlsx` in `apps/server`. Without them a placeholder note is stored and the import is still reported as successful.
- Pull, push and custom API connectors store settings and do nothing else.
- The extractor is keyword-based (its marker lists are adapted from the MemPalace project) and will miss or mislabel things.
- The "consolidate" action in the code is a stub; the map is only changed by you or by the chat.

**Not tested**

- Chat with a real model. The chat flow (connect, ask, look up imported text, save the session) was only run against a local stand-in for Ollama's HTTP API. Real Ollama and the three hosted providers were not tried.
- Slack OAuth, and anything else that needs third-party credentials.
- The Electron wrapper and its packaged builds. Note that it does not start the API server for you.
- macOS and Windows.
