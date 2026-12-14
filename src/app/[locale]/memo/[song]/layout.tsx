import { Songs } from '@/components/home/songs';

// Every Memo page is prerendered for each palette. The params live on this
// layout so the index, tag and post routes below all inherit them.
export const dynamicParams = false;

export function generateStaticParams() {
  return Songs.map((song) => ({ song: song.id }));
}

export default function MemoSongLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
