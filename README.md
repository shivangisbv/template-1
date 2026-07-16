# Precision Draft Co. — Mechanical Design Service Website

A responsive marketing site for a mechanical design/engineering service, with a working
Node.js + Express backend for the enquiry form and a rule-based chatbot.

## Pages
- `index.html` — Home: hero (animated technical-drawing illustration), how it works, about/services/portfolio previews, CTA
- `about.html` — Company story, founding year, milestones timeline
- `services.html` — All services + a "why us" comparison (turnaround, revisions, etc.)
- `team.html` — Team members with roles, specialties, experience
- `portfolio.html` — Project grid with image-overlay hover animation
- `contact.html` — Enquiry form wired to the backend, plus contact details
- A chat widget (bottom-right) appears on every page and talks to `/api/chatbot`

## Run it

```bash
cd mechanical-design-service
npm install
npm start
```

Then open **http://localhost:3000**.

(`npm run dev` uses `node --watch` to restart on file changes, if your Node version supports it.)

## How the backend works

- `server.js` is a small Express app. It serves everything in `/public` as static files
  and exposes two APIs:
  - `POST /api/enquiry` — validates name/email/message, saves the submission to
    `data/enquiries.json` (created automatically), and returns a success message.
    Invalid submissions get field-level error messages back.
  - `POST /api/chatbot` — takes `{ message }` and returns a keyword-matched reply
    about services, pricing, turnaround, the team, etc. (see `CHAT_RULES` in `server.js`).
  - `GET /api/enquiries` — lists saved enquiries as JSON (handy for local testing/admin use;
    add authentication before using this in production).

- To actually email yourself on every enquiry, install `nodemailer`
  (`npm install nodemailer`) and uncomment/fill in the snippet inside the
  `/api/enquiry` handler in `server.js`.

## Design notes

- Visual identity is a "technical drafting" theme: dark blueprint-grid backgrounds,
  dimension-line dividers, monospace labels for spec-style data, safety-orange accent.
- Animations used:
  - Hero elements fade + rise in on load (`.reveal-up`)
  - The hero's gear illustration draws itself in via SVG `stroke-dashoffset`, then
    idles with a slow rotation
  - Sections fade/rise in on scroll via `IntersectionObserver` (`.observe` / `.in-view`)
  - Portfolio cards reveal an **opacity + gradient overlay** with project details on hover
  - The chatbot panel opens with an opacity + scale transition
  - `prefers-reduced-motion` is respected — animations are effectively disabled for users
    who've asked for reduced motion at the OS level

## Customizing

- Swap the placeholder gradients in `portfolio.html`'s `.project` elements (`--proj-bg`)
  for real project photos: replace the `<div class="thumb"></div>` background with an
  `<img>` or a `background-image` pointing at your asset.
- Update copy, team members, and stats directly in the HTML — there's no build step.
- Colors, fonts, and spacing are all CSS variables at the top of `public/css/style.css`.
