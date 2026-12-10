# Bright Words & Numbers

## Open the website

Visit [Bright Words & Numbers](https://contrerashector0-tech.github.io/bright-words-numbers/) from an iPad, phone, or computer.

An iPad-first learning app for practicing kindergarten sight words and numbers 1–100 through touch and speech.

## Current prototype

- Home screen with **Words** and **Numbers** choices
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
This is not ChatGPT's Spruce voice. Phonics prompts remain approximations and
should be checked with a teacher before using them as pronunciation instruction.
The native app and failed web playback retain device speech as a fallback.

To regenerate clips, install `edge-tts==7.4.2` in Python and run
`python scripts/generate-voice.py` with Node 24 available. Generation requires
internet access; published playback uses only the bundled MP3 files and needs
no API key. The manifest is written only after all clips succeed.

## Validation

```powershell
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform web
```
