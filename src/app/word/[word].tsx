import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/Header';
import { PracticeNav } from '@/components/PracticeNav';
import { ScreenShell } from '@/components/ScreenShell';
import { randomIndex, WORDS } from '@/data/learning';
import { speak, stopSpeaking } from '@/lib/speech';
import { useEffect } from 'react';

export default function WordPracticeScreen() {
  const { word: rawWord } = useLocalSearchParams<{ word: string }>();
  const word = Array.isArray(rawWord) ? rawWord[0] : rawWord;
  const index = WORDS.findIndex((item) => item === word);
  const safeIndex = index >= 0 ? index : 0;
  const currentWord = WORDS[safeIndex];
  const letters = currentWord.split('');
  useEffect(() => () => { void stopSpeaking(); }, [currentWord]);

  const goToWord = (nextIndex: number) => {
    router.replace({ pathname: '/word/[word]', params: { word: WORDS[nextIndex] } });
  };

  const blend = () => {
    void speak(letters.join(', ').toUpperCase(), 0.7, `spelling:${currentWord.toLowerCase()}`);
  };

  return (
    <ScreenShell accent="purple">
      <Header title="Word practice" subtitle={`${safeIndex + 1} of ${WORDS.length}`} showBack showHome />
      <View style={styles.content}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hear the word ${currentWord}`}
          onPress={() => speak(currentWord)}
          style={({ pressed }) => [styles.wholeWordCard, pressed && styles.pressed]}
        >
          <View style={styles.tapBadge}><Text style={styles.tapBadgeText}>TAP THE WORD</Text></View>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.wholeWord}>{currentWord}</Text>
          <View style={styles.listenRow}><View style={styles.playCircle}><Text style={styles.playIcon}>▶</Text></View><Text style={styles.listenText}>Hear “{currentWord}”</Text></View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tap each letter</Text>
          <Text style={styles.sectionSubtitle}>Listen to its letter name</Text>
        </View>
        <View style={styles.lettersRow}>
          {letters.map((letter, letterIndex) => (
            <Pressable
              key={`${letter}-${letterIndex}`}
              accessibilityRole="button"
              accessibilityLabel={`Hear letter ${letter.toUpperCase()}`}
              onPress={() => speak(`The letter ${letter.toUpperCase()}.`, 0.82, `letter-name:${letter.toLowerCase()}`)}
              style={({ pressed }) => [styles.letterCard, pressed && styles.letterPressed]}
            >
              <Text style={styles.letter}>{letter}</Text>
              <Text style={styles.soundLabel}>{letter.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Spell ${currentWord}`} onPress={blend} style={({ pressed }) => [styles.blendButton, pressed && styles.pressed]}>
          <Text style={styles.blendIcon}>♫</Text><Text style={styles.blendText}>Spell the word</Text>
        </Pressable>
      </View>
      <PracticeNav color="#7457E8" randomLabel="Practice a random word" previousDisabled={safeIndex === 0} nextDisabled={safeIndex === WORDS.length - 1} onPrevious={() => goToWord(safeIndex - 1)} onRandom={() => goToWord(randomIndex(WORDS.length, safeIndex))} onNext={() => goToWord(safeIndex + 1)} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 28, paddingTop: 6 },
  wholeWordCard: { width: '82%', maxWidth: 760, minHeight: 220, backgroundColor: '#EEE9FF', borderRadius: 38, alignItems: 'center', justifyContent: 'center', padding: 24, borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#2E2563', shadowOpacity: 0.13, shadowRadius: 16, shadowOffset: { width: 0, height: 9 } },
  tapBadge: { borderRadius: 999, backgroundColor: '#D9D0FF', paddingHorizontal: 15, paddingVertical: 6 },
  tapBadgeText: { color: '#5B43BD', fontSize: 12, fontWeight: '900', letterSpacing: 1.3 },
  wholeWord: { color: '#1D2A44', fontSize: 94, lineHeight: 105, fontWeight: '900', letterSpacing: 1 },
  listenRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  playCircle: { width: 34, height: 34, borderRadius: 13, backgroundColor: '#7457E8', alignItems: 'center', justifyContent: 'center' },
  playIcon: { color: '#FFFFFF', fontSize: 13, marginLeft: 2 },
  listenText: { color: '#5B43BD', fontSize: 17, fontWeight: '800' },
  sectionHeader: { alignItems: 'center', marginTop: 25, marginBottom: 14 },
  sectionTitle: { color: '#1D2A44', fontSize: 24, fontWeight: '900' },
  sectionSubtitle: { color: '#6B7385', fontSize: 14, fontWeight: '700', marginTop: 2 },
  lettersRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  letterCard: { width: 106, height: 112, borderRadius: 27, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#D9D0FF', alignItems: 'center', justifyContent: 'center', shadowColor: '#2E2563', shadowOpacity: 0.08, shadowRadius: 7, shadowOffset: { width: 0, height: 4 } },
  letter: { color: '#1D2A44', fontSize: 55, lineHeight: 60, fontWeight: '900' },
  soundLabel: { color: '#7457E8', fontSize: 15, fontWeight: '900' },
  letterPressed: { backgroundColor: '#D9D0FF', transform: [{ scale: 0.94 }] },
  blendButton: { height: 55, borderRadius: 19, backgroundColor: '#7457E8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24, marginTop: 20 },
  blendIcon: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  blendText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
