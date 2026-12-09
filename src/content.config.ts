import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'

const date = z.union([z.string(), z.date().transform(value => value.toISOString())])
const pages = defineCollection({
	loader: glob({
		base: './content',
		pattern: ['**/*.md', '!**/.*/**'],
		generateId: ({ entry }) => entry.replace(/\.md$/, ''),
	}),
	schema: z.object({
		title: z.string().optional(), description: z.string().nullish(),
		date: date.optional(), updated: date.optional(), published: date.optional(),
		image: z.string().nullish(), permalink: z.string().optional(),
		categories: z.array(z.string()).nullish(), tags: z.array(z.string()).nullish(),
		recommend: z.number().optional(), draft: z.boolean().default(false),
		references: z.array(z.object({ title: z.string(), link: z.string() })).optional(),
	}),
})
export const collections = { pages }
