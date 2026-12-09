import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Header } from '@/components/Header';
import { ScreenShell } from '@/components/ScreenShell';
import { NUMBERS } from '@/data/learning';

export default function NumbersScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 10 : width >= 650 ? 8 : 5;

  return (
    <ScreenShell accent="green">
      <Header title="Pick a number" subtitle="Count from 1 to 100" showBack showHome />
      <FlatList
        key={columns}
        data={NUMBERS}
        numColumns={columns}
        keyExtractor={(item) => String(item)}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Practice number ${item}`}
            onPress={() => router.push({ pathname: '/number/[value]', params: { value: item } })}
            style={({ pressed }) => [styles.numberCard, item % 10 === 0 && styles.tenCard, pressed && styles.pressed]}
          >
            <Text style={[styles.number, item % 10 === 0 && styles.tenNumber]}>{item}</Text>
          </Pressable>
        )}
        ListFooterComponent={<View style={styles.footer} />}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingTop: 12 },
  row: { gap: 10, marginBottom: 10 },
  numberCard: { flex: 1, aspectRatio: 1, minHeight: 70, maxHeight: 95, borderRadius: 23, backgroundColor: '#E4F8F2', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#123C35', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  tenCard: { backgroundColor: '#138B75' },
  number: { color: '#164A40', fontSize: 28, fontWeight: '900' },
  tenNumber: { color: '#FFFFFF' },
  pressed: { opacity: 0.68, transform: [{ scale: 0.92 }] },
  footer: { height: 24 },
});
