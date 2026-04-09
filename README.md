# Creator Match AI 

Creator Match AI is a TikTok Shop command center prototype for merchants.
It helps generate campaign briefs, rank creator matches, and preview escrow-style milestone tracking.

## What it does

- Analyze a product description and persona.
- Generate a structured "Cultural DNA" output and short ad brief.
- Rank creators by match quality, budget friendliness, and reach.
- Show benchmark cards, trend velocity chart, and activity timeline.
- Fall back to deterministic demo data if live analysis is unavailable.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Framer Motion + Recharts
- Zod for API response validation
- OpenAI API for structured JSON analysis

## Quick start

```bash
npm install
cp .env.local.example .env.local
# Add OPENAI_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

- `OPENAI_API_KEY`: required for live AI analysis.

If no key is provided (or API fails), the app uses demo data so the full UI flow still works.

## Project structure

- `app/page.tsx`: main UI and analysis flow
- `app/api/analyze/route.ts`: analysis endpoint
- `components/ui/`: reusable UI components
- `lib/schema.ts`: Zod response schema
- `lib/creators.ts`: creator source data
- `lib/demo-data.ts`: deterministic fallback payload

## Deploy

This project is easiest to deploy on Vercel:

1. Push the code to GitHub.
2. Import the repository in Vercel.
3. Add `OPENAI_API_KEY` in Vercel environment variables.
4. Deploy and share the generated URL.

## Notes

- Keep `.env.local` out of git.
- Use `.env.local.example` as the committed template.
