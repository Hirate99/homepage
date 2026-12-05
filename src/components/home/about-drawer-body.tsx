'use client';

import Link from 'next/link';

import Markdown from 'marked-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { TooltipProvider } from '../ui/tooltip';
import { ActionTooltip } from './action-tooltip';
import { GitHubIcon, InstagramIcon, LinkedInIcon } from './social-icons';

const socialActionClass =
  'grid h-10 w-10 place-items-center border border-[var(--about-rule)] text-[var(--about-ink)] transition-colors hover:border-[var(--about-accent)] hover:bg-[var(--about-accent)] hover:text-[var(--about-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--about-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--about-bg)]';

// Loaded on demand when the About drawer opens, so the markdown renderer stays
// out of the first-load bundle.
export function AboutDrawerBody({ intro }: { intro: string }) {
  return (
    <>
      <AboutMe intro={intro} />
      <AboutFooter />
    </>
  );
}

function AboutMe({ intro }: { intro: string }) {
  return (
    <article
      className={cn(
        'mx-auto mb-auto w-full max-w-[760px] select-text px-4 pb-6 pt-2 font-serif text-lg font-light leading-8 text-[var(--about-ink)]',
        'sm:px-8 sm:pb-8 sm:text-justify md:text-xl',
      )}
    >
      <section
        className={cn(
          '[&_h2]:mb-4 [&_h2]:mt-10 [&_h2]:border-b [&_h2]:border-[var(--about-rule)] [&_h2]:pb-3 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-[var(--about-ink)] sm:[&_h2]:text-4xl',
          '[&_h4]:mt-7 [&_h4]:text-xl [&_h4]:font-bold [&_h4]:text-[var(--about-ink)] sm:[&_h4]:text-2xl',
          '[&_p]:my-4',
          '[&_a]:text-[var(--about-link)] [&_a]:underline [&_a]:decoration-[var(--about-link)] [&_a]:underline-offset-4',
          '[&_ul]:my-3 [&_ul]:list-inside [&_ul]:list-disc',
          '[&_li]:my-1',
          '[&_strong]:font-bold',
        )}
      >
        <Markdown value={intro} openLinksInNewTab />
      </section>
    </article>
  );
}

function AboutFooter() {
  const t = useTranslations('About');

  return (
    <footer className="mx-4 mb-8 mt-3 flex items-center gap-3 border-t border-[var(--about-rule)] px-1 pt-5 sm:mx-8 sm:mb-10">
      <TooltipProvider delayDuration={150}>
        <ActionTooltip label="GitHub">
          <Link
            className={socialActionClass}
            href="https://github.com/Hirate99"
            target="_blank"
            aria-label={t('github')}
          >
            <GitHubIcon className="h-5 w-5" />
          </Link>
        </ActionTooltip>
        <ActionTooltip label="LinkedIn">
          <Link
            className={socialActionClass}
            href="https://www.linkedin.com/in/haonansu/"
            target="_blank"
            aria-label={t('linkedin')}
          >
            <LinkedInIcon className="h-5 w-5" />
          </Link>
        </ActionTooltip>
        <ActionTooltip label="Instagram">
          <Link
            className={socialActionClass}
            href="https://www.instagram.com/mskyurina/"
            target="_blank"
            aria-label={t('instagram')}
          >
            <InstagramIcon className="h-6 w-6" />
          </Link>
        </ActionTooltip>
      </TooltipProvider>
      <p className="ml-auto text-xs uppercase text-[var(--about-ink)] opacity-75">
        Los Angeles · 2026
      </p>
    </footer>
  );
}
