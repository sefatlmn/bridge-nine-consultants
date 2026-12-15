# GitHub Pages

The Bridge Nine source stays in `artifacts/bridge-nine` so the existing Replit
preview can keep using the workspace. Build a static copy at the repository root
with:

```sh
pnpm build:github-pages
```

For a GitHub Pages project site at `owner.github.io/repository`, the build uses
`GITHUB_REPOSITORY` when it is available. To build locally, pass the repository
name or set the base path explicitly:

```sh
GITHUB_REPOSITORY=owner/repository pnpm build:github-pages
# or
GITHUB_PAGES_BASE_PATH=/repository/ pnpm build:github-pages
```

For a user/organization site or a custom domain at the hostname root, the
default base path is `/`.

The command generates root-level `index.html`, `404.html`, `assets/`,
`favicon.svg`, `robots.txt` and `.nojekyll`. The `404.html` copy lets the
client-side routes load when someone opens or refreshes `/living` or
`/approach` directly. `assets/` is generated output; do not store hand-authored
files there because the next build replaces it.

After building, commit the generated root files and set GitHub Pages to deploy
from the repository branch’s root folder. Re-run the command and commit the
updated output whenever the app changes.
