import blog from '../../blog.config'

export function GET() {
	return new Response([
		'User-agent: *',
		'Disallow: /preview', 'Disallow: /previews/*',
		`Sitemap: ${new URL('/sitemap.xml', blog.url).href}`,
		'',
	].join('\n'))
}
