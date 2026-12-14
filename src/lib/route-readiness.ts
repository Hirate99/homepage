import type { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';

import { locales } from '@/i18n/locales';

/*
 * Knows when the router holds a page's data. A page transition freezes the
 * screen until its destination commits, so a link that is about to animate
 * first waits for the data (the page stays live meanwhile) and only then
 * starts. Next exposes no signal for this, so the router's own requests
 * (`?_rsc=`) are watched as they complete.
 */

/** Data and code for the whole page, not just its loading shell. */
export const FULL_PREFETCH = { kind: 'full' as PrefetchKind };

// Next keeps fully prefetched pages for five minutes; stay well inside that.
const FRESH_FOR = 4 * 60_000;
// One prefetch can chain a second request (route shape, then the page).
const SETTLE = 60;

const completed = new Map<string, number>();
const pending = new Map<string, number>();
const listeners = new Set<() => void>();

/** A page's identity: its path without the locale, and its query. */
function keyOf(url: string) {
  const parsed = new URL(url, location.href);
  const parts = parsed.pathname.split('/').filter(Boolean);
  if ((locales as readonly string[]).includes(parts[0])) parts.shift();
  parsed.searchParams.delete('_rsc');
  parsed.searchParams.sort();
  return `/${parts.join('/')}?${parsed.searchParams}`;
}

function track(url: string, response: Promise<Response>) {
  const key = keyOf(url);
  pending.set(key, (pending.get(key) ?? 0) + 1);
  const settle = (ok: boolean) => {
    pending.set(key, (pending.get(key) ?? 1) - 1);
    if (ok) completed.set(key, Date.now());
    listeners.forEach((listener) => listener());
  };
  // Usable once the whole payload has arrived, not just its headers.
  response.then(
    (res) =>
      res
        .clone()
        .arrayBuffer()
        .then(
          () => settle(res.ok),
          () => settle(false),
        ),
    () => settle(false),
  );
}

declare global {
  interface Window {
    __routeFetch?: typeof fetch;
  }
}

if (typeof window !== 'undefined' && !window.__routeFetch) {
  const original = window.fetch;
  window.__routeFetch = original;
  window.fetch = function (input, init) {
    const response = original.call(this, input, init);
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url.includes('_rsc=')) track(url, response);
    return response;
  };
}

/** Whether the router has `href`'s data now, with nothing still arriving. */
export function isRouteReady(href: string) {
  const key = keyOf(href);
  const at = completed.get(key);
  return !!at && Date.now() - at < FRESH_FOR && !pending.get(key);
}

/**
 * Resolves once `href`'s data has arrived, or after `max` ms regardless.
 * Start the request first, e.g. with `router.prefetch(href, FULL_PREFETCH)`.
 */
export function whenRouteReady(href: string, max: number) {
  return new Promise<void>((resolve) => {
    let settling = 0;
    const finish = () => {
      window.clearTimeout(timer);
      window.clearTimeout(settling);
      listeners.delete(check);
      resolve();
    };
    function check() {
      window.clearTimeout(settling);
      if (isRouteReady(href))
        settling = window.setTimeout(
          () => isRouteReady(href) && finish(),
          SETTLE,
        );
    }
    const timer = window.setTimeout(finish, max);
    listeners.add(check);
    check();
  });
}
