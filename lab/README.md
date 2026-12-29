# Run your own investigation

[Play the case](https://faizer1989.github.io/ai-spy-files/) · [Back to AI Spy Files](../README.md)

We tested GPT-6.3 Astra in Codex with access to local analysis tools. The model could write and run code. It got one file and one task at a time. Use a model you have access to. A new run may differ.

**For a fair test**, give your assistant a fresh directory with only the indicated input. Use a new session each time. Keep the game, prompts for later clues and reference outputs out of its working directory. Rename each movie to `input.mp4`. Review any generated code before running it. Use only the fictional evidence provided here.

## The letter

[Download the original scan · PNG, 21 MB](https://raw.githubusercontent.com/faizer1989/ai-spy-files/main/lab/inputs/tray.png)

> This scan contains 360 strips from four mixed fictional documents. Each page is 1,728 × 2,232 pixels. Strips are 96 pixels wide and either 480 or 312 pixels tall. Find the personal letter. Reconstruct it and read the meeting place, day and time, and the secret word in the postscript. Use only this scan and local tools. Save the actual assembly as letter.png, the source and destination coordinates as placement.json and your findings as answer.json with location, time and secret_word. Flag any uncertainty. Do not look up a solution.

The assembly in the game uses the recovered geometry for this one tray. You can make another tray with [Jiajun Gao’s Shred Recon](https://github.com/eickegao/ai-experiments/tree/3c0ee8f32cb596ec5d10209f1185430ab19341d0/shred-recon). In its `shred-recon` directory, install Pillow and run `python3 shred.py --level coarse --seed 24`. Change the seed for a new test. Give the model only `out/coarse/tray.png`. Keep `truth.json` for scoring after the run.

## The static

[Download the original static · MP4, 4.4 MB](https://raw.githubusercontent.com/faizer1989/ai-spy-files/main/docs/media/static.mp4)

> A six-character string of capital Latin letters and digits is hidden in this silent video of moving dots. Read it from left to right. Work only with the video and local tools. Save a code field in answer.json, the processed image as reveal.png and the script that produced it. Do not paint or retype the characters into the image. Do not look up a solution.

This synthetic clip comes from [Vision’s Last Exam](https://github.com/vision-last-exam/vision-last-exam/tree/46d6717d0cfb0d6d7089e7baa4f2185b3aa4d8f1/tasks/phys-tempnoise-read-001). The characters move differently from the background. For a fair comparison, have someone else check the six symbols against the reference after the guess.

## The beacon

[Download the first signal · MP4, 13 MB](https://raw.githubusercontent.com/faizer1989/ai-spy-files/main/docs/media/K7M4Q9.mp4) · [Download the second signal · MP4, 13 MB](https://raw.githubusercontent.com/faizer1989/ai-spy-files/main/docs/media/control.mp4)

> Does the light in this silent staged video carry a message? Measure the flashes and gaps. If you can read it, explain how. Save frame-by-frame brightness as a CSV, the analysis as solve.py and your result with intervals in answer.json. Use only input.mp4 and local tools. Report any ambiguities. Do not look up other files or use the internet.

Repeat in another empty directory with the second recording. The same measurement should produce two different messages. [Build a new recording](beacon/README.md) to set a challenge of your own.

## Replay the measurements

Run these commands from the repository root with Python 3.12. Check the supplied inputs with [the SHA-256 list](checksums.txt) if you want to verify your download. The replay uses NumPy and OpenCV. It reads the local inputs and writes a new folder. No model or network access is needed after installing the two dependencies.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r lab/requirements.txt
python lab/replay.py --out results
```

On Windows use `.venv\Scripts\activate` to activate the environment. For a second run choose a fresh output folder.

- `results/letter.png` uses the saved strip coordinates to resample the original scan. Changing the tray requires a new placement.
- `results/reveal.png` comes from four frames numbered 70–73 from zero. The script estimates three translations, aligns neighboring frames, averages their absolute differences and smooths the result. The game uses the same four downsampled frames with the recorded shifts.
- `results/beacon/` and `results/control/` each contain a brightness trace and a decoded message. The reader uses a fixed crop that fits both recordings. A different camera angle may need a new crop.

<details>
<summary><strong>Compare answers and inspect the evidence · spoilers</strong></summary>

**Letter.** The old lighthouse, Saturday at 6:40 in the evening, MOONBEAM. All 90 pieces were selected. 74 of 90 matched both grid cell and angle to within two degrees. All three requested facts were correct. [Recovered page](proof/letter.png) · [Coordinates](../docs/assets/placement.json)

**Static.** K7M4Q9, all six symbols correct. [Processed frame](proof/reveal.png) · [Original analysis](reveal.py)

**Beacon.** TRAP, then C5K. Both files have 241 frames at 30 fps. A dot lasts five frames and a dash lasts fifteen. The game uses the measured lamp readings. The second recording checks the same method with a different message. [First trace](proof/03-light.csv) · [Second trace](proof/03-control.csv) · [Reader](beacon/read.py)

The archive, the filename and the decision are part of the story. The original letter mentions a treehouse password. We assigned it to the archive and named the lighthouse movie after the result from the static. The runs took place separately.

</details>

[Projects and credit](../CREDITS.md)
