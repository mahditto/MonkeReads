import { Image, StyleSheet, Text, View } from 'react-native';
import { Book } from '../services/bookStorage';

export function BookCard({ book }: { book: Book }) {
  return (
    <View style={styles.card}>
      {book.coverUri ? (
        <Image style={styles.cover} source={{ uri: book.coverUri }} resizeMode="cover" />
      ) : (
        <View style={[styles.cover, styles.placeholder]}>
          <Text style={styles.placeholderText} numberOfLines={3}>{book.title}</Text>
        </View>
      )}
      <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
    </View>
  );
}

// TODO: Seprate the style sheet
const styles = StyleSheet.create({
  card: { width: '33.33%', padding: 6 }, //reliant on hardcoded index.tsx column value
  cover: { width: '100%', aspectRatio: 2 / 3, borderRadius: 8, backgroundColor: '#e5e5e5' },
  placeholder: { alignItems: 'center', justifyContent: 'center', padding: 8 },
  placeholderText: { fontSize: 12, textAlign: 'center', color: '#555' },
  title: { marginTop: 6, fontSize: 13, fontWeight: '500' },
});