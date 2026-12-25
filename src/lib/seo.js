const SITE_URL = 'https://fischer-labs.vercel.app'
const LINKEDIN_URL = 'https://www.linkedin.com/in/yash-raj-tiwari-003feb/'
const GITHUB_URL = 'https://github.com/yashrajtiwari003-boop'
const TITLE = 'Fischer Labs — CamScore & Technology Performance Benchmarking'
const DESCRIPTION =
  'Fischer Labs, co-founded by Data Scientist Yash Raj Tiwari, builds CamScore and independent technology benchmarking tools. Measure, compare, and verify smartphone camera performance across 9 optical parameters.'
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
  let el = document.head.querySelector(`link[rel="${rel}"][href="${href}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    el.setAttribute('href', href)
    document.head.appendChild(el)
  }
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applySeo() {
  document.title = TITLE
  upsertMeta('name', 'description', DESCRIPTION)
  upsertMeta('name', 'author', 'Yash Raj Tiwari')
  upsertMeta(
    'name',
    'keywords',
    'Yash Raj Tiwari, Yash Raj Tiwari Data Scientist, Fischer Labs, CamScore, Data Science, Machine Learning, Computer Vision, Kolkata',
  )
  upsertMeta('name', 'robots', 'index, follow')
  upsertCanonical(`${SITE_URL}/`)
  upsertLink('me', LINKEDIN_URL)
  upsertLink('me', GITHUB_URL)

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

  // Connected Organization + Person structured data (JSON-LD)
  const ldId = 'fischer-labs-jsonld'
  if (!document.getElementById(ldId)) {
    const script = document.createElement('script')
    script.id = ldId
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'Fischer Labs',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/assets/fischer-labs-hero-logo.png`,
          email: 'contact@fischerlabs.com',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Kolkata',
            addressCountry: 'IN',
          },
          founder: { '@id': `${SITE_URL}/#yash-raj-tiwari` },
          description: DESCRIPTION,
        },
        {
          '@type': 'Person',
          '@id': `${SITE_URL}/#yash-raj-tiwari`,
          name: 'Yash Raj Tiwari',
          jobTitle: ['Data Scientist', 'Co-Founder & Computer Vision Lead'],
          description:
            'Data Scientist and Co-Founder of Fischer Labs, pursuing B.Sc. (Honours with Research) in Computer Science at the University of Calcutta. Focused on Python, Machine Learning, Computer Vision, and Statistics.',
          worksFor: { '@id': `${SITE_URL}/#organization` },
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: 'University of Calcutta',
          },
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Kolkata',
            addressRegion: 'West Bengal',
            addressCountry: 'IN',
          },
          knowsAbout: [
            'Data Science',
            'Machine Learning',
            'Computer Vision',
            'Statistics',
            'Python',
            'Camera Benchmarking',
          ],
          url: LINKEDIN_URL,
          sameAs: [LINKEDIN_URL, GITHUB_URL, `${SITE_URL}/`],
        },
      ],
    })
    document.head.appendChild(script)
  }
}
