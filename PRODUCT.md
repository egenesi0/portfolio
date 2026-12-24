# Product

<!-- impeccable:product-schema 1 -->

Facts below come from the site's own copy and code. Lines marked (inferred) were worked out from the brief of 24 December 2026 and the repository, not confirmed in an interview.

## Platform

web

## Stack

Delegated: the brief allows any stack as long as hosting is free and always on. Chosen: Astro with static output, TypeScript and Three.js, built by GitHub Actions and served by GitHub Pages at egenesio.com.

## Users

- **People hiring** a junior web or game developer, in Italy or remote. They arrive from a CV, LinkedIn or GitHub, have a minute or two, and need to know who Elisa is, what works today, and how to write to them. (inferred from the Now page, which says Elisa is looking for a first job)
- **People who use or play something Elisa made.** They arrive from itch.io, a store listing or a link inside an app. They want the download, the web version, or the privacy page of that one app.
- **Other makers** who come from GitHub, Bluesky or itch.io and want to look around and see how things were built. (inferred)

## Product Purpose

Personal site of Elisa Genesio, a developer in Milan who builds web apps, tools and small games. It shows eight projects that can be used today, tells how three of them were made, and gives people a reason and a way to get in touch. It works when a visitor remembers one project, opens it, or writes.

## Positioning

Every project on the site is finished enough to open: a web app, a store or itch.io download, or a terminal tool. The site can let a visitor try a piece of each one instead of describing it.

## Operating Context

- English and Italian, everywhere.
- App stores, AdMob and the apps themselves link to fixed addresses on this site, above all privacy and terms pages and `app-ads.txt`.
- Read on phones from links inside apps, and on laptops by people hiring.

## Capabilities and Constraints

- Static hosting only: GitHub Pages, free, custom domain egenesio.com. No server, no database, no paid service.
- Every address that works today must keep working.
- Eight projects: Sudoku, Tegola, hints, WAYL, poesie, Slate, Palette, Color. Each has a growth stage: seedling, budding or evergreen.
- Android download links and version numbers come from the GitHub releases API, with a fallback when it does not answer.
- Light, dark and system themes. Keyboard shortcuts. A CV page in two languages with PDF versions.
- The site must run well on a laptop with integrated graphics and on an ordinary phone.

## Brand Commitments

- Name: Elisa Genesio. Short mark: eg. Domain: egenesio.com.
- Voice: first person, plain, short sentences, British spelling in English. No hype, no exclamation marks, no invented claims, no em dashes.
- Green belongs to Elisa's identity since the first version (#8FD19E, #1B4332). The brief of 24 December 2026 asks for a complete redo, so everything else about the look is open.

## Evidence on Hand

- Screenshots: `public/assets/screens/`, `public/assets/projects/`.
- Case studies: Sudoku, Tegola, WAYL.
- Tegola's art direction, "Ink and lantern", in its own repository.
- CV in English and Italian.
- Absent, and not to be made up: testimonials, user numbers, ratings, client names, awards.

## Product Principles

1. Let people try the thing before reading about it.
2. A person hiring finds role, proof, CV and contact without playing anything.
3. A person looking for a privacy page gets a plain page, fast.
4. Say what is unfinished. The growth stage stays visible.
5. Both languages are first class.

## Accessibility & Inclusion

- All content is real text in the page and works without the graphics, without JavaScript, and with a keyboard.
- Reduced motion is respected. Sound never plays by itself.
- The About page introduces Elisa in Elisa's own words. Keep that sentence as it is.
