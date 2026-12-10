/**
 * 文章封面在 public/images 下有三种产物：
 * - 原图（jpg/png）：用于 og:image 和结构化数据
 * - -640.webp：列表缩略图和精选卡片
 * - -1600.webp：文章正文封面
 * PNG 原图本身已经足够小，直接复用。
 */
export function imageVariant(src: string, size: 'thumb' | 'cover') {
	if (!src.startsWith('/images/') || src.endsWith('.png'))
		return src
	return src.replace(/\.jpe?g$/, size === 'thumb' ? '-640.webp' : '-1600.webp')
}
