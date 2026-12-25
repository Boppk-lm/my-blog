<template>
  <PageLayout :bg="bg" :small-bg="smallBg" :title="currentTitle">
    <template #subtitle>
      <p>{{ currentSubtitle }}</p>
    </template>
  </PageLayout>
</template>

<script setup lang='ts'>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import postBg from '../assets/post_bg.webp';
import postBgTiny from '../assets/post_bg_tiny.webp?inline';
import PageLayout from '../components/PageLayout.vue';
//使用pinia控制标题
import { useHideStore, useListStore } from '../stores';
const name = 'post'
const route = useRoute()
const hidestore = useHideStore()
const listStore = useListStore()
const defaultTitle = hidestore.TitleMap[name].hide
const defaultSubtitle = hidestore.TitleMap[name].string[0]

const currentPost = computed(() => {
  const id = Number(route.params.id)
  return listStore.ListMap.find(item => item.id === id)
})
const currentTitle = computed(() => currentPost.value?.title || defaultTitle)
const currentSubtitle = computed(() =>
  currentPost.value ? `${currentPost.value.date} · ${currentPost.value.tag}` : defaultSubtitle
)

const bg = postBg
const smallBg = postBgTiny
</script>
