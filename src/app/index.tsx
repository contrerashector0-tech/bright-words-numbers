import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from '@/components/ChoiceCard';
import { ScreenShell } from '@/components/ScreenShell';

export default function HomeScreen() {
  return (
    <ScreenShell>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <View style={styles.badge}><Text style={styles.badgeText}>LEARN • TAP • LISTEN</Text></View>
          <Text style={styles.title}>What do you want{`\n`}to practice?</Text>
          <Text style={styles.subtitle}>Pick a learning adventure!</Text>
        </View>
        <View style={styles.cards}>
          <ChoiceCard emoji="✎" title="TRACE" subtitle="Letters, numbers, and your own words" color="#7457E8" softColor="#EEE9FF" onPress={() => router.push('/trace')} />
          <ChoiceCard emoji="Aa" title="WORDS" subtitle="See it, hear it, sound it out" color="#7457E8" softColor="#EEE9FF" onPress={() => router.push('/words')} />
          <ChoiceCard emoji="123" title="NUMBERS" subtitle="Count from 1 all the way to 100" color="#138B75" softColor="#DFF7F0" onPress={() => router.push('/numbers')} />
          <ChoiceCard emoji="Aa →" title="READ" subtitle="Little words become sentences" color="#BC542B" softColor="#FFF0E0" onPress={() => router.push('/read')} />
          <ChoiceCard emoji="△ ○" title="SHAPES" subtitle="Look, tap, and name each shape" color="#2474A6" softColor="#E6F3FC" onPress={() => router.push('/shapes')} />
          <ChoiceCard emoji="✓" title="TEST" subtitle="Show what you know together" color="#8C5737" softColor="#F7EBDD" onPress={() => router.push('/test')} />
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },
  hero: { alignItems: 'center', paddingTop: 34, paddingBottom: 30 },
  badge: { borderRadius: 999, backgroundColor: '#FFF1BF', paddingVertical: 8, paddingHorizontal: 16, marginBottom: 15 },
  badgeText: { color: '#9A6A00', fontSize: 13, fontWeight: '900', letterSpacing: 1.3 },
  title: { color: '#1D2A44', fontSize: 48, lineHeight: 52, fontWeight: '900', textAlign: 'center', letterSpacing: -1.7 },
  subtitle: { color: '#697286', fontSize: 19, fontWeight: '700', marginTop: 10 },
  cards: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 20 },
});
