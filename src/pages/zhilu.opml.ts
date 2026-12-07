import XmlBuilder from 'fast-xml-builder'
import blog, { myFeed } from '../../blog.config'
import groups from '../../app/feeds'
import type { FeedEntry } from '../../app/types/feed'

export function GET() {
	const feeds = new Map<string, FeedEntry>()
	for (const item of [myFeed, ...groups.flatMap(group => group.entries)]) {
		if (item.feed && !feeds.has(item.feed))
			feeds.set(item.feed, item)
	}
	const builder = new XmlBuilder({ ignoreAttributes: false })
	const xml = builder.build({
		opml: {
			'@_version': '2.0',
			head: {
				title: blog.title + '的友链订阅',
				dateModified: new Date().toUTCString(),
				ownerName: blog.author.name,
				ownerEmail: blog.author.email,
			},
			body: { outline: [...feeds].map(([url, item]) => ({
				'@_type': 'rss',
				'@_text': item.title || item.sitenick || item.author,
				'@_xmlUrl': url,
				'@_htmlUrl': item.link,
				'@_description': item.desc,
			})) },
		},
	})
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
