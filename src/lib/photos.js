const MAX_SIDE = 1600; // pixels

export function fitWithin(width, height, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

// Shrinks large photos so many fit on the device. Keeps the original if that fails.
async function shrinkPhoto(file) {
  try {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const canvas = Object.assign(document.createElement('canvas'), fitWithin(image.width, image.height));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close?.();
    const small = await new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.82));
    return small && small.size < file.size ? small : file;
  } catch {
    return file;
  }
}

export async function readPhotos(files) {
  const photos = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    const blob = await shrinkPhoto(file);
    photos.push({ blob, type: blob.type || 'image/jpeg', takenAt: new Date().toISOString() });
  }
  return photos;
}
