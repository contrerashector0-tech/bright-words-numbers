import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/Header';
import { ScreenShell } from '@/components/ScreenShell';
import { ShapePicture } from '@/components/ShapePicture';
import shapes from '@/data/shapes.json';
import { randomIndex } from '@/data/learning';
import { speak, stopSpeaking } from '@/lib/speech';

export default function ShapesScreen() {
  const [selected, setSelected] = useState(-1);
  useEffect(() => () => { void stopSpeaking(); }, []);
  const hear = (index: number) => { setSelected(index); void speak(shapes[index].name); };
  return (
    <ScreenShell accent="green">
      <Header title="Shapes" subtitle="Tap a shape to hear its name" showBack showHome />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" accessibilityLabel="Practice a random shape" onPress={() => { void stopSpeaking(); router.push({ pathname: '/shape/[id]', params: { id: shapes[randomIndex(shapes.length, selected)].id } }); }} style={styles.random}>
          <Text style={styles.randomText}>↻  Surprise me!</Text>
        </Pressable>
        <View style={styles.grid}>
          {shapes.map((shape, index) => (
            <Pressable key={shape.id} accessibilityRole="button" accessibilityLabel={`Hear shape ${shape.name}`} accessibilityState={{ selected: selected === index }} onPress={() => hear(index)} style={({ pressed }) => [styles.card, selected === index && styles.selected, pressed && styles.pressed]}>
              <ShapePicture shape={shape.id} />
              <Text style={styles.name}>{shape.name}</Text>
              <Text style={styles.hint}>▶ Listen</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, alignItems: 'center', gap: 24 },
  grid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18 },
  card: { flexGrow: 1, flexBasis: 190, maxWidth: 290, minHeight: 240, padding: 18, alignItems: 'center', borderRadius: 28, borderWidth: 3, borderColor: '#DAEAF3', backgroundColor: '#FFFFFF', gap: 10 },
  selected: { backgroundColor: '#EAF6FF', borderColor: '#2474A6' },
  name: { color: '#1D2A44', fontSize: 27, fontWeight: '900' },
  hint: { color: '#2474A6', fontSize: 15, fontWeight: '700' },
  random: { paddingHorizontal: 24, paddingVertical: 16, minHeight: 56, backgroundColor: '#2474A6', borderRadius: 20 },
  randomText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  pressed: { opacity: 0.75 },
});
