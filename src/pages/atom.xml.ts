import type { APIRoute } from 'astro'
import XmlBuilder from 'fast-xml-builder'
import { Temporal } from 'temporal-polyfill'
import blogConfig from '../../blog.config'
import packageJson from '../../package.json'
import { articles, pathOf, summary } from '../lib/articles'

export const prerender = true

const builder = new XmlBuilder({
	attributeNamePrefix: '$',
	cdataPropName: '$',
	format: true,
	ignoreAttributes: false,
	textNodeName: '_',
})

function formatIsoDate(date?: string) {
	if (!date)
		return undefined
	try {
		const plain = Temporal.PlainDate.from(date.slice(0, 10))
		const time = date.length > 10 ? Temporal.PlainTime.from(date.slice(11, 19)) : undefined
		return plain.toZonedDateTime({ timeZone: blogConfig.timeZone, plainTime: time }).toInstant().toString()
	}
	catch {
		return date
	}
}

function getUrl(path: string | undefined) {
	return new URL(path ?? '', blogConfig.url).toString()
}

export const GET: APIRoute = async () => {
	const entries = await articles()
	const posts = entries
		.map(entry => ({ entry, post: summary(entry) }))
		.sort((a, b) => (b.post.updated || '').localeCompare(a.post.updated || ''))
		.slice(0, blogConfig.feed.limit)

	const feedEntries = posts.map(({ post }) => {
		const url = getUrl(post.path)
		return {
			id: url,
			title: post.title,
			updated: formatIsoDate(post.updated),
			author: { name: blogConfig.author.name },
			content: {
				$type: 'html',
				$: [
					post.image && `<img src="${post.image}" alt="${post.title}" />`,
					post.description && `<p>${post.description}</p>`,
					`<a class="view-full" href="${url}" target="_blank">点击查看全文</a>`,
				].filter(Boolean).join(' '),
			},
			link: { $href: url },
			summary: post.description || undefined,
			category: { $term: post.categories[0] },
			published: formatIsoDate(post.date),
		}
	})

	const feed = {
		$xmlns: 'http://www.w3.org/2005/Atom',
		id: blogConfig.url,
		title: blogConfig.title,
		updated: formatIsoDate(Temporal.Now.zonedDateTimeISO(blogConfig.timeZone).toString()),
		description: blogConfig.description,
		author: {
			name: blogConfig.author.name,
			email: blogConfig.author.email,
			uri: blogConfig.author.homepage,
		},
		link: [
			{ $href: getUrl('atom.xml'), $rel: 'self' },
			{ $href: blogConfig.url, $rel: 'alternate' },
		],
		language: blogConfig.language,
		generator: {
			$uri: 'https://github.com/hehaowen-Geek/blog',
			$version: packageJson.version,
			_: '2_haowen_V',
		},
		icon: blogConfig.favicon,
		logo: blogConfig.author.avatar,
		rights: `© ${Temporal.Now.plainDateISO().year} ${blogConfig.author.name}`,
		subtitle: blogConfig.subtitle || blogConfig.description,
		entry: feedEntries,
	}

	const xml = builder.build({
		'?xml': { $version: '1.0', $encoding: 'UTF-8' },
		'?xml-stylesheet': blogConfig.feed.enableStyle ? { $type: 'text/xsl', $href: '/assets/atom.xsl' } : undefined,
		feed,
	})

	return new Response(xml, {
		headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
	})
}
