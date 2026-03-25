# Background Remover

A fast, free online background removal tool powered by the remove.bg API.  
Deployed on Cloudflare Pages — images processed in memory, zero storage.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **API Proxy**: Cloudflare Pages Function (Worker)
- **AI Engine**: remove.bg API
- **Hosting**: Cloudflare Pages

## Features

- 🖼️ Drag & drop / click to upload / Ctrl+V paste
- ✂️ Instant background removal
- 🔄 Before/After comparison slider
- ⬇️ One-click transparent PNG download
- 🔒 Images never stored — pure memory pipeline

---

## Quick Deploy to Cloudflare Pages

### 1. Get a remove.bg API Key

Sign up at https://www.remove.bg/api — free tier gives 50 previews/month.

### 2. Push to GitHub

```bash
git init
git add .
git commit -m "init: background remover MVP"
git remote add origin https://github.com/YOUR_USERNAME/bg-remover.git
git push -u origin main
```

### 3. Connect to Cloudflare Pages

1. Go to https://dash.cloudflare.com → **Workers & Pages** → **Create application** → **Pages**
2. Connect your GitHub repo
3. Build settings:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Environment Variables** → Add:
   - Key: `REMOVE_BG_API_KEY`
   - Value: `your-api-key-here`
5. Click **Save and Deploy** 🚀

Done! Your site will be live at `https://bg-remover.pages.dev` (or custom domain).

---

## Local Development

```bash
npm install

# You'll need Wrangler for local Pages Function testing:
npm install -g wrangler

# Create local env file
echo "REMOVE_BG_API_KEY=your-key-here" > .dev.vars

# Start dev server (Vite + Pages Functions)
npx wrangler pages dev --compatibility-date 2024-01-01 -- npm run dev
```

Or just run `npm run dev` for frontend-only dev (API calls will fail without the Worker).
