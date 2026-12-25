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
import classBg from '../assets/class_bg.webp';
import classBgTiny from '../assets/class_bg_tiny.webp?inline';
import PageLayout from '../components/PageLayout.vue';
//使用pinia控制标题
import { useHideStore, useListStore } from '../stores';

const name = 'class'
const route = useRoute()
const hidestore = useHideStore()
const listStore = useListStore()
const defaultTitle = hidestore.TitleMap[name].hide
const defaultSubtitle = hidestore.TitleMap[name].string[0]

const matchedPosts = computed(() => {
  const tagId = Number(route.params.id)
  return listStore.ListMap.filter(item => item.tagId === tagId)
})

const currentTitle = computed(() => matchedPosts.value[0]?.tag || defaultTitle)
const currentSubtitle = computed(() =>
  matchedPosts.value.length
    ? `共 ${matchedPosts.value.length} 篇文章 · ${defaultSubtitle}`
    : defaultSubtitle
)

const bg = classBg
const smallBg = classBgTiny
</script>
