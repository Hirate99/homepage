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

function useActiveSection(sections: Section[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      let current = '';
      for (const heading of headings) {
        if (heading && heading.getBoundingClientRect().top > 100) break;
        if (heading) current = heading.id;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1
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
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);
  return active;
}

function List({
  sections,
  active,
  marker = false,
}: {
  sections: Section[];
  active: string;
  marker?: boolean;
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

export function Contents({ sections }: { sections: Section[] }) {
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
        <List sections={sections} active={active} marker />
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
        <List sections={sections} active={active} />
      </details>
    </nav>
  );
}
