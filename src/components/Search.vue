<script setup lang="ts">
import type MiniSearch from 'minisearch'
import { computed, nextTick, ref } from 'vue'

const input = ref<HTMLInputElement>()
const query = ref('')
const state = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
let index: MiniSearch
const results = computed(() => state.value === 'ready' && query.value.trim() ? index.search(query.value).slice(0, 30) : [])
async function open() {
	await nextTick()
	input.value?.focus()
	if (state.value === 'loading' || state.value === 'ready') return
	state.value = 'loading'
	try {
		const [{ default: Engine }, response] = await Promise.all([import('minisearch'), fetch('/search.json')])
		if (!response.ok) throw new Error('search index')
		const words = new Intl.Segmenter('zh-CN', { granularity: 'word' })
		index = new Engine({ fields: ['title', 'content'], storeFields: ['title', 'section'],
			tokenize: text => Array.from(words.segment(text)).filter(w => w.isWordLike).map(w => w.segment),
			searchOptions: { prefix: true, combineWith: 'AND', boost: { title: 3 } } })
		index.addAll(await response.json())
		state.value = 'ready'
	} catch { state.value = 'error' }
}
</script>
<template>
  <section class="home-search" aria-label="搜索全站">
    <div class="search-box">
      <input id="site-query" ref="input" v-model="query" aria-label="搜索全站" type="search" placeholder="搜索全站" @focus="open" @keydown.enter="results[0] && $event.currentTarget.parentElement.querySelector('li a')?.click()" @keydown.esc="query = ''">
      <p v-if="state === 'loading'" role="status">
        正在加载索引…
      </p>
      <p v-else-if="state === 'error'" role="status">
        索引加载失败。<button @click="open">
          重试
        </button>
      </p>
      <p v-else-if="query && !results.length" role="status">
        没有找到相关内容。
      </p>
      <ul v-if="results.length">
        <li v-for="result in results" :key="result.id">
          <a :href="result.id">{{ result.title }} <small>{{ result.section }}</small></a>
        </li>
      </ul>
    </div>
  </section>
</template>
