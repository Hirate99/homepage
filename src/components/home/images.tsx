/* eslint-disable @next/next/no-img-element */
import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';

import { type CityPost } from '@/features/collections/model/city-post';
import { clipCDNImage, cn } from '@/lib/utils';
import {
  type TBreakingPointSizeConfig,
  useBreakpointValue,
} from '@/hooks/use-breaking-point';
import { type CardRect, ExpandedPost } from './photo-viewer';

interface CityPostsProps {
  posts: CityPost[];
}

const FALLBACK_COVER_ASPECT_RATIO = 4 / 5;
const MIN_COVER_ASPECT_RATIO = 2 / 3;
const MAX_COVER_ASPECT_RATIO = 3 / 2;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getCoverAspectRatio(width: number | null, height: number | null) {
  if (!width || !height || width <= 0 || height <= 0) {
    return FALLBACK_COVER_ASPECT_RATIO;
  }

  return clamp(width / height, MIN_COVER_ASPECT_RATIO, MAX_COVER_ASPECT_RATIO);
}

function PostCard({
  post,
  onOpen,
  isActive,
}: {
  post: CityPost;
  onOpen: (id: string, rect: CardRect) => void;
  isActive: boolean;
}) {
  const t = useTranslations('Gallery');
  const coverAspectRatio = getCoverAspectRatio(
    post.coverWidth,
    post.coverHeight,
  );
  const [isCoverLoaded, setIsCoverLoaded] = useState(false);
  const [skipTransition, setSkipTransition] = useState(false);
  const coverImgRef = useRef<HTMLImageElement>(null);
  const coverAspectStyle = {
    '--cover-aspect-ratio': coverAspectRatio.toString(),
  } as CSSProperties;

  useEffect(() => {
    if (coverImgRef.current?.complete && coverImgRef.current.naturalWidth > 0) {
      setIsCoverLoaded(true);
      setSkipTransition(true);
    }
  }, []);

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onOpen(post.id, {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={cn(
        'group relative overflow-hidden rounded-[1.5rem] border border-black/10 bg-white text-left shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition',
        'sm:border-orange-500/15 sm:shadow-md sm:shadow-orange-900/10',
        'sm:hover:-translate-y-0.5 sm:hover:shadow-lg sm:hover:shadow-orange-900/20',
        'cursor-pointer duration-300',
        isActive ? 'pointer-events-none opacity-0' : 'opacity-100',
      )}
      aria-label={t('openPost', { city: post.city })}
    >
      <div
        className="relative w-full overflow-hidden [aspect-ratio:var(--cover-aspect-ratio)]"
        style={coverAspectStyle}
      >
        {!skipTransition && (
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-0 animate-shimmer rounded-none bg-[length:200%_100%] transition-opacity duration-700',
              'bg-gradient-to-r from-orange-100/60 via-orange-50/90 to-orange-100/60',
              isCoverLoaded ? 'pointer-events-none opacity-0' : 'opacity-100',
            )}
          />
        )}
        <img
          ref={coverImgRef}
          className={cn(
            'h-full w-full object-contain sm:object-cover sm:group-hover:scale-[1.02]',
            skipTransition
              ? 'opacity-100'
              : cn(
                  'transition-opacity duration-500',
                  isCoverLoaded ? 'opacity-100' : 'opacity-0',
                ),
          )}
          src={clipCDNImage(post.cover, { width: 900, quality: 78 })}
          alt={t('coverAlt', { city: post.city })}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setIsCoverLoaded(true)}
          onError={() => setIsCoverLoaded(true)}
        />
      </div>
      <div className="border-t border-black/10 bg-white px-3 py-2 shadow-[0_-1px_0_rgba(255,255,255,0.85)_inset,0_-4px_10px_-10px_rgba(0,0,0,0.25)] sm:hidden">
        <p className="line-clamp-1 text-[14px] font-medium leading-5 tracking-[-0.01em] text-[--orange-8]">
          {post.city}
        </p>
      </div>
      <div className="hidden border-t border-orange-100/80 bg-gradient-to-b from-white to-orange-50/30 px-2.5 pb-2 pt-2 sm:block sm:px-4 sm:pb-4 sm:pt-3.5">
        <p className="line-clamp-2 text-[14px] font-semibold leading-[1.3] tracking-tight text-neutral-900 sm:text-[17px]">
          {post.city}
        </p>
      </div>
    </button>
  );
}

const MASONRY_COLUMNS: TBreakingPointSizeConfig<number> = {
  mobile: 1,
  sm: 2,
  md: 3,
};

function distributeToColumns(posts: CityPost[], columnCount: number) {
  const columns: CityPost[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);

  for (const post of posts) {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(post);
    heights[shortest] +=
      1 / getCoverAspectRatio(post.coverWidth, post.coverHeight);
  }

  return columns;
}

export function CityPosts({ posts }: CityPostsProps) {
  const columnCount = useBreakpointValue(MASONRY_COLUMNS) ?? 1;

  const [activePostState, setActivePostState] = useState<{
    id: string;
    originRect: CardRect;
  } | null>(null);

  const activePost = useMemo(
    () => posts.find((post) => post.id === activePostState?.id) ?? null,
    [activePostState?.id, posts],
  );

  const columns = useMemo(
    () => distributeToColumns(posts, columnCount),
    [posts, columnCount],
  );

  return (
    <>
      <div className="mx-auto flex w-full max-w-screen-xl gap-3 px-4 pb-8 sm:gap-5">
        {columns.map((column, colIndex) => (
          <div key={colIndex} className="flex flex-1 flex-col gap-3 sm:gap-5">
            {column.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onOpen={(id, originRect) =>
                  setActivePostState({ id, originRect })
                }
                isActive={activePostState?.id === post.id}
              />
            ))}
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {activePost && (
          <ExpandedPost
            post={activePost}
            originRect={activePostState!.originRect}
            onClose={() => setActivePostState(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
