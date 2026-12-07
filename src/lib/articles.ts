import { getCollection, type CollectionEntry } from 'astro:content'
import readingTime from 'reading-time'
import blog from '../../blog.config'

export type Page = CollectionEntry<'pages'>
export function pathOf(entry: Page) {
	if (entry.data.permalink) return entry.data.permalink
	const stem = blog.article.hidePostPrefix ? entry.id.replace(/^posts\//, '') : entry.id
	return '/' + stem.normalize('NFC')
}

export async function articles(prefix = 'posts/') {
	const pages = await getCollection('pages', entry => entry.id.startsWith(prefix) && !entry.data.draft)
	return pages.sort((a, b) => (b.data.date || '').localeCompare(a.data.date || ''))
}

export function summary(entry: Page) {
	const data = entry.data
	return {
		path: pathOf(entry), title: data.title || entry.id.split('/').pop()!,
		description: data.description || '', image: data.image || '',
		date: data.date || '', updated: data.updated || data.date || '',
		categories: data.categories || [blog.defaultCategory], tags: data.tags || [],
		recommend: data.recommend, words: readingTime(entry.body || '').words,
	}
}
export type Summary = ReturnType<typeof summary>
