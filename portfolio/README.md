# Md Shohidul Islam

### Software engineering, applied AI and experiences built around people.

[![Portfolio](https://img.shields.io/badge/Portfolio-Explore-1d8f89?style=flat-square)](https://shohidul-islam.sashmuna.chatgpt.site)
[![GitHub](https://img.shields.io/badge/GitHub-shohidul--code-181717?style=flat-square&logo=github)](https://github.com/shohidul-code)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/mdshohid/)

An interactive portfolio for **Md Shohidul Islam**, a Computer Science and Engineering student at North South University. It brings together work at CoreCraft Solutions, software projects and academic research in a cinematic, responsive experience.

[Explore the portfolio](https://shohidul-islam.sashmuna.chatgpt.site) · [Visit Emotive Studio](https://emotive-ai-studio.sashmuna.chatgpt.site) · [Contact](mailto:mdshohidulislam25100@gmail.com)

## Inside the experience

- **A personal journey** through client work, education and product development.
- **Interactive projects** with concise explanations of PaperGen, Papertrail, Porikkhon and NetDesk.
- **Emotive Studio**, linked as a separate interactive 3D experience.
- **Research highlights** from energy forecasting and cryptocurrency direction forecasting.
- **Visual motion** with layered particles, perspective-inspired waves and a fluid cursor.
- **Accessible controls** including reduced-motion support, a motion switch, keyboard navigation and a skippable intro.
- **Responsive design** for desktop, tablet and mobile screens.

The CRM interaction uses fictional sample data and runs locally in the browser.

## Built with

| Layer | Technology |
| --- | --- |
| Structure and content | HTML |
| Layout and design | CSS |
| Interactions and animation | Vanilla JavaScript and Canvas 2D |
| Deployment | Vercel |

The portfolio has no package dependencies or required environment variables.

## Run locally

From this folder, start a static server:

```bash
python3 -m http.server 8080
```

Visit [http://localhost:8080](http://localhost:8080). JavaScript and styles are served as local files, so no build step is needed.

## Project structure

```text
portfolio/
├── index.html          # Content, navigation and the CRM example
├── style.css           # Layout, themes and responsive styles
├── site.js             # Navigation, dialogs and project details
├── motion.js           # Particle waves and fluid cursor
├── vercel.json         # Static deployment configuration
└── assets/             # Portraits, fonts, artwork and résumé
```

## Deployment

The Vercel project currently uses `portfolio` as its root directory in the Emotive repository. Its production deployment is connected to the `main` branch. The site's Vercel deployment may require sign-in because deployment protection is enabled.

When moved to its own repository, set the Vercel project root to the repository root. The included `vercel.json` serves the static files from that root.

## Accessibility and privacy

The site provides a motion toggle and respects the operating system's reduced-motion preference. The splash screen can be skipped, and direct section links bypass it. The sample CRM interaction does not submit or store customer records.

## Assets and attribution

Portraits and branding are personal assets. Fonts include their corresponding license files in `assets/`. Please ask before reusing personal photography, branding or résumé content.

---

Designed around a simple idea — **useful work should be easy to explore and understand.**
