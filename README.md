# Cybersecurity Engineering Student Portfolio

A dark-mode, scroll-interactive developer portfolio built for a first-year university student pursuing cybersecurity engineering.

All personal information, employers, dates, projects, and certificates are stored in a single editable file so you can update your portfolio time-to-time without touching layout code.

## Project Structure

- `index.html` — Semantic page structure, navigation, hero scene, sections, and accessible modals
- `styles/main.css` — Dark 3D visual system, responsive grid, subtle glow/border tokens, and `prefers-reduced-motion` support
- `data/portfolio-data.js` — **Single source of truth** for your profile, bio, skills, certificates, experience, projects, and links
- `js/app.js` — Scroll-driven hero sequence, dynamic renderer, 3D hover tilt, project/certificate filters, and built-in Data Manager
- `assets/resume-placeholder.html` — Printable placeholder resume template

## How to Edit Your Data Time-to-Time

### Option 1: Edit `data/portfolio-data.js` directly (Recommended)
1. Open `data/portfolio-data.js` in any editor.
2. Update `profile` (your name, university, degree, bio, portrait image path).
3. Add new certificates to the `certificates` array and set `isPlaceholder: false` on your real credentials.
4. Update `experience` and `projects` with your real internship details and repositories.
5. Drop your PDF resume into `assets/resume.pdf` and set `actions.resumeUrl: "./assets/resume.pdf"`.

### Option 2: Use the Built-in Visual Data & Certificate Manager
1. Click **Add Certificate** in the Certificates section, **Edit Portfolio Data & Certificates** in the footer, or press `Ctrl + Shift + E`.
2. Add certificates, update your profile/internship/projects, and preview changes immediately.
3. Open the **Export / Reset** tab and click **Download Updated portfolio-data.js**, then replace `data/portfolio-data.js` in your repo.

## Local Preview

Open `index.html` directly in a browser, or run a local server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

