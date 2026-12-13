import { Suspense } from 'react';

import { AtlasShell } from '@/features/atlas/ui/atlas-shell';
import { BlogPreview } from '@/features/blog/ui/blog-preview';
import { renderArticle } from '@/features/blog/ui/markdown';
import { getCityPosts } from '@/features/collections/server/get-city-posts';
import { SongStoreProvider } from '@/providers/song-store-provider';

import { GlobeAtlasSection } from './globe-atlas-section';
import { HomeShell } from './home-shell';
import { IntroHero } from './intro-hero';
import { ScrollDepthSection } from './motion';
import type { SongDefinition } from './songs';

async function AtlasContent() {
  const posts = await getCityPosts();
  return <GlobeAtlasSection posts={posts} />;
}

export function Home({ intro, song }: { intro: string; song: SongDefinition }) {
  // The About drawer reads like a Memo article; its Markdown renders here, on
  // the server, so the client needs no Markdown parser.
  const about = renderArticle(intro);
  return (
    <SongStoreProvider key={song.id} initialSong={song}>
      <HomeShell>
        <ScrollDepthSection variant="hero">
          <IntroHero about={about} />
        </ScrollDepthSection>
        <ScrollDepthSection variant="atlas">
          <Suspense fallback={<AtlasShell status="loading" />}>
            <AtlasContent />
          </Suspense>
        </ScrollDepthSection>
        <BlogPreview song={song} />
      </HomeShell>
    </SongStoreProvider>
  );
}
