# Akka by Branch Out Labs

The site uses plain HTML, CSS and JavaScript. GitHub Pages publishes `docs/`
from `main` at https://branchoutlabs.com/ when a website change merges.

## Build the website

Run `python3 build.py` with Python 3.9 or newer. This replaces the generated
`docs/` folder. Review source and output together before merging a pull request.

- Edit pages in `src/pages/` and shared templates in `src/partials/`.
- Fonts, site images, styles and scripts live in `src/static/`.
- The product name, company, domain, portal destinations and contact details
  come from `CONFIG` in `build.py`.
- Keep the app notices in sync with the corresponding Android and portal text.
  Preserve the website-specific section of the privacy notice.

The standard build includes the spoken Kannada Basics demo. Only the public
website set belongs in `src/media/`. The builder checks the 18 balloon clips,
20 lesson clips and four pictures against `src/balloon-voice.json` and
`src/lesson-media.json` before replacing the output. The tablet image lives
in `src/static/img/`. Keep other app assets and recordings out of this repo.

To test the visual fallback in a disposable checkout, run
`python3 build.py --visual-only`. Rebuild normally before publishing.

## Local review

For an offline review with relative links, embedded fonts, disabled external
links and local contact drafts, run the following with a new output path
outside the checkout.

    python3 preview.py ../akka-preview --lesson-media src/media/lesson-media --balloon-voice src/media/balloon-voice

Open the resulting index.html. This export leaves `docs/` unchanged.
Do not publish the review wrapper or ZIP.

## Checks

Check desktop and narrow screens, keyboard navigation and the two sign-in
destinations. Use mocked contact actions without sending a message. In the
lesson try all four vowels, interrupt and replay narration, draw, erase,
undo, compare and retry. Try the six-round balloon game, including incorrect
picks, hints, pause, resume and replay. Sample progress stays in the page.
