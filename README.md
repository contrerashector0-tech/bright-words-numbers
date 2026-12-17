# Bright Words & Numbers

## Open the website

Visit [Bright Words & Numbers](https://contrerashector0-tech.github.io/bright-words-numbers/) from an iPad, phone, or computer.

An iPad-first learning app for practicing kindergarten sight words and numbers 1–100 through touch and speech.

## Current prototype

- Home screen with **Words**, **Numbers**, **Read**, **Shapes**, and **Test** choices
- Seven shape drawings with tap-to-hear names: square, triangle, circle, rectangle, heart, oval, and star
- Parent-guided tests for uppercase/lowercase letters, letter sounds, shapes, 11 colors, and numbers 1–20
- Mixed 10-question tests, manual Got it/Practice/Skip marks, answer review, undo, results by category, and retry of practice/skipped items
- Test results are session-only and disappear when leaving or refreshing; no child identity, recordings, or results are uploaded
- 17 four-to-five-word sentences using the existing sight-word vocabulary
- Tap individual sentence words or play the whole sentence; previous, next, and random practice
- 44 unique high-frequency words (duplicates removed)
- Whole-word speech
- Tap-to-hear letter sound practice
- Sound blending for each word
- Number grid from 1 through 100
- Whole-number speech (for example, `17` says “seventeen”)
- Individual digit speech (for example, `1` says “one” and `7` says “seven”)
- Large child-friendly controls with previous, next, back, and home navigation
- Supports iPad portrait and landscape orientations

## Run on an iPad with Expo Go

1. Install **Expo Go** from the App Store on the iPad.
2. On the Windows computer, open PowerShell in this project folder.
3. Run `npm start`.
4. Make sure the computer and iPad are on the same Wi-Fi network.
5. Scan the QR code shown by Expo using the iPad Camera app, then open it in Expo Go.

If the app is silent on the iPad, turn off Silent Mode and raise the media volume.

## Website voice

The website plays bundled Andrew Neural male audio for words, numbers, digits,
and the existing letter/blend prompts. Clips are generated at a gentle pace and
played at their original pitch, rather than slowing down the device voice.
This is not ChatGPT's Spruce voice. Letter buttons now use isolated phonemes
from eSpeak NG example-word synthesis, rather than asking TTS to read strings
like `sss`. S is a sustained 0.85-second unvoiced sound. These deliberately
isolated phonics clips sound different from the neural whole-word voice.
Blends use the word's phoneme sequence (including irregular pronunciations),
followed by the word. `has` has a replacement Guy Neural recording.
Letter buttons teach a common sound, not every possible pronunciation of that
letter within a word. Pronunciation still needs an on-device listening review.
The native app and failed web playback retain device speech as a fallback.

To regenerate clips, install `edge-tts==7.4.2` in Python and run
`python scripts/generate-voice.py` with Node 24 available. Generation requires
internet access; published playback uses only the bundled MP3 files and needs
no API key. The manifest is written only after all clips succeed.

To rebuild phonics, install `@echogarden/espeak-ng-emscripten@0.3.5` in an external
build-tools directory, then run `node scripts/generate-phonics.mjs /path/to/espeak-ng.js`
before `python scripts/generate-voice.py`. The synthesis engine is not shipped
with the app; only generated WAV files are published. eSpeak NG source:
https://github.com/echogarden-project/espeak-ng-emscripten (GPL-3.0).

Run `python scripts/check-web-voice.py` for local browser checks or append
`https://contrerashector0-tech.github.io` to verify the published version.

## Validation

```powershell
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform web
```
# Tracing practice

Shapes are also available in Trace, with one continuous outline, a starting point, direction arrow, animation, and the same ink controls. The Shapes grid's Random button opens a dedicated single-shape practice screen with previous/next/random navigation. Words now use letter names and a Spell the word button instead of phonics/blending; whole-word pronunciation remains available. The separate letter-sounds assessment is unchanged.

Custom text fits on a single row, scaling down for longer words. Letter and number modes include a Hear button; letter names use separate recorded clips so they do not play phonics sounds or sight words by mistake.

The Trace page on the website provides paired uppercase/lowercase A–Z, numbers 0–20, and custom text (up to 12 English letters, digits, or spaces). Original vector print guides include numbered starting points, direction arrows, and an animated demonstration. These are one simple handwriting style, not a school-specific curriculum.

Draw with pointer input (mouse, finger, or stylus), undo, clear, and change ink color. Pencil-only mode ignores non-pen input; actual Apple Pencil behavior should be checked in Safari on the device. The drawing area disables scrolling while writing; use the surrounding page to scroll. Changing the practice item clears ink. Custom text and ink remain in memory only and are not uploaded or saved. Native builds show a link instruction to use the website rather than pretending to support the web drawing surface.

Validation: `node scripts/check-tracing.mjs` and, after `npm run export:web`, `python scripts/check-tracing.py`. Pass a site origin as the Python script's first argument to check deployment.
