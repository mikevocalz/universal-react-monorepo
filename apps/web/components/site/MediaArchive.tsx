'use client';

import { useState } from 'react';
import { ImageGallery } from './ImageGallery';

type MediaImage = {
  src: string;
  alt: string;
  title: string;
  description: string;
};

type MediaVideo = {
  src: string;
  title: string;
};

type MediaArchiveProps = {
  images: readonly MediaImage[];
  videos: readonly MediaVideo[];
};

type MediaFilter = 'all' | 'images' | 'videos';

const filters: { id: MediaFilter; label: string }[] = [
  { id: 'all', label: 'All media' },
  { id: 'images', label: 'Images' },
  { id: 'videos', label: 'Videos' },
];

export function MediaArchive({ images, videos }: MediaArchiveProps) {
  const [filter, setFilter] = useState<MediaFilter>('all');
  const showImages = filter !== 'videos';
  const showVideos = filter !== 'images';

  return (
    <div className="mt-12">
      <div className="flex flex-col gap-5 border-y border-burgundy-900/15 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-600">
          {filter === 'all' ? `${images.length + videos.length} moments in the archive` : filter === 'images' ? `${images.length} photographs` : `${videos.length} videos`}
        </p>
        <div className="inline-flex w-fit rounded-full bg-burgundy-950 p-1" aria-label="Filter media" role="group">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-ember-400 ${filter === item.id ? 'bg-ember-400 text-ink-950' : 'text-ink-200 hover:text-ink-50'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {showImages ? (
        <section className={showVideos ? 'mt-10' : ''} aria-labelledby="media-images-heading">
          {showVideos ? <h3 id="media-images-heading" className="font-display text-3xl text-ink-950">Photography</h3> : null}
          <ImageGallery images={images} label="Songs of Solomon photography gallery" variant="grid" className={showVideos ? 'mt-6' : ''} />
        </section>
      ) : null}

      {showVideos ? (
        <section className={showImages ? 'mt-16' : 'mt-10'} aria-labelledby="media-videos-heading">
          <h3 id="media-videos-heading" className="font-display text-3xl text-ink-950">Video</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, index) => (
              <article key={video.src} className={`overflow-hidden rounded-card bg-ink-950 shadow-card ${index % 7 === 0 ? 'lg:col-span-2' : ''}`}>
                <div className="relative aspect-video bg-black">
                  <video controls preload="metadata" playsInline className="h-full w-full object-cover">
                    <source src={video.src} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4 text-ink-50">
                  <p className="font-display text-xl">{video.title}</p>
                  <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-ember-300">Video</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
