import vue from '@astrojs/vue'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'
import remarkMdc from 'remark-mdc'
import blog from './blog.config.ts'
import { articleRedirects } from './src/lib/article-redirects.mjs'
import mdcHtml from './src/markdown/mdc-html.mjs'

export default defineConfig({
	site: blog.url,
	output: 'static',
	trailingSlash: 'never',
	redirects: Object.fromEntries(articleRedirects.map(({ from, to }) => [from, { destination: to, status: 308 }])),
	integrations: [vue()],
	markdown: {
		remarkPlugins: [remarkMdc, remarkMath],
		rehypePlugins: [mdcHtml, rehypeKatex],
		shikiConfig: {
			themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
			defaultColor: false,
			langAlias: { mdc: 'markdown', asm: 'nasm' },
		},
	},
})
