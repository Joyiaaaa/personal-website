function createImageLoader(limit) {
  const images = new Map();

  return (src, priority, fallbackSrc) => {
    const cached = images.get(src);
    if (cached) {
      if (priority === "high") cached.image.fetchPriority = priority;
      images.delete(src);
      images.set(src, cached);
      return cached;
    }

    const image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    const entry = { image, decoded: false };
    entry.ready = image.decode().catch((error) => {
      if (!fallbackSrc) throw error;
      image.src = fallbackSrc;
      return image.decode();
    }).then(() => {
      entry.decoded = true;
      return image;
    }).catch((error) => {
      if (images.get(src) === entry) images.delete(src);
      throw error;
    });
    images.set(src, entry);
    if (images.size > limit) images.delete(images.keys().next().value);
    return entry;
  };
}

const loadPreview = createImageLoader(64);
export const loadDetail = createImageLoader(6);

export function previewSource(work, directory = "playback") {
  return `/photos/${directory}/${work.id}.webp`;
}

export function previewFor(work, priority = "auto") {
  const needsHighResolution = !navigator.connection?.saveData
    && window.matchMedia("(min-width: 750px), (min-resolution: 1.5dppx)").matches;
  const directory = needsHighResolution ? "playback-hd" : "playback";
  return loadPreview(previewSource(work, directory), priority, work.previewSrc ?? work.src);
}
