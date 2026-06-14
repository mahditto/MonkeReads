import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect, useState } from 'react';
import { extractEpubMetadata } from '../../reader/services/epubMetadata';
import { Book, loadBooks, saveBooks } from '../services/bookStorage';

export function useLibrary() {
  const [books, setBooks] = useState<Book[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadBooks().then(setBooks);
  }, []);

  const addBook = useCallback(async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/epub+zip',
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    setBusy(true);
    try {
      const asset = result.assets[0];
      const id = Date.now().toString();

      // The picker drops the file in cache, which the OS can wipe.
      // Copy it into the document directory so it sticks around.
      const stored = new File(Paths.document, `${id}.epub`);
      await new File(asset.uri).copy(stored);

      const meta = await extractEpubMetadata(stored.uri, id);

      const book: Book = {
        id,
        title: meta.title ?? asset.name.replace(/\.epub$/i, ''),
        fileUri: stored.uri,
        coverUri: meta.coverUri,
      };

      const updated = [...books, book];
      setBooks(updated);
      await saveBooks(updated);
    } finally {
      setBusy(false);
    }
  }, [books]);

  return { books, busy, addBook };
}