# SkillBridge Ethiopia

AI-powered, multilingual employment platform that connects Ethiopian graduates with employers based on real skills—not just degrees and connections.

Built by the [Ethiopian Cursor Community](https://github.com/Ethiopian-Cursor-Community).

## Features

- **AI Resume Coach** — Employability scoring, weakness detection, and personalized upskilling guidance
- **Fair Hiring AI** — Helps employers spot exclusionary job requirements and rewrite postings for broader talent pools
- **Multilingual support** — English, Amharic (አማርኛ), Afaan Oromoo, and Tigrigna (ትግርኛ)
- **Graduate & employer flows** — Separate dashboards for job seekers and hiring teams
- **AI chat** — Career coaching tuned for the Ethiopian job market
- **Supabase auth & data** — Profiles, resumes, and secure row-level access

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | [TanStack Start](https://tanstack.com/start) + [React 19](https://react.dev) |
| Routing | [TanStack Router](https://tanstack.com/router) |
| Styling | [Tailwind CSS](https://tailwindcss.com) v4, [Radix UI](https://www.radix-ui.com) |
| Database & auth | [Supabase](https://supabase.com) |
| AI | [Vercel AI SDK](https://sdk.vercel.ai), Cursor API integration |
| Deploy target | [Cloudflare Workers](https://developers.cloudflare.com/workers/) (Wrangler) |

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (LTS recommended)
- npm (included with Node.js)
- A [Supabase](https://supabase.com) project (for auth and database)
- Optional: [Cursor API](https://cursor.com) key for AI features

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/Ethiopian-Cursor-Community/skillbridge-ethiopia.git
cd skillbridge-ethiopia
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root (see `.gitignore`—never commit secrets):

```env
# Supabase (client — exposed to the browser via Vite)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key

# Supabase (server)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cursor AI (optional, for chat and agent features)
CURSOR_API_KEY=your-cursor-api-key
CURSOR_REPO_URL=https://github.com/your-org/your-repo
CURSOR_REPO_REF=main
```

### 4. Run database migrations

Apply the SQL migrations in `supabase/migrations/` to your Supabase project (via the Supabase CLI or SQL editor in the dashboard).

### 5. Start the dev server

```bash
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:8080`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |

## Project structure

```
src/
├── routes/          # File-based routes (pages + API)
├── components/      # UI and layout components
├── lib/             # Auth, i18n, AI helpers, utilities
├── integrations/    # Supabase and Lovable clients
└── assets/          # Static images
supabase/
├── migrations/      # Database schema
└── config.toml      # Supabase local config
```

## Contributing

Contributions are welcome from the community. Open an issue or pull request on this repository.

## License

This project is maintained by the Ethiopian Cursor Community. Add a license file here if you intend to open-source under a specific terms (e.g. MIT).
