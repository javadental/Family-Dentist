JAVA DENTAL - static site (no build step needed)

Files:
  index.html
  assets/style.css
  assets/main.js

CLOUDFLARE PAGES: Workers & Pages > Create > Pages > Upload assets > drag this whole folder (or the zip). Framework: None.
VERCEL: put the folder in a repo (or run `vercel` inside it). Framework preset: Other. Build command: empty. Output directory: ./

Change content: edit index.html. Colours are CSS variables at the top of assets/style.css (:root).
Logo, fonts and map load from the internet (javadental.com, Google Fonts, Google Maps).
