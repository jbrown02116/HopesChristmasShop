# Hope’s Christmas Shop Website

A modern, warm, mobile-responsive single-page website for **Hope’s Christmas Shop** in Boone County, Indiana. Built with clean, zero-dependency HTML, CSS, and JavaScript so it can be deployed anywhere (Netlify, GitHub Pages, Cloudflare Pages, Vercel, or church web hosting) and maintained effortlessly every year.

## Quick Annual Updates (`config.js`)

Open `config.js` to update everything in one place without touching HTML or CSS:

- **Logo Swap**: Drop your final logo file (PNG, WebP, or SVG) into `assets/` and update `branding.logoSrc`.
- **Application Status & Dates**: Toggle `program.applicationsOpen`, update `program.year`, `program.dates`, and `program.applicationUrl`.
- **Temporary Construction / Location Notice**: Toggle `program.locationNotice.enabled` (`true` / `false`) or edit the venue name and address.
- **Community Impact Numbers**: Edit `impactStats` (supports 3 or 4 animated stat cards cleanly).
- **Donation & Form Endpoints**: Add your online giving URL (`links.donateUrl`) and optional Formspree / Google Apps Script endpoints for the reminder, eligibility, and volunteer forms.
- **Gift Ideas & FAQs**: Update `giftGuide` age-group suggestions (`0–2`, `3–5`, `6–8`, `9–11`, `12–15`) and `eligibilityFaqs`.

## Local Preview

Open `index.html` directly in any browser, or run a lightweight local server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
