'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';

const icon =
  'size-4 motion-safe:animate-[memo-icon-in_280ms_cubic-bezier(0.2,0.85,0.18,1)]';

export function CopyCode({ code }: { code: string }) {
  const t = useTranslations('Blog');
  const [status, setStatus] = useState<'copy' | 'copied' | 'copyFailed'>(
    'copy',
  );
  useEffect(() => {
    if (status === 'copy') return;
    const timer = window.setTimeout(() => setStatus('copy'), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);
  return (
    <button
      type="button"
      className="inline-flex min-h-10 items-center gap-2 px-2 hover:text-[var(--link)]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setStatus('copied');
        } catch {
          setStatus('copyFailed');
        }
      }}
    >
      {status === 'copied' ? (
        <Check key="check" className={icon} aria-hidden />
      ) : (
        <Copy key="copy" className={icon} aria-hidden />
      )}
      <span aria-live="polite">{t(status)}</span>
    </button>
  );
}
