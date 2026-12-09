import antfu from '@antfu/eslint-config'

export default antfu({
	ignores: ['dist/**', '.astro/**', '.pnpm-store/**', 'content/**'],
	stylistic: false,
})
