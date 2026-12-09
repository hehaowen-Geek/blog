/**
 * Turns the custom elements that remark-mdc emits (`<alert>`, `<folding>`, slots, …)
 * into plain semantic HTML, because the Astro site no longer mounts Vue components
 * for MDC content.
 */

const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children })
const text = value => ({ type: 'text', value })

function slotName(properties = {}) {
	for (const key of Object.keys(properties)) {
		if (key.startsWith('v-slot:'))
			return key.slice(7)
	}
	return 'default'
}

function splitSlots(children) {
	const slots = new Map()
	const rest = []
	for (const child of children) {
		if (child.type === 'element' && child.tagName === 'component-slot') {
			const name = slotName(child.properties)
			slots.set(name, [...(slots.get(name) ?? []), ...(child.children ?? [])])
		}
		else {
			rest.push(child)
		}
	}
	if (rest.length)
		slots.set('default', [...(slots.get('default') ?? []), ...rest])
	return slots
}

function flattenSlots(children) {
	return children.flatMap(child =>
		child.type === 'element' && child.tagName === 'component-slot'
			? flattenSlots(child.children ?? [])
			: [child],
	)
}

function domainOf(link = '') {
	try {
		return new URL(link).host
	}
	catch {
		return String(link)
	}
}

function stringify(value) {
	return value === undefined || value === null ? '' : String(value)
}

function callout(className, type, slots) {
	const title = slots.get('title')
	return element('div', { class: className, 'data-type': type || undefined }, [
		...(title ? [element('p', { class: `${className}-title` }, title)] : []),
		...(slots.get('default') ?? []),
	])
}

function transformTabs(node, slots) {
	const raw = node.properties?.tabs
	let labels
	if (Array.isArray(raw))
		labels = raw.map(String)
	else if (typeof raw === 'string' && raw.trim()) {
		try {
			const parsed = JSON.parse(raw)
			labels = Array.isArray(parsed) ? parsed.map(String) : [raw]
		}
		catch {
			labels = raw.split(',')
		}
	}
	const entries = [...slots.entries()].filter(([name]) => name !== 'default')
	const panels = entries.map(([name, content], index) => element('section', { class: 'tab-panel' }, [
		element('h3', { class: 'tab-label' }, [text(labels?.[index] ?? name.replace(/^tab/, '标签 '))]),
		...content,
	]))
	return element('div', { class: 'tabs' }, [...panels, ...(slots.get('default') ?? [])])
}

const PHRASING = new Set(['strong', 'em', 'b', 'i', 'code', 'a', 'span', 'kbd', 'br', 'small', 's', 'del'])

function textOf(nodes) {
	return nodes.map(node => node.type === 'text' ? node.value : textOf(node.children ?? [])).join('')
}

const transforms = {
	alert(node, slots) {
		return callout('alert', node.properties?.type, slots)
	},
	tip(node, slots) {
		const props = node.properties ?? {}
		const content = slots.get('default') ?? []
		const inline = content.every(child => child.type === 'text' || (child.type === 'element' && PHRASING.has(child.tagName)))
		if (inline) {
			const nodes = content.length > 0 ? content : (props.text ? [text(String(props.text))] : [])
			const copyable = 'copy' in props || ':copy' in props
			return element('span', {
				class: copyable ? 'tip-inline tip-copy' : 'tip-inline',
				title: props.tip ? String(props.tip) : undefined,
				'data-copy': copyable ? textOf(nodes) : undefined,
				role: copyable ? 'button' : undefined,
				tabindex: copyable ? '0' : undefined,
			}, nodes)
		}
		return callout('tip', props.type ?? 'info', slots)
	},
	folding(node, slots) {
		const open = 'open' in (node.properties ?? {})
		const title = slots.get('title') ?? [text('展开阅读')]
		return element('details', open ? { class: 'folding', open: true } : { class: 'folding' }, [
			element('summary', {}, title),
			...(slots.get('default') ?? []),
		])
	},
	tab(node, slots) {
		return transformTabs(node, slots)
	},
	badge(node, slots) {
		return element('span', { class: 'badge' }, slots.get('default') ?? [])
	},
	key(node, slots) {
		return element('kbd', {}, slots.get('default') ?? [])
	},
	'emoji-clock': function(node, slots) {
		return element('span', { class: 'emoji-clock' }, slots.get('default') ?? [])
	},
	blur(node, slots) {
		return element('span', { class: 'blur' }, slots.get('default') ?? [text(stringify(node.properties?.text))])
	},
	'link-card': function(node, slots) {
		const { link = '', title = '', description = '', icon } = node.properties ?? {}
		return element('a', { class: 'link-card', href: stringify(link) }, [
			element('span', { class: 'link-card-info' }, [
				element('strong', {}, [text(stringify(title))]),
				element('small', {}, [text(stringify(description) || domainOf(link))]),
			]),
			...slots.get('icon') ?? (icon ? [element('img', { src: stringify(icon), alt: '', loading: 'lazy' })] : []),
		])
	},
	'link-banner': function(node) {
		const { link = '', title = '', description = '', banner } = node.properties ?? {}
		return element('a', { class: 'link-banner', href: stringify(link) }, [
			...(banner ? [element('img', { class: 'banner-bg', src: stringify(banner), alt: '', loading: 'lazy' })] : []),
			element('span', { class: 'link-card-info' }, [
				element('strong', {}, [text(stringify(title))]),
				element('small', {}, [text(stringify(description) || domainOf(link))]),
			]),
		])
	},
	'video-embed': function(node) {
		const { type = 'raw', id = '', poster, ratio = '16 / 9' } = node.properties ?? {}
		const videoId = stringify(id)
		const kind = stringify(type)
		let src
		if (kind === 'bilibili')
			src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(videoId)}`
		else if (kind === 'youtube')
			src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
		if (src) {
			return element('div', { class: 'video-embed', style: `aspect-ratio: ${stringify(ratio) || '16 / 9'}` }, [
				element('iframe', { src, loading: 'lazy', allowfullscreen: true, title: '视频' }),
			])
		}
		if (kind === 'raw' && /^https?:/.test(videoId)) {
			return element('div', { class: 'video-embed' }, [
				element('video', { src: videoId, poster: poster ? stringify(poster) : undefined, controls: true }),
			])
		}
		return element('p', {}, [element('a', { href: stringify(videoId), class: 'mdc-link' }, [text(`视频：${videoId}`)])])
	},
	'music-score': function(node) {
		return element('pre', { class: 'music-score' }, [text(stringify(node.properties?.abc))])
	},
	chat(node, slots) {
		return element('div', { class: 'chat' }, slots.get('default') ?? [])
	},
	timeline(node, slots) {
		return element('div', { class: 'timeline' }, slots.get('default') ?? [])
	},
	quote(node, slots) {
		return element('blockquote', { class: 'quote' }, slots.get('default') ?? [])
	},
	poetry(node, slots) {
		const { title, author, footer } = node.properties ?? {}
		return element('section', { class: 'poetry' }, [
			...(title ? [element('h2', { class: 'poetry-title' }, [text(stringify(title))])] : []),
			...(author ? [element('p', { class: 'poetry-author' }, [text(stringify(author))])] : []),
			element('div', { class: 'poetry-content' }, slots.get('default') ?? []),
			...(footer ? [element('p', { class: 'poetry-footer' }, [text(stringify(footer))])] : []),
		])
	},
	pic(node, slots) {
		const { src = '', alt = '', caption = '' } = node.properties ?? {}
		const captionSlot = slots.get('caption')
		return element('figure', { class: 'pic' }, [
			element('img', { src: stringify(src), alt: stringify(alt), loading: 'lazy' }),
			...(captionSlot || caption
				? [element('figcaption', {}, captionSlot ?? [text(stringify(caption))])]
				: []),
		])
	},
	'card-list': function(node, slots) {
		return element('div', { class: 'card-list' }, slots.get('default') ?? [])
	},
	'feed-card': function(node) {
		const { link = '', title, sitenick, author, desc = '', icon, avatar } = node.properties ?? {}
		const image = icon || avatar
		return element('a', { class: 'feed-card', href: stringify(link) }, [
			...(image ? [element('img', { src: stringify(image), alt: '', loading: 'lazy' })] : []),
			element('span', { class: 'link-card-info' }, [
				element('strong', {}, [text(stringify(title || sitenick || author))]),
				element('small', {}, [text(stringify(desc) || domainOf(link))]),
			]),
		])
	},
	'feed-group': function(node, slots) {
		return element('div', { class: 'feed-group' }, slots.get('default') ?? [])
	},
	copy(node) {
		return element('pre', { class: 'copy' }, [
			element('code', {}, [text(stringify(node.properties?.code))]),
		])
	},
	'md-title': function(node, slots) {
		return element('div', { class: 'md-title' }, slots.get('default') ?? [])
	},
}

function walk(node) {
	if (!Array.isArray(node.children))
		return node
	node.children = node.children.map(walk).filter(Boolean)
	if (node.type !== 'element')
		return node
	const slots = splitSlots(node.children)
	const transform = transforms[node.tagName]
	let result = node
	if (transform)
		result = transform(node, slots)
	else {
		const known = new Set(['alert', 'tip', 'folding', 'tab'])
		if (!known.has(node.tagName) && node.children.some(child => child.type === 'element' && child.tagName === 'component-slot'))
			result = { ...node, children: flattenSlots(node.children) }
	}
	if (result.tagName === 'img') {
		result.properties ??= {}
		result.properties.loading ??= 'lazy'
		result.properties.decoding ??= 'async'
	}
	return result
}

export default function mdcHtml() {
	return tree => walk(tree)
}
