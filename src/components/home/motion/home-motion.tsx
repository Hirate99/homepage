'use client';

import {
  createContext,
  type AriaAttributes,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import {
  animate,
  type MotionValue,
  type MotionStyle,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

import { cn } from '@/lib/utils';

import type { SongThemeId } from '../songs';

import {
  DEPTH_ENTRY_PRESETS,
  HOME_ENTRY_CUES,
  HOME_ENTRY_DURATION,
  HOME_ENTRY_REVEALS,
  HOME_MOTION_SPRING,
  type HomeEntryCue,
  type HomeEntryReveal,
  STORY_PARALLAX_PRESETS,
} from './motion-tokens';

type DepthPreset = keyof typeof DEPTH_ENTRY_PRESETS;
type SectionDepthVariant = 'hero' | 'atlas';
type StoryParallaxLayer = keyof typeof STORY_PARALLAX_PRESETS;

interface HomeMotionContextValue {
  atlasProgress: MotionValue<number>;
  entryProgress: MotionValue<number>;
  heroProgress: MotionValue<number>;
  notifySceneReady: () => void;
  reduceMotion: boolean;
}

const HomeMotionContext = createContext<HomeMotionContextValue | null>(null);

/**
 * Returns `active` while `progress` is below `settleAt` and `settled` after.
 * Used to drop compositor hints, filters and clip paths once an animation has
 * finished, so idle frames don't keep paying for extra layers and masks.
 */
function useSettledStyle<T extends string>(
  progress: MotionValue<number>,
  settleAt: number,
  active: T,
  settled: T | 'auto' | 'none',
) {
  return useTransform(progress, (value) =>
    value < settleAt ? active : settled,
  );
}

export function useHomeStoryMotion() {
  const context = useContext(HomeMotionContext);
  if (!context) {
    throw new Error('useHomeStoryMotion must be used within HomeMotionRoot');
  }
  return context;
}

const subscribeToHydration = () => () => {};

export function HomeMotionRoot({
  children,
  theme,
}: {
  children: ReactNode;
  theme: SongThemeId;
}) {
  const reduceMotion = Boolean(useReducedMotion());
  const heroProgress = useMotionValue(0);
  const atlasProgress = useMotionValue(0);
  // Only the initial HTML document gets the opening sequence. A client-side
  // return should reveal the finished hero, with scroll motion still active.
  const hydrating = useSyncExternalStore(
    subscribeToHydration,
    () => false,
    () => true,
  );
  const [playIntro] = useState(hydrating);
  const entryProgress = useMotionValue(reduceMotion || !playIntro ? 1 : 0);
  const entryHasStarted = useRef(!playIntro);
  const [sceneReady, setSceneReady] = useState(false);
  const notifySceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    if (reduceMotion || sceneReady) {
      return;
    }

    const fallbackTimer = window.setTimeout(() => setSceneReady(true), 1_200);
    return () => window.clearTimeout(fallbackTimer);
  }, [reduceMotion, sceneReady]);

  useEffect(() => {
    if (reduceMotion) {
      entryHasStarted.current = true;
      entryProgress.set(1);
      return;
    }
    if (!sceneReady || entryHasStarted.current) {
      return;
    }

    entryHasStarted.current = true;
    entryProgress.set(0);
    const controls = animate(entryProgress, 1, {
      duration: HOME_ENTRY_DURATION,
      ease: 'linear',
    });
    return () => controls.stop();
  }, [entryProgress, reduceMotion, sceneReady]);

  const contextValue = useMemo(
    () => ({
      atlasProgress,
      entryProgress,
      heroProgress,
      notifySceneReady,
      reduceMotion,
    }),
    [
      atlasProgress,
      entryProgress,
      heroProgress,
      notifySceneReady,
      reduceMotion,
    ],
  );

  return (
    <HomeMotionContext.Provider value={contextValue}>
      <div
        className="relative isolate [perspective-origin:50%_38svh] [perspective:1600px]"
        data-motion={reduceMotion ? 'reduced' : 'full'}
        data-scene-ready={sceneReady ? 'true' : 'false'}
        data-story-theme={theme}
      >
        <div className="relative z-10 [transform-style:preserve-3d]">
          {children}
        </div>
      </div>
    </HomeMotionContext.Provider>
  );
}

export function ScrollDepthSection({
  children,
  variant,
}: {
  children: ReactNode;
  variant: SectionDepthVariant;
}) {
  const { atlasProgress, entryProgress, heroProgress, reduceMotion } =
    useHomeStoryMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const offset: ['start start', 'end start'] | ['start 92%', 'start 40%'] =
    variant === 'hero'
      ? ['start start', 'end start']
      : ['start 92%', 'start 40%'];
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset,
  });
  // On a page that opens already scrolled (returning from Memo, a restored
  // reload) framer's tracker can report a stale 0 until the next scroll event,
  // which would pull the section back into its entry pose. While settling,
  // the spring is therefore pinned to the pose read off the layout.
  // The sections themselves stay put as the page scrolls; their progress
  // still drives the hero's layers and scene (heroProgress, atlasProgress).
  const progress = useSpring(scrollYProgress, HOME_MOTION_SPRING);
  const sharedProgress = variant === 'hero' ? heroProgress : atlasProgress;

  // The same offsets as useScroll above, read straight off the layout.
  const readLayout = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return scrollYProgress.get();
    const { top, height } = section.getBoundingClientRect();
    const viewport = window.innerHeight;
    const value =
      variant === 'hero'
        ? -top / height
        : (viewport * 0.92 - top) / (viewport * 0.52);
    return Math.min(1, Math.max(0, value));
  }, [scrollYProgress, variant]);

  // Until the visitor first scrolls or presses anything, every scroll change
  // is a restore: the section shows its settled pose at once. After that the
  // spring follows the scroll as before.
  const settling = useRef(true);
  useLayoutEffect(() => {
    settling.current = true;
    progress.jump(readLayout());
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const settle = () => {
      settling.current = false;
      inputs.forEach((type) => window.removeEventListener(type, settle));
    };
    inputs.forEach((type) =>
      window.addEventListener(type, settle, { passive: true }),
    );
    // Have framer re-measure: no real scroll event may follow a restore.
    const frame = requestAnimationFrame(() =>
      window.dispatchEvent(new Event('scroll')),
    );
    return () => {
      cancelAnimationFrame(frame);
      settle();
    };
  }, [progress, readLayout]);
  useMotionValueEvent(scrollYProgress, 'change', () => {
    if (settling.current) progress.jump(readLayout());
  });

  useMotionValueEvent(progress, 'change', (value) => {
    sharedProgress.set(value);
  });

  useEffect(() => {
    sharedProgress.set(progress.get());
  }, [progress, sharedProgress]);

  const entryScale = useTransform(
    entryProgress,
    [0, 0.18, 0.52, 1],
    [0.975, 0.99, 1.004, 1],
  );
  const entryZ = useTransform(
    entryProgress,
    [0, 0.2, 0.58, 1],
    [-160, -64, 10, 0],
  );
  const entryRotateX = useTransform(
    entryProgress,
    [0, 0.2, 0.58, 1],
    [5, 2, -0.35, 0],
  );
  // No filter here: blurring the full-viewport WebGL canvas every frame is far
  // more expensive than the subtle depth it adds.
  const entryWillChange = useSettledStyle(
    entryProgress,
    1,
    'transform',
    'auto',
  );
  return (
    <motion.div
      ref={sectionRef}
      className={
        variant === 'atlas'
          ? 'relative h-[100svh] min-h-[560px] [transform-style:preserve-3d] lg:h-auto lg:min-h-screen'
          : 'relative [transform-style:preserve-3d]'
      }
      data-depth-section={variant}
    >
      <motion.div
        className={
          variant === 'atlas'
            ? 'h-full min-h-0 [transform-style:preserve-3d] lg:h-auto'
            : '[transform-style:preserve-3d]'
        }
        style={
          reduceMotion || variant !== 'hero'
            ? undefined
            : {
                rotateX: entryRotateX,
                scale: entryScale,
                transformOrigin: '50% 42%',
                willChange: entryWillChange,
                z: entryZ,
              }
        }
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export interface StoryParallaxProps {
  children: ReactNode;
  as?: 'div' | 'span';
  className?: string;
  layer?: StoryParallaxLayer;
  style?: CSSProperties;
}

// The hero's layers used to drift apart in depth as the page scrolled. They
// now stay put; `layer` is kept so the layout keeps its stacking intent.
export function StoryParallax({
  children,
  as = 'div',
  className,
  style,
}: StoryParallaxProps) {
  const parallaxStyle: MotionStyle | undefined = style;

  if (as === 'span') {
    return (
      <motion.span className={className} style={parallaxStyle}>
        {children}
      </motion.span>
    );
  }

  return (
    <motion.div className={className} style={parallaxStyle}>
      {children}
    </motion.div>
  );
}

export interface DepthEntranceProps {
  children: ReactNode;
  as?: 'div' | 'span';
  cue?: HomeEntryCue;
  depth?: DepthPreset;
  reveal?: HomeEntryReveal;
  className?: string;
  style?: CSSProperties;
  'aria-hidden'?: AriaAttributes['aria-hidden'];
}

export function DepthEntrance({
  children,
  as = 'div',
  cue = 'titlePrimary',
  depth = 'surface',
  reveal = 'none',
  className,
  style,
  'aria-hidden': ariaHidden,
}: DepthEntranceProps) {
  const { entryProgress, reduceMotion } = useHomeStoryMotion();
  const preset = DEPTH_ENTRY_PRESETS[depth];
  const [start, end] = HOME_ENTRY_CUES[cue];
  const span = end - start;
  const entranceStops = [start, start + span * 0.62, start + span * 0.88, end];
  const settleY = preset.y < 0 ? 2.5 : -2.5;
  const opacity = useTransform(entryProgress, entranceStops, [
    preset.opacity,
    0.86,
    1,
    1,
  ]);
  const y = useTransform(entryProgress, entranceStops, [
    preset.y,
    preset.y * 0.14,
    settleY,
    0,
  ]);
  const z = useTransform(entryProgress, entranceStops, [
    preset.z,
    preset.z * 0.12,
    18,
    0,
  ]);
  const scale = useTransform(entryProgress, entranceStops, [
    preset.scale,
    0.992,
    1.018,
    1,
  ]);
  const rotateX = useTransform(entryProgress, entranceStops, [
    preset.rotateX,
    preset.rotateX * 0.12,
    -0.8,
    0,
  ]);
  const filter = useTransform(entryProgress, entranceStops, [
    preset.filter,
    'blur(2px)',
    'blur(0px)',
    'blur(0px)',
  ]);
  const clipPath = useTransform(
    entryProgress,
    [start, start + span * 0.82, end],
    [
      HOME_ENTRY_REVEALS[reveal][0],
      HOME_ENTRY_REVEALS[reveal][1],
      HOME_ENTRY_REVEALS[reveal][1],
    ],
  );
  const settledFilter = useTransform(() =>
    entryProgress.get() >= entranceStops[2] ? 'none' : filter.get(),
  );
  const settledClipPath = useTransform(() =>
    entryProgress.get() >= end ? 'none' : clipPath.get(),
  );
  const willChange = useSettledStyle(
    entryProgress,
    end,
    'clip-path, filter, opacity, transform',
    'auto',
  );
  const entranceStyle: MotionStyle | undefined = reduceMotion
    ? style
    : {
        ...style,
        clipPath: settledClipPath,
        filter: settledFilter,
        opacity,
        rotateX,
        scale,
        transformStyle: 'preserve-3d',
        willChange,
        y,
        z,
      };
  const motionProps = {
    className: cn(as === 'span' && 'inline-block', className),
    style: entranceStyle,
    'aria-hidden': ariaHidden,
  } as const;

  if (as === 'span') {
    return <motion.span {...motionProps}>{children}</motion.span>;
  }

  return <motion.div {...motionProps}>{children}</motion.div>;
}
