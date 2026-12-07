import vercel from '../../vercel.json' with { type: 'json' }

// Vercel treats parentheses as route patterns. Astro and Giscus use the literal old path.
export const articleRedirects = vercel.redirects
	.filter(rule => rule.destination.startsWith('/'))
	.map(rule => ({ from: rule.source.replace(/\\([()])/g, '$1'), to: rule.destination }))
