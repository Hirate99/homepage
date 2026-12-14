'use client';

/* eslint-disable @next/next/no-img-element */
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Maximize,
  Minimize,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { CityPost } from '@/features/collections/model/city-post';
import { bodoni72OldstyleBook, notoSerif } from '@/fonts';
import { clipCDNImage } from '@/lib/utils';
import styles from './photo-viewer.module.css';

export interface CardRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const numberLabel = (value: number) => String(value).padStart(2, '0');
const thumbnail = (src: string) =>
  clipCDNImage(src, { width: 192, quality: 76 });

function Photograph({
  src,
  alt,
  active,
}: {
  src: string;
  alt: string;
  active: boolean;
}) {
  const t = useTranslations('Gallery');
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  if (status === 'failed') {
    return (
      <div className="flex items-center gap-3 text-sm" role="status">
        {t('loadFailed')}
        <button
          type="button"
          className="min-h-11 underline underline-offset-4"
          onClick={() => setStatus('loading')}
        >
          {t('retry')}
        </button>
      </div>
    );
  }
  return (
    <>
      {status === 'loading' && <div className={styles.loading} aria-hidden />}
      <img
        className={styles.photo}
        data-ready={status === 'ready'}
        src={clipCDNImage(src, { width: 1280, quality: 82 })}
        srcSet={[960, 1280, 1920, 2560]
          .map(
            (width) => `${clipCDNImage(src, { width, quality: 82 })} ${width}w`,
          )
          .join(', ')}
        sizes="100vw"
        alt={alt}
        decoding="async"
        draggable={false}
        fetchPriority={active ? 'high' : 'low'}
        referrerPolicy="no-referrer"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('failed')}
      />
    </>
  );
}

export function ExpandedPost({
  post,
  onClose,
  originRect,
}: {
  post: CityPost;
  onClose: () => void;
  originRect: CardRect;
}) {
  const t = useTranslations('Gallery');
  const reduceMotion = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const pointerStart = useRef({ x: 0, y: 0 });
  const strip = useRef<HTMLDivElement>(null);
  const count = post.images.length;
  const multiple = count > 1;
  const startIndex = Math.max(0, post.images.indexOf(post.cover));
  const [selected, setSelected] = useState(startIndex);
  const [expanded, setExpanded] = useState(false);
  const [emblaRef, carousel] = useEmblaCarousel({
    loop: multiple,
    startIndex,
    watchDrag: multiple,
    duration: reduceMotion ? 0 : 22,
  });

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.focus({ preventScroll: true });
    return () => node.close();
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const update = () => setSelected(carousel.selectedScrollSnap());
    carousel.on('select', update).on('reInit', update);
    return () => {
      carousel.off('select', update).off('reInit', update);
    };
  }, [carousel]);

  useLayoutEffect(() => {
    const row = strip.current;
    const current = row?.children[selected];
    if (!row || !current || expanded) return;
    const reveal = () => {
      const offset =
        current.getBoundingClientRect().left - row.getBoundingClientRect().left;
      if (offset < 0 || offset + current.clientWidth > row.clientWidth) {
        row.scrollBy({
          left: offset + (current.clientWidth - row.clientWidth) / 2,
          behavior: reduceMotion ? 'instant' : 'smooth',
        });
      }
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(row);
    return () => observer.disconnect();
  }, [selected, expanded, reduceMotion]);

  const move = (direction: 'next' | 'prev') => {
    if (direction === 'next') carousel?.scrollNext(!!reduceMotion);
    else carousel?.scrollPrev(!!reduceMotion);
  };
  const expandLabel = expanded ? t('restore') : t('expand');

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      style={
        {
          '--frame-aspect': post.minImageAspectRatio ?? undefined,
        } as CSSProperties
      }
      data-expanded={expanded}
      aria-label={t('photoPost', { city: post.city })}
      onCancel={(event) => {
        event.preventDefault();
        if (expanded) setExpanded(false);
        else onClose();
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || !multiple) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? 'prev' : 'next');
        }
      }}
    >
      <motion.div
        className={styles.panel}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      >
        <div className={styles.ambient} aria-hidden>
          <AnimatePresence initial={false}>
            <motion.img
              key={post.images[selected]}
              src={thumbnail(post.images[selected])}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.45 }}
            />
          </AnimatePresence>
        </div>

        <header className={styles.header}>
          <div className={styles.identity}>
            <h3
              className={styles.title}
              style={{
                fontFamily: `${bodoni72OldstyleBook.style.fontFamily}, ${notoSerif.style.fontFamily}, serif`,
              }}
            >
              {post.city}
            </h3>
            {post.location?.region && (
              <span className={styles.place}>
                <MapPin size={14} aria-hidden />
                {post.location.region}
              </span>
            )}
          </div>
          <div className={styles.counter} aria-live="polite" aria-atomic="true">
            <span>{numberLabel(selected + 1)}</span>
            <span aria-hidden>/</span>
            <span>{numberLabel(count)}</span>
          </div>
          <div className={styles.tools}>
            <button
              type="button"
              aria-label={expandLabel}
              title={expandLabel}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
            </button>
            <button
              type="button"
              aria-label={t('closePost')}
              title={t('closePost')}
              onClick={onClose}
            >
              <X aria-hidden />
            </button>
          </div>
        </header>

        <motion.div
          className={styles.stage}
          initial={{ scale: reduceMotion ? 1 : 0.97 }}
          animate={{ scale: 1 }}
          exit={{ scale: reduceMotion ? 1 : 0.98 }}
          style={{
            transformOrigin: `${originRect.x + originRect.width / 2}px ${originRect.y + originRect.height / 2}px`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.28,
            ease: [0.2, 0.75, 0.28, 1],
          }}
          ref={emblaRef}
        >
          <div className={styles.track}>
            {post.images.map((src, index) => {
              const distance = Math.abs(selected - index);
              return (
                <div
                  key={src}
                  className={styles.slide}
                  aria-hidden={index !== selected}
                  onPointerDown={(event) => {
                    pointerStart.current = {
                      x: event.clientX,
                      y: event.clientY,
                    };
                  }}
                  onClick={(event) => {
                    if (event.target !== event.currentTarget) return;
                    const { x, y } = pointerStart.current;
                    if (Math.hypot(event.clientX - x, event.clientY - y) < 5)
                      onClose();
                  }}
                >
                  {Math.min(distance, count - distance) <= 1 && (
                    <Photograph
                      src={src}
                      active={index === selected}
                      alt={t('photoAlt', {
                        city: post.city,
                        number: index + 1,
                      })}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {multiple && (
          <>
            <button
              type="button"
              className={styles.prev}
              aria-label={t('previousPhoto')}
              onClick={() => move('prev')}
            >
              <ArrowLeft aria-hidden />
            </button>
            <button
              type="button"
              className={styles.next}
              aria-label={t('nextPhoto')}
              onClick={() => move('next')}
            >
              <ArrowRight aria-hidden />
            </button>
          </>
        )}
        <footer className={styles.footer}>
          {post.location?.description && <p>{post.location.description}</p>}
          {multiple && (
            <div ref={strip} className={styles.strip}>
              {post.images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  aria-label={t('photoAlt', {
                    city: post.city,
                    number: index + 1,
                  })}
                  aria-current={index === selected ? 'true' : undefined}
                  onClick={() =>
                    carousel?.scrollTo(
                      index,
                      !!reduceMotion || Math.abs(index - selected) > 1,
                    )
                  }
                >
                  <img
                    alt=""
                    src={thumbnail(src)}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </button>
              ))}
            </div>
          )}
        </footer>
      </motion.div>
    </dialog>
  );
}
