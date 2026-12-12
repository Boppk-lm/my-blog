<template>
  <PageLayout :bg="bg" :small-bg="smallBg" :title="title" :bubble="false">
    <template #subtitle>
      <span ref="typingText"></span>
    </template>
  </PageLayout>
</template>

<script setup lang='ts'>
import homeBg from '../assets/home_bg.webp';
import homeBgTiny from '../assets/home_bg_tiny.webp?inline';
import PageLayout from '../components/PageLayout.vue';
import { ref, onMounted, onUnmounted } from 'vue';
//打字机效果
import Typed from 'typed.js';
//使用pinia控制标题
import { useHideStore } from '../stores';
const name = 'home'
const hidestore = useHideStore()
const title = hidestore.TitleMap[name].hide
const strings = [...hidestore.TitleMap[name].string]
const bg = homeBg
const smallBg = homeBgTiny

const typingText = ref<null | HTMLElement>(null)
let typed: Typed | null = null
onMounted(() => {
  if (typingText.value) {
    typed = new Typed(typingText.value, {
      strings,
      typeSpeed: 100,
      backSpeed: 70,
      backDelay: 1500,
      startDelay: 500,
      loop: true,
      showCursor: true,
      cursorChar: '|'
    })
  }
})
onUnmounted(() => {
  typed?.destroy()
  typed = null
})
</script>
