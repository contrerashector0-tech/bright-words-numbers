import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/Header';
import { ScreenShell } from '@/components/ScreenShell';
import { ShapePicture } from '@/components/ShapePicture';
import { CATEGORIES, createTestItems, Mark, shuffled, summarize, TestItem, TestResult } from '@/data/assessment';
import shapes from '@/data/shapes.json';
import { numberName } from '@/data/learning';
import { speak, speakLetter, stopSpeaking } from '@/lib/speech';

const allItems = createTestItems(shapes);

function Action({ title, onPress, color = '#2474A6' }: { title: string; onPress: () => void; color?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor: color }, pressed && styles.pressed]}><Text style={styles.buttonText}>{title}</Text></Pressable>;
}

export default function TestScreen() {
  const [questions, setQuestions] = useState<TestItem[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [mark, setMark] = useState<Mark | null>(null);
  const [ended, setEnded] = useState(false);
  const [title, setTitle] = useState('Choose a test');
  const item = questions[results.length];
  const finished = questions.length > 0 && (ended || !item);
  const summary = summarize(results);
  useEffect(() => () => { void stopSpeaking(); }, []);

  const start = (items: TestItem[], name: string) => {
    void stopSpeaking();
    setQuestions(shuffled(items)); setResults([]); setMark(null); setEnded(false); setTitle(name);
  };
  const next = () => {
    if (!mark || !item) return;
    void stopSpeaking();
    setResults(previous => previous.some(result => result.item.id === item.id) ? previous : [...previous, { item, mark }]);
    setMark(null);
  };
  const hearAnswer = () => {
    if (item.category === 'sounds') void speakLetter(item.answer);
    else if (item.category === 'numbers') void speak(numberName(Number(item.answer)));
    else void speak(item.answer);
  };

  return (
    <ScreenShell accent="orange">
      <Header title="Test time" subtitle={title} showBack showHome />
      <ScrollView contentContainerStyle={styles.content}>
        {!questions.length ? <>
          <Text style={styles.heading}>Show what you know!</Text>
          <Text style={styles.description}>Grown-up guide: ask the question, listen, then mark the answer. No microphone or automatic grading.</Text>
          <View style={styles.grid}>
            {CATEGORIES.map(category => {
              const items = allItems.filter(item => item.category === category.id);
              return <Pressable key={category.id} accessibilityRole="button" accessibilityLabel={`Start ${category.title} test`} onPress={() => start(items, category.title)} style={({ pressed }) => [styles.category, pressed && styles.pressed]}>
                <Text style={styles.categoryTitle}>{category.title}</Text><Text style={styles.description}>{items.length} questions →</Text>
              </Pressable>;
            })}
          </View>
          <Action title="Mixed quick test · 10 questions" onPress={() => {
            const first = CATEGORIES.map(category => shuffled(allItems.filter(item => item.category === category.id))[0]);
            const extra = shuffled(allItems.filter(item => !first.some(selected => selected.id === item.id))).slice(0, 4);
            start([...first, ...extra], 'Mixed quick test');
          }} />
          <Text style={styles.note}>Results stay here only until you leave or refresh. No name, recording, or results are uploaded.</Text>
        </> : finished ? <>
          <Text style={styles.heading}>Nice work practicing!</Text>
          <Text accessibilityLiveRegion="polite" style={styles.description}>{results.length} of {questions.length} questions completed</Text>
          <View style={styles.grid}>
            <Text style={styles.score}>✓ {summary.got} got it</Text>
            <Text style={styles.score}>↻ {summary.practice} to practice</Text>
            <Text style={styles.score}>→ {summary.skipped} skipped</Text>
          </View>
          {CATEGORIES.filter(category => results.some(result => result.item.category === category.id)).map(category => {
            const group = results.filter(result => result.item.category === category.id);
            return <Text key={category.id} style={styles.description}>{category.title}: {group.filter(result => result.mark === 'got').length} of {group.length} got it</Text>;
          })}
          {summary.review.length > 0 ? <View style={styles.panel}>
            <Text style={styles.categoryTitle}>Keep practicing</Text>
            {results.filter(result => result.mark !== 'got').map(result => <Text key={result.item.id} style={styles.review}>
              {CATEGORIES.find(category => category.id === result.item.category)?.title}: {result.item.answer} · {result.mark === 'skip' ? 'skipped' : 'practice'}
            </Text>)}
            <Action title="Retry practice and skipped items" onPress={() => start(summary.review, 'Practice again')} />
          </View> : <Text style={styles.description}>{results.length ? 'Every completed question marked “Got it”!' : 'No answers marked yet. You can try again when ready.'}</Text>}
          <Action title="Try this test again" onPress={() => start(questions, title)} />
          <Action title="Choose another test" onPress={() => { setQuestions([]); setTitle('Choose a test'); }} color="#596274" />
        </> : <>
          <Text style={styles.counter}>QUESTION {results.length + 1} OF {questions.length}</Text>
          <Text style={styles.heading}>{CATEGORIES.find(category => category.id === item.category)?.prompt}</Text>
          <View style={styles.panel} accessibilityLabel="Question card">
            {item.shape ? <ShapePicture shape={item.shape} size={210} filled={false} color="#27344F" /> : item.color ? <View accessible accessibilityLabel="Color swatch" style={[styles.swatch, { backgroundColor: item.color }]} /> : <Text style={styles.symbol}>{item.display}</Text>}
          </View>
          <Text style={styles.note}>Let your child answer out loud. Grown-up: mark the attempt below.</Text>
          {!mark ? <View style={styles.actions}>
            <Action title="Got it" color="#138B75" onPress={() => setMark('got')} />
            <Action title="Practice" color="#BC542B" onPress={() => setMark('practice')} />
            <Action title="Skip" color="#596274" onPress={() => setMark('skip')} />
          </View> : <View style={styles.panel}>
            <Text accessibilityLiveRegion="polite" style={styles.categoryTitle}>{mark === 'got' ? 'Marked: Got it' : mark === 'practice' ? 'Marked: Practice' : 'Marked: Skipped'}</Text>
            <Text style={styles.description}>{item.category === 'sounds' ? `A common sound for ${item.answer} — tap below to listen.` : `Answer: ${item.answer}`}</Text>
            <View style={styles.actions}><Action title="Hear answer" onPress={hearAnswer} /><Action title="Change mark" color="#596274" onPress={() => { void stopSpeaking(); setMark(null); }} /></View>
            <Action title={results.length === questions.length - 1 ? 'See results' : 'Next question'} color="#138B75" onPress={next} />
          </View>}
          {results.length > 0 && !mark && <Action title="Undo previous answer" color="#596274" onPress={() => { void stopSpeaking(); setResults(previous => previous.slice(0, -1)); }} />}
          {!mark && <Pressable accessibilityRole="button" accessibilityLabel="Finish test early" onPress={() => { void stopSpeaking(); setEnded(true); }}><Text style={styles.end}>Finish early and see results</Text></Pressable>}
        </>}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', padding: 24, gap: 20 },
  heading: { fontSize: 28, fontWeight: '900', color: '#1D2A44', textAlign: 'center' },
  description: { fontSize: 17, lineHeight: 25, color: '#596274', textAlign: 'center', maxWidth: 700 },
  note: { fontSize: 14, lineHeight: 21, color: '#596274', maxWidth: 650, textAlign: 'center' },
  grid: { width: '100%', maxWidth: 960, flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center' },
  category: { flexBasis: 260, flexGrow: 1, maxWidth: 360, minHeight: 120, padding: 22, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#F2D7C4', borderRadius: 24, justifyContent: 'center', gap: 8 },
  categoryTitle: { fontSize: 21, fontWeight: '800', color: '#1D2A44', textAlign: 'center' },
  button: { minHeight: 54, borderRadius: 18, paddingVertical: 15, paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  panel: { width: '100%', maxWidth: 780, borderRadius: 28, padding: 24, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E8E2D8', alignItems: 'center', gap: 18 },
  symbol: { fontSize: 112, fontWeight: '800', color: '#1D2A44' },
  swatch: { width: 200, height: 160, borderRadius: 22, borderWidth: 3, borderColor: '#626A75' },
  counter: { fontSize: 13, fontWeight: '900', letterSpacing: 1.5, color: '#934223' },
  score: { fontSize: 20, fontWeight: '800', color: '#1D2A44', padding: 16, backgroundColor: '#FFF0E0', borderRadius: 20 },
  review: { fontSize: 17, color: '#596274', textAlign: 'center' },
  end: { fontSize: 15, color: '#596274', padding: 14, textDecorationLine: 'underline' },
  pressed: { opacity: 0.72 },
});
