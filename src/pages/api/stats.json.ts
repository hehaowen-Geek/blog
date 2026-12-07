import { articles, summary } from '../../lib/articles'

interface Category {
	name: string
	posts: number
	children?: Category[]
}

export async function GET() {
	const posts = (await articles()).map(summary)
	const annual: Record<string, { posts: number, words: number }> = {}
	const categories: Category[] = []
	const tags = new Set<string>()
	let words = 0
	for (const post of posts) {
		words += post.words
		const year = post.date.slice(0, 4)
		if (/^\d{4}$/.test(year)) {
			const counts = annual[year] ??= { posts: 0, words: 0 }
			counts.posts++
			counts.words += post.words
		}
		post.tags.forEach(tag => tags.add(tag))
		let level = categories
		for (const [index, name] of post.categories.entries()) {
			let category = level.find(item => item.name === name)
			if (!category) {
				category = { name, posts: 0 }
				level.push(category)
			}
			category.posts++
			if (index < post.categories.length - 1)
				level = category.children ??= []
		}
	}
	return Response.json({ total: { posts: posts.length, words }, annual, categories, tags: [...tags] })
}
