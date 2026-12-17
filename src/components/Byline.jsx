import { site } from '../site.config'
import Brandmark from './Brandmark'

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

// Author, clinical reviewer and dates for an article. Each part shows only when the content entry has
// that data, so nothing is implied that hasn't been supplied and approved (see docs/review-and-corrections-policy.md).
export default function Byline({ entry }) {
  const { author, reviewedBy, datePublished, dateModified } = entry
  return (
    <div className="read__byline-wrap">
      <p className="read__byline">
        <Brandmark className="read__byline-mark" />
        {author ? <>By {author.name}{author.role ? `, ${author.role}` : ''}</> : <>By the {site.name} team</>}
      </p>
      {reviewedBy && (
        <p className="read__reviewed">
          Medically reviewed by {reviewedBy.name}
          {reviewedBy.credentials ? `, ${reviewedBy.credentials}` : ''}
          {reviewedBy.date ? <> on <time dateTime={reviewedBy.date}>{formatDate(reviewedBy.date)}</time></> : null}
        </p>
      )}
      {(datePublished || dateModified) && (
        <p className="read__dates">
          {datePublished && <>Published <time dateTime={datePublished}>{formatDate(datePublished)}</time></>}
          {dateModified && dateModified !== datePublished && <> · Updated <time dateTime={dateModified}>{formatDate(dateModified)}</time></>}
        </p>
      )}
    </div>
  )
}
