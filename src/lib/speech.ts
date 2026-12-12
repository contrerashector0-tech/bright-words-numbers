import * as Speech from 'expo-speech';
import audioClips from '../data/audio-clips.json';
import appConfig from '../../app.json';

const FEMALE_VOICE_NAMES = /allison|aria|ava|female|jenny|karen|moira|samantha|serena|siri.*female|susan|tessa|victoria|zira|zoe/i;
// Boundaries keep "male" from matching "female" and "tom" from matching "custom".
const MALE_VOICE_NAMES = /\b(aaron|alex|bruce|daniel|david|evan|fred|george|gordon|guy|james|lee|liam|male|mark|nathan|oliver|ralph|rishi|ryan|thomas|tom)\b/i;
const NATURAL_VOICE_NAMES = /enhanced|natural|neural|premium/i;

let preferredVoiceIdentifier: string | undefined;
let activeAudio: HTMLAudioElement | undefined;
let speechRequest = 0;

async function getPreferredVoiceIdentifier(): Promise<string | undefined> {
  if (preferredVoiceIdentifier) return preferredVoiceIdentifier;

  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const englishVoices = voices.filter((voice) => voice.language.toLowerCase().startsWith('en'));
    const candidates = englishVoices.length > 0 ? englishVoices : voices;

    const ranked = [...candidates].sort((first, second) => {
      const score = (voice: (typeof voices)[number]) => {
        const searchableName = `${voice.name} ${voice.identifier}`;
        return (
          (voice.language.toLowerCase() === 'en-us' ? 30 : 0) +
          (voice.quality === 'Enhanced' ? 50 : 0) +
          (NATURAL_VOICE_NAMES.test(searchableName) ? 40 : 0) +
          // Voice preference takes priority over accent and quality bonuses.
          (MALE_VOICE_NAMES.test(searchableName) ? 200 : 0) -
          (FEMALE_VOICE_NAMES.test(searchableName) ? 200 : 0)
        );
      };

      return score(second) - score(first);
    });

    preferredVoiceIdentifier = ranked[0]?.identifier;
    return preferredVoiceIdentifier;
  } catch {
    return undefined;
  }
}

const LETTER_SOUNDS: Record<string, { spoken: string; label: string }> = {
  a: { spoken: 'ah, ah', label: '/a/' }, b: { spoken: 'buh, buh', label: '/b/' },
  c: { spoken: 'kuh, kuh', label: '/k/' }, d: { spoken: 'duh, duh', label: '/d/' },
  e: { spoken: 'eh, eh', label: '/e/' }, f: { spoken: 'fff, fff', label: '/f/' },
  g: { spoken: 'guh, guh', label: '/g/' }, h: { spoken: 'huh, huh', label: '/h/' },
  i: { spoken: 'ih, ih', label: '/i/' }, j: { spoken: 'juh, juh', label: '/j/' },
  k: { spoken: 'kuh, kuh', label: '/k/' }, l: { spoken: 'lll, lll', label: '/l/' },
  m: { spoken: 'mmm, mmm', label: '/m/' }, n: { spoken: 'nnn, nnn', label: '/n/' },
  o: { spoken: 'ah, ah', label: '/o/' }, p: { spoken: 'puh, puh', label: '/p/' },
  q: { spoken: 'kwuh, kwuh', label: '/kw/' }, r: { spoken: 'rrr, rrr', label: '/r/' },
  s: { spoken: 'sss, sss', label: '/s/' }, t: { spoken: 'tuh, tuh', label: '/t/' },
  u: { spoken: 'uh, uh', label: '/u/' }, v: { spoken: 'vvv, vvv', label: '/v/' },
  w: { spoken: 'wuh, wuh', label: '/w/' }, x: { spoken: 'ks, ks', label: '/ks/' },
  y: { spoken: 'yuh, yuh', label: '/y/' }, z: { spoken: 'zzz, zzz', label: '/z/' },
};

export function letterSound(letter: string) {
  return LETTER_SOUNDS[letter.toLowerCase()] ?? { spoken: letter, label: letter };
}

export async function stopSpeaking(): Promise<void> {
  ++speechRequest;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.removeAttribute('src');
    activeAudio.load();
    activeAudio = undefined;
  }
  await Speech.stop();
}

export async function speak(text: string, rate = 0.82, clipKey = text): Promise<void> {
  void stopSpeaking().catch(() => undefined);
  const request = speechRequest;
  const clip = (audioClips as Record<string, string>)[clipKey.trim().toLowerCase()];
  if (typeof Audio !== 'undefined' && clip) {
    void Speech.stop().catch(() => undefined);
    const player = new Audio(`${appConfig.expo.experiments.baseUrl}/${clip}`);
    activeAudio = player;
    try {
      await player.play();
      return;
    } catch {
      if (request !== speechRequest) return;
      player.pause();
      activeAudio = undefined;
    }
  }
  await Speech.stop();
  if (request !== speechRequest) return;
  const voice = await getPreferredVoiceIdentifier();
  if (request !== speechRequest) return;
  Speech.speak(text, {
    language: 'en-US',
    rate,
    pitch: 1,
    volume: 1,
    voice,
  });
}

export function speakLetter(letter: string): Promise<void> {
  return speak(letterSound(letter).spoken, 0.64, `letter:${letter.toLowerCase()}`);
}
