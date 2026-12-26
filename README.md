# YouTube Watch Stats website

Static public website for YouTube Watch Stats, deployed at `https://ytstats.dev` on GitHub Pages.

## Support email

Run from this repository with Node.js. Use the command instead of editing the
address manually. It checks the current HTML against `config/contact.json`,
preserves mail subjects and updates the static pages and config together.

```sh
node scripts/update-contact.mjs --check
node scripts/update-contact.mjs --email help@example.com --dry-run
node scripts/update-contact.mjs --email help@example.com
```

Review the diff and publish the website. Check store dashboard fields separately.
No extension rebuild or Worker change is needed. Add new contact pages to the
script's inventory when adding routes.

## Routes

- `/` — product landing page
- `/whatsnew/` — current and archived extension release notes
- `/privacy/` — Extension and website privacy policy
- `/support/` — support and troubleshooting

## Repository structure

```text
index.html                  Landing page
whatsnew/index.html         Public release notes and archive
privacy/index.html          Version 3.0 privacy policy for Chromium and Firefox
support/index.html          Support and troubleshooting
404.html                    Static not-found page
assets/site.css             Shared responsive light/dark visual system
assets/theme.js             Local-only theme preference
assets/motion.js            Animation preference for the current tab
assets/install.js           Browser-specific store links
assets/peek.js              Homepage dashboard and cat interactions
assets/                     Logo, social image, and feature media
robots.txt                  Search crawler policy
sitemap.xml                 Canonical public routes
CNAME                       GitHub Pages custom domain
.nojekyll                   Direct static publishing
```

## Local preview

Serve the repository root with any static HTTP server. Root-relative links require an HTTP preview rather than opening the HTML files directly.

## Deployment

GitHub Pages publishes the `main` branch from the repository root. The custom domain uses the committed `CNAME` and serves the public website independently from the extension repository.

The site intentionally has no analytics, cookies, forms, backend, or third-party JavaScript.

## HTTPS status

Check HTTPS for `/`, `/whatsnew/`, `/privacy/`, `/support/`, `/donate/`, `/robots.txt` and `/sitemap.xml` after deployment. Keep the legacy hostname proxied through Cloudflare for path- and query-preserving 301 redirects. Leave the GitHub domain verification TXT and email DNS records in place.

## Search indexing launch

The repository supplies crawlable links, canonical HTTPS URLs, `robots.txt`, `sitemap.xml`, index directives, SoftwareApplication structured data, and a 1200×630 social preview.

Owner actions after HTTPS enforcement:

1. Add or open the `ytstats.dev` Domain property in Google Search Console and complete its DNS TXT verification.
2. Submit `https://ytstats.dev/sitemap.xml` in the Sitemaps report.
3. Use URL Inspection → Test live URL → Request indexing for `/`, `/whatsnew/`, `/privacy/`, and `/support/`.
4. Put the website URL in the Chrome Web Store listing and retain the repository homepage link so the new site has authoritative inbound links.
5. Optionally import the verified Search Console property into Bing Webmaster Tools and submit the same sitemap.
6. Recheck coverage after at least one week; submission requests discovery but cannot guarantee ranking or immediate indexing.
