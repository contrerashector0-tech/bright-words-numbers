import { CSSProperties, PointerEvent, useEffect, useRef, useState } from 'react';
import { strokes, validTraceText } from '@/data/tracing';
import { numberName } from '@/data/learning';
import { speak, stopSpeaking } from '@/lib/speech';
import shapes from '@/data/shapes.json';
import { shapeStrokes } from '@/data/shape-tracing';

type Ink = { points: string; color: string };
const button: CSSProperties = { padding: '12px 16px', border: '2px solid #DED7EF', borderRadius: 16, background: '#fff', color: '#453178', font: 'inherit', fontWeight: 700, cursor: 'pointer', minHeight: 46 };
const row: CSSProperties = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' };

function Guide({ path, index, badgeOffset }: { path: string; index: number; badgeOffset: number }) {
  const ref = useRef<SVGPathElement>(null);
  const [marks, setMarks] = useState<{ x: number; y: number; arrowX: number; arrowY: number; angle: number; length: number }>();
  useEffect(() => {
    const line = ref.current!;
    const length = line.getTotalLength();
    const start = line.getPointAtLength(0);
    const tip = line.getPointAtLength(Math.min(length, Math.max(18, length * 0.65)));
    const before = line.getPointAtLength(Math.max(0, Math.min(length, Math.max(18, length * 0.65)) - 3));
    setMarks({ x: start.x, y: start.y, arrowX: tip.x, arrowY: tip.y, angle: Math.atan2(tip.y - before.y, tip.x - before.x) * 180 / Math.PI, length });
  }, [path]);
  return <g>
    <path ref={ref} data-guide d={path} fill="none" stroke="#8B94A5" strokeWidth="1.7" strokeDasharray="3 4" />
    {marks && <>
      {marks.length > 8 && <path d="M-5 -4 L0 0 L-5 4" transform={`translate(${marks.arrowX} ${marks.arrowY}) rotate(${marks.angle})`} fill="none" stroke="#65718A" strokeWidth="1.8" />}
      {badgeOffset > 0 && <line x1={marks.x} y1={marks.y} x2={marks.x + badgeOffset} y2={marks.y - 10} stroke="#65718A" strokeWidth="0.8" />}
      <circle cx={marks.x + badgeOffset} cy={marks.y - (badgeOffset ? 10 : 0)} r="6" fill="#65718A" />
      <text x={marks.x + badgeOffset} y={marks.y - (badgeOffset ? 10 : 0) + 2.4} textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">{index + 1}</text>
    </>}
  </g>;
}

function Board({ text, penOnly, shape }: { text: string; penOnly: boolean; shape?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const active = useRef<{ id: number; points: string[] } | null>(null);
  const [ink, setInk] = useState<Ink[]>([]);
  const [draft, setDraft] = useState('');
  const [color, setColor] = useState('#7457E8');
  const [playing, setPlaying] = useState(false);
  const [dot, setDot] = useState<{ x: number; y: number; step: number }>();
  const glyphs = shape ? [shape] : [...text];
  const guides = shape ? shapeStrokes : strokes;
  const columns = shape ? 1 : Math.max(2, text.length);
  const height = 170;
  useEffect(() => {
    if (!playing) return;
    const paths = Array.from(svg.current!.querySelectorAll<SVGPathElement>('[data-guide]'));
    let frame = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const elapsed = now - start;
      const index = Math.floor(elapsed / 1400);
      if (index >= paths.length) { setPlaying(false); setDot(undefined); return; }
      const path = paths[index];
      const point = path.getPointAtLength(path.getTotalLength() * Math.min(1, (elapsed % 1400) / 1100));
      const glyph = Number(path.closest('[data-glyph]')!.getAttribute('data-glyph'));
      setDot({ x: point.x + (glyph % columns) * 110 + 5, y: point.y + Math.floor(glyph / columns) * 170 + 8, step: index + 1 });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, columns]);
  const point = (event: PointerEvent<SVGSVGElement>) => {
    const location = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return `${location.x.toFixed(1)},${location.y.toFixed(1)}`;
  };
  const finish = (event: PointerEvent<SVGSVGElement>) => {
    if (active.current?.id !== event.pointerId) return;
    const points = active.current.points.join(' ');
    setInk(previous => [...previous, { points, color }]);
    active.current = null;
    setDraft('');
  };
  return <>
    <div style={row}>
      <button style={button} onClick={() => { setPlaying(!playing); setDot(undefined); }}>{playing ? 'Stop guide' : 'Show strokes'}</button>
      <button style={button} disabled={!ink.length} onClick={() => setInk(previous => previous.slice(0, -1))}>Undo</button>
      <button style={button} disabled={!ink.length} onClick={() => setInk([])}>Clear writing</button>
      <label>Ink <select aria-label="Ink color" value={color} onChange={event => setColor(event.target.value)} style={button}><option value="#7457E8">Purple</option><option value="#167460">Green</option><option value="#C14D24">Orange</option></select></label>
    </div>
    <p style={{ textAlign: 'center', margin: '10px 0' }}>Start at 1. Follow the arrows. Lift between numbered strokes.</p>
    <svg ref={svg} aria-label={`Tracing canvas for ${text}`} role="img" viewBox={`0 0 ${columns * 110 + 10} ${height}`} style={{ display: 'block', width: '100%', background: '#fff', border: '2px solid #DED7EF', borderRadius: 20, touchAction: 'none', userSelect: 'none' }}
      onPointerDown={event => {
        if ((penOnly && event.pointerType !== 'pen') || active.current || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const first = point(event);
        active.current = { id: event.pointerId, points: [first, first] };
        setDraft(`${first} ${first}`);
      }}
      onPointerMove={event => {
        if (active.current?.id !== event.pointerId) return;
        event.preventDefault();
        active.current.points.push(point(event));
        setDraft(active.current.points.join(' '));
      }} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      <g pointerEvents="none">
        {!shape && Array.from({ length: Math.ceil(text.length / columns) }, (_, index) => <g key={index}>
          {[28, 63, 118, 153].map((line, lineIndex) => <line key={line} x1="5" x2={columns * 110 + 5} y1={index * 170 + line} y2={index * 170 + line} stroke="#DFE7EF" strokeWidth="0.8" strokeDasharray={lineIndex === 1 ? '4 4' : undefined} />)}
        </g>)}
        {glyphs.map((letter, glyph) => <g key={glyph} data-glyph={glyph} transform={`translate(${(glyph % columns) * 110 + 5} ${Math.floor(glyph / columns) * 170 + 8})`}>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {(guides[letter] ?? []).map((path, index) => <path key={index} d={path} stroke="#AEB6C2" strokeWidth="17" />)}
            {(guides[letter] ?? []).map((path, index) => <path key={index} d={path} stroke="#FAFBFD" strokeWidth="14" />)}
          </g>
          {(guides[letter] ?? []).map((path, index, paths) => <Guide key={index} path={path} index={index} badgeOffset={paths.slice(0, index).filter(previous => previous.match(/^M[\d.]+ [\d.]+/)?.[0] === path.match(/^M[\d.]+ [\d.]+/)?.[0]).length * 14} />)}
        </g>)}
        {ink.map((stroke, index) => <polyline data-ink key={index} points={stroke.points} fill="none" stroke={stroke.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />)}
        <polyline points={draft} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {dot && <circle cx={dot.x} cy={dot.y} r="5" fill="#E6582F" stroke="white" strokeWidth="1.5" />}
      </g>
    </svg>
    <span aria-live="polite" style={{ fontSize: 14 }}>{playing ? `Showing stroke ${dot?.step ?? 1}` : `${ink.length} drawing strokes. Free practice—not automatically graded.`}</span>
  </>;
}

export default function TracePractice() {
  const [mode, setMode] = useState('letters');
  const [letter, setLetter] = useState('A');
  const [number, setNumber] = useState('0');
  const [shape, setShape] = useState(shapes[0].id);
  const [input, setInput] = useState('');
  const [word, setWord] = useState('');
  const [error, setError] = useState('');
  const [penOnly, setPenOnly] = useState(false);
  useEffect(() => () => { void stopSpeaking(); }, []);
  useEffect(() => { void stopSpeaking(); }, [mode, letter, number, shape]);
  const shapeName = shapes.find(item => item.id === shape)!.name;
  const text = mode === 'letters' ? letter + letter.toLowerCase() : mode === 'numbers' ? number : mode === 'shapes' ? shapeName : word;
  return <div style={{ overflowY: 'auto', padding: '12px 18px 24px', color: '#26344D', fontFamily: 'system-ui, sans-serif' }}>
    <div style={{ maxWidth: 850, margin: '0 auto', display: 'grid', gap: 16 }}>
      <nav aria-label="Tracing modes" style={row}>{[['letters', 'Letters A–Z'], ['numbers', 'Numbers 0–20'], ['shapes', 'Shapes'], ['custom', 'My word']].map(([id, label]) => <button key={id} style={{ ...button, background: mode === id ? '#EEE9FF' : 'white' }} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}</nav>
      {mode === 'shapes' && <div style={row}>{shapes.map(item => <button key={item.id} style={button} aria-pressed={shape === item.id} onClick={() => setShape(item.id)}>{item.name}</button>)}</div>}
      {mode === 'letters' && <div style={row}>{[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(value => <button key={value} style={{ ...button, background: letter === value ? '#EEE9FF' : 'white' }} aria-label={`Trace ${value} and ${value.toLowerCase()}`} aria-pressed={letter === value} onClick={() => setLetter(value)}>{value}{value.toLowerCase()}</button>)}</div>}
      {mode === 'numbers' && <label style={row}>Choose a number <select aria-label="Choose a number" value={number} onChange={event => setNumber(event.target.value)} style={button}>{Array.from({ length: 21 }, (_, value) => <option key={value}>{value}</option>)}</select></label>}
      {mode !== 'custom' && <button style={{ ...button, justifySelf: 'center' }} onClick={() => {
        if (mode === 'letters') void speak(`The letter ${letter}.`, 0.82, `letter-name:${letter.toLowerCase()}`);
        else if (mode === 'shapes') void speak(shapeName);
        else void speak(numberName(Number(number)));
      }}>{mode === 'letters' ? `Hear letter ${letter}` : mode === 'shapes' ? `Hear shape ${shapeName}` : `Hear number ${number}`}</button>}
      <label style={{ textAlign: 'center' }}><input type="checkbox" checked={penOnly} onChange={event => setPenOnly(event.target.checked)} /> Pencil only (ignore finger/palm marks)</label>
      <p style={{ textAlign: 'center', margin: 0 }}>Use a pencil, finger, or mouse. Scroll using the space outside the writing box. Changing practice clears the ink.</p>
      {text ? <Board key={`${mode}:${text}`} text={text} penOnly={penOnly} shape={mode === 'shapes' ? shape : undefined} /> : <div style={{ padding: 60, border: '2px dashed #C8BDD9', borderRadius: 20, textAlign: 'center' }}>Type a word below to make your tracing guide.</div>}
      {mode === 'custom' && <form style={{ ...row, position: 'sticky', bottom: 0, background: '#FFFDF8', padding: 14, borderRadius: 18, border: '1px solid #DED7EF' }} onSubmit={event => {
        event.preventDefault();
        if (!validTraceText(input)) { setError('Use 1–12 English letters, digits, or spaces.'); return; }
        setWord(input.trim()); setError('');
        (document.activeElement as HTMLElement)?.blur();
      }}>
        <label htmlFor="trace-word">Your word</label><input id="trace-word" value={input} maxLength={12} onChange={event => setInput(event.target.value)} placeholder="Type a word" autoComplete="off" autoCapitalize="none" spellCheck={false} style={{ ...button, minWidth: 100, width: 180, flexGrow: 1 }} />
        <button style={button} type="submit">Make tracing guide</button>
        {error && <span role="alert">{error}</span>}
      </form>}
      <small style={{ textAlign: 'center' }}>Simple print-letter guides; handwriting styles may vary. Words and drawings stay on this page and are not saved or uploaded.</small>
    </div>
  </div>;
}
