"""Reapply recorded geometry and measured filtering. No API access or model required."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

import cv2 as cv
import numpy as np

LAB = Path(__file__).resolve().parent
WEB = LAB.parent / "docs"


def letter(out):
    """Read only the supplied scan and saved strip transforms."""
    tray = cv.imread(str(LAB / "inputs/tray.png"))
    pieces = json.loads((WEB / "assets/placement.json").read_text())
    page = np.zeros((2232, 1728, 3), np.uint8)
    occupied = np.zeros(page.shape[:2], np.uint8)
    if tray.shape[:2] != (7811, 7811) or len(pieces) != 90:
        raise ValueError("Expected the original tray and its 90 recorded strips")
    for item in pieces:
        x, y = item["source_center"]
        w, h = item["width"], item["source_height"]
        angle = item["source_angle_deg_clockwise"]
        # Reverse after sampling. It matters when the last row needs a pad.
        flip = angle >= 90
        matrix = cv.getRotationMatrix2D((x, y), angle - 180*flip, 1)
        matrix[:, 2] += [w/2 - .5 - x, h/2 - .5 - y]
        tile = cv.warpAffine(tray, matrix, (w, h))
        if flip:
            tile = tile[::-1, ::-1]
        if h != item["height"]:
            tile = np.vstack((tile, tile[-1:]))
        cx, cy = item["destination_center"]
        dx, dy = int(cx+.5-w/2), int(cy+.5-len(tile)/2)
        page[dy:dy+len(tile), dx:dx+w] = tile
        occupied[dy:dy+len(tile), dx:dx+w] += 1
    if not np.all(occupied == 1):
        raise ValueError("Overlapping or missing strip")
    if not cv.imwrite(str(out / "letter.png"), page):
        raise OSError("Unable to save the letter")
    print(f"{len(pieces)} strips replayed. Inspect letter.png, especially its last two lines.")


def noise(out):
    cap = cv.VideoCapture(str(WEB / "media/static.mp4"))
    frames = []
    for i in range(74):
        ok, frame = cap.read()
        if not ok:
            raise ValueError(f"Missing frame {i}")
        if i >= 70:
            frames.append(cv.resize(frame[:, :, 0], (480, 270), interpolation=cv.INTER_AREA))
    cap.release()
    np.array(frames).tofile(out / "frames.bin")
    frames = np.array(frames, np.float32) - 127
    differences, shifts = [], []
    for a, b in zip(frames, frames[1:]):
        shift = np.rint(cv.phaseCorrelate(a, b)[0]).astype(int)
        shifts.append(shift.tolist())
        differences.append(abs(b - np.roll(a, shift[::-1], (0, 1))))
    (out / "shifts.json").write_text(json.dumps(shifts) + "\n")
    avg = np.mean(differences, axis=0)
    avg[:, :6] = avg[:, -6:] = avg[:6, :] = avg[-6:, :] = 0
    smooth = cv.GaussianBlur(avg, (0, 0), 1.5)
    result = np.clip((smooth - 18)*8, 0, 255).astype(np.uint8)
    if not cv.imwrite(str(out / "reveal.png"), cv.resize(result, (960, 540), interpolation=cv.INTER_CUBIC)):
        raise OSError("Unable to save the comparison")
    print(f"Frames 70–73 aligned at {shifts}. Read reveal.png left to right.")


def beacon(out, name, video):
    folder = out / name
    folder.mkdir()
    # The same reader runs on both takes. It sees only the file path.
    subprocess.run([sys.executable, str(LAB / "beacon/read.py"), str(WEB / "media" / video)],
                   check=True, cwd=folder)
    signal = json.loads((folder / "answer.json").read_text())
    print(name, signal["frames"], "frames", signal["morse"], signal["text"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("results"), help="a new output directory")
    target = parser.parse_args().out.resolve()
    if target.exists():
        parser.error("Output exists. Supply a fresh directory with --out.")
    target.mkdir(parents=True)
    letter(target)
    noise(target)
    beacon(target, "beacon", "K7M4Q9.mp4")
    beacon(target, "control", "control.mp4")
