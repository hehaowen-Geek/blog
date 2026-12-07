import XmlBuilder from 'fast-xml-builder'
import blog from '../../blog.config'
import { articles, pathOf } from '../lib/articles'

export async function GET() {
	const url = (path: string) => new URL(path, blog.url).href
	const pages = ['/', '/about', '/archive', '/link'].map(path => ({ loc: url(path) }))
	const posts = (await articles()).map(entry => ({
		loc: url(pathOf(entry)),
		lastmod: (entry.data.updated || entry.data.date)?.slice(0, 10),
	}))
	const xml = new XmlBuilder({ ignoreAttributes: false }).build({
		urlset: { '@_xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9', url: [...pages, ...posts] },
	})
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
