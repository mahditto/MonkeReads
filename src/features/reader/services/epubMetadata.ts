import { File, Paths } from 'expo-file-system';
import JSZip from 'jszip';

export interface EpubMetadata {
  title?: string;
  coverUri?: string;
}


// nightmare :/ had to ask claude to get the regex working for now
// need testing
export async function extractEpubMetadata(
  epubUri: string,
  id: string,
): Promise<EpubMetadata> {
  const epubFile = new File(epubUri);
  const zip = await JSZip.loadAsync(epubFile.bytesSync()); // epub is zip

  // container.xml points to the OPF (the book's manifest)
  const containerXml = await zip.file('META-INF/container.xml')?.async('text');
  const opfPath = containerXml?.match(/full-path="([^"]+)"/)?.[1];
  if (!opfPath) return {};

  const opfXml = await zip.file(opfPath)?.async('text');
  if (!opfXml) return {};

  // Folder the OPF sits in, so we can resolve the cover's relative path
  const opfDir = opfPath.includes('/')
    ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1)
    : '';

  const title = opfXml.match(/<dc:title[^>]*>([^<]+)<\/dc:title>/)?.[1]?.trim();

  // EPUB 3: an <item> flagged properties="cover-image"
  let coverHref = opfXml
    .match(/<item[^>]*properties="[^"]*cover-image[^"]*"[^>]*>/)?.[0]
    ?.match(/href="([^"]+)"/)?.[1];

  // Fallback is EPUB 2: <meta name="cover" content="someId"> -> find that item's href
  if (!coverHref) {
    const coverId =
      opfXml.match(/<meta[^>]*name="cover"[^>]*content="([^"]+)"/)?.[1] ??
      opfXml.match(/<meta[^>]*content="([^"]+)"[^>]*name="cover"/)?.[1];
    if (coverId) {
      const item = opfXml.match(new RegExp(`<item[^>]*id="${coverId}"[^>]*>`))?.[0];
      coverHref = item?.match(/href="([^"]+)"/)?.[1];
    }
  }

  if (!coverHref) return { title };

  const coverEntry = zip.file(opfDir + coverHref);
  if (!coverEntry) return { title };

  const coverBytes = await coverEntry.async('uint8array');
  const ext = coverHref.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
  const coverFile = new File(Paths.document, `${id}-cover.${ext}`);
  coverFile.write(coverBytes);

  return { title, coverUri: coverFile.uri };
}