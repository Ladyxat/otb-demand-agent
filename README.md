# OTB Demand Profile Agent

An agentic web app that reads monthly reports from the **Observatori del Turisme a Barcelona (OTB)**, extracts key demand profile indicators using Claude AI, and displays them as a structured dashboard.

---

## How it works

1. You select an OTB monthly report from the dropdown
2. The backend fetches the page from `observatoriturisme.barcelona`
3. Claude AI extracts all structured indicators (age, spend, purpose, transport, ratings, etc.)
4. The dashboard renders the data visually

---

## Step-by-step deployment guide

### Prerequisites
- A [GitHub account](https://github.com) (free)
- A [Vercel account](https://vercel.com) (free — sign up with GitHub)
- An [Anthropic API key](https://console.anthropic.com) (get one at console.anthropic.com)

---

### Step 1 — Create a GitHub repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **+** button (top right) → **New repository**
3. Name it `otb-demand-agent`
4. Set it to **Public** (or Private — both work with Vercel)
5. Click **Create repository**

---

### Step 2 — Upload the project files

You have two options:

**Option A — GitHub web interface (no code needed):**
1. In your new repo, click **Add file** → **Upload files**
2. Upload all files maintaining this structure:
   ```
   otb-demand-agent/
   ├── api/
   │   └── extract.js
   ├── public/
   │   └── index.html
   ├── package.json
   └── vercel.json
   ```
3. Click **Commit changes**

**Option B — Git command line:**
```bash
git clone https://github.com/YOUR_USERNAME/otb-demand-agent.git
cd otb-demand-agent
# Copy all project files here
git add .
git commit -m "Initial commit"
git push origin main
```

---

### Step 3 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New Project**
3. Find and select your `otb-demand-agent` repository
4. Click **Import**
5. In the configuration screen:
   - **Framework Preset**: leave as `Other`
   - **Root Directory**: leave as `./`
   - **Output Directory**: set to `public`
6. Click **Deploy**

Vercel will build and deploy in about 30 seconds. You'll get a live URL like `https://otb-demand-agent.vercel.app`.

---

### Step 4 — Add your Anthropic API key

This is the most important step — without it, the agent won't work.

1. In your Vercel project dashboard, go to **Settings** → **Environment Variables**
2. Click **Add New**
3. Set:
   - **Name**: `ANTHROPIC_API_KEY`
   - **Value**: your API key (starts with `sk-ant-...`)
   - **Environment**: select all three (Production, Preview, Development)
4. Click **Save**
5. Go to **Deployments** → click the three dots on your latest deployment → **Redeploy**

---

### Step 5 — Visit your app

Go to your Vercel URL (e.g. `https://otb-demand-agent.vercel.app`), select a report, and click **Run agent**. 

---

## Adding new reports

To add more OTB report URLs to the dropdown, open `public/index.html` and add a new `<option>` inside the `<select id="report-select">` element:

```html
<option value="https://observatoriturisme.barcelona/en/noticia/YOUR-REPORT-SLUG/">
  Month Year — Description
</option>
```

Then commit and push — Vercel redeploys automatically.

---

## Project structure

```
otb-demand-agent/
├── api/
│   └── extract.js      # Serverless backend: fetches OTB + calls Claude AI
├── public/
│   └── index.html      # Frontend dashboard
├── package.json        # Project metadata
├── vercel.json         # Vercel routing configuration
└── README.md           # This file
```

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Hosting | Vercel (free tier) |
| Backend | Vercel Edge Functions (Node.js) |
| AI extraction | Anthropic Claude API |
| Frontend | Vanilla HTML/CSS/JS |
| Data source | OTB Barcelona website |

---

## Cost

- Vercel hosting: **free**
- GitHub: **free**
- Anthropic API: ~$0.01–0.03 per report extraction (very low cost)
