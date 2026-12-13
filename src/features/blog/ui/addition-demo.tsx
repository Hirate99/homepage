'use client';

import { type CSSProperties, useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Pause } from 'lucide-react';

import styles from './addition-demo.module.css';

function Choices({
  label,
  choices,
  value,
  change,
}: {
  label: string;
  choices: [string, string];
  value: boolean;
  change: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-xs font-medium text-[var(--muted)]">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className="relative grid grid-cols-2 rounded-lg bg-[var(--wash)] p-0.5 ring-1 ring-inset ring-[var(--rule)]"
      >
        {/* The thumb slides between the two halves. */}
        <span
          aria-hidden
          className={styles.thumb}
          style={{ '--at': value ? 1 : 0 } as CSSProperties}
        />
        {choices.map((choice, i) => (
          <button
            key={choice}
            type="button"
            aria-pressed={value === !!i}
            className="relative min-h-10 rounded-md px-3 font-mono text-sm text-[var(--muted)] transition-colors aria-pressed:font-semibold aria-pressed:text-[var(--ink)] hover:text-[var(--ink)]"
            onClick={() => change(!!i)}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdditionDemo() {
  const t = useTranslations('Blog.addition');
  const [zeroFirst, setZeroFirst] = useState(true);
  const [concrete, setConcrete] = useState(false);
  const n = concrete ? '3' : 'n';
  const stuck = zeroFirst && !concrete;
  const expression = zeroFirst ? `0 + ${n}` : `${n} + 0`;
  // Each rewrite the definition allows, in order. Stuck, there is none.
  const steps = stuck ? [] : zeroFirst ? ['succ (0 + 2)', '…', n] : [n];
  const Status = stuck ? Pause : Check;

  return (
    <section
      aria-label={t('heading')}
      className="my-8 rounded-2xl border border-[var(--rule)] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <span className="pb-2.5 text-sm font-semibold">{t('heading')}</span>
        <div className="flex flex-wrap gap-3">
          <Choices
            label={t('order')}
            choices={['n + 0', '0 + n']}
            value={zeroFirst}
            change={setZeroFirst}
          />
          <Choices
            label={t('input')}
            choices={['n', '3']}
            value={concrete}
            change={setConcrete}
          />
        </div>
      </div>
      <div aria-live="polite" aria-atomic>
        <div
          // A new key replays the steps whenever the input changes.
          key={`${zeroFirst}-${concrete}`}
          className="my-5 flex min-h-28 flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-lg bg-[var(--wash)] px-2 py-2 font-mono text-sm sm:gap-x-3 sm:text-lg"
        >
          <span className={styles.step} style={{ '--i': 0 } as CSSProperties}>
            {stuck ? (
              <>
                0 + <span className={styles.unknown}>n</span>
              </>
            ) : (
              expression
            )}
          </span>
          {steps.map((step, i) => (
            <span
              key={i}
              className={`${styles.step} ${i < steps.length - 1 ? 'text-[var(--muted)]' : 'font-semibold'}`}
              style={{ '--i': i + 1 } as CSSProperties}
            >
              ↦ {step}
            </span>
          ))}
          {stuck && (
            <span
              className={`${styles.step} ${styles.blocked}`}
              style={{ '--i': 1 } as CSSProperties}
            >
              ↦ ?
            </span>
          )}
        </div>
        <div className="flex items-start gap-2 text-sm leading-6">
          <Status
            className={`mt-0.5 size-5 shrink-0 ${stuck ? 'text-[var(--muted)]' : 'text-[var(--link)]'}`}
            aria-hidden
          />
          {stuck ? t('waiting') : t('done')}
        </div>
      </div>
    </section>
  );
}
