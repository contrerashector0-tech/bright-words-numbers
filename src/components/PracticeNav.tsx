import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  onPrevious: () => void;
  onRandom: () => void;
  onNext: () => void;
  color: string;
  randomLabel: string;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
};

export function PracticeNav({ onPrevious, onRandom, onNext, color, randomLabel, previousDisabled, nextDisabled }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous card"
        disabled={previousDisabled}
        onPress={onPrevious}
        style={({ pressed }) => [styles.button, previousDisabled && styles.disabled, pressed && styles.pressed]}
      >
        <Text style={[styles.arrow, { color }]}>‹</Text><Text style={styles.label}>Previous</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={randomLabel}
        onPress={onRandom}
        style={({ pressed }) => [styles.randomButton, { backgroundColor: color }, pressed && styles.pressed]}
      >
        <Text style={styles.randomIcon}>↻</Text><Text style={styles.randomLabel}>Random</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next card"
        disabled={nextDisabled}
        onPress={onNext}
        style={({ pressed }) => [styles.button, nextDisabled && styles.disabled, pressed && styles.pressed]}
      >
        <Text style={styles.label}>Next</Text><Text style={[styles.arrow, { color }]}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 78, paddingHorizontal: 20, paddingBottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  button: { flex: 1, maxWidth: 180, height: 58, borderRadius: 19, paddingHorizontal: 10, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E8E2D8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  arrow: { fontSize: 36, lineHeight: 38, fontWeight: '800' },
  label: { color: '#27344F', fontSize: 16, fontWeight: '900' },
  randomButton: { flex: 1.05, maxWidth: 190, height: 58, borderRadius: 19, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  randomIcon: { color: '#FFFFFF', fontSize: 25, fontWeight: '900' },
  randomLabel: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  disabled: { opacity: 0.3 },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.75 },
});
