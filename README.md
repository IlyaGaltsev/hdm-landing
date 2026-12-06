# HDM

Public site for **HDM (However Digital Music)**, a free offline player for your own audio files on iPhone and iPad. It is served by the Cloudflare Worker `hdm-music-site` at [music.however-digital.fyi](https://music.however-digital.fyi/).

Публичный сайт **HDM (However Digital Music)** — бесплатного офлайн-плеера для своих аудиофайлов на iPhone и iPad. Его отдаёт Cloudflare Worker `hdm-music-site` на [music.however-digital.fyi](https://music.however-digital.fyi/).

English lives at `/`. Russian lives at `/ru/`. A small script sends a Russian-language browser from `/` to `/ru/` on the first visit only, and never after a language has been chosen. The choice is kept in `localStorage`. Privacy and support stay at `/privacy/` and `/support/`, with Russian copies at `/ru/privacy/` and `/ru/support/`.

## Local development

```bash
npm install
npm run dev
```

`npm run dev` runs `wrangler dev`, which builds the site and serves it the same way production does (trailing slashes and the 404 page included). `npm run build` writes the static files to `public/`. `npm run check` checks routes and that the generated pages contain the required copy.

## Deploy

The Worker name, account id, and custom domain are in `wrangler.toml`. Assets are the `public/` directory. There is no Worker script: this is a static-asset site.

### GitHub Actions

`.github/workflows/deploy.yml` runs on every push to `main`. It installs dependencies, builds, and runs `wrangler deploy`.

Create a repository secret named `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit). `CLOUDFLARE_ACCOUNT_ID` is optional because the account id is already in `wrangler.toml`. If `CLOUDFLARE_API_TOKEN` is missing, the deploy step logs that it is skipping and exits successfully, so the workflow is not red before the secret exists.

### Cloudflare Workers Builds

Connect the GitHub repository to the existing Worker `hdm-music-site` (Workers & Pages → the Worker → Settings → Build).

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | repository root |
| Build command | `npm run build` (or leave empty) |
| Deploy command | `npx wrangler deploy` |

`wrangler deploy` also runs the build command from `wrangler.toml`. If the dashboard build command is `npm run build` as well, the site is built twice. That is harmless. Leaving the dashboard build command empty is enough, because the deploy command builds before it uploads. Workers Builds installs from `package-lock.json` on its own and does not need `CLOUDFLARE_API_TOKEN`; it uses the account that owns the Worker. Non-secret config (name, domain, account id) stays in `wrangler.toml`.

## Change the App Store note

The listing `https://apps.apple.com/app/id6843784339` is linked already. While the app is still in review, a line under the badge says “Coming soon to the App Store” / “Скоро в App Store”.

Set `appStoreLive` to `true` in `site/config.mjs` when the listing is public. The line is no longer rendered. Rebuild and deploy.

## Change the icon

The app icon is `site/brand/icon.png` (1024×1024). Replace that file and rebuild. The header and footer logo, `favicon.ico`, the PNG favicons, the apple-touch icon, the manifest icons, and the social images are generated from it.
