import { Link, useParams } from 'react-router-dom'
import { site } from '../site.config'
import { getEpisode, host, formatDuration, formatTimestamp, isoDuration } from '../content/episodes'
import { relatedForEpisode } from '../content/related'
import Seo, { breadcrumbSchema, organizationSchema } from '../components/Seo'
import Brandmark from '../components/Brandmark'
import YouTubeEmbed from '../components/YouTubeEmbed'
import Disclaimer from '../components/Disclaimer'
import RelatedContent from '../components/RelatedContent'
import NewsletterForm from '../components/NewsletterForm'
import NotFound from './NotFound'
import { ArrowRight } from '../components/Icons'

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

// Reusable page for one full-length podcast episode: video, guests, key questions, chapters,
// edited transcript (once supplied) and related reading.
export default function Episode() {
  const { slug } = useParams()
  const ep = getEpisode(slug)
  if (!ep) return <NotFound />

  const url = `${site.url}/podcast/${ep.slug}`
  const guestNames = ep.guests.map((g) => g.name).join(' and ')
  const description = `${ep.title}: ${host.name} talks to ${guestNames}. Watch the full episode, see the questions covered and jump to chapters.`.slice(0, 300)
  const watchUrl = `https://www.youtube.com/watch?v=${ep.youtubeId}`
  const thumb = `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`
  const related = relatedForEpisode(ep)

  return (
    <>
      <Seo
        title={`${ep.title} | Podcast`}
        path={`/podcast/${ep.slug}`}
        description={description}
        image={thumb}
        imageAlt={ep.title}
        type="video.episode"
        jsonLd={[
          organizationSchema,
          {
            '@type': 'PodcastEpisode',
            '@id': `${url}#episode`,
            name: ep.title,
            url,
            description: ep.summary,
            datePublished: ep.datePublished,
            timeRequired: isoDuration(ep.durationSeconds),
            partOfSeries: { '@type': 'PodcastSeries', '@id': `${site.url}/podcast#series`, name: 'Menopause India Podcast', url: `${site.url}/podcast` },
            actor: [{ '@type': 'Person', name: host.name }, ...ep.guests.map((g) => ({ '@type': 'Person', name: g.name }))],
            associatedMedia: { '@id': `${url}#video` },
          },
          {
            '@type': 'VideoObject',
            '@id': `${url}#video`,
            name: ep.youtubeTitle,
            description: ep.summary,
            thumbnailUrl: [thumb],
            uploadDate: ep.datePublished,
            duration: isoDuration(ep.durationSeconds),
            embedUrl: `https://www.youtube-nocookie.com/embed/${ep.youtubeId}`,
            contentUrl: watchUrl,
            ...(ep.chapters.length > 1 && {
              hasPart: ep.chapters.map((c, i) => ({
                '@type': 'Clip',
                name: c.title,
                startOffset: c.start,
                endOffset: ep.chapters[i + 1]?.start ?? ep.durationSeconds,
                url: `${watchUrl}&t=${c.start}s`,
              })),
            }),
          },
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Podcast', path: '/podcast' },
            { name: ep.title, path: `/podcast/${ep.slug}` },
          ]),
        ]}
      />

      <article className="read" key={ep.slug}>
        <header className="read__hero">
          <div className="container">
            <div className="read__hero-copy">
              <Link to="/podcast" className="read__back">
                <ArrowRight width={16} height={16} /> All episodes
              </Link>
              <p className="read__kicker">
                <span className="tag">{ep.topic}</span>
                <span>{formatDuration(ep.durationSeconds)}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={ep.datePublished}>{formatDate(ep.datePublished)}</time>
              </p>
              <h1 className="read__title">{ep.title}</h1>
              <p className="read__excerpt">
                {host.name} in conversation with {guestNames}.
              </p>
              <p className="read__byline">
                <Brandmark className="read__byline-mark" />
                Menopause India Podcast
              </p>
            </div>
          </div>
        </header>

        <div className="container read__layout">
          <div className="read__main">
            <div className="episode__video">
              <YouTubeEmbed id={ep.youtubeId} title={ep.youtubeTitle} />
            </div>
            <p className="episode__meta">
              <a href={watchUrl} className="link-arrow" target="_blank" rel="noopener noreferrer">
                Watch on YouTube <ArrowRight width={16} height={16} />
              </a>
            </p>

            <div className="read__body">
              <h2 id="about-this-episode">About this episode</h2>
              <p>{ep.summary}</p>

              <h2 id="guests">{ep.guests.length > 1 ? 'Guests' : 'Guest'}</h2>
              <ul className="episode__guests">
                {ep.guests.map((g) => (
                  <li key={g.name}>
                    <strong>{g.name}</strong>
                    {g.credentials && <span>{g.credentials}</span>}
                  </li>
                ))}
              </ul>

              {ep.keyQuestions.length > 0 && (
                <>
                  <h2 id="key-questions">What this episode covers</h2>
                  <ul>
                    {ep.keyQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </>
              )}

              {ep.chapters.length > 0 && (
                <>
                  <h2 id="chapters">Chapters</h2>
                  <ol className="episode__chapters">
                    {ep.chapters.map((c) => (
                      <li key={`${c.start}-${c.title}`}>
                        <a href={`${watchUrl}&t=${c.start}s`} target="_blank" rel="noopener noreferrer">
                          <time dateTime={`PT${c.start}S`}>{formatTimestamp(c.start)}</time>
                          <span>{c.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {ep.transcript && (
                <>
                  <h2 id="transcript">Edited transcript</h2>
                  {ep.transcript.map((t, i) => (
                    <p key={i}>
                      {t.speaker && <strong>{t.speaker}: </strong>}
                      {t.text}
                    </p>
                  ))}
                </>
              )}
            </div>

            <p className="episode__note">
              This conversation is for general education and does not replace advice from your own doctor.
            </p>

            <RelatedContent blogs={related.blogs} learn={related.learn} guides={related.guides} episodes={related.episodes} />

            <Disclaimer className="disclaimer--boxed" />
          </div>
        </div>
      </article>

      <section className="section read-next">
        <div className="container">
          <div className="read__newsletter">
            <div>
              <h2>Get new episodes by email.</h2>
              <p>New conversations and reads, now and then. Never spam.</p>
            </div>
            <NewsletterForm source={`podcast:${ep.slug}`} />
          </div>
        </div>
      </section>
    </>
  )
}
