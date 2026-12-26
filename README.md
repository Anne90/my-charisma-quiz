# My Charisma Quiz

Live site: **[https://mycharismaquiz.com/](https://mycharismaquiz.com/)**

A free, privacy-first, 2-minute **[charisma quiz](https://mycharismaquiz.com/)** with no email, no login, and no waitlist. Answer 16 everyday social and workplace scenarios to discover your primary and secondary charisma animal archetype, 4-dimension presence radar chart, public-figure energy parallels, and downloadable PNG share card.

## Features

- **16 Real-Life Scenarios (~2 Minutes)**: Instant client-side scoring with keyboard shortcuts (`1–4`) and zero signup friction.
- **4 Behavioral Dimensions**: Scores **Presence**, **Warmth**, **Power**, and **Expressiveness** on a 0–100 scale with an SVG radar chart.
- **6 Charisma Animal Archetypes**:
  - [The Panther — Quiet Magnetism](https://mycharismaquiz.com/types/panther)
  - [The Fox — Quick-Witted Charm](https://mycharismaquiz.com/types/fox)
  - [The Lion — Commanding Authority](https://mycharismaquiz.com/types/lion)
  - [The Golden Retriever — Radiant Warmth](https://mycharismaquiz.com/types/golden-retriever)
  - [The Dolphin — Playful Connector](https://mycharismaquiz.com/types/dolphin)
  - [The Peacock — Expressive Visionary](https://mycharismaquiz.com/types/peacock)
- **Actionable Insights & Sharing**: Strengths, social blind spots, 3 practical daily habits, illustrative text-only public-figure parallels, 1080×1350 PNG result card export, and friend comparison links.
- **Privacy-First Static Stack**: Pure HTML, CSS, and vanilla ES Modules (zero `node_modules`) deployed on Cloudflare Workers Static Assets. All quiz answers stay locally in the browser.

## Project Structure

```text
├── index.html               # Main charisma quiz & instant result report
├── charisma-style-quiz.html # Dedicated charisma style quiz & 6-style comparison matrix
├── types/                   # 6 standalone charisma archetype guides
├── assets/
│   ├── data.js         # 16 scenarios, 6 archetypes, SVG emblems & parallels
│   ├── quiz.js         # Scoring engine, 4D radar SVG & PNG canvas exporter
│   └── styles.css      # Responsive editorial magazine stylesheet
├── about.html          # Scoring methodology & scope
├── privacy.html        # Privacy policy
├── terms.html          # Terms of use
├── llms.txt            # AI search / GEO summary
├── robots.txt
└── sitemap.xml
```

## License

For educational and personal self-reflection use. Visit **[mycharismaquiz.com](https://mycharismaquiz.com/)** to try the live quiz.
