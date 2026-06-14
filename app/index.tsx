import { Stack } from 'expo-router'; // To hide the Expo Router navigation stack
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // Use this. Is depricated in 'react-native'
import { BookCard } from '../src/features/library/components/BookCard';
import { useLibrary } from '../src/features/library/hooks/useLibrary';

export default function LibraryScreen() {
  const { books, busy, addBook } = useLibrary();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={styles.heading}>My Library</Text>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} // Apply pressed style only when pressed (2nd part will be false otherwise)
        onPress={addBook}
        disabled={busy}
      >
        {busy ? <ActivityIndicator color="#3c3c3c" /> : <Text style={styles.buttonText}>+ Add EPUB</Text>}
      </Pressable>

      <FlatList // book cover grid
        data={books}
        keyExtractor={(b) => b.id}
        numColumns={3}
        renderItem={({ item }) => <BookCard book={item} />}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={<Text style={styles.empty}>No books yet — add one above.</Text>}
      />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1}, // Need flex:1 for list to show
  heading: { fontSize: 24, fontWeight: '700', marginVertical: 12 }, 
  button: { backgroundColor: '#86b918', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 16 }, // Copied-over modified button style
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  grid: { paddingBottom: 24 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});