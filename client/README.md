# Job-flow client

React + TypeScript + MUI, built with Vite. Requires Node.js 22+.

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Requests to `/api` are forwarded to the server at `http://localhost:3000`.
To use another address, copy `.env.example` to `.env` and change `API_PROXY_TARGET`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Run with reload on change |
| `npm run build` | Type check and build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | Type check only |

The UI is Hebrew and right-to-left. `src/theme.ts` holds the MUI theme, and `src/AppProviders.tsx` sets up RTL styles.
