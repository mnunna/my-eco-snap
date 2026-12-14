import { useEffect, useState } from 'react';

// A temporary address for showing a stored photo or voice note. Freed when no longer shown.
export function useBlobUrl(blob) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url;
}
