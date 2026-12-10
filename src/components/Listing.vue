<script setup lang="ts">
import type { Summary } from '../lib/articles'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { imageVariant } from '../lib/images'
const props = defineProps<{ posts: Summary[], archive?: boolean }>()
const category = ref(''); const tag = ref(''); const sort = ref<'date' | 'updated'>('date'); const ascending = ref(false); const page = ref(1)
const categories = computed(() => [...new Set(props.posts.flatMap(p => p.categories))])
const filtered = computed(() => props.posts.filter(p => (!category.value || p.categories.includes(category.value))
	&& (!tag.value || p.tags.includes(tag.value)))
	.sort((a,b) => (ascending.value ? 1 : -1) * a[sort.value].localeCompare(b[sort.value])))
const total = computed(() => Math.max(1, Math.ceil(filtered.value.length / 10)))
const visible = computed(() => props.archive ? filtered.value : filtered.value.slice((page.value-1)*10, page.value*10))
function read() {
	const params = new URLSearchParams(location.search)
	category.value = params.get('category') || ''
	tag.value = params.get('tag') || ''
	sort.value = params.get('sort') === 'updated' ? 'updated' : 'date'
	ascending.value = params.get('asc') === 'true'
	page.value = Math.max(1, Math.min(total.value, Number.parseInt(params.get('page') || '1') || 1))
}
function update(next = 1) {
	page.value = next
	const url = new URL(location.href)
	for (const [key, val] of Object.entries({ category: category.value, tag: tag.value, sort: sort.value === 'date' ? '' : sort.value, asc: ascending.value ? 'true' : '', page: next > 1 ? String(next) : '' })) {
		if (val) url.searchParams.set(key, val)
		else url.searchParams.delete(key)
	}
	history.pushState(null, '', url)
}
onMounted(() => { read(); addEventListener('popstate', read) })
onUnmounted(() => removeEventListener('popstate', read))
</script>
<template>
  <div class="listing" :class="{ archive }">
    <header class="list-tools">
      <h1>{{ archive ? '文章归档' : '最新文章' }}</h1><div>
        <select v-model="category" aria-label="按分类筛选" @change="update()">
          <option value="">
            全部分类
          </option><option v-for="item in categories" :key="item">
            {{ item }}
          </option>
        </select>
        <select v-model="sort" aria-label="文章排序" @change="update()">
          <option value="date">
            创建日期
          </option><option value="updated">
            更新日期
          </option>
        </select>
        <button :aria-label="ascending ? '切换为降序' : '切换为升序'" @click="ascending = !ascending; update()">
          {{ ascending ? '↑' : '↓' }}
        </button>
      </div>
    </header>
    <p v-if="tag" class="filter-note">
      正在查看标签 <strong>{{ tag }}</strong>
      <button type="button" @click="tag = ''; update()">
        清除
      </button>
    </p>
    <template v-for="(post, i) in visible" :key="post.path">
      <h2 v-if="archive && (!i || visible[i - 1][sort].slice(0,4) !== post[sort].slice(0,4))">
        {{ post[sort].slice(0,4) }}
      </h2>
      <article class="post-row" :class="{ 'no-image': !post.image }">
        <div>
          <small>{{ post[sort].slice(0,10) }} · {{ post.categories.join(' / ') }} · {{ post.words }} 字</small><h2><a :href="post.path">{{ post.title }}</a></h2><p v-if="!archive">
            {{ post.description }}
          </p>
        </div>
        <a v-if="!archive && post.image" :href="post.path" :aria-label="post.title" tabindex="-1"><img :src="imageVariant(post.image, 'thumb')" alt="" loading="lazy" decoding="async"></a>
      </article>
    </template>
    <p v-if="!visible.length">
      暂无文章。
    </p>
    <nav v-if="!archive && total > 1" class="pager" aria-label="文章分页">
      <button :disabled="page === 1" @click="update(page - 1)">
        上一页
      </button><span>{{ page }} / {{ total }}</span><button :disabled="page === total" @click="update(page + 1)">
        下一页
      </button>
    </nav>
  </div>
</template>
