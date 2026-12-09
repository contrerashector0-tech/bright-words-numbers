import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = { title: string; subtitle?: string; showHome?: boolean; showBack?: boolean };

export function Header({ title, subtitle, showHome = false, showBack = false }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.circleButton, pressed && styles.pressed]}
          >
            <Text style={styles.circleIcon}>‹</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.titleGroup}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={[styles.side, styles.sideRight]}>
        {showHome ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go home"
            onPress={() => router.replace('/')}
            style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
          >
            <Text style={styles.homeIcon}>⌂</Text>
            <Text style={styles.homeText}>Home</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 92, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 12, flexDirection: 'row', alignItems: 'center' },
  side: { width: 108, alignItems: 'flex-start' },
  sideRight: { alignItems: 'flex-end' },
  titleGroup: { flex: 1, alignItems: 'center' },
  title: { color: '#1D2A44', fontSize: 28, fontWeight: '900', letterSpacing: -0.7 },
  subtitle: { color: '#6B7385', fontSize: 14, fontWeight: '700', marginTop: 3 },
  circleButton: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E7E2D8', alignItems: 'center', justifyContent: 'center', shadowColor: '#18253D', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  circleIcon: { color: '#1D2A44', fontSize: 40, lineHeight: 42, marginTop: -4, fontWeight: '700' },
  homeButton: { minWidth: 100, height: 50, paddingHorizontal: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E7E2D8' },
  homeIcon: { color: '#1D2A44', fontSize: 24, fontWeight: '900' },
  homeText: { color: '#1D2A44', fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
});
