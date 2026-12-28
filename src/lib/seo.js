// Static SEO metadata and JSON-LD live directly in index.html so non-JS crawlers
// and Google AI Overviews receive full structured facts on initial fetch.
export function applySeo() {
  if (typeof document !== 'undefined' && !document.title.includes('Fischer Labs')) {
    document.title = 'Fischer Labs — CamScore & Technology Performance Benchmarking'
  }
}
