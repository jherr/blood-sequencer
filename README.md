# Blood Sequencer

A 16-step stereo sequencer/synthesizer whose DSP core is written in
[Blood](https://blood-lang.org) and compiled to WebAssembly.

**[Live Demo](https://jherr.github.io/blood-sequencer/)**

The default preset is an original Mario-esque platformer groove: 138 BPM,
C–G–Am–F in C major, oom-pah root/octave bass, square-ish plucky lead,
light drums, and off-beat chord stabs. House, Broken, and Ambient presets
use the minor-key mode.

## Run it

Open `index.html` in a browser. It is standalone: the compiled Blood Wasm
module is embedded as base64, so no server is needed.

## Source layout

- `lib.blood` — the Blood DSP core: kick, snare, hats, bass, chord stabs,
  lead, resonant lowpass, feedback delay, reverb combs, soft clipping.
  Exports one function, `render`, which takes a 96-byte pattern
  (6 lanes × 16 steps) and fills an interleaved stereo `f32` buffer.
- `package.blood` — Blood package manifest. Note `caps: []`: the synth
  core needs no filesystem, network, process, or environment access.
- `index.template.html` — the web UI with a `__WASM_B64__` placeholder.
- `index.html` — the built standalone page with Wasm embedded.
- `seq.wasm` — the compiled Blood module (~22 KB).
- `bench.mjs` — Node benchmark/render check.
- `preview.wav` — a rendered four-bar loop of the default preset.

## Rebuild

Requires Blood 0.0.26+ on your PATH and Python 3:

```sh
./build.sh
```

That runs `blood check`, `blood test`, builds the Wasm module with
`blood build seq --release --opt 3 --target wasm32-unknown-unknown --emit cdylib`,
and re-embeds it into `index.html`.

## Performance

On the VM where this was built, rendering 64 bars (about 111 seconds of
stereo audio at 138 BPM) took roughly 1.8 seconds — about 60× realtime.
The page reports its own render time and realtime factor on every edit,
and the “Render 64 bars” button benchmarks on your machine.
