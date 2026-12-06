# No Food In Bin Zero-Waste AI (v1.1 — with Groceries Waste Reducer)

Full-stack React + Vite + Express + Gemini API application designed to stop grocery overbuying, eliminate party food waste, protect the ecosystem, and fund meals for those in need (`@platesofpromisehosa`).

## Key Modules
- **Groceries Waste Reducer (`/api/audit-groceries`)**: Audits your planned grocery cart against household size, trip duration, meals eaten out, and what's already in your fridge to cut overbuying and flag perishable bulk traps.
- **Party Menu & Live Sliders (`/api/audit-menu`)**: Per-person dietary & appetite calibration with live sliders and one-click AI right-sizing.
- **AI Suggest Menu (`/api/suggest-menu`)**: Generates zero-waste regional menus directly into the slider editor.
- **Impact & Videos**: Tracks Food, Money, CO2e, Water, and Meals funded for `@platesofpromisehosa`.

## Deploy to Railway (5 Minutes)

1. Push this folder to a new GitHub repository.
2. Go to [https://railway.com](https://railway.com) -> **New Project** -> **Deploy from GitHub repo**.
3. Select your repository. Railway's **Railpack** builder automatically detects `railway.json` and `package.json`.
4. Open the **Variables** tab in Railway and add:
   - `GEMINI_API_KEY` = your key from [Google AI Studio](https://aistudio.google.com/apikey)
5. Go to **Settings -> Networking -> Generate Domain** to get your live public URL.

## Run Locally

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY to .env
npm run build
npm start
```
