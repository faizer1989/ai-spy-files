# Working on AI Spy Files

The browser game is plain HTML, CSS and JavaScript under `docs/`. Serve it on loopback with `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs`. There is no backend or live model. Keep the original files separate from the computed evidence and the story.

When you change a clue, run `python3 lab/replay.py --out results` with the dependencies in `lab/requirements.txt`. Check the output against the references in `lab/README.md`. Test both endings, the second signal, reload, hints, invalid guesses and reduced motion at phone and desktop widths. Keep spoilers out of the opening page and previews.

Use fictional inputs and local assets. Preserve attribution in `CREDITS.md` and the corresponding notices. No secrets, service credentials, personal files or analytics belong in this project. See [Contributing](CONTRIBUTING.md) for the review flow.
