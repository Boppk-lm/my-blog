<template>
  <div v-if="recommendList.length" class="recommend-card">
    <div class="header">
      <div class="title">
        <el-icon :size="18">
          <Reading />
        </el-icon>
        <span>推荐文章</span>
        <span v-if="contextData.tagName" class="tag-hint">{{ contextData.tagName }}</span>
      </div>
      <button
        v-if="canRefresh"
        type="button"
        class="refresh-btn"
        @click="refresh(true)"
      >
        <el-icon :size="14">
          <Refresh />
        </el-icon>
        <span>换一批</span>
      </button>
    </div>

    <div class="recommend-list">
      <router-link
        v-for="item in recommendList"
        :key="item.id"
        :to="`/post/${item.id}`"
        class="recommend-item"
      >
        <div class="thumb">
          <img :src="coverUrl(item.cover)" :alt="item.title" loading="lazy" />
        </div>
        <div class="info">
          <div class="item-title">{{ item.title }}</div>
          <div class="item-meta">
            <span>{{ item.date }}</span>
            <span v-if="!contextData.tagName" class="meta-tag">· {{ item.tag }}</span>
          </div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang='ts'>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Reading, Refresh } from '@element-plus/icons-vue'
import { useListStore } from '../../stores'
import type { ListItem } from '../../stores/ListStore'
import { coverUrl } from '../../utils/cover'
import {
  RECOMMEND_COUNT,
  getRecommendPool,
  pickRandomPosts,
} from '../../utils/recommend'

const route = useRoute()
const listStore = useListStore()

const contextData = computed(() => {
  if (route.name === 'PostContent') {
    return getRecommendPool(listStore.ListMap, {
      postId: Number(route.params.id),
    })
  }
  if (route.name === 'ClassList') {
    return getRecommendPool(listStore.ListMap, {
      tagId: Number(route.params.id),
    })
  }
  return getRecommendPool(listStore.ListMap)
})

const canRefresh = computed(() => contextData.value.pool.length > RECOMMEND_COUNT)
const recommendList = ref<ListItem[]>([])

function refresh(avoidRepeat = false) {
  const prevIds = avoidRepeat ? recommendList.value.map((item) => item.id) : []
  recommendList.value = pickRandomPosts(
    contextData.value.pool,
    RECOMMEND_COUNT,
    prevIds,
  )
}

watch(
  () => route.fullPath,
  () => refresh(false),
  { immediate: true },
)
</script>

<style lang="less" scoped>
.recommend-card {
  border-radius: 10px;
  background-color: #fff;
  padding: 20px;
  overflow: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;

  .title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    min-width: 0;
  }

  .tag-hint {
    font-size: 12px;
    font-weight: 500;
    color: #409eff;
    background-color: #409eff1a;
    padding: 2px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }

  .refresh-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: #999;
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
    transition: color 0.2s, background-color 0.2s;

    &:hover {
      color: #409eff;
      background-color: #f5f7fa;
    }
  }
}

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommend-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: inherit;

  .thumb {
    width: 92px;
    height: 58px;
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;
    background-color: #f5f7fa;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.25s ease;
    }
  }

  .info {
    flex: 1;
    min-width: 0;
  }

  .item-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: "阿里巴巴普惠体 Light";
    font-size: 15px;
    font-weight: 700;
    line-height: 1.4;
    color: #222;
    transition: color 0.2s;
  }

  .item-meta {
    margin-top: 6px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #999;

    .meta-tag {
      color: #aaa;
      white-space: nowrap;
    }
  }

  &:hover {
    .item-title {
      color: #409eff;
    }

    .thumb img {
      transform: scale(1.05);
    }
  }
}
</style>
