import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = { emoji: string; title: string; subtitle: string; color: string; softColor: string; onPress: () => void };

export function ChoiceCard({ emoji, title, subtitle, color, softColor, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { minWidth: 240, backgroundColor: softColor }, pressed && styles.pressed]}
    >
      <View style={[styles.emojiCircle, { backgroundColor: color }]}><Text style={styles.emoji}>{emoji}</Text></View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={[styles.goButton, { backgroundColor: color }]}>
        <Text style={styles.goText}>Let’s go</Text><Text style={styles.arrow}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 350, maxWidth: 430, borderRadius: 38, padding: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)', shadowColor: '#18253D', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 10 } },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.88 },
  emojiCircle: { width: 108, height: 108, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 22, transform: [{ rotate: '-3deg' }] },
  emoji: { color: '#FFFFFF', fontSize: 42, fontWeight: '900' },
  title: { color: '#1D2A44', fontSize: 42, fontWeight: '900', letterSpacing: 0.4 },
  subtitle: { color: '#596274', fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  goButton: { minWidth: 150, height: 55, borderRadius: 19, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  goText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  arrow: { color: '#FFFFFF', fontSize: 32, lineHeight: 32, fontWeight: '700' },
});
