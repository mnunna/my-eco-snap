const toDataUrl = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

// Photos and voice notes are written into the JSON as text, the same way as V1.
export async function recordsToJson(records, encode = toDataUrl) {
  const encodeAll = items => Promise.all(items.map(async item => ({ ...item, blob: await encode(item.blob) })));
  const data = [];
  for (const record of records) {
    const copy = { ...record };
    if (record.photos) copy.photos = await encodeAll(record.photos);
    if (record.audio) copy.audio = await encodeAll(record.audio);
    data.push(copy);
  }
  return JSON.stringify(data, null, 2);
}

export function downloadFile(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
