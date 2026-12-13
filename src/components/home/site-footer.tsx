import type { ReactNode } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { bodoni72OldstyleBook } from '@/fonts';
import { cdn } from '@/lib/utils';

import { GitHubIcon, InstagramIcon, LinkedInIcon } from './social-icons';
import type { SongDefinition } from './songs';

const link =
  'inline-flex min-h-10 items-center gap-2 hover:text-[var(--link)] [&>svg]:shrink-0';

function Column({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
        {label}
      </p>
      <div className="mt-3 flex flex-col text-sm">{children}</div>
    </div>
  );
}

/**
 * Closes the homepage. The name echoes the hero ("Haonan / Su.") so the page
 * ends where it began, with the ways to get in touch underneath. Colours come
 * from the Memo section it sits in.
 */
export function SiteFooter({
  song,
  year,
}: {
  song: SongDefinition;
  year: string;
}) {
  const t = useTranslations('Footer');
  const hero = useTranslations('Hero');
  const blog = useTranslations('Blog');
  return (
    <footer className="border-t border-[var(--rule)] pt-8 lg:pt-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <div>
          <p className="text-sm text-[var(--muted)]">{t('signOff')}</p>
          <p
            className={`${bodoni72OldstyleBook.className} mt-3 text-[clamp(3rem,8vw,7rem)] leading-[0.88] tracking-[-0.035em]`}
          >
            Haonan Su<span className="text-[var(--accent)]">.</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:self-end">
          <Column label={t('contact')}>
            <a href="mailto:haonan.su@outlook.com" className={link}>
              {hero('email')}
            </a>
            <a
              href={cdn('bXNreXVyaW5hLWN2.pdf')}
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              {hero('resume')} <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </Column>
          <Column label={t('elsewhere')}>
            <a
              href="https://github.com/Hirate99"
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              <GitHubIcon className="size-4" /> {t('github')}
            </a>
            <a
              href="https://www.linkedin.com/in/haonansu/"
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              <LinkedInIcon className="size-4" /> {t('linkedin')}
            </a>
            <a
              href="https://www.instagram.com/mskyurina/"
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              <InstagramIcon className="size-4" /> {t('instagram')}
            </a>
          </Column>
          <Column label={t('nowPlaying')}>
            <p lang="ja" className="py-2.5 leading-6">
              {song.title}
            </p>
            <p
              lang="ja"
              className="text-xs uppercase leading-5 tracking-wider text-[var(--muted)]"
            >
              {song.artist}
            </p>
          </Column>
        </div>
      </div>
      <div className="mt-12 flex items-center justify-between gap-4 border-t border-[var(--rule)] pt-4 text-xs font-medium uppercase tracking-widest text-[var(--muted)] lg:mt-16">
        <span>
          Haonan Su / {year}
          <span className="hidden sm:inline"> · Santa Clara · 37.35° N</span>
        </span>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2 hover:text-[var(--link)]"
        >
          {blog('top')} <ArrowUp className="size-4" aria-hidden />
        </a>
      </div>
    </footer>
  );
}
