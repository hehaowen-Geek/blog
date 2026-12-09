<script setup lang="ts">
import type MiniSearch from 'minisearch'
import { computed, nextTick, ref } from 'vue'

const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const query = ref('')
const state = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
let index: MiniSearch
const results = computed(() => state.value === 'ready' && query.value.trim() ? index.search(query.value).slice(0, 30) : [])
async function open() {
	if (!dialog.value?.open) dialog.value?.showModal()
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
  <button class="icon-button" aria-label="搜索全站" title="搜索全站" @click="open">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
  </button>
  <dialog ref="dialog" aria-label="搜索全站" @click="event => { if (event.target === dialog) dialog.close() }">
    <div class="search-box">
      <header>
        <label for="site-query">搜索全站</label><button aria-label="关闭搜索" @click="dialog?.close()">
          关闭
        </button>
      </header>
      <input id="site-query" ref="input" v-model="query" type="search" placeholder="输入文章、关键词或个人经历" @keydown.enter="results[0] && $event.currentTarget?.closest('dialog')?.querySelector('li a')?.click()">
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
      <ul>
        <li v-for="result in results" :key="result.id">
          <a :href="result.id">{{ result.title }} <small>{{ result.section }}</small></a>
        </li>
      </ul>
    </div>
  </dialog>
</template>
