import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modulePath = process.argv[2];
if (!modulePath) throw new Error('Pass the installed espeak-ng.js path.');
const { default: initialize } = await import(pathToFileURL(modulePath).href);
const module = await initialize();
const voice = new module.eSpeakNGWorker();
voice.set_voice('en-us');
voice.set_rate(0.65);
const examples = { a: 'apple', b: 'bat', c: 'cat', d: 'dog', e: 'egg', f: 'fish', g: 'go', h: 'hat', i: 'in', j: 'jam', k: 'kite', l: 'lip', m: 'moon', n: 'no', o: 'on', p: 'pig', q: 'quick', r: 'red', s: 'sun', t: 'top', u: 'up', v: 'van', w: 'wet', x: 'box', y: 'yes', z: 'zoo' };
const output = path.join(root, 'public/audio/phonics-v2');
fs.mkdirSync(output, { recursive: true });
const manifest = {};
const sampleRate = 22050;

function writeWave(filename, pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(path.join(output, filename), Buffer.concat([header, pcm]));
}

const speechSource = fs.readFileSync(path.join(root, 'src/lib/speech.ts'), 'utf8');
const prompts = Object.fromEntries([...speechSource.matchAll(/([a-z]): \{ spoken: '([^']+)'/g)].map(match => [match[1], match[2]]));
for (const [letter, example] of Object.entries(examples)) {
  const chunks = [];
  const events = [];
  voice.synthesize(example, (samples, currentEvents) => {
    chunks.push(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength));
    events.push(...currentEvents.filter(event => event.type === 'phoneme'));
  });
  const phones = events.filter(event => event.id);
  const startIndex = letter === 'x' ? phones.findIndex(event => event.id === 'k') : 0;
  const count = letter === 'q' || letter === 'x' ? 2 : 1;
  const start = phones[startIndex].audio_position;
  const end = phones[startIndex + count]?.audio_position ?? events.find(event => !event.id && event.audio_position > start)?.audio_position;
  if (!end || end <= start) throw new Error(`Missing phoneme boundaries: ${letter}`);
  let pcm = Buffer.concat(chunks).subarray(Math.round(start * sampleRate / 1000) * 2, Math.round(end * sampleRate / 1000) * 2);
  if (pcm.length < 400) throw new Error(`Empty phoneme: ${letter}`);
  if (letter === 's') {
    const samples = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
    const active = [...samples].findIndex(sample => Math.abs(sample) > 500);
    const section = samples.slice(active + 100, active + 1700);
    const sustained = new Int16Array(Math.round(sampleRate * 0.85));
    for (let index = 0; index < sustained.length; index++) {
      const fade = Math.min(1, index / 300, (sustained.length - index - 1) / 300);
      sustained[index] = Math.round(section[index % section.length] * fade);
    }
    pcm = Buffer.from(sustained.buffer);
  }
  writeWave(`${letter}.wav`, pcm);
  manifest[`letter:${letter}`] = `audio/phonics-v2/${letter}.wav`;
}
const { WORDS } = await import(pathToFileURL(path.join(root, 'src/data/learning.ts')).href);
for (const word of WORDS) {
  const chunks = [];
  const events = [];
  voice.synthesize(word, (samples, currentEvents) => {
    chunks.push(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength));
    events.push(...currentEvents.filter(event => event.type === 'phoneme'));
  });
  const wholeWord = Buffer.concat(chunks);
  const key = [...word].map(letter => prompts[letter.toLowerCase()].split(',')[0]).join(', ') + '. ' + word;
  const pieces = events.flatMap((event, index) => {
    if (!event.id || !events[index + 1]) return [];
    const start = Math.round(event.audio_position * sampleRate / 1000) * 2;
    const end = Math.round(events[index + 1].audio_position * sampleRate / 1000) * 2;
    return [wholeWord.subarray(start, end), Buffer.alloc(Math.round(sampleRate * 0.12) * 2)];
  });
  const pcm = Buffer.concat([...pieces, Buffer.alloc(Math.round(sampleRate * 0.2) * 2), wholeWord]);
  writeWave(`blend-${word.toLowerCase()}.wav`, pcm);
  manifest[key.toLowerCase()] = `audio/phonics-v2/blend-${word.toLowerCase()}.wav`;
}
fs.writeFileSync(path.join(root, 'src/data/phonics-clips.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Generated ${Object.keys(manifest).length} phoneme/slow-word clips.`);
