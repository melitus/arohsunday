# Aroh Sunday – Personal Website

Intent-driven personal portfolio site for [Aroh Sunday](https://github.com/melitus), hosted on GitHub Pages.

**Live site:** https://melitus.github.io/arohsunday/

## Deploy to GitHub Pages

1. Push this repository to GitHub (`melitus/sunday.aroh`).
2. Go to **Settings → Pages** in the repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**.
5. Save – your site will be live at `https://melitus.github.io/arohsunday/` within a few minutes.
6. Enable **Enforce HTTPS** under Pages settings.

## SEO & Google Search Console

After deploying, register the site with Google:

1. Go to [Google Search Console](https://search.google.com/search-console).
2. Add property: `https://melitus.github.io/arohsunday/`
3. Verify ownership (HTML file upload or meta tag method).
4. Submit sitemap: `https://melitus.github.io/arohsunday/sitemap.xml`
5. Use **URL Inspection** → **Request indexing** on the homepage.

**Also link this site from your profiles** (critical for name searches):

- [LinkedIn](https://www.linkedin.com/in/arohsunday) – Website field in Contact & About
- [GitHub](https://github.com/melitus) – Profile URL / bio
- [Google Scholar](https://scholar.google.com/citations?user=jzp04ekAAAAJ) – Homepage if available

**Optional – custom domain:** A domain like `arohsunday.com` improves ranking for name searches. Add a `CNAME` file in the repo root and configure DNS in GitHub Pages settings.

### SEO files included

| File | Purpose |
|------|---------|
| `robots.txt` | Allows crawlers, points to sitemap |
| `sitemap.xml` | Submitted to Google Search Console |
| JSON-LD in `index.html` | Person + WebSite + ProfilePage schema |
| Open Graph / Twitter tags | Rich previews when shared on social |
| `rel="canonical"` | Prevents duplicate URL issues |
| `rel="me"` | Links site to GitHub, LinkedIn, Scholar |

## Local preview

Open `index.html` in a browser, or serve locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Design

The look comes from certificate engraving: white paper, dark ink, and two printing inks (rose and teal).
Each seal is drawn in the browser from the SHA-256 hash of a name, so the same text always gives the same seal.

- **Add a seal anywhere:** `<div class="seal" data-seal="Project name"></div>`
- **Portrait frame:** the same seal with `data-frame`, which draws one slim ring around the photo.
- **Hero numbers** (years, certifications, products, domains) come from `data/profile.json`. The values in `index.html` are the fallback.
- **Colours, spacing and type** are set at the top of `css/styles.css`.
- **After changing a style or script,** raise the `?v=` number on its link in `index.html`, so browsers load the new file instead of a saved old one.

Seals need `https` or `localhost`, which GitHub Pages and the local preview both provide.

## Say hello page

`hello.html` has the contact form. GitHub Pages cannot send email by itself, so the form posts to [Web3Forms](https://web3forms.com), which emails each message to the address the access key belongs to.

- **The key** is the hidden `access_key` field in `hello.html`. It is meant to be public.
- **To receive messages at another address,** create a new key for it at Web3Forms and replace the value.
- **The free plan** covers 250 messages a month.

## Structure

```
├── index.html              # Main page (SEO meta + JSON-LD)
├── hello.html              # Say hello page (contact form)
├── robots.txt              # Crawler instructions
├── sitemap.xml             # URL map for search engines
├── css/styles.css
├── js/
│   ├── seal.js             # Draws a seal from any text
│   ├── main.js             # Menu, seal check, job details, hero numbers
│   └── hello.js            # Say hello page: form, copy buttons, local time
├── assets/
│   └── images/
│       ├── profile.jpg / .webp
│       ├── pitch.jpg / .webp
│       ├── xrpl-magazine-5.webp   # Light copy used on the page
│       ├── CM5_CONTRIBUTOR_VISUAL_1_TWITTER.png   # Original, used as fallback
│       ├── favicon.jpg
│       └── background.png  # Previous hero banner, no longer shown
└── data/
    └── profile.json
```
