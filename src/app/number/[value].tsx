import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/Header';
import { PracticeNav } from '@/components/PracticeNav';
import { ScreenShell } from '@/components/ScreenShell';
import { DIGIT_NAMES, numberName, randomIndex } from '@/data/learning';
import { speak } from '@/lib/speech';

export default function NumberPracticeScreen() {
  const { value: rawValue } = useLocalSearchParams<{ value: string }>();
  const parsed = Number(Array.isArray(rawValue) ? rawValue[0] : rawValue);
  const value = Number.isInteger(parsed) && parsed >= 1 && parsed <= 100 ? parsed : 1;
  const digits = String(value).split('');
  const name = numberName(value);

  const goToNumber = (nextValue: number) => {
    router.replace({ pathname: '/number/[value]', params: { value: nextValue } });
  };

  return (
    <ScreenShell accent="green">
      <Header title="Number practice" subtitle={`${value} of 100`} showBack showHome />
      <View style={styles.content}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hear the number ${name}`}
          onPress={() => speak(name)}
          style={({ pressed }) => [styles.wholeNumberCard, pressed && styles.pressed]}
        >
          <View style={styles.tapBadge}><Text style={styles.tapBadgeText}>TAP THE NUMBER</Text></View>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.wholeNumber}>{value}</Text>
          <View style={styles.listenRow}><View style={styles.playCircle}><Text style={styles.playIcon}>▶</Text></View><Text style={styles.listenText}>{name}</Text></View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tap each digit</Text>
          <Text style={styles.sectionSubtitle}>Hear every number by itself</Text>
        </View>
        <View style={styles.digitsRow}>
          {digits.map((digit, digitIndex) => (
            <Pressable
              key={`${digit}-${digitIndex}`}
              accessibilityRole="button"
              accessibilityLabel={`${digit}, ${DIGIT_NAMES[digit]}`}
              onPress={() => speak(DIGIT_NAMES[digit])}
              style={({ pressed }) => [styles.digitCard, pressed && styles.digitPressed]}
            >
              <Text style={styles.digit}>{digit}</Text>
              <Text style={styles.digitName}>{DIGIT_NAMES[digit]}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.exampleBox}>
          <Text style={styles.exampleLabel}>WHOLE NUMBER</Text>
          <Text style={styles.exampleText}>{value} = {name}</Text>
        </View>
      </View>
      <PracticeNav color="#138B75" randomLabel="Practice a random number" previousDisabled={value === 1} nextDisabled={value === 100} onPrevious={() => goToNumber(value - 1)} onRandom={() => goToNumber(randomIndex(100, value - 1) + 1)} onNext={() => goToNumber(value + 1)} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 28, paddingTop: 6 },
  wholeNumberCard: { width: '82%', maxWidth: 760, minHeight: 250, backgroundColor: '#DFF7F0', borderRadius: 38, alignItems: 'center', justifyContent: 'center', padding: 24, borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#123C35', shadowOpacity: 0.13, shadowRadius: 16, shadowOffset: { width: 0, height: 9 } },
  tapBadge: { borderRadius: 999, backgroundColor: '#BAEADF', paddingHorizontal: 15, paddingVertical: 6 },
  tapBadgeText: { color: '#0D6B5A', fontSize: 12, fontWeight: '900', letterSpacing: 1.3 },
  wholeNumber: { color: '#173D36', fontSize: 112, lineHeight: 124, fontWeight: '900' },
  listenRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  playCircle: { width: 34, height: 34, borderRadius: 13, backgroundColor: '#138B75', alignItems: 'center', justifyContent: 'center' },
  playIcon: { color: '#FFFFFF', fontSize: 13, marginLeft: 2 },
  listenText: { color: '#0D6B5A', fontSize: 19, fontWeight: '900', textTransform: 'capitalize' },
  sectionHeader: { alignItems: 'center', marginTop: 25, marginBottom: 14 },
  sectionTitle: { color: '#1D2A44', fontSize: 24, fontWeight: '900' },
  sectionSubtitle: { color: '#6B7385', fontSize: 14, fontWeight: '700', marginTop: 2 },
  digitsRow: { flexDirection: 'row', justifyContent: 'center', gap: 18 },
  digitCard: { minWidth: 126, height: 125, borderRadius: 28, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#BAEADF', alignItems: 'center', justifyContent: 'center', shadowColor: '#123C35', shadowOpacity: 0.08, shadowRadius: 7, shadowOffset: { width: 0, height: 4 } },
  digit: { color: '#173D36', fontSize: 58, lineHeight: 64, fontWeight: '900' },
  digitName: { color: '#138B75', fontSize: 16, fontWeight: '900', textTransform: 'capitalize' },
  digitPressed: { backgroundColor: '#BAEADF', transform: [{ scale: 0.94 }] },
  exampleBox: { borderRadius: 17, backgroundColor: '#FFF1BF', paddingHorizontal: 22, paddingVertical: 11, alignItems: 'center', marginTop: 20 },
  exampleLabel: { color: '#9A6A00', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  exampleText: { color: '#71510C', fontSize: 17, fontWeight: '900', marginTop: 2, textTransform: 'capitalize' },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
