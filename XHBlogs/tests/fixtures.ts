import { test as base, expect } from '@playwright/test';

// A real media element exercises seeking, pause and autoplay without remote audio.
function silentWav() {
  const rate = 8000;
  const frames = rate * 30;
  const wav = Buffer.alloc(44 + frames * 2);
  wav.write('RIFF');
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  return wav;
}

const audio = silentWav();
const tracks = ['1', '2'].map(id => ({
  id, title: `本地测试 ${id}`, artist: '交互验证', duration: 30,
  cover: '/images/about-banner-poster.webp', src: `/music/${id}.wav`,
}));

export const test = base.extend({
  page: async ({ page }, runTest) => {
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === '/api/music') {
        return route.fulfill({ json: url.searchParams.has('lyric') ? { lyric: '' } : { tracks } });
      }
      if (tracks.some(track => track.src === url.pathname)) {
        return route.fulfill({ contentType: 'audio/wav', body: audio });
      }
      if (request.resourceType() === 'media' || url.pathname.startsWith('/api/music/')) return route.abort();
      return route.continue();
    });
    await runTest(page);
  },
});

export { expect };
