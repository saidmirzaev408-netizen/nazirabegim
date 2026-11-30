/**
 * Shared image helpers.
 * - wikimedia(): serves authentic, verified photos from Wikimedia Commons at the requested width
 * - unsplash():  serves restaurant interior / atmosphere photos from Unsplash
 */
export const wikimedia = (filename, width = 800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=${width}`;

export const unsplash = (id, width = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
