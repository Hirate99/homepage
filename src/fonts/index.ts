import { Noto_Serif_JP } from 'next/font/google';
import localFont from 'next/font/local';

// Song titles and lyrics are Japanese, so use JP glyph forms. The lyric
// canvas draws at 600, so ship that weight instead of synthesizing bold.
export const notoSerif = Noto_Serif_JP({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600'],
});

export const bodoni72OldstyleBook = localFont({
  src: './bodoni/Bodoni72OldStyle-Book.woff2',
  display: 'swap',
});
