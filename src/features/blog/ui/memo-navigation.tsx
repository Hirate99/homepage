'use client';

import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';

import { locales } from '@/i18n/locales';
import { Link, useRouter } from '@/i18n/navigation';
import { holdPageTransition } from '@/lib/page-transition';
import {
  FULL_PREFETCH,
  isRouteReady,
  whenRouteReady,
} from '@/lib/route-readiness';

/*
 * Transitions between the homepage, the Memo index and its posts. The motion
 * follows the URLs alone, so links need no hints:
 *   unfold  leaving the homepage: it eases back and fades
 *   fold    returning to it: it is there again at once, as it was left
 *   morph   index <-> post, or post <-> post: the pages crossfade
 * Elements visible on both sides (the Memo heading, a post's cover and title)
 * fly between their two positions. Styles live in globals.css.
 */

type Motion = 'unfold' | 'fold' | 'morph' | 'theme';

// next-intl's Link forwards this to next/link but does not declare it.
// Hovering or touching the day/night switch loads the whole destination, so
// its transition can start without waiting on the network.
const loadOnHover = { unstable_dynamicOnHover: true } as object;

const HOME_SCROLL = 'memo:home-scroll';

let finishNavigation: (() => void) | undefined;
let restoreHome = false;
// Bumped by every navigation, so a link still waiting for its data gives up
// when the visitor has gone somewhere else in the meantime.
let navigation = 0;

/** Starts a navigation; the token tells whether it is still the latest. */
function nextNavigation() {
  navigation += 1;
  delete document.documentElement.dataset.memoPending;
  return navigation;
}

const isLatest = (token: number) => token === navigation;

/** 0: homepage, 1: Memo index, 2: post. Works with or without a locale. */
function depth(path: string) {
  const parts = path.split(/[?#]/)[0].split('/').filter(Boolean);
  if ((locales as readonly string[]).includes(parts[0])) parts.shift();
  return parts.length;
}

function onScreen(element: Element | null | undefined) {
  if (!element) return false;
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

const memoHeading = () => document.querySelector('[data-memo-vt="heading"]');
const cover = () => document.querySelector('[data-memo-vt="cover"]');

function savedHome(): { heading?: number; y: number } | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(HOME_SCROLL) ?? 'null');
    return typeof saved?.y === 'number' ? saved : undefined;
  } catch {
    return undefined;
  }
}

// Remember where the homepage was left. When the Memo heading is on screen it
// is the anchor, since the page above it may settle at a slightly different
// height on the way back.
function rememberHome() {
  const heading = memoHeading();
  sessionStorage.setItem(
    HOME_SCROLL,
    JSON.stringify({
      heading: onScreen(heading)
        ? heading!.getBoundingClientRect().top
        : undefined,
      y: window.scrollY,
    }),
  );
}

// The homepage reveals its Memo card as it scrolls into view. Coming back,
// the card is already in place (the cover just landed on it), so the reveal
// stays off for the rest of the visit.
function returnHome() {
  restoreHome = true;
  document.documentElement.dataset.memoReturned = '';
}

function restoreHomeScroll() {
  if (!restoreHome) return;
  restoreHome = false;
  const saved = savedHome();
  // Never been on the homepage in this tab: open it at the top, not at the
  // scroll position the post happened to have.
  if (!saved) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  const heading = memoHeading();
  const top =
    saved.heading !== undefined && heading
      ? heading.getBoundingClientRect().top + window.scrollY - saved.heading
      : saved.y;
  window.scrollTo({ top, behavior: 'instant' });
}

/** What the transition from the current page to `to` looks like. */
function plan(from: string, to: string): { motion: Motion; share: string } {
  const a = depth(from);
  const b = depth(to);
  if (b === 0) {
    // Only fly back if the homepage will open on its Memo section again.
    const anchored = savedHome()?.heading !== undefined;
    const share = !anchored
      ? ''
      : a === 1 && onScreen(memoHeading())
        ? 'heading post'
        : onScreen(cover())
          ? 'post'
          : '';
    return { motion: 'fold', share };
  }
  if (a === 0) {
    const inView = onScreen(memoHeading());
    return {
      motion: 'unfold',
      share: inView ? (b === 1 ? 'heading post' : 'post') : '',
    };
  }
  return { motion: 'morph', share: onScreen(cover()) ? 'post' : '' };
}

function canAnimate() {
  return (
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// Keep the old viewport in place until the destination has committed.
// The screen is frozen meanwhile, so a destination that is not ready soon
// skips the animation: the old page stays live until the new one arrives.
const COMMIT_WAIT = 350;

function transition(motion: Motion, share: string, navigate?: () => void) {
  finishNavigation?.();
  const root = document.documentElement;
  root.dataset.memoMotion = motion;
  root.dataset.memoShare = share;
  // Any scroll during the transition (ours, Next's or the browser's own
  // history restoration) must jump, not animate under the snapshots.
  root.style.scrollBehavior = 'auto';
  let timedOut = false;
  const committed = new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => {
      timedOut = true;
      resolve();
    }, COMMIT_WAIT);
    finishNavigation = () => {
      window.clearTimeout(timer);
      resolve();
    };
  });
  const complete = finishNavigation;
  const view = document.startViewTransition(() => {
    navigate?.();
    return committed;
  });
  holdPageTransition(view.finished);
  void view.updateCallbackDone.then(() => {
    if (timedOut) view.skipTransition();
  });
  void view.finished.finally(() => {
    if (finishNavigation !== complete) return;
    finishNavigation = undefined;
    delete root.dataset.memoMotion;
    delete root.dataset.memoShare;
    root.style.scrollBehavior = '';
  });
}

/*
 * Back and forward. React applies a popstate update synchronously, so by the
 * time a listener inside the tree could react, the next page is already on
 * screen. This one is registered when the module loads, ahead of Next's own:
 * it holds the event, starts the transition from the page still showing, and
 * replays the event for Next inside it.
 */
let currentPath = typeof window === 'undefined' ? '' : location.pathname;
let replaying = false;

function onPopState(event: PopStateEvent) {
  if (replaying) return;
  nextNavigation();
  const from = currentPath;
  const to = location.pathname;
  if (from.split('/')[1] !== to.split('/')[1]) return;
  if (depth(from) === 0 && depth(to) === 0) return;
  const { motion, share } = plan(from, to);
  if (motion === 'fold') returnHome();
  if (!canAnimate()) return;
  event.stopImmediatePropagation();
  const state = event.state;
  transition(motion, share, () => {
    replaying = true;
    try {
      window.dispatchEvent(new PopStateEvent('popstate', { state }));
    } finally {
      replaying = false;
    }
  });
}

declare global {
  interface Window {
    __memoPopState?: (event: PopStateEvent) => void;
  }
}

if (typeof window !== 'undefined') {
  // Replace, not add, on hot reload.
  if (window.__memoPopState) {
    window.removeEventListener('popstate', window.__memoPopState, true);
  }
  window.__memoPopState = onPopState;
  window.addEventListener('popstate', onPopState, true);
}

/**
 * Put ahead of the homepage's sections: layout effects run in tree order, so
 * the scroll is back where it was before those sections first measure it.
 */
export function MemoHomeScroll() {
  useLayoutEffect(restoreHomeScroll, []);
  return null;
}

/** Resolves a pending transition once a page (or a palette) has committed. */
export function MemoCommit({ token }: { token: string }) {
  useLayoutEffect(() => {
    finishNavigation?.();
  }, [token]);
  return null;
}

export function MemoNavigation() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    currentPath = pathname;
    if (depth(pathname) === 0) restoreHomeScroll();
    finishNavigation?.();
  }, [pathname]);

  return null;
}

/** A path without its locale, so switching language keeps a post's origin. */
function bare(path: string) {
  const parts = path.split(/[?#]/)[0].split('/').filter(Boolean);
  if ((locales as readonly string[]).includes(parts[0])) parts.shift();
  return parts.join('/');
}

// Where each post was opened from in this tab: the homepage or the index.
// Kept in memory only, so a reload falls back to the index like the server.
const postOrigin = new Map<string, 'home' | 'index'>();

function originOf(pathname: string): 'home' | 'index' {
  if (typeof window === 'undefined') return 'index';
  const key = bare(pathname);
  // Rendering the new page: `currentPath` still names the page we came from.
  // The same post again (day/night or language switch) keeps its origin.
  if (!currentPath || bare(currentPath) === key)
    return postOrigin.get(key) ?? 'index';
  const origin = depth(currentPath) === 0 ? 'home' : 'index';
  postOrigin.set(key, origin);
  return origin;
}

/**
 * The post header's way back: to the homepage when the post was opened from
 * it, otherwise to the index of all posts.
 */
export function MemoBackLink({
  home,
  index,
  homeLabel,
  indexLabel,
  icon,
  className,
}: {
  home: string;
  index: string;
  homeLabel: string;
  indexLabel: string;
  icon: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const [origin] = useState(() => originOf(pathname));
  const toHome = origin === 'home';
  return (
    <MemoLink href={toHome ? home : index} className={className}>
      {icon}
      {toHome ? homeLabel : indexLabel}
    </MemoLink>
  );
}

type MemoLinkProps = ComponentProps<typeof Link> & { href: string };

export function MemoLink({ href, ...props }: MemoLinkProps) {
  const router = useRouter();
  // Load the whole destination, data included, as soon as the link mounts
  // (production only). Next's own link prefetch waits for the browser to go
  // idle, which on the busy homepage came 4–5s after load, and a server that
  // has just woken up can take another second; started now, that is over by
  // the time anyone reaches the link. Next deduplicates repeated requests.
  useEffect(() => {
    router.prefetch(href, FULL_PREFETCH);
  }, [href, router]);
  return (
    <Link
      {...props}
      href={href}
      // Kept for links that stay mounted: it refreshes data gone stale.
      prefetch
      onNavigate={(event) => {
        const root = document.documentElement;
        const token = nextNavigation();
        const begin = () => {
          const { motion, share } = plan(location.pathname, href);
          if (motion === 'unfold') rememberHome();
          if (motion === 'fold') returnHome();
          // Returning home scrolls itself (to the Memo section), not to the top.
          const go = () => router.push(href, { scroll: motion !== 'fold' });
          if (canAnimate()) transition(motion, share, go);
          else go();
        };
        if (!canAnimate()) {
          if (depth(href) !== 0) return;
          event.preventDefault();
          begin();
          return;
        }
        event.preventDefault();
        // Prefetching is off in development, so there is nothing to wait for.
        if (process.env.NODE_ENV === 'development' || isRouteReady(href)) {
          begin();
          return;
        }
        // The data is not here yet (an early click, a slow server): load it
        // with the page still live, then animate, rather than freezing the
        // screen and giving up on the animation.
        root.dataset.memoPending = '';
        router.prefetch(href, FULL_PREFETCH);
        void whenRouteReady(href, 3_000).then(() => {
          if (!isLatest(token)) return;
          delete root.dataset.memoPending;
          begin();
        });
      }}
    />
  );
}

/** Day/night switch: the new palette spreads out from the button. */
export function MemoThemeLink({
  href,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      replace
      scroll={false}
      prefetch={false}
      {...loadOnHover}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        if (!canAnimate() || event.metaKey || event.ctrlKey || event.shiftKey)
          return;
        event.preventDefault();
        const box = event.currentTarget.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const r = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        const style = document.documentElement.style;
        style.setProperty('--memo-x', `${x}px`);
        style.setProperty('--memo-y', `${y}px`);
        style.setProperty('--memo-r', `${r}px`);
        transition('theme', '', () => router.replace(href, { scroll: false }));
      }}
    >
      {children}
    </Link>
  );
}
