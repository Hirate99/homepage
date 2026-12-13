'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';

import styles from './contents.module.css';

export type Section = { id: string; title: ReactNode };

/** The element that scrolls `element`: a scrolling ancestor, or the page. */
function scrollerOf(element: Element | null) {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (
      /(auto|scroll)/.test(overflowY) &&
      node.scrollHeight > node.clientHeight
    )
      return node;
  }
  return document.scrollingElement ?? document.documentElement;
}

function useActiveSection(sections: Section[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id));
    // The page, or a panel such as the About drawer that scrolls on its own.
    const scroller = scrollerOf(headings[0]);
    let frame = 0;
    function update() {
      frame = 0;
      let current = '';
      for (const heading of headings) {
        if (heading && heading.getBoundingClientRect().top > 100) break;
        if (heading) current = heading.id;
      }
      if (
        scroller.scrollTop + scroller.clientHeight >=
        scroller.scrollHeight - 1
      ) {
        current = sections.at(-1)?.id ?? '';
      }
      setActive(current);
    }
    // One measurement per frame, however many scroll events arrive.
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    // Capturing on the document hears the page and any panel scrolling.
    document.addEventListener('scroll', schedule, {
      capture: true,
      passive: true,
    });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);
  return active;
}

function List({
  sections,
  active,
  marker = false,
  local = false,
}: {
  sections: Section[];
  active: string;
  marker?: boolean;
  local?: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0 });

  // The marker slides to the current entry instead of jumping.
  useLayoutEffect(() => {
    if (!marker) return;
    const item = list.current?.querySelector<HTMLElement>('[aria-current]');
    setPlace(
      item
        ? {
            transform: `translateY(${item.offsetTop}px)`,
            height: item.offsetHeight,
          }
        : { opacity: 0 },
    );
  }, [active, marker]);

  return (
    <ol
      ref={list}
      className={`relative mt-3 text-sm text-[var(--muted)] ${marker ? styles.rail : ''}`}
    >
      {marker && <span aria-hidden className={styles.marker} style={place} />}
      {sections.map(({ id, title }, index) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === active ? 'location' : undefined}
            className="flex min-h-10 items-baseline gap-3 py-2 leading-6 transition-colors aria-[current]:text-[var(--link)] hover:text-[var(--link)]"
            onClick={(event) => {
              const details = event.currentTarget.closest('details');
              if (details) details.open = false;
              if (!local) return;
              // Inside a panel: scroll to the section, leave the URL alone.
              event.preventDefault();
              const reduce = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
              ).matches;
              document.getElementById(id)?.scrollIntoView({
                behavior: reduce ? 'auto' : 'smooth',
                block: 'start',
              });
            }}
          >
            <span className="font-serif text-base lining-nums tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 break-words">{title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * The outline of an article: a rail beside it on wide screens, a collapsible
 * list above it otherwise. `local` keeps the links from changing the URL, for
 * articles shown in a panel rather than as a page.
 */
export function Contents({
  sections,
  local = false,
}: {
  sections: Section[];
  local?: boolean;
}) {
  const t = useTranslations('Blog');
  const active = useActiveSection(sections);
  if (!sections.length) return null;
  return (
    <nav
      aria-label={t('contents')}
      className={`self-start text-sm lg:sticky lg:top-12 lg:max-h-[calc(100svh-6rem)] ${styles.scroll}`}
    >
      <div className="hidden lg:block">
        <p className="font-semibold">{t('contents')}</p>
        <List sections={sections} active={active} marker local={local} />
      </div>
      <details
        className={`group border-b border-[var(--rule)] pb-4 lg:hidden ${styles.details}`}
      >
        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
          {t('contents')}
          <ChevronDown
            className="size-4 transition-transform duration-300 group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <List sections={sections} active={active} local={local} />
      </details>
    </nav>
  );
}
