import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import remarkMdc from 'remark-mdc'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import mdcHtml from './src/markdown/mdc-html.mjs'
import blog from './blog.config.ts'
import { articleRedirects } from './src/lib/article-redirects.mjs'

export default defineConfig({
	site: blog.url,
	output: 'static',
	trailingSlash: 'never',
	redirects: Object.fromEntries(articleRedirects.map(({ from, to }) => [from, { destination: to, status: 308 }])),
	integrations: [vue()],
	markdown: {
		remarkPlugins: [remarkMdc, remarkMath],
		rehypePlugins: [mdcHtml, rehypeKatex],
		shikiConfig: { theme: 'github-dark', langAlias: { mdc: 'markdown', asm: 'nasm' } },
	},
})
