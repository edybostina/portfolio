import React, { useEffect, useState } from 'react'

// All views of the site, as GoatCounter publishes them: { count: "1,234" }.
// It caches the number for up to four hours. If it can't be had (blocked,
// offline, or switched off in its settings) the footer simply doesn't say.
const VIEWS = 'https://edybostina.goatcounter.com/counter/TOTAL.json'

export default function Footer() {
  const [views, setViews] = useState(null)

  useEffect(() => {
    const gone = new AbortController()
    fetch(VIEWS, { signal: gone.signal })
      .then(r => (r.ok ? r.json() : null))
      .then(d => setViews(d?.count || null))
      .catch(() => {})
    return () => gone.abort()
  }, [])

  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Eduard Bostina</span>
      <span>not a web dev, bear with me</span>
      {views && <span>views {views}</span>}
      <span className="footer-keys"><kbd>?</kbd> shortcuts</span>
    </footer>
  )
}
