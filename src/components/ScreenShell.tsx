import { PropsWithChildren } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

type Props = PropsWithChildren<{ accent?: 'purple' | 'green' | 'orange' }>;

const accentColors = {
  purple: ['#7A5AF8', '#F1EDFF'],
  green: ['#16A085', '#E6FAF5'],
  orange: ['#F58B54', '#FFF0E8'],
} as const;

export function ScreenShell({ children, accent = 'purple' }: Props) {
  const [strong, soft] = accentColors[accent];
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View pointerEvents="none" style={[styles.blob, styles.blobTop, { backgroundColor: soft }]} />
      <View pointerEvents="none" style={[styles.blob, styles.blobBottom, { backgroundColor: strong }]} />
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFDF8', overflow: 'hidden' },
  content: { flex: 1, zIndex: 1 },
  blob: { position: 'absolute', borderRadius: 999, opacity: 0.9 },
  blobTop: { width: 360, height: 360, right: -150, top: -165 },
  blobBottom: { width: 230, height: 230, left: -125, bottom: -120, opacity: 0.1 },
});
