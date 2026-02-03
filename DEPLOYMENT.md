# Deployment (no spend / no trials)

## Reality check
- **Custom domain** almost always costs money (annual registration). If you want $0 spend, we can only use a free subdomain (e.g., *.vercel.app / *.netlify.app / *.pages.dev).
- Publishing publicly typically requires a free account on a hosting provider.

## Option A (recommended): Vercel free plan
1) Create a Vercel account (free, no trial)
2) Import the project (GitHub) or deploy via Vercel CLI
3) Result: https://<project>.vercel.app

## Option B: Cloudflare Pages (free)
1) Create Cloudflare account (free)
2) Connect repo and deploy
3) Result: https://<project>.pages.dev

## Option C: Self-host (free if you already have a server)
Run Next.js behind a reverse proxy. More ops work.

## Build notes
- This project is a standard Next.js app.
- For production: `npm run build` then `npm run start`.

## When you’re ready for a custom domain
- Pick a registrar (Porkbun/Namecheap)
- Buy the domain (paid)
- Point DNS to your hosting provider
