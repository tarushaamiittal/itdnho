import type { Locale } from '@/lib/i18n/config'

/** 60-second captioned explainer. No autoplay; nothing downloads until the viewer presses play. */
export function ExplainerVideo({ locale, title, unsupported, kind = 'explainer' }: { locale: Locale; title: string; unsupported: string; kind?: 'explainer' | 'walkthrough' | 'lines' | 'daku' }) {
  const lang = locale === 'hi' ? 'hi' : 'en'
  // 'daku' is one bilingual file: Hindi captions with English underneath.
  const file = kind === 'daku' ? 'delimitation-ka-daku' : kind === 'explainer' ? `explainer-60s-vertical-${lang}` : kind === 'lines' ? `who-draws-the-lines-${lang}` : `site-walkthrough-${lang}`
  const poster = kind === 'daku' ? 'daku-poster' : kind === 'explainer' ? `poster-${lang}` : kind === 'lines' ? `lines-poster-${lang}` : `walkthrough-poster-${lang}`
  return (
    <video
      className="explainer-video"
      controls
      playsInline
      preload="none"
      poster={`/video/${poster}.jpg`}
      aria-label={title}
      width={540}
      height={960}
    >
      <source src={`/video/${file}.mp4`} type="video/mp4" />
      {unsupported}
    </video>
  )
}
