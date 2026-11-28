/**
 * Utility to parse and normalize video URLs (YouTube Shorts, Instagram Reels, Vimeo, Direct MP4/WebM).
 */

export interface VideoEmbedResult {
  type: 'youtube' | 'vimeo' | 'instagram' | 'html5' | 'empty';
  src: string;
  thumbnailUrl?: string;
  videoId?: string;
}

export function parseVideoUrl(rawUrl?: string | null): VideoEmbedResult {
  if (!rawUrl || !rawUrl.trim()) {
    return { type: 'empty', src: '' };
  }

  const url = rawUrl.trim();

  // 1. YouTube Shorts or normal YouTube (youtube.com/shorts/..., youtu.be/..., youtube.com/watch?v=...)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      type: 'youtube',
      src: `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&controls=1&rel=0&playsinline=1&modestbranding=1`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      videoId,
    };
  }

  // 2. Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?([0-9]+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    const videoId = vimeoMatch[1];
    return {
      type: 'vimeo',
      src: `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=0`,
      videoId,
    };
  }

  // 3. Instagram Reels
  const igMatch = url.match(/instagram\.com\/(?:reel|p)\/([a-zA-Z0-9_-]+)/i);
  if (igMatch && igMatch[1]) {
    const reelId = igMatch[1];
    return {
      type: 'instagram',
      src: `https://www.instagram.com/reel/${reelId}/embed/captioned/`,
      videoId: reelId,
    };
  }

  // 4. Default: Direct HTML5 Video (MP4, WebM, Cloudinary, etc.)
  return {
    type: 'html5',
    src: url,
  };
}
