<a href="https://faizer1989.github.io/ai-spy-files/"><img src="art/cover.webp" alt="AI Spy Files · The Invitation. A lighthouse beam catches a letter torn to pieces." width="100%"></a>

<p align="center"><strong>Would you go on a date if the invitation came in 360 pieces?</strong></p>

<p align="center"><a href="https://faizer1989.github.io/ai-spy-files/"><img src="art/play.svg" alt="Play the case" width="228"></a></p>

A shredded letter arrives with a locked archive. Find the password, look through the static and read the light. Then decide whether to go.

[Play in your browser](https://faizer1989.github.io/ai-spy-files/) with the recorded clues, or [give the original files to your own AI](lab/README.md). The game needs no account, installation or API key.

## The letter

<a href="https://faizer1989.github.io/ai-spy-files/"><img src="art/reconstruction.gif" alt="Of 360 paper strips, 90 lift from the tray to form a handwritten letter. The password is covered." width="100%"></a>

We gave GPT-6.3 Astra one scan of four mixed-up pages from [Shred Recon](https://github.com/eickegao/ai-experiments/tree/3c0ee8f32cb596ec5d10209f1185430ab19341d0/shred-recon). It picked out all **90** pieces of the letter. **74** landed in the right spot at the right angle. The place, time and password were still legible.

[Inspect the original scan](lab/inputs/tray.png) · [Try the prompt](lab/README.md#the-letter) · [View the still](art/source/reconstruction.svg)

## Two silent recordings

<p><img src="art/recordings.webp" alt="A frame of grey static and a frame of the lighthouse sending a signal." width="100%"></p>

**The static.** Four frames move almost together. Astra measured the drift and subtracted the common background. Slide between the frames and their difference in the game. The six characters you find are the name of the next file.

**The beacon.** The lamp blinks in short and long bursts. Astra measured the brightness of the lens frame by frame. After the case, try a second recording of the same coast with a different signal.

[Try the static](lab/README.md#the-static) · [Try the beacon](lab/README.md#the-beacon) · [Make your own signal](lab/beacon/README.md)

## Run it yourself

The case connects three separate tests with fictional evidence. The browser replays saved placements, compares the four frames and reads the recorded brightness samples. It makes no model calls.

```sh
git clone https://github.com/faizer1989/ai-spy-files.git
cd ai-spy-files
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local game](http://127.0.0.1:8080/). For a fresh model run, start in [the lab](lab/README.md) before reading the game code. The lab also includes a local Python replay and a second signal for comparison.

---

A mystery by **unpackAI** · [Original projects, artwork and licenses](CREDITS.md) · [Contribute](CONTRIBUTING.md)
