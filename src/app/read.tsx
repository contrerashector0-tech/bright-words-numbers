import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/Header';
import { PracticeNav } from '@/components/PracticeNav';
import { ScreenShell } from '@/components/ScreenShell';
import { randomIndex } from '@/data/learning';
import sentences from '@/data/sentences.json';
import { speak, stopSpeaking } from '@/lib/speech';

export default function ReadScreen() {
  const [index, setIndex] = useState(0);
  const [selectedWord, setSelectedWord] = useState<number | null>(null);
  const sentence = sentences[index];
  useEffect(() => () => { void stopSpeaking(); }, []);
  const changeSentence = (next: number) => {
    void stopSpeaking();
    setSelectedWord(null);
    setIndex(next);
  };
  return (
    <ScreenShell accent="orange">
      <Header title="Let's read" subtitle={`Sentence ${index + 1} of ${sentences.length}`} showBack showHome />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.badge}><Text style={styles.badgeText}>LITTLE WORDS · BIG STORIES</Text></View>
        <View style={styles.page}>
          <Text style={styles.pageLabel}>READ IT TOGETHER</Text>
          <View style={styles.words}>
            {sentence.split(' ').map((word, wordIndex) => (
              <Pressable key={`${index}-${wordIndex}`} accessibilityRole="button" accessibilityLabel={`Hear word ${word.replace(/[.!?]/g, '')}`} accessibilityState={{ selected: selectedWord === wordIndex }}
                onPress={() => { setSelectedWord(wordIndex); void speak(word.replace(/[.!?]/g, '')); }}
                style={({ pressed }) => [styles.wordCard, selectedWord === wordIndex && styles.selected, pressed && styles.pressed]}>
                <Text style={styles.word}>{word}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.hint}>Tap a word if you need a little help.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Hear the whole sentence" onPress={() => { setSelectedWord(null); void speak(sentence); }} style={({ pressed }) => [styles.listen, pressed && styles.pressed]}>
            <Text style={styles.listenText}>▶  Read it to me</Text>
          </Pressable>
        </View>
        <Text style={styles.encouragement}>Your turn! Try reading it out loud.</Text>
      </ScrollView>
      <PracticeNav color="#BC542B" randomLabel="Read a random sentence" previousDisabled={index === 0} nextDisabled={index === sentences.length - 1} onPrevious={() => changeSentence(index - 1)} onRandom={() => changeSentence(randomIndex(sentences.length, index))} onNext={() => changeSentence(index + 1)} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 },
  badge: { backgroundColor: '#FFE1CA', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 9 },
  badgeText: { color: '#934223', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  page: { width: '100%', maxWidth: 900, backgroundColor: '#FFFFFF', borderRadius: 32, borderWidth: 2, borderColor: '#F2D7C4', padding: 24, alignItems: 'center', gap: 28 },
  pageLabel: { fontSize: 12, letterSpacing: 2, color: '#9B573A', fontWeight: '800' },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  wordCard: { paddingHorizontal: 15, paddingVertical: 16, borderRadius: 18, backgroundColor: '#FFF7ED', borderBottomWidth: 4, borderBottomColor: '#F2D7C4' },
  selected: { backgroundColor: '#FFDFAC', borderBottomColor: '#BC542B' },
  word: { fontSize: 42, fontWeight: '800', color: '#27344F' },
  hint: { fontSize: 16, color: '#6B7385', textAlign: 'center' },
  listen: { backgroundColor: '#BC542B', minHeight: 58, paddingHorizontal: 26, paddingVertical: 16, borderRadius: 20 },
  listenText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  encouragement: { fontSize: 18, fontWeight: '700', textAlign: 'center', color: '#934223' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
});
