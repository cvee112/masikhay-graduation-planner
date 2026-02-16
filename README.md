# 🎓 Batch Masikhay 2026 – Graduation Timeline

Interactive Gantt chart for tracking graduation preparations.

**PGI Graduation Committee · Philippine General Hospital**

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Deploy to GitHub Pages

1. Install gh-pages:
   ```bash
   npm install -D gh-pages
   ```

2. Add to `package.json` scripts:
   ```json
   "deploy": "vite build && gh-pages -d dist"
   ```

3. Run:
   ```bash
   npm run deploy
   ```

## Deploy to Vercel (Recommended)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import your repo
3. Framework preset: **Vite** (auto-detected)
4. Click **Deploy**

That's it — live URL in ~30 seconds.

## Deploy to Netlify

1. Push to GitHub
2. Go to [netlify.com](https://netlify.com) → Add new site → Import from Git
3. Build command: `npm run build`
4. Publish directory: `dist`

## Project Structure

```
├── index.html          # Entry HTML
├── src/
│   ├── main.jsx        # React mount
│   └── App.jsx         # Gantt chart component
├── vite.config.js      # Vite config
└── package.json
```

## Graduation Committee

- **9 members**: 5 PGI Council + 4 volunteers
- **Acting Head**: Carl (PGI Council President)
- **Target Date**: 1st week of August 2026
