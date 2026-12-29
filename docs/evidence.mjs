// Lightweight puzzle replay. Nothing here protects a secret. Spoilers below.
export const alphabet = Object.fromEntries(
  [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].map((letter, i) => [
    letter, ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.".split(" ")[i]
  ])
);
export function match(step, value) {
  const guess = value.trim().toUpperCase();
  return (step === 1 ? guess.replace(/\.MP4$/, "") : guess) ===
    ["MOONBEAM", "K7M4Q9", "TRAP", "C5K"][step];
}

// Match the changes in the measured lamp region, not the painted sky.
export function decode(samples) {
  const edges = [];
  for (let i = 1; i < samples.length; ++i) {
    if (Math.abs(samples[i] - samples[i - 1]) > 15) edges.push(i);
  }
  if (!edges.length || edges.length % 2) throw new Error("Incomplete recording");
  const unit = Math.min(...edges.filter((_, i) => i % 2).map((off, j) => off - edges[2*j]));
  const pulses = [], letters = [""];
  for (let i = 0; i < edges.length; i += 2) {
    const on = edges[i], off = edges[i + 1];
    if (i && on - edges[i - 1] >= 2*unit) letters.push("");
    const mark = off - on < 2*unit ? "." : "-";
    letters[letters.length - 1] += mark;
    pulses.push({on, off, mark, group: letters.length - 1});
  }
  const text = letters.map(s => Object.keys(alphabet).find(k => alphabet[k] === s) || "?").join("");
  return {pulses, unit, letters, text};
}

// Each shift is the measured displacement between neighboring frames.
// The studio tool discards the outer 6px after alignment.
export function align(frames, shifts, w, h) {
  const out = new Float32Array(w*h);
  for (let i = 0; i < frames.length - 1; ++i) {
    const [dx, dy] = shifts[i], a = frames[i], b = frames[i + 1];
    for (let y = 0; y < h; ++y) {
      const row = ((y - dy + h) % h) * w;
      for (let x = 0; x < w; ++x) {
        out[y*w + x] += Math.abs(b[y*w + x] - a[row + (x - dx + w)%w]) / shifts.length;
      }
    }
  }
  return out;
}

// A separable 1.5-pixel Gaussian smooths codec grit. No text layer.
export function reveal(frames, shifts, w = 480, h = 270) {
  const diff = align(frames, shifts, w, h);
  const kernel = Array.from({length:13}, (_, i) => Math.exp(-((i-6)**2)/4.5));
  const mass = kernel.reduce((a,b)=>a+b);
  function blur(src, stride) {
    const dest = new Float32Array(w*h);
    for (let y = 6; y < h-6; ++y) for (let x = 6; x < w-6; ++x) {
      const p=y*w+x;
      for (let j=0;j<13;j++) dest[p]+=kernel[j]*src[p+(j-6)*stride]/mass;
    }
    return dest;
  }
  for(let i=0;i<w*h;i++) if(i%w<6 || i%w>=w-6 || i<6*w || i>=(h-6)*w) diff[i]=0;
  return Uint8ClampedArray.from(blur(blur(diff,1),w), n => (n-18)*8);
}
