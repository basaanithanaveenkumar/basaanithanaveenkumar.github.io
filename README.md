# Personal site (GitHub Pages)

Static profile page for **Naveenkumar B A**.

## Publish as `username.github.io`

1. Create a new GitHub repository named **`basaanithanaveenkumar.github.io`** (must match your GitHub username for a user site).
2. From this folder:

   ```bash
   cd /Users/basaanithanaveenkumar/Projects/basaanithanaveenkumar.github.io
   git init
   git add index.html assets README.md
   git commit -m "Initial GitHub Pages profile site"
   git branch -M main
   git remote add origin https://github.com/basaanithanaveenkumar/basaanithanaveenkumar.github.io.git
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Branch**: `main`, folder **`/` (root)**.
4. After a minute or two, the site should be live at **https://basaanithanaveenkumar.github.io/**

If your GitHub username is different, rename the repo to `<username>.github.io` and update the `url` / `sameAs` fields in `index.html` if needed.

## Local preview

Open `index.html` in a browser, or run a small server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Files

When CSS or JS changes, bump the `?v=` number on the asset links in `index.html`.

- `index.html` — main page
- `assets/styles.css` — layout and theme
- `assets/js/` — hero flow animation
- `tests/` — run with `node --test`

```mermaid
flowchart LR
  C[flow-config.js] --> F[FlowField]
  F --> R[FlowRenderer]
  M[main.js] --> R
```
