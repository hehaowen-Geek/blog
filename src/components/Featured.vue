<script setup lang="ts">
import type { Summary } from '../lib/articles'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { imageVariant } from '../lib/images'
const props = defineProps<{ posts: Summary[] }>()
const track = ref<HTMLElement>()
const paused = ref(false)
let timer: ReturnType<typeof setInterval>

// Three copies of the list so the strip can loop in both directions.
const items = computed(() => [...props.posts, ...props.posts, ...props.posts])

function metrics() {
	const element = track.value
	const card = element?.querySelector<HTMLElement>('.feature-card')
	if (!element || !card)
		return null
	const gap = Number.parseFloat(getComputedStyle(element).columnGap || '0') || 0
	const step = card.offsetWidth + gap
	return { element, step, setWidth: step * props.posts.length }
}

function normalize() {
	const m = metrics()
	if (!m || m.setWidth <= 0)
		return
	if (m.element.scrollLeft >= m.setWidth * 2)
		m.element.scrollLeft -= m.setWidth
	else if (m.element.scrollLeft <= 1)
		m.element.scrollLeft += m.setWidth
}

function stepNext() {
	const m = metrics()
	if (!m)
		return
	m.element.scrollBy({ left: m.step, behavior: 'smooth' })
}

function onWheel(event: WheelEvent) {
	const element = track.value
	if (!element || Math.abs(event.deltaY) <= Math.abs(event.deltaX))
		return
	event.preventDefault()
	element.scrollLeft += event.deltaY
}

onMounted(() => {
	const m = metrics()
	if (m)
		m.element.scrollLeft = m.setWidth
	timer = setInterval(() => { if (!paused.value && !document.hidden) stepNext() }, 5000)
})

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <section
    class="feature"
    aria-roledescription="carousel"
    aria-label="精选文章"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <header class="feature-head">
      <small class="feature-label">精选文章</small>
      <span class="feature-hint">滚轮横向滑动</span>
    </header>
    <div ref="track" class="feature-track" @wheel="onWheel" @scroll.passive="normalize">
      <a
        v-for="(post, index) in items"
        :key="index"
        class="feature-card"
        :class="{ 'no-image': !post.image }"
        :href="post.path"
        :tabindex="index < posts.length ? 0 : -1"
        :aria-hidden="index >= posts.length"
      >
        <img
          v-if="post.image"
          :src="imageVariant(post.image, 'thumb')"
          alt=""
          :loading="index < posts.length ? 'eager' : 'lazy'"
          :fetchpriority="index === 0 ? 'high' : undefined"
          decoding="async"
        >
        <span class="feature-card-title">{{ post.title }}</span>
      </a>
    </div>
  </section>
</template>
