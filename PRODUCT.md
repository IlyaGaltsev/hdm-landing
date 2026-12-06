# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated within the brief: a tiny Node static generator emits plain HTML, CSS, and a small script. No UI framework. The brief allowed plain HTML/CSS/minimal JS or a tiny generator; separate crawlable EN and RU pages are generated from one source. Hosting is an existing Cloudflare Worker (`hdm-music-site`) with static assets on `music.however-digital.fyi`.

## Users

People who already have their own audio files and want to play them on an iPhone or iPad without a streaming service, a subscription, ads, or an account. The site addresses them in English and Russian. The app UI itself is Russian; that is fine on both language versions of the site.

## Product Purpose

HDM (However Digital Music) is a free iOS/iPadOS player for audio files the person already owns. The public site explains the product, links to the App Store listing, and keeps the privacy policy and support pages that App Store Connect already points at.

## Positioning

The library is files on the device, not a catalog HDM rents. A source folder can be chosen once; new files are added at launch and duplicates are skipped. Nothing about the listener is collected.

## Operating Context

Import from the Files app (one track or a folder), from “Open in HDM”, or from a watched source folder. Listening continues in the background and on the lock screen. Cover art is looked up from the track title and artist. The site is the public face of that app: landing, privacy, support, and a not-found page, in English and Russian.

## Capabilities and Constraints

Confirmed for v1.0:

- Import from Files: single tracks or whole folders. Formats: MP3, M4A/AAC, WAV, AIFF.
- Source folder: pick once; new files are added automatically at launch; a notification says how many were added; duplicates are skipped.
- “Open in HDM” accepts audio files from other apps.
- Library: sort by date, title, artist, or length; Favorites and Artists sections; search by title or artist.
- Player: waveform scrubbing, repeat one, shuffle favorites, background playback, lock-screen controls.
- Automatic cover art via Apple’s iTunes Search.
- Tidy titles: Latin-to-Cyrillic transliteration, and tags such as “(Remix)” stripped.
- Share a track in one tap.
- Music stays on the device. No data collection, no accounts, no ads, no streaming, no subscription.
- Requires iOS 26.1 or later. iPhone and iPad.
- Playlists are not in v1.0. They must not be described as available. A later version may add them; the site may say they are not in this version.
- App Store id 6843784339. The listing URL is https://apps.apple.com/app/id6843784339 and is not live yet (the app is in review). The badge links there. A “coming soon” line is shown until one config flag turns it off.
- Developer: Ilya Galtsev. Contact: ilyandreev771@gmail.com.
- Parent brand: However Digital, https://however-digital.fyi/.
- Existing URLs that must keep working: /privacy/ and /support/, plus a 404 page.
- Languages: English and Russian. Browser language (ru, and uk, be, kk) may auto-switch to Russian on the first visit only, via JavaScript, never when a language was chosen manually. Manual choice is stored in localStorage. No server-side Accept-Language redirect. Crawlable static pages at / (English, x-default) and /ru/.
- Worker name `hdm-music-site`, account id 22efd85fa37253338e7bd0eddc102ac5, custom domain music.however-digital.fyi.
- The app icon is `site/brand/icon.png`. Favicons and social images are generated from that file.

## Brand Commitments

- Name: HDM. Expansion: However Digital Music. Do not translate the name.
- Voice: plain and specific. No subscription pitch, no streaming comparison theater, no playlist claims for v1.0.
- Dark product landing. The app screenshots are part of the page (home with mini-player, full player, library, account, search). Their UI is Russian on every language version.
- The icon is the silver disc with HDM on a black rounded square, in one file.

## Evidence on Hand

- Product facts and legal/support copy in the build brief and the previous privacy, support, home, and 404 pages.
- iPhone screenshots (1320×2868) and iPad screenshots (2064×2752), orders 01 home, 02 player, 03 library, 04 account, 05 search. iPad set includes 01, 02, and 04.
- App icon: `site/brand/icon.png`. No live App Store listing. No testimonials, ratings, or download counts. Do not invent them.

## Product Principles

- The files are the user’s. The site should say where music lives and what, if anything, leaves the device.
- Say what v1.0 actually does. Leave playlists out of the feature list.
- English and Russian are both first-class pages, not a toggle over a single hidden translation.
- The App Store link can exist before the listing is public; the “coming soon” note must be removable in one place.
- Privacy and support URLs already given to Apple stay valid and keep their current meaning.

## Accessibility & Inclusion

Public marketing and legal pages. Text must be real text, screenshots need alternatives, both languages must be usable, and motion must respect a reduced-motion preference. Target Lighthouse accessibility, performance, and SEO at 95 or above.
