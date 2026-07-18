'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

type GalleryImage = {
  src: string;
  alt: string;
  title: string;
  description?: string;
};

type ImageGalleryProps = {
  images: readonly GalleryImage[];
  label: string;
  className?: string;
  variant?: 'carousel' | 'grid';
  aspect?: 'wide' | 'portrait';
};

export function ImageGallery({ images, label, className = '', variant = 'carousel', aspect = 'wide' }: ImageGalleryProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeImage = activeIndex === null ? null : images[activeIndex];
  const currentImage = images[slideIndex];
  const hasMultipleImages = images.length > 1;
  const selectSlide = (index: number) => setSlideIndex(index);
  const showPreviousSlide = () => {
    if (!hasMultipleImages) return;
    setSlideIndex((index) => (index - 1 + images.length) % images.length);
  };
  const showNextSlide = () => {
    if (!hasMultipleImages) return;
    setSlideIndex((index) => (index + 1) % images.length);
  };
  const closeLightbox = () => {
    if (activeIndex !== null) selectSlide(activeIndex);
    setActiveIndex(null);
  };
  const showPreviousLightboxImage = () => {
    if (!hasMultipleImages) return;
    setActiveIndex((index) => (index === null ? null : (index - 1 + images.length) % images.length));
  };
  const showNextLightboxImage = () => {
    if (!hasMultipleImages) return;
    setActiveIndex((index) => (index === null ? null : (index + 1) % images.length));
  };

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSlideIndex(activeIndex);
        setActiveIndex(null);
      }
      if (event.key === 'ArrowLeft') setActiveIndex((index) => (index === null ? null : (index - 1 + images.length) % images.length));
      if (event.key === 'ArrowRight') setActiveIndex((index) => (index === null ? null : (index + 1) % images.length));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, images.length]);

  if (images.length === 0) return null;

  return (
    <>
      <section aria-label={label} className={className}>
        {variant === 'grid' ? (
          <div className="grid auto-rows-48 gap-3 sm:auto-rows-60 sm:grid-cols-2 lg:grid-cols-4">
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`group relative overflow-hidden rounded-card bg-ink-950 text-left shadow-card focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-ember-400 ${index % 7 === 0 ? 'sm:col-span-2 sm:row-span-2' : index % 5 === 0 ? 'lg:row-span-2' : ''}`}
                aria-label={`Open ${image.title}`}
              >
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                <div className="absolute inset-0 bg-linear-to-t from-ink-950/90 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-ink-50 sm:p-5">
                  <p className="font-display text-xl leading-tight sm:text-2xl">{image.title}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-ember-300 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">View image</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-sheet border border-burgundy-900/15 bg-ink-950 shadow-card">
            <div className={`relative bg-ink-950 ${aspect === 'portrait' ? 'aspect-[4/5]' : 'aspect-4/5 sm:aspect-16/11'}`}>
              <Image
                key={currentImage.src}
                src={currentImage.src}
                alt={currentImage.alt}
                fill
                sizes="(min-width: 1024px) 42vw, (min-width: 640px) 58vw, 100vw"
                className="gallery-slide pointer-events-none object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink-950/95 via-ink-950/10 to-transparent" />
              {hasMultipleImages ? (
                <>
                  <button type="button" onClick={showPreviousSlide} aria-label="Previous slide" className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-ink-950/70 px-4 py-3 text-xl text-ink-50 transition-colors hover:bg-ink-950 focus-visible:outline focus-visible:outline-ember-300">‹</button>
                  <button type="button" onClick={showNextSlide} aria-label="Next slide" className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-ink-950/70 px-4 py-3 text-xl text-ink-50 transition-colors hover:bg-ink-950 focus-visible:outline focus-visible:outline-ember-300">›</button>
                </>
              ) : null}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-5 pt-20 text-ink-50 sm:px-7 sm:pb-7">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl sm:text-3xl">{currentImage.title}</p>
                    {currentImage.description ? <p className="mt-1 text-sm text-ink-200">{currentImage.description}</p> : null}
                  </div>
                  <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-ember-300">{slideIndex + 1} / {images.length}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 bg-ink-950 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap gap-2" aria-label="Choose slide">
                {images.map((image, index) => (
                  <button key={image.src} type="button" onClick={() => selectSlide(index)} aria-label={`Show ${image.title}`} aria-current={index === slideIndex ? 'true' : undefined} className={`h-2.5 rounded-full transition-all focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-ember-300 ${index === slideIndex ? 'w-8 bg-ember-400' : 'w-2.5 bg-ink-500 hover:bg-ink-300'}`} />
                ))}
              </div>
              <button type="button" onClick={() => setActiveIndex(slideIndex)} className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-ember-300 hover:text-ember-200 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-ember-300">Expand</button>
            </div>
          </div>
        )}
      </section>

      {activeImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeImage.title} image viewer`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/95 p-4 sm:p-8"
          onClick={closeLightbox}
        >
          <div className="relative flex h-full w-full max-w-6xl flex-col" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 pb-4 text-ink-50">
              <div>
                <p className="font-display text-2xl sm:text-3xl">{activeImage.title}</p>
                <p className="mt-1 text-sm text-ink-300">{activeIndex! + 1} of {images.length}</p>
              </div>
              <button type="button" onClick={closeLightbox} className="rounded-full border border-ink-50/35 px-4 py-2 text-sm font-semibold text-ink-50 hover:bg-ink-50/10 focus-visible:outline focus-visible:outline-ember-400">
                Close
              </button>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-card bg-black">
              <Image src={activeImage.src} alt={activeImage.alt} fill sizes="100vw" className="object-contain" priority />
            </div>
            <div className="flex items-center justify-between gap-4 pt-4">
              <button type="button" onClick={showPreviousLightboxImage} className="rounded-full border border-ink-50/35 px-5 py-3 text-sm font-semibold text-ink-50 hover:bg-ink-50/10 focus-visible:outline focus-visible:outline-ember-400">
                Previous
              </button>
              <p className="hidden text-center text-sm text-ink-300 sm:block">Use the arrow keys to browse. Press Escape to close.</p>
              <button type="button" onClick={showNextLightboxImage} className="rounded-full border border-ink-50/35 px-5 py-3 text-sm font-semibold text-ink-50 hover:bg-ink-50/10 focus-visible:outline focus-visible:outline-ember-400">
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
