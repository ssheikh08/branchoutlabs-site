# branchoutlabs.com

The website for Akka by Branch Out Labs. Plain HTML, CSS and JS; no framework.

- `src/pages/` — one file per page (front matter at the top: title, description, path).
- `src/partials/` — shared head, header and footer.
- `src/static/` — CSS, JS, self-hosted fonts and images.
- `build.py` — fills in names and numbers from `CONFIG` and writes the site to `docs/`.
- `docs/` — the built site that GitHub Pages serves. Don't edit by hand.

The product name, company name, email and WhatsApp number all live in `CONFIG` at the top of `build.py`.
To rename the product, change `CONFIG["PRODUCT"]`, then rebuild.

## Update the site

    python3 build.py
    git add -A && git commit -m "…" && git push

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `/docs`. Custom domain: `branchoutlabs.com`.

## Balloon game preview

The homepage includes a six-round sample from the first Kannada Basics vowel
lesson. Play starts on a click. The game keeps its state in the page and has
no account, analytics, microphone access or backend calls.

The default build supports visual matching without sound. For a private
listening preview, run the following in a disposable copy of this repo.

    python3 build.py --balloon-voice /path/to/voice-folder

Supply the original 18 MP3s using the names in `src/balloon-voice.json`.
The build checks every file against its recorded SHA-256 before replacing
`docs/`. The listening build includes those recordings in
`docs/static/balloon-voice/`. Keep the private media out of Git. Before
publishing the spoken demo, confirm public use and delivery of the clips.

The three sample sequences use the lesson's first six rounds for seeds
3, 9 and 11. To review, check the spoken example, Skip, Hear again, Show me,
three incorrect picks, pause and resume, the six coins and Play again.
