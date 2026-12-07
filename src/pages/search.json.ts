import type { APIRoute } from 'astro'
import profile from '../../app/profile'
import { articles, pathOf, summary } from '../lib/articles'

export const prerender = true

function plainText(markdown: string) {
	return markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`[^`]*`/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/^:::*[a-z-]+.*$/gm, ' ')
		.replace(/^#+\s.*$/gm, ' ')
		.replace(/[>*_~|]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
}

export const GET: APIRoute = async () => {
	const entries = await articles()
	const documents = entries.map((entry) => {
		const post = summary(entry)
		return {
			id: pathOf(entry),
			title: post.title,
			section: post.categories.join(' / '),
			content: [post.description, post.tags.join(' '), plainText(entry.body ?? '')].join(' '),
		}
	})
	documents.push({
		id: '/about',
		title: profile.name + ' · 个人简介',
		section: '关于我',
		content: [
			profile.intro, profile.affiliation, profile.major,
			...profile.education.map(item => item.institution + ' ' + item.detail),
			...[...profile.interests, ...profile.projects].map(item => item.title + ' ' + item.description),
			...[...profile.publications, ...profile.awards, ...profile.certifications, ...profile.training]
				.map(item => item.title + ' ' + item.detail),
		].join('\n'),
	})
	return new Response(JSON.stringify(documents), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	})
}
