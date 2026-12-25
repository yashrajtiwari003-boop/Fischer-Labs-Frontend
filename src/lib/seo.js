const SITE_URL = 'https://fischer-labs.vercel.app'
const TITLE = 'Fischer Labs — CamScore & Technology Performance Benchmarking'
const DESCRIPTION =
  'Fischer Labs builds CamScore and independent technology benchmarking tools. Measure, compare, and verify smartphone camera performance across 9 optical parameters.'
const OG_IMAGE = `${SITE_URL}/assets/camscore-showcase.webp`

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applySeo() {
  document.title = TITLE
  upsertMeta('name', 'description', DESCRIPTION)
  upsertMeta('name', 'robots', 'index, follow')
  upsertLink('canonical', `${SITE_URL}/`)

  // Open Graph
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:site_name', 'Fischer Labs')
  upsertMeta('property', 'og:title', TITLE)
  upsertMeta('property', 'og:description', DESCRIPTION)
  upsertMeta('property', 'og:url', `${SITE_URL}/`)
  upsertMeta('property', 'og:image', OG_IMAGE)

  // Twitter Card
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', TITLE)
  upsertMeta('name', 'twitter:description', DESCRIPTION)
  upsertMeta('name', 'twitter:image', OG_IMAGE)

  // Organization structured data (JSON-LD)
  const ldId = 'fischer-labs-jsonld'
  if (!document.getElementById(ldId)) {
    const script = document.createElement('script')
    script.id = ldId
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Fischer Labs',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/assets/fischer-labs-hero-logo.png`,
      email: 'contact@fischerlabs.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kolkata',
        addressCountry: 'IN',
      },
      description: DESCRIPTION,
    })
    document.head.appendChild(script)
  }
}
