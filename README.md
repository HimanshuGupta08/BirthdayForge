# 🎂 BirthdayForge — AI Birthday Card Generator

A beautiful, fully static birthday card generator that works entirely in the browser. Create personalized cards with AI-generated messages, then share them via a self-contained URL — no server, no database, no sign-up required.

## ✨ Features

- **12 Stunning Card Themes** — Floral, Starry Night, Golden Luxury, Retro 80s, Tropical Summer, Confetti Party, Forest Enchanted, Ocean Depths, Sunset Gradient, Minimalist Ink, Aurora Borealis, Cherry Blossom
- **Multi-Provider AI Messages** — Choose between **Google Gemini** (2.0 Flash) or **OpenAI** (GPT-4o / GPT-4o Mini) with 6 message vibes and 7 relationship types
- **Classic Templates** — 8 hand-crafted messages for when you don't have an API key at all
- **Custom Personal Note** — Add your own handwritten-style note alongside the AI message
- **Shareable Links** — Card data is Base64-encoded into the URL hash. Anyone with the link sees the full animated card — no server needed
- **Confetti Animation** — The recipient sees a confetti burst when they open their card
- **Social Sharing** — One-click WhatsApp, Twitter/X, and Email sharing
- **Zero Backend** — Deploys to GitHub Pages as pure static HTML/CSS/JS

---

## 🚀 Deploy to GitHub Pages

### Option 1: Fork & Enable Pages (Fastest)

1. Fork this repository
2. Go to **Settings → Pages**
3. Set **Source** to `Deploy from a branch`
4. Choose `main` branch and `/ (root)` folder
5. Click **Save**

Your site will be live at `https://<your-username>.github.io/<repo-name>/`

### Option 2: Push to New Repo

```bash
# Clone/download this project, then:
git init
git add .
git commit -m "Initial BirthdayForge deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then enable GitHub Pages as in Option 1.

### Option 3: Using GitHub CLI

```bash
gh repo create birthdayforge --public --source=. --push
# Then enable Pages in settings or:
gh api repos/<owner>/<repo>/pages -X POST -f source='{"branch":"main","path":"/"}'
```

---

## 🔑 Getting an API Key

Pick whichever provider you'd like to use — both work directly from the browser, no proxy needed.

### Google Gemini (free tier available)
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click **Create API Key**
3. Copy the key (starts with `AIzaSy...`)

### OpenAI
1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Click **Create new secret key**
3. Copy the key (starts with `sk-...`)
4. Requires a funded/billing-enabled OpenAI account

Paste your key into the BirthdayForge form after selecting the matching provider button. The key is stored in your browser's localStorage (per-provider) for convenience — it **never** leaves your device or touches any server.

Don't have either? Switch to **Classic Template** mode — 8 hand-crafted messages, zero API key required.

---

## 🔗 How Shareable Links Work

When you generate a card, all card data (template ID, recipient name, sender name, message, custom note) is:

1. JSON serialized
2. UTF-8 encoded
3. Base64 encoded
4. Appended to the page URL as `#card=<encoded>`

The recipient opens the link → JavaScript decodes the hash → renders the card client-side. The URL is completely self-contained and works forever as long as the GitHub Pages site is live.

---

## 📁 Project Structure

```
birthday-card-generator/
├── index.html          # Single-page app (creator + card view)
├── css/
│   ├── main.css        # Design system, layout, components
│   └── themes.css      # 12 card theme styles
└── js/
    ├── templates.js    # Template definitions & classic messages
    ├── gemini.js       # Google Gemini API integration
    ├── openai.js       # OpenAI API integration
    ├── ai-provider.js  # Unified provider router (Gemini/OpenAI)
    ├── card-renderer.js # Card HTML generation
    ├── share.js        # URL encoding/decoding & social share
    └── app.js          # Main app controller
```

---

## 🛠 Local Development

No build step needed — it's vanilla HTML/CSS/JS.

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js
npx serve .

# Using VS Code
# Install "Live Server" extension and click "Go Live"
```

Then open `http://localhost:8080`

---

## 📜 License

MIT — free to use, modify, and deploy.
