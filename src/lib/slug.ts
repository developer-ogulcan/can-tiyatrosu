interface SluggableEntry {
  slug?: string;
  id?: string;
  filePath?: string;
}

export const getCleanSlug = (entry?: SluggableEntry | null) => {
  if (!entry) return '';
  const raw = entry.slug || entry.id || entry.filePath || '';
  const filename = (raw.split('/').pop() || raw).replace(/\.mdx?$/, '');
  return filename
    .toLowerCase()
    .trim()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-');
};
