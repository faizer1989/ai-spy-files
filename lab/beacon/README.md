# Make the lighthouse say something else

You can play both included clips without a GPU. These instructions are for rendering a new one.

The scene comes from [Phosphen’s storm lighthouse](https://github.com/Phosphenq/volcanic-lighthouse-3d/tree/4dd5033d3b8f142e40019404db6e49013d566881). The sender uses [morsetranslate](https://github.com/ondrejvindis/morsetranslate/tree/6d0af82628cdd5e12ac8d370e7f45c049c42981b) for timing. A second script sends the measured light levels to its decoder. The camera, lamp, moving beam and glow are adapted for this experiment.

Use Node 22, Chrome with hardware WebGPU and FFmpeg with libx264. Work from `lab/beacon` in a clean checkout. These sources need to match the revisions below because the renderer adapts their code in memory.

```sh
git clone https://github.com/Phosphenq/volcanic-lighthouse-3d.git
git -C volcanic-lighthouse-3d checkout 4dd5033d3b8f142e40019404db6e49013d566881
git clone https://github.com/ondrejvindis/morsetranslate.git
git -C morsetranslate checkout 6d0af82628cdd5e12ac8d370e7f45c049c42981b
npm install --ignore-scripts --no-audit --no-fund three@0.187.0 playwright@1.62.1
node run.cjs ./volcanic-lighthouse-3d ./morsetranslate TEST frames
ffmpeg -framerate 30 -i frames/%04d.jpg -vf 'scale=out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p,setsar=1' -c:v libx264 -preset fast -crf 15 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -an input.mp4
```

Replace TEST with a short word. Use a new folder for each recording. The renderer writes a separate answer key in `frames/timing.json`. Keep this away from anyone taking the test. The prerecorded clips each use 35 timing units. A longer take may move the lantern outside the fixed measurement area.

With the [Python replay environment](../README.md#replay-the-measurements) active, read the new file and cross-check the timing in a new directory. Include at least one dot in the message. The shortest pulse sets the time unit.

```sh
mkdir check
cd check
python ../read.py ../input.mp4
node ../verify.mjs ../morsetranslate frames.csv
```

The reader takes 30 fps footage and averages grayscale values in pixels x=690…744, y=240…279. Large abrupt changes delimit flashes. It never receives the source message. The game uses the first model run’s nearby measurement window for the main trace and the second run’s window for the control.

[Back to the lab](../README.md) · [Credits](../../CREDITS.md)
