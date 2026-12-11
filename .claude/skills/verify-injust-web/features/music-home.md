# Music home

`/` and `/fr`: the band's landing page. Hero photo, logo, tagline, featured release with countdown, release grid with accordion cards, videos, manifesto, bio and the "Listen & follow" block.

## Sub-features

- `home-hero` big hero photo (Settings > Images > Hero image, with framing); logo mark and a hidden `h1` with the band name.
- `home-tagline` tagline under the logo (Music > Texts; a default when empty).
- `home-socials` round social icons (Music > Social links).
- `home-featured` featured release card "Featured release": cover, title, type and date; "New music on the way" when none is featured.
- `home-countdown` countdown "Days / Hrs / Min / Sec" for an upcoming release, then "Out now".
- `home-cta` "Pre-save" or "Listen" button; ghost buttons "Watch the video" and "Links" that scroll down.
- `home-releases` "Releases" grid; a card opens like an accordion: date, description, "Tracklist".
- `home-spotify` "Load the Spotify player" button; the embed loads only after the click.
- `home-platforms` "Listen on" platform list and "All platforms" / "Pre-save" button, each platform through a counted redirect.
- `home-videos` "Videos" grid with a play button; YouTube loads only after the click.
- `home-manifesto` "Manifesto" text; `home-bio` "Bio" text and portrait.
- `home-links` "Listen & follow": Listen buttons (admin Links) then Follow buttons (social links).

## How to get to it (user POV)

- Open `/` or `/fr`; the logo and the footer link home. "Watch the video" and "Links" scroll to `#videos` and `#links`.
- Most blocks appear only when the admin entered the data (featured release, socials, videos, manifesto, bio, links).

## Driving it with scripts/verify

Preconditions: baseline: 4 releases (`We are fucked` featured), 4 links, 5 social links, no videos, no manifesto text.

- **Hero.** `.hero`, `.hero-release`, `.hero-actions`; `#links` attached.
- **Cards.** `details.release` count 4; click its `summary`; `details.release[open]` shows a link named `All platforms` or `Pre-save`.
- **Spotify.** `details.release[open] .spotify-load` when the release has a Spotify URL (set one in Music > Edit release); the iframe `iframe.spotify-frame` appears only after the click.
- **Videos.** add one in Music > Videos; `.video-button` click then `iframe.video-frame`.
- **French.** `/fr`: `html[lang="fr"]`.
- **No third party before click.** collect requests whose origin differs from the site on load: none (see `e2e/tests/music.spec.js`).

## Gotchas

- The tour opens the hero, a card and the French page; countdown, Spotify, videos, manifesto, bio and the Listen & follow block were not driven (fixtures have no video, text or Spotify URL).
- A release dated in the future shows the countdown and "Pre-save"; fixtures dates are all past.
- Fixtures' releases have fake platform data; links go to fake pages.
