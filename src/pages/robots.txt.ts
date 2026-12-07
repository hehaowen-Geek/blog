import blog from '../../blog.config'

export function GET() {
	return new Response([
		'User-agent: *',
		...blog.article.robotsNotIndex.map(path => 'Disallow: ' + path),
		'Sitemap: ' + new URL('/sitemap.xml', blog.url).href,
		'',
	].join('\n'))
}
