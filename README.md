# Job-flow

A web app for managing a job search in one place: every job, each stage of each application, and every contact with
recruiters and companies. The interface is in Hebrew, right to left, and works on desktop and phone.

![The list of active jobs, with the status, the date the CV was sent, and the next task of each](docs/images/jobs.png)

<details>
<summary>The page of one job</summary>

![A job's page, with its stages, open tasks, timeline and linked contact](docs/images/job.png)

</details>

The names in the screenshots are made up.

## What it does

- **Jobs:** each job has a dated timeline, and its stage is worked out from the last event.
- **Contacts and companies:** recruiters, hiring managers and companies, linked to their jobs and conversations.
- **Tasks and goals:** what to do next and when, and daily or weekly targets that are counted from the timeline.
- **CV versions:** which file was sent to which job.
- **AI agent:** a built-in [MCP](https://modelcontextprotocol.io) server lets Claude save a job from a picture or the
  text of a post, once the user approves the connection.

Users sign in with Google, and each one sees only their own data.

## Built with

| Part | Technologies |
| --- | --- |
| Client | React, TypeScript, MUI, Vite |
| Server | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL, with plain SQL and numbered migrations |
| Access | Google sign-in, and OAuth 2.1 for AI agents |
| Hosting | Render and Supabase |

The client and the server are both split by feature. On the server, each feature has its own router, controller, service
and data access layers.

## Running it locally

You need Node.js 22+, PostgreSQL and a Google OAuth client ID. Set up the two parts in this order:

1. [Server](server/README.md): the database, Google sign-in, the API and deployment
2. [Client](client/README.md)
