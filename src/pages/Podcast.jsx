import { Link } from 'react-router-dom'
import { site } from '../site.config'
import { episodes, host, formatDuration } from '../content/episodes'
import Seo, { breadcrumbSchema, organizationSchema } from '../components/Seo'
import Reveal from '../components/Reveal'
import { ArrowRight } from '../components/Icons'

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export default function Podcast() {
  const description = `All ${episodes.length} full-length Menopause India podcast episodes. ${host.name} talks to doctors and experts about perimenopause, menopause and health after 35.`
  return (
    <>
      <Seo
        title="The Menopause India Podcast"
        path="/podcast"
        description={description}
        jsonLd={[
          organizationSchema,
          {
            '@type': 'PodcastSeries',
            '@id': `${site.url}/podcast#series`,
            name: 'Menopause India Podcast',
            url: `${site.url}/podcast`,
            description,
            inLanguage: 'en-IN',
            author: { '@id': `${site.url}/#organization` },
            sameAs: site.social.youtube,
          },
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Podcast', path: '/podcast' }]),
        ]}
      />
      <section className="section">
        <div className="container">
          <Reveal>
            <p className="eyebrow">The podcast</p>
            <h1 className="section__title">Honest conversations about menopause.</h1>
            <p className="learn-intro">
              Full-length interviews with gynaecologists, dermatologists, nutritionists and therapists, hosted by {host.name}.
              Each episode page has the video, the questions covered, chapters and related reading.
            </p>
            <a href={site.social.youtube} className="link-arrow" target="_blank" rel="noopener noreferrer">
              Subscribe on YouTube <ArrowRight width={18} height={18} />
            </a>
          </Reveal>
          <div className="podcast-list">
            {episodes.map((ep) => (
              <Link key={ep.slug} to={`/podcast/${ep.slug}`} className="podcast-card">
                <img src={`https://i.ytimg.com/vi/${ep.youtubeId}/mqdefault.jpg`} alt="" width="320" height="180" loading="lazy" />
                <div className="podcast-card__body">
                  <span className="blog-category">{ep.topic}</span>
                  <h2>{ep.title}</h2>
                  <p>
                    With {ep.guests.map((g) => g.name).join(' and ')} · {formatDuration(ep.durationSeconds)} ·{' '}
                    <time dateTime={ep.datePublished}>{formatDate(ep.datePublished)}</time>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
