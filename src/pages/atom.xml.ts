import XmlBuilder from 'fast-xml-builder'
import { Temporal } from 'temporal-polyfill'
import blog from '../../blog.config'
import { articles, summary } from '../lib/articles'

function instant(value: string) {
	try {
		return Temporal.Instant.from(value).toString()
	} catch {
		try {
			return Temporal.PlainDateTime.from(value.replace(' ', 'T')).toZonedDateTime(blog.timeZone).toInstant().toString()
		} catch {
			return undefined
		}
	}
}

export async function GET() {
	const posts = (await articles()).map(summary)
	const entries = posts.map(post => {
		const href = new URL(post.path, blog.url).href
		return {
			id: href, title: post.title, link: { '@_href': href },
			published: instant(post.date), updated: instant(post.updated) ?? instant(post.date) ?? instant(blog.timeEstablished)!,
			summary: post.description,
			category: post.categories.map(term => ({ '@_term': term })),
		}
	}).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 50)

	const feed = {
		'@_xmlns': 'http://www.w3.org/2005/Atom',
		'@_xml:lang': blog.language,
		id: blog.url, title: blog.title, subtitle: blog.subtitle,
		updated: entries[0]?.updated ?? instant(blog.timeEstablished),
		author: { name: blog.author.name, email: blog.author.email, uri: blog.author.homepage },
		icon: new URL(blog.favicon, blog.url).href, logo: new URL(blog.author.avatar, blog.url).href,
		link: [{ '@_href': blog.url }, { '@_rel': 'self', '@_href': new URL('/atom.xml', blog.url).href }],
		entry: entries,
	}
	const xml = new XmlBuilder({ ignoreAttributes: false }).build({feed})
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/assets/atom.xsl"?>\n${xml}`, {
		headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
	})
}
