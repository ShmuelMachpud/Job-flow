# Job-flow server

Express + TypeScript + PostgreSQL API. Requires Node.js 22+ and a running PostgreSQL.

```bash
cd server
npm install
createdb job_flow          # or: psql -U postgres -c "CREATE DATABASE job_flow"
cp .env.example .env       # then set your own DATABASE_URL and GOOGLE_CLIENT_ID
npm run db:migrate         # creates the tables
npm run dev
```

Check it: `GET http://localhost:3000/api/health` returns `{"status":"ok","database":"up"}`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Run with reload on change |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type check only |
| `npm run db:migrate` | Run the new SQL files in `migrations/` |
| `npm run db:migrate:prod` | The same, from the compiled build |

## Structure

Each feature has its own folder in `src/features/`, with a folder per layer: `router`, `controller`, `service`,
`dal` (plain SQL), `types`, and `utils` or `helpers` when needed. Code used by several features is in `src/shared/`.
Files are camelCase and folders are kebab-case.

To change the database, add a new numbered file to `migrations/`. Do not edit one that has already run.

## Signing in with Google

1. In [Google Cloud](https://console.cloud.google.com/auth/clients), create an OAuth client of type **Web application**.
2. Under **Authorized JavaScript origins**, add `http://localhost` and `http://localhost:5173`.
3. Put the client ID in `GOOGLE_CLIENT_ID` in `server/.env`, and in `VITE_GOOGLE_CLIENT_ID` in `client/.env`.
   The client secret is not needed.

| Endpoint | What it does |
| --- | --- |
| `POST /api/auth/google` | Takes `{ "credential": "<Google ID token>" }`, creates or updates the user, and sets the session cookie |
| `POST /api/auth/logout` | Ends the session |
| `GET /api/users/me` | The signed-in user, or 401 |

Sessions last 30 days. Any Google account can sign in. Put `requireAuth` before a route that needs a signed-in user.
Set `NODE_ENV=production` in production, so that the cookie is sent only over HTTPS.

## Platforms

The places where a user finds jobs and recruiters. Each user sees and changes only their own, and names are unique
per user. A new user starts with LinkedIn, and can edit or delete it. All of these need a signed-in user.

| Endpoint | What it does |
| --- | --- |
| `GET /api/platforms` | The user's platforms, sorted by name |
| `POST /api/platforms` | Adds a platform from `{ "name": "...", "url": "https://...", "type": "job_board" }`. `url` is optional, and `type` is `network` when missing |
| `PUT /api/platforms/:id` | Replaces the name, the link and the type |
| `DELETE /api/platforms/:id` | Deletes the platform, or answers 409 when it has publications |

A platform of type `network`, such as LinkedIn, has posts, people and jobs. One of type `job_board`, such as Job Space, has
only jobs. A job saved from a job board without a publisher gets the board's name as its `publishedBy`, through
`POST /api/jobs` and through an agent.

## Publications

Something the user found on a platform: a LinkedIn post, an ad on a job board, a message in a group. It can lead to
several jobs, or only to a contact. All of these need a signed-in user.

| Endpoint | What it does |
| --- | --- |
| `GET`, `POST /api/publications` and `GET`, `PUT`, `DELETE /api/publications/:id` | Publications. Only `platformId` is required. Optional: `url`, `text`, `publishedByContactId` or `publishedBy`, `publishedDate`, `contactId`, `notRelevant`, `closed`, `type` (`job`, `contact` or `other`, and `job` when missing). `PUT` replaces all of them. `POST` also takes a `job`, with the same fields as `POST /api/jobs`, and adds it from the publication. Deleting answers 409 when the publication has jobs |

The publisher is a contact, or a name for a page or a group. With `publishedByContactId`, `publishedBy` is ignored in the
request and is the contact's name in the answer.

Links to jobs on Job Space (`jobs.ti-space.com`) are saved without their query, which changes with each visit, so that the
same job is recognized.

The answer also has the publication's `jobs`, its `contacts` (the publisher, its own and those of its jobs) and a read-only `status`:
`not_relevant` when the user marked it, `closed` when all its jobs are closed or the user closed one that has no jobs, `in_progress` after the user was in touch
with someone about it, and otherwise `new`.

## Companies, contacts and history

Each user sees and changes only their own. All of these need a signed-in user. `PUT` replaces all the fields.
Dates are `YYYY-MM-DD`.

| Endpoint | What it does |
| --- | --- |
| `GET`, `POST /api/companies` and `GET`, `PUT`, `DELETE /api/companies/:id` | Companies: `name` (unique per user), `type` (`employer` or `recruiter`), and optional `careersUrl` and `lastCheckedDate`: the page with its open jobs, and when the user last looked there. A company with a `careersUrl` is one that the user follows. Deleting a company keeps its contacts and jobs |
| `GET`, `POST /api/contacts` and `GET`, `PUT`, `DELETE /api/contacts/:id` | Contacts. Only `name` is required. Optional: `companyId`, `jobTitle`, `type`, `phone`, `email`, `linkedinUrl`, `linkedinStatus`. Deleting a contact deletes its own history and tasks, and keeps its jobs |
| `GET`, `POST /api/timeline/contacts/:contactId` | A contact's history, newest first: `type`, `date` and an optional `note`. The list also holds the events of the contact's jobs. `connection_requested` and `connection_accepted` set the contact's `linkedinStatus`, and moving `linkedinStatus` a step forward adds them |
| `PUT`, `DELETE /api/timeline/:id` | Edits or deletes one event |

## Jobs

Each user sees and changes only their own. All of these need a signed-in user.

| Endpoint | What it does |
| --- | --- |
| `GET`, `POST /api/jobs` and `GET`, `PUT`, `DELETE /api/jobs/:id` | Jobs. Only `role` is required. Optional: `companyId`, `companyName`, `viaCompanyId`, `contactId`, `publicationId`, `platformId`, `url`, `submitMethod`, `submitTo`, `publishedBy`, `publishedDate`, `location`, `workMode`, `employmentScope`, `experienceLevel`, `requirements`, `postText`, `notes`, `fit` (`good`, `borderline` or `poor`). `PUT` replaces all of them. `POST` also takes a `firstEvent` for the job's timeline. Deleting a job deletes its timeline and tasks |
| `GET`, `POST /api/timeline/jobs/:jobId` | A job's timeline, newest first: `type`, `date` and an optional `note`. It also shows the LinkedIn connection events of the job's contact, and one that is added here is saved on the contact. `POST` with `finishTasks: true`, for an event that closes the job, also marks the job's open tasks as done |

A job's company is its workplace. When the workplace is not one of the user's companies, `companyId` is `null` and
`companyName` is its name or a short description. With a `companyId`, `companyName` is ignored in the request.
`viaCompanyId` is the agency or other company that recruits for the workplace.

`submitMethod` and `submitTo` say how to apply, such as `email` and an address. A `cv_sent` event has them too, for how
the CV was actually sent, and so do `message_sent` and `follow_up_sent`, for the channel and the recipient. With `website`, `submitTo` must be a link.

Every job with a platform has a publication, and takes `platformId`, `url`, `publishedBy`, `publishedDate` and `postText`
from it. With a `publicationId`, those five are ignored in the request. With only a `platformId`, the job joins the
publication that has the same link or text, or gets a new one.

A job's `stage` is read-only: it is the type of the last stage event in its timeline, or `null` before the first one. `stages`, read-only too, lists every stage that is in the timeline.
`sent`, read-only too, is the last CV that was sent (`type`, `date`, `submitMethod`, `submitTo`, `cvId`, `cvName`), or the
last message when no CV was sent, or `null`.
To change it, add an event. A `cv_ready` or `message_sent` event sets the stage only when the job has no other stage event. An event with a future date, such as a planned interview, counts from the day it was added.

The allowed values are in each feature's `types` folder. A new value also needs a migration, because the database
checks them too.

## Tasks and goals

A task is done once, by a date. A goal repeats every day or week, and its progress is counted from the timeline. Each
user sees and changes only their own. All of these need a signed-in user.

| Endpoint | What it does |
| --- | --- |
| `GET`, `POST /api/tasks` and `PUT`, `DELETE /api/tasks/:id` | Tasks: `title`, `dueDate`, and optionally `dueTime` (`HH:MM`, Israel time), `messageText` (a message ready to be sent) and a `jobId` or a `contactId`, but not both. `PUT` replaces all of them |
| `POST /api/tasks/:id/done` | Marks a task as done. With an `event`, also adds it to the timeline of the task's job or contact. Answers 409 when the task is already done |
| `POST /api/tasks/:id/reopen` | Opens it again. An event that was added stays |
| `GET`, `POST /api/goals` and `PUT`, `DELETE /api/goals/:id` | Goals: `action` (`cv_sent`, `message_sent`, `recruiter_call` or `interview`), `target`, `period` (`day` or `week`) and an optional `platformId` |

A task also has read-only details of what it is about: its job's role and companies, its contact, and
`lastEventType` with `lastEventDate` (the job's stage, or the contact's last event).

Jobs and contacts have a read-only `nextTaskDate`: the nearest date of their open tasks. A job has that task's
`nextTaskTitle` too. A contact's includes the tasks of
their jobs.

A goal's read-only `done` counts the events of the current day or week. Weeks start on Sunday, days follow Israel time, and
an event with a future date counts when its day comes. `message_sent` includes `follow_up_sent`. With a platform, a job's
event counts by the platform of the job's publication, and a contact's event by the platforms of the publications that the
contact published or is linked to. Deleting a platform deletes its goals.

## CVs

The versions of the user's CV. Each user sees and changes only their own. All of these need a signed-in user.

| Endpoint | What it does |
| --- | --- |
| `GET /api/cvs` | The user's CVs, newest first, without the files |
| `POST /api/cvs?name=...&fileName=...` | Adds a CV. The body is the file itself, sent as `application/octet-stream`: a PDF or Word file of up to 5 MB. Names are unique per user |
| `PUT /api/cvs/:id` | Renames it. A new file is a new CV |
| `GET /api/cvs/:id/file` | The file |
| `DELETE /api/cvs/:id` | Takes the CV off the list. If it was already sent, its file stays until the last event that points to it is deleted |

`cv_sent` and `cv_ready` events take an optional `cvId`, and answer with `cvName` and `cvRemoved` too. The files are in the
database, because the disk of a free Render service is erased on every deploy.

## AI agents

An AI agent such as Claude can work with the system for a user: they send it a picture or a link of a post, and it saves
the publication with its jobs, contacts and companies. It connects over [MCP](https://modelcontextprotocol.io) at `/mcp`.

To connect Claude, add `https://<the site>/mcp` as a custom connector in
[Claude](https://claude.ai/customize/connectors), and approve it on the page that opens. The user sees their connected
agents, and can disconnect them, under `/agents`. Claude's servers cannot reach `localhost`, so a local run works only
with an agent on the same computer: `claude mcp add --transport http job-flow http://localhost:5173/mcp`.

`features/agent` holds what an agent can do. The rules it works by are in `utils/instructions.ts`, in the descriptions in
`types/agent.types.ts` and `tools/`, and the server refuses what must not happen: there is no tool that deletes, records
that already exist are not added again, and each call saves everything or nothing.

### Uploading a CV

A file cannot pass through a tool, because the agent would have to write out its bytes. So `add_cv` answers with a
command that sends the file to `POST /api/cv-uploads`. Its token adds one CV under one name to that user, works once and
for 30 minutes, and ends when the agent is disconnected. A name that exists is refused, never replaced.

Claude's code environment reaches only allowed sites. On a paid plan the user adds the site's host once, in Claude's
**Settings > Capabilities > Allowed websites**. Otherwise Claude gives the user the file and a link to
`/cvs?new=<name>`, which opens the upload form with the name filled in.

`features/agent-access` lets agents in, with OAuth 2.1 on top of the regular sign-in:

| Endpoint | What it does |
| --- | --- |
| `GET /.well-known/oauth-protected-resource/mcp` and `/.well-known/oauth-authorization-server` | Tell an agent where to ask for access |
| `POST /api/oauth/register` | Gives an agent a client ID. Nothing is saved: the ID holds the agent's name and callback addresses |
| `GET`, `POST /api/oauth/authorization` | For the approval page, `/connect-agent`. Need a signed-in user |
| `POST /api/oauth/token` | Exchanges the approval's code, or a refresh token, for tokens |
| `GET /api/agent-connections` and `DELETE /api/agent-connections/:id` | The user's agents. Deleting one ends its access at once |

An access token lasts an hour, and a connection ends after 90 days without use. Only Claude and programs on the user's
own computer can connect. To let in another agent, add its callback address in `agent-access/utils/redirectUri.ts`.

The site's own address comes from `RENDER_EXTERNAL_URL`, which Render sets. With a custom domain, set `PUBLIC_URL`.

## Deploying to Render

One Render web service runs this server, which also serves the built client, so the page and `/api` share one address
and no CORS setup is needed. The database is on Supabase, used only as PostgreSQL.

1. In [Supabase](https://supabase.com/dashboard), create a project in Frankfurt and turn **Enable Data API** off in its
   settings: the app does not use it, and it could expose the tables. Under **Connect**, copy the **Session pooler**
   string, which works over IPv4, and put the database password in it. Percent-encode special characters.
2. In Render, choose **New > Web Service**, pick this repository, and use the values below.
3. In [Google Cloud](https://console.cloud.google.com/auth/clients), add the service's address, such as
   `https://job-flow.onrender.com`, to the client's **Authorized JavaScript origins**.
4. Check that `/api/health` on that address returns `{"status":"ok","database":"up"}`.

| Setting | Value |
| --- | --- |
| Language, branch, region | Node, `main`, Frankfurt |
| Root directory | Empty |
| Health check path | `/`, not `/api/health`: a database outage should not make Render restart the server |
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `PGSSLMODE` | `no-verify`: encrypts the database connection. Supabase signs its certificate with its own CA, so `pg` refuses `require` |
| `DATABASE_URL` | The string from Supabase |
| `GOOGLE_CLIENT_ID` | The same value as in `server/.env` |
| `VITE_GOOGLE_CLIENT_ID` | The same value again, for the client's build |

Build command. `NODE_ENV=production` would skip the dev dependencies that the builds need, so it includes them:

```bash
cd server && npm ci --include=dev && npm run build && cd ../client && npm ci --include=dev && npm run build
```

Start command. The free plan has no pre-deploy command, so new migrations run before the server starts:

```bash
npm run db:migrate:prod --prefix server && exec node server/dist/index.js
```

Every push to `main` deploys again. New migrations run before the server starts, and if one fails the new version does
not go live. After changing `VITE_GOOGLE_CLIENT_ID`, rebuild, because the client's build contains it.
On the free plan the server sleeps after 15 minutes without traffic, and the next visit takes about a minute.
A free Supabase project pauses after about a week of low activity. Resume it in the Supabase dashboard, and if the site
does not come back, restart the service in Render.

To run locally against a Supabase project, put its string and `PGSSLMODE=no-verify` in `server/.env`, then run
`npm run db:migrate`.
