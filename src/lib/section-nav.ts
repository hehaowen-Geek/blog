export function followSections(nav: HTMLElement, container: HTMLElement, breakpoint: number) {
	const header = document.querySelector<HTMLElement>('.mast')
	const sections = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].flatMap((link) => {
		const heading = document.getElementById(link.getAttribute('href')!.slice(1))
		return heading ? [{ link, heading }] : []
	})
	if (!header || !sections.length)
		return

	const compact = matchMedia(`(max-width: ${breakpoint}px)`)
	let active: HTMLAnchorElement | undefined
	let offset = 0
	function update() {
		let current = sections[0].link
		for (const { link, heading } of sections) {
			if (heading.getBoundingClientRect().top > offset)
				break
			current = link
		}
		if (current === active)
			return
		active?.removeAttribute('aria-current')
		current.setAttribute('aria-current', 'location')
		active = current
		const item = current.getBoundingClientRect()
		const box = nav.getBoundingClientRect()
		if (compact.matches)
			nav.scrollLeft += item.left - box.left - (nav.clientWidth - item.width) / 2
		else if (item.top < box.top || item.bottom > box.bottom)
			nav.scrollTop += item.top - box.top - (nav.clientHeight - item.height) / 2
	}

	function resize() {
		const height = header!.offsetHeight
		container.style.setProperty('--mast-height', `${height}px`)
		offset = Math.max(height + (compact.matches ? nav.offsetHeight : 0),
			Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
			+ Number.parseFloat(getComputedStyle(sections[0].heading).scrollMarginTop)) + 2
		update()
	}

	const observer = new ResizeObserver(resize)
	observer.observe(header)
	observer.observe(nav)
	window.addEventListener('scroll', update, { passive: true })
	window.addEventListener('resize', resize)
	resize()
}
