import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Header } from '@/components/Header';
import { ScreenShell } from '@/components/ScreenShell';
import { randomIndex, WORDS } from '@/data/learning';

export default function WordsScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 6 : width >= 650 ? 5 : 3;
  const openRandomWord = () => {
    const word = WORDS[randomIndex(WORDS.length)];
    router.push({ pathname: '/word/[word]', params: { word } });
  };

  return (
    <ScreenShell accent="purple">
      <Header title="Pick a word" subtitle={`${WORDS.length} words to practice`} showBack showHome />
      <FlatList
        key={columns}
        data={WORDS}
        numColumns={columns}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={(
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Practice a random word"
            onPress={openRandomWord}
            style={({ pressed }) => [styles.randomButton, pressed && styles.pressed]}
          >
            <Text style={styles.randomIcon}>↻</Text>
            <View><Text style={styles.randomTitle}>Random word</Text><Text style={styles.randomSubtitle}>Surprise me!</Text></View>
          </Pressable>
        )}
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Practice the word ${item}`}
            onPress={() => router.push({ pathname: '/word/[word]', params: { word: item } })}
            style={({ pressed }) => [
              styles.wordCard,
              { backgroundColor: index % 3 === 0 ? '#EEE9FF' : index % 3 === 1 ? '#FFF0D8' : '#E4F8F2' },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.word}>{item}</Text>
            <View style={styles.speaker}><Text style={styles.speakerText}>▶</Text></View>
          </Pressable>
        )}
        ListFooterComponent={<View style={styles.footer} />}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 22, paddingTop: 12 },
  randomButton: { minHeight: 78, borderRadius: 24, marginBottom: 16, backgroundColor: '#7457E8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 13, shadowColor: '#2E2563', shadowOpacity: 0.15, shadowRadius: 9, shadowOffset: { width: 0, height: 5 } },
  randomIcon: { color: '#FFFFFF', fontSize: 33, fontWeight: '900' },
  randomTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },
  randomSubtitle: { color: '#EEE9FF', fontSize: 13, fontWeight: '800' },
  row: { gap: 14, marginBottom: 14 },
  wordCard: { flex: 1, minHeight: 118, borderRadius: 26, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF', shadowColor: '#1E2C46', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  word: { color: '#1D2A44', fontSize: 34, fontWeight: '900' },
  speaker: { width: 27, height: 27, borderRadius: 10, marginTop: 9, backgroundColor: 'rgba(29,42,68,0.10)', alignItems: 'center', justifyContent: 'center' },
  speakerText: { color: '#1D2A44', fontSize: 11, marginLeft: 2 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.96 }] },
  footer: { height: 24 },
});
