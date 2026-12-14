'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';

// The page (or list) remains the native scroll container. This is a pointer
// handle over its edge, so wheel, touch, keyboard and scroll restoration work
// independently of the visual indicator.
export function OverlayScrollbar({
  target,
}: {
  target?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const track = ref.current!;
    const thumb = track.firstElementChild as HTMLElement;
    const host = target?.current ?? document.documentElement;
    const source = target ? host : window;
    let timer = 0;
    let dragOffset = 0;
    let travel = 0;
    let range = 0;

    function position() {
      const fraction =
        range > 0 ? Math.min(1, Math.max(0, host.scrollTop / range)) : 0;
      thumb.style.transform = `translateY(${fraction * travel}px)`;
    }

    function measure() {
      const view = host.clientHeight;
      const total = host.scrollHeight;
      range = total - view;
      track.hidden = range <= 0;
      if (track.hidden) return;
      if (target) {
        track.style.top = `${host.offsetTop}px`;
        track.style.height = `${view}px`;
      }
      const size = Math.max(32, (view * view) / total);
      thumb.style.height = `${size}px`;
      travel = view - size;
      position();
    }

    function onScroll() {
      position();
      if (!timer) track.dataset.scrolling = '';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete track.dataset.scrolling;
        timer = 0;
      }, 800);
    }

    function drag(event: PointerEvent) {
      if (!track.hasPointerCapture(event.pointerId) || travel <= 0) return;
      const y = event.clientY - track.getBoundingClientRect().top - dragOffset;
      host.scrollTo({ top: (y / travel) * range, behavior: 'instant' });
    }

    function start(event: PointerEvent) {
      if (event.button !== 0) return;
      event.preventDefault();
      track.setPointerCapture(event.pointerId);
      const box = thumb.getBoundingClientRect();
      dragOffset =
        event.target === thumb ? event.clientY - box.top : box.height / 2;
      drag(event);
    }

    // A local handle is a sibling of the list, so wheel input on it should
    // still scroll that list.
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? host.clientHeight
            : 1;
      host.scrollBy({ top: event.deltaY * unit, behavior: 'instant' });
    }

    const observer = new ResizeObserver(measure);
    observer.observe(host);
    if (!target) observer.observe(document.body);
    else if (host.firstElementChild) observer.observe(host.firstElementChild);
    measure();
    source.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('pointerdown', start);
    track.addEventListener('pointermove', drag);
    if (target) track.addEventListener('wheel', wheel, { passive: false });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      source.removeEventListener('scroll', onScroll);
      track.removeEventListener('pointerdown', start);
      track.removeEventListener('pointermove', drag);
      track.removeEventListener('wheel', wheel);
    };
  }, [target]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-vaul-no-drag=""
      className={
        target ? 'overlay-scrollbar' : 'overlay-scrollbar page-scrollbar'
      }
    >
      <span />
    </div>
  );
}
