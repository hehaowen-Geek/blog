import blog from '../../blog.config'
import { articles, summary } from '../lib/articles'

export async function GET() {
	const posts = (await articles()).map(summary)
	return new Response([
		'# ' + blog.title, '', '> ' + blog.description, '', '## 文章', '',
		...posts.map(post => `- [${post.title}](${new URL(post.path, blog.url).href})`),
		'',
	].join('\n'))
}
