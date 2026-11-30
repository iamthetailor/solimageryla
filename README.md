# Sol Imagery — solimagery.com

Plain static website: HTML, CSS and a little vanilla JavaScript. No framework, no
server code, no build step needed to deploy.

```
site/                  ← everything that gets published
  index.html           homepage (hero, work, packages, about, testimonials, booking modal)
  thank-you/index.html shown after a booking form submission (fires the Meta "Lead")
  assets/site.css      compiled Tailwind CSS (generated — see "Editing styles")
  assets/main.js       nav, mobile menu, booking modal, form submit, scroll animations
  assets/thank-you.js  Meta Pixel Lead tracking for the thank-you page
  images/  fonts/  favicon.ico
styles/site.css        Tailwind source for assets/site.css
netlify.toml           Netlify config (publish = "site", no build)
```

## Deploying on Netlify

**Option A — connect the GitHub repo (recommended).** In Netlify: *Add new site → Import
an existing project → GitHub → `iamthetailor/solimageryla`*. `netlify.toml` already sets
the publish directory to `site` with no build command, so just click Deploy.

**Option B — drag and drop.** Drag the `site/` folder onto
<https://app.netlify.com/drop>.

Then point the `solimagery.com` domain at the Netlify site (*Domain management*).

## Booking form → Netlify Forms

The booking form is a [Netlify Form](https://docs.netlify.com/manage/forms/setup/)
named `contact` (no server code). After the first deploy:

1. **Site configuration → Forms → Enable form detection**, then redeploy once so Netlify
   registers the `contact` form.
2. **Forms → Form notifications → Add notification → Email notification** and enter the
   inbox that should receive booking requests (e.g. Info@solimagery.com). Each email's
   subject reads "New Luxury Photobooth — Signature inquiry from Jane Doe — respond within
   2 hours!".
3. Submissions are also listed under **Forms → contact** in the Netlify dashboard.

Spam protection: a hidden honeypot field (`bot-field`) plus Netlify's built-in filtering.

> The old Next.js version also emailed the **client** an automatic "thank you" confirmation
> through Gmail. Netlify Forms only notifies you, so that auto-reply no longer goes out.

## Meta Pixel

Pixel `1874801066532283` loads on both pages. The thank-you page fires `Lead` (with the
package name and value) only when the visitor arrived from a real form submission —
direct visits and refreshes don't count.

## Editing

- **Text / images:** edit `site/index.html` directly and redeploy.
- **Styles:** classes are Tailwind. If you add a Tailwind class that isn't used anywhere
  yet, rebuild the CSS:

  ```bash
  npm install        # once
  npm run build:css  # regenerates site/assets/site.css — commit it
  ```

- **Preview locally:** `npm run serve` and open <http://localhost:3000>. (The form only
  works once deployed on Netlify.)
