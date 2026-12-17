import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Scrolls to top (or to #section) on every route change.
// Page views are NOT sent from here: GA4 enhanced measurement already records one page_view per
// history change, and sending another from the app double-counted every page (see docs/analytics-validation-report.md).
export default function RouteEffects() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // Links like /learn#resources land on that section; everything else starts at the top.
    const target = hash && document.getElementById(hash.slice(1))
    if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60)
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
