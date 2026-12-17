import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { Header } from '@/components/Header';
import { PracticeNav } from '@/components/PracticeNav';
import { ScreenShell } from '@/components/ScreenShell';
import { ShapePicture } from '@/components/ShapePicture';
import shapes from '@/data/shapes.json';
import { randomIndex } from '@/data/learning';
import { speak, stopSpeaking } from '@/lib/speech';

export default function ShapePracticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const index = Math.max(0, shapes.findIndex(shape => shape.id === id));
  const shape = shapes[index];
  useEffect(() => () => { void stopSpeaking(); }, [id]);
  const go = (next: number) => router.replace({ pathname: '/shape/[id]', params: { id: shapes[next].id } });
  return <ScreenShell accent="green">
    <Header title="Shape practice" subtitle={`${index + 1} of ${shapes.length}`} showBack showHome />
    <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Hear the shape ${shape.name}`} onPress={() => speak(shape.name)} style={{ alignItems: 'center', gap: 20, padding: 24, borderRadius: 28, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#DAEAF3' }}>
        <ShapePicture shape={shape.id} size={240} />
        <Text style={{ fontSize: 36, fontWeight: '900', color: '#1D2A44' }}>{shape.name}</Text>
        <Text style={{ fontSize: 18, color: '#2474A6' }}>▶ Tap to listen</Text>
      </Pressable>
    </ScrollView>
    <PracticeNav color="#2474A6" randomLabel="Practice another random shape" previousDisabled={index === 0} nextDisabled={index === shapes.length - 1} onPrevious={() => go(index - 1)} onNext={() => go(index + 1)} onRandom={() => go(randomIndex(shapes.length, index))} />
  </ScreenShell>;
}
