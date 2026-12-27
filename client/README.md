# Job-flow client

React + TypeScript + MUI, built with Vite. Requires Node.js 22+.

```bash
cd client
npm install
cp .env.example .env       # then set VITE_GOOGLE_CLIENT_ID
npm run dev
```

Open http://localhost:5173. Requests to `/api`, and those of AI agents to `/mcp` and `/.well-known`, are forwarded to the server at `http://localhost:3000`.
To use another address, change `API_PROXY_TARGET` in `.env`.
The [server README](../server/README.md#signing-in-with-google) explains how to get the Google client ID.

| Script | What it does |
| --- | --- |
| `npm run dev` | Run with reload on change |
| `npm run build` | Type check and build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | Type check only |

The UI is Hebrew and right-to-left. `src/shared/theme/theme.ts` holds the MUI theme, and `src/shared/components/AppProviders.tsx` sets up RTL styles.

Each feature has its own folder in `src/features/`, with `components`, `hooks`, `api` and `types` folders as needed.
Code used by several features is in `src/shared/`.
