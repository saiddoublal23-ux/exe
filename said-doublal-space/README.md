# SAID DOUBLAL — 3D Sci-Fi Space Portfolio

Static 3D WebGL (Three.js) sci-fi website built for **GitHub Pages**, featuring:
- Zero-gravity floating space buttons (`js/floating-ui.js`)
- 3D Cosmos, Wormhole Singularity, 4 Orbiting Planets & Warp Drive (`js/space-scene.js`)
- Multilingual 3D Talking Bot **SAID** with Web Speech API voice synthesis (`js/said-bot.js`)
- Primary **English** UI with live switcher for **French, Arabic (RTL), Darija, and Spanish** (`js/i18n.js`)

## Security Reminder
- **NEVER** put any private `sk-...` API key inside this repository or frontend JavaScript. GitHub Pages is public!
- If you want Bot SAID to call an external LLM (Claude/Gemini) for open-ended general questions, deploy a free **Cloudflare Worker** proxy that stores the secret key server-side, then paste only the public Worker URL into `llmProxyUrl` inside `js/data.js`.

## Preview Locally in VS Code
Run a quick local server from inside this folder:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

## Deploy to GitHub Pages
1. Create a repo on GitHub (e.g., `<your-username>.github.io` or `said-doublal-space`).
2. Push this entire folder (make sure `.gitignore` is included).
3. Go to **Settings → Pages → Deploy from branch (`main`, `/ (root)`)**.
