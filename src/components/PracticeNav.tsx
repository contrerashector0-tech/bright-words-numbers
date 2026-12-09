import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  onPrevious: () => void;
  onNext: () => void;
  color: string;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
};

export function PracticeNav({ onPrevious, onNext, color, previousDisabled, nextDisabled }: Props) {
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
      <View style={styles.hint}><Text style={styles.hintIcon}>☝</Text><Text style={styles.hintText}>Tap anything to hear it</Text></View>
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
  row: { minHeight: 78, paddingHorizontal: 28, paddingBottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: { minWidth: 142, height: 58, borderRadius: 19, paddingHorizontal: 17, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E8E2D8', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  arrow: { fontSize: 36, lineHeight: 38, fontWeight: '800' },
  label: { color: '#27344F', fontSize: 17, fontWeight: '900' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  hintIcon: { fontSize: 22 },
  hintText: { color: '#697286', fontSize: 15, fontWeight: '700' },
  disabled: { opacity: 0.3 },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.75 },
});
