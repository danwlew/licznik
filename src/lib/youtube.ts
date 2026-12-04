const ID_PATTERN = /^[\w-]{11}$/;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

/**
 * Wyciąga 11-znakowe ID filmu z adresu YouTube.
 * Obsługuje: watch?v=, youtu.be/, /embed/, /shorts/, /live/, /v/ oraz samo ID.
 */
export function parseYoutubeId(input: string): string | null {
  const raw = input.trim();
  if (ID_PATTERN.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  let candidate: string | null | undefined;

  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1];
  } else if (YOUTUBE_HOSTS.has(host)) {
    const [first, second] = url.pathname.split('/').filter(Boolean);
    if (first === 'watch') {
      candidate = url.searchParams.get('v');
    } else if (first && ['embed', 'shorts', 'live', 'v'].includes(first)) {
      candidate = second;
    }
  }

  return candidate && ID_PATTERN.test(candidate) ? candidate : null;
}

/** Adres osadzenia w trybie „privacy-enhanced” (bez ciasteczek śledzących do czasu odtworzenia). */
export function embedUrl(videoId: string): string {
  const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}

export function watchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
