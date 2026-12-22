# Job-flow server

Express + TypeScript + PostgreSQL API. Requires Node.js 22+ and a running PostgreSQL.

```bash
cd server
npm install
createdb job_flow          # or: psql -U postgres -c "CREATE DATABASE job_flow"
cp .env.example .env       # then set your own DATABASE_URL
npm run dev
```

Check it: `GET http://localhost:3000/api/health` returns `{"status":"ok","database":"up"}`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Run with reload on change |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type check only |
