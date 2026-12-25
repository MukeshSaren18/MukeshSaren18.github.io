# Mukesh Saren Ramu — Data Engineering Portfolio Website

Modern Data Engineering portfolio built as a fast, zero-dependency static site (`HTML5`, `CSS3`, `Vanilla JS`).

## Files
- `index.html` — Semantic layout, hero, interactive Medallion DAG panel, projects, experience, tech stack, certifications, education, and contact sections.
- `styles.css` — Modern dark/light Medallion Lakehouse design system.
- `data.js` — Single source of truth for all profile metrics, GitHub projects, experience, skills, education, and 9 verified certifications.
- `app.js` — Interactive DAG layer inspector, project & certification filters, architecture modal, copy-to-clipboard, theme toggle, and non-blocking live GitHub stats enrichment.

## Preview Locally
```bash
cd portfolio
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

## Deploy to GitHub Pages (Free)
1. Create a public repo named `MukeshSaren18.github.io` on GitHub.
2. Copy the contents of this `portfolio/` folder into the repo root and push to `main`.
3. In GitHub repo **Settings -> Pages**, select **Deploy from a branch** (`main` / root).
4. Your portfolio will be live at `https://mukeshsaren18.github.io`.
