import asyncio
import hashlib
import json
from pathlib import Path
import re
import subprocess

import edge_tts


ROOT = Path(__file__).resolve().parent.parent
VOICE = "en-US-AndrewNeural"


async def main():
    learning = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {WORDS, numberName} from './src/data/learning.ts'; "
        "import {createTestItems} from './src/data/assessment.ts'; "
        "import fs from 'node:fs'; const shapes = JSON.parse(fs.readFileSync('src/data/shapes.json')); "
        "console.log(JSON.stringify({words: WORDS, extras: createTestItems(shapes).filter(item => ['shapes','colors'].includes(item.category)).map(item => item.answer), numbers: Array.from({length:101}, (_, index) => numberName(index))}));",
    ], cwd=ROOT, text=True))
    speech = (ROOT / "src/lib/speech.ts").read_text(encoding="utf-8")
    sounds = dict(re.findall(r"([a-z]): \{ spoken: '([^']+)'", speech))
    prompts = {text.lower(): (text, "-8%") for text in learning["words"] + learning["numbers"]}
    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        prompts[f"letter-name:{letter.lower()}"] = (f"The letter {letter}.", "-8%")
    for text in learning["extras"]:
        prompts[text.lower()] = (text, "-8%")
    sentences = json.loads((ROOT / "src/data/sentences.json").read_text())
    vocabulary = {word.lower() for word in learning["words"]}
    for sentence in sentences:
        words = re.findall(r"[A-Za-z]+", sentence)
        if not 4 <= len(words) <= 5 or any(word.lower() not in vocabulary for word in words):
            raise ValueError(f"Invalid practice sentence: {sentence}")
        prompts[sentence.lower()] = (sentence, "-12%")
    prompts["has"] = ("Has.", "-12%")
    for sound in sounds.values():
        prompts[sound.lower()] = (sound, "-18%")
    for word in learning["words"]:
        prompts[f"spelling:{word.lower()}"] = (", ".join(word.upper()) + ".", "-18%")
        blended = ", ".join(sounds[letter.lower()].split(",")[0] for letter in word) + ". " + word
        prompts[blended.lower()] = (blended, "-18%")
    output = ROOT / "public/audio/andrew-v1"
    output.mkdir(parents=True, exist_ok=True)
    manifest = {}
    semaphore = asyncio.Semaphore(3)

    async def generate(key, text, rate):
        selected_voice = "en-US-GuyNeural" if key == "has" else VOICE
        filename = hashlib.sha256(f"{selected_voice}|{rate}|{text}".encode()).hexdigest()[:20] + ".mp3"
        target = output / filename
        async with semaphore:
            if not target.exists() or target.stat().st_size < 1000:
                for attempt in range(3):
                    try:
                        await edge_tts.Communicate(text, selected_voice, rate=rate).save(str(target))
                        if target.stat().st_size < 1000:
                            raise RuntimeError(f"Empty clip: {text}")
                        break
                    except Exception:
                        if attempt == 2:
                            raise
                        await asyncio.sleep(2 ** attempt)
            manifest[key] = f"audio/andrew-v1/{filename}"

    await asyncio.gather(*(generate(key, text, rate) for key, (text, rate) in prompts.items()))
    manifest.update(json.loads((ROOT / "src/data/phonics-clips.json").read_text()))
    (ROOT / "src/data/audio-clips.json").write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n", encoding="utf-8")
    print(f"Generated and verified {len(manifest)} clips using {VOICE}.")


if __name__ == "__main__":
    asyncio.run(main())
