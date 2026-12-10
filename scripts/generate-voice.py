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
        "console.log(JSON.stringify({words: WORDS, numbers: Array.from({length:101}, (_, index) => numberName(index))}));",
    ], cwd=ROOT, text=True))
    speech = (ROOT / "src/lib/speech.ts").read_text(encoding="utf-8")
    sounds = dict(re.findall(r"([a-z]): \{ spoken: '([^']+)'", speech))
    prompts = {text.lower(): (text, "-8%") for text in learning["words"] + learning["numbers"]}
    for sound in sounds.values():
        prompts[sound.lower()] = (sound, "-18%")
    for word in learning["words"]:
        blended = ", ".join(sounds[letter.lower()].split(",")[0] for letter in word) + ". " + word
        prompts[blended.lower()] = (blended, "-18%")
    output = ROOT / "public/audio/andrew-v1"
    output.mkdir(parents=True, exist_ok=True)
    manifest = {}
    semaphore = asyncio.Semaphore(3)

    async def generate(key, text, rate):
        filename = hashlib.sha256(f"{VOICE}|{rate}|{text}".encode()).hexdigest()[:20] + ".mp3"
        target = output / filename
        async with semaphore:
            if not target.exists() or target.stat().st_size < 1000:
                for attempt in range(3):
                    try:
                        await edge_tts.Communicate(text, VOICE, rate=rate).save(str(target))
                        if target.stat().st_size < 1000:
                            raise RuntimeError(f"Empty clip: {text}")
                        break
                    except Exception:
                        if attempt == 2:
                            raise
                        await asyncio.sleep(2 ** attempt)
            manifest[key] = f"audio/andrew-v1/{filename}"

    await asyncio.gather(*(generate(key, text, rate) for key, (text, rate) in prompts.items()))
    (ROOT / "src/data/audio-clips.json").write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n", encoding="utf-8")
    print(f"Generated and verified {len(manifest)} clips using {VOICE}.")


if __name__ == "__main__":
    asyncio.run(main())
