<template>
        <div class="postlist">
                <div class="post">
                        <!-- 顶栏：分类胶囊筛选 + 标题/简介即时搜索 -->
                        <div class="filter-bar">
                                <div class="tag-pills" role="tablist" aria-label="文章分类筛选">
                                        <button
                                                v-for="cat in categories"
                                                :key="cat.tagId"
                                                type="button"
                                                role="tab"
                                                :aria-selected="activeTagId === cat.tagId"
                                                class="tag-pill"
                                                :class="{ active: activeTagId === cat.tagId }"
                                                @click="activeTagId = cat.tagId"
                                        >
                                                {{ cat.tag }}
                                                <em class="pill-count">{{ cat.count }}</em>
                                        </button>
                                </div>

                                <div class="search-box">
                                        <el-icon :size="15" class="search-icon">
                                                <Search />
                                        </el-icon>
                                        <input
                                                v-model="keyword"
                                                type="text"
                                                class="search-input"
                                                placeholder="搜标题、简介或年份…"
                                                aria-label="搜索文章"
                                        />
                                        <button
                                                v-if="keyword"
                                                type="button"
                                                class="clear-btn"
                                                aria-label="清空搜索"
                                                @click="keyword = ''"
                                        >
                                                ×
                                        </button>
                                </div>
                        </div>

                        <!-- 文章列表 -->
                        <el-row v-if="displayList.length" :gutter="20">
                                <el-col v-for="item in displayList" :key="item.id" :xs="24" :sm="12" :md="8">
                                        <div class="grid-content ep-bg-purple">
                                                <List :ListMap="item" />
                                        </div>
                                </el-col>
                        </el-row>

                        <!-- 空结果提示 -->
                        <div v-else class="empty-state">
                                <div class="empty-text">没找到和「{{ keyword.trim() || currentTagName }}」相关的文章</div>
                                <button type="button" class="reset-btn" @click="resetFilter">
                                        恢复全部文章
                                </button>
                        </div>

                        <!-- 下拉线 -->
                        <template v-if="filteredList.length">
                                <div v-if="showExpand" class="expand-line" @click="expand">
                                        <span>{{ '再来一些' }}</span>
                                        <i v-if="!expanded" class="arrow"></i>
                                </div>
                                <div v-else class="expand-line" style="pointer-events: none;">
                                        <span>{{ '到底了~' }}</span>
                                </div>
                        </template>
                </div>

                <!-- 个人信息 -->
                <div class="sidebar">
                        <My />
                </div>
        </div>
</template>

<script setup lang='ts'>
import { ref, computed, watch } from 'vue';
import List from '../../components/post/List.vue';
import My from '../../components/post/My.vue';
//用pinia控制文章列表
import { useListStore } from '../../stores';

interface CategoryPill {
        tagId: number
        tag: string
        count: number
}

const ListStore = useListStore()

const activeTagId = ref(0)
const keyword = ref('')
const LIMIT = 9
const expanded = ref(false)

const categories = computed<CategoryPill[]>(() => {
        const map = new Map<number, CategoryPill>()
        for (const item of ListStore.ListMap) {
                const existing = map.get(item.tagId)
                if (existing) {
                        existing.count++
                } else {
                        map.set(item.tagId, {
                                tagId: item.tagId,
                                tag: item.tag,
                                count: 1,
                        })
                }
        }
        return [
                { tagId: 0, tag: '全部', count: ListStore.ListMap.length },
                ...Array.from(map.values()),
        ]
})

const currentTagName = computed(
        () => categories.value.find((c) => c.tagId === activeTagId.value)?.tag || ''
)

watch([activeTagId, keyword], () => {
        expanded.value = false
})

const filteredList = computed(() => {
        const kw = keyword.value.trim().toLowerCase()
        return ListStore.ListMap.filter((item) => {
                if (activeTagId.value !== 0 && item.tagId !== activeTagId.value) return false
                if (!kw) return true
                return (
                        item.title.toLowerCase().includes(kw) ||
                        item.content.toLowerCase().includes(kw) ||
                        item.tag.toLowerCase().includes(kw) ||
                        item.date.includes(kw)
                )
        })
})

const displayList = computed(() => {
        if (expanded.value) {
                return filteredList.value
        }
        return filteredList.value.slice(0, LIMIT)
})

const showExpand = computed(() => {
        return !expanded.value && filteredList.value.length > LIMIT
})

const expand = () => {
        expanded.value = true
}

const resetFilter = () => {
        activeTagId.value = 0
        keyword.value = ''
}
</script>

<style lang="less" scoped>
// 统一封装css
@import '@/less/post_layout.less';

.filter-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding: 12px 16px;
        margin-bottom: 20px;
        border-radius: 10px;
        background-color: #fff;
}

.tag-pills {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
}

.tag-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 14px;
        border: none;
        border-radius: 999px;
        background-color: #f4f6f9;
        color: #555;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s, color 0.2s, transform 0.15s;

        .pill-count {
                font-style: normal;
                font-size: 12px;
                opacity: 0.7;
        }

        &:hover {
                background-color: #409eff1a;
                color: #409eff;
        }

        &.active {
                background-color: #409eff;
                color: #fff;
                font-weight: 600;

                .pill-count {
                        opacity: 0.9;
                }
        }
}

.search-box {
        position: relative;
        display: flex;
        align-items: center;
        flex: 0 1 240px;
        min-width: 190px;

        .search-icon {
                position: absolute;
                left: 12px;
                color: #a8abb2;
                pointer-events: none;
        }

        .search-input {
                width: 100%;
                height: 34px;
                padding: 0 30px 0 34px;
                border: 1px solid #e4e7ed;
                border-radius: 999px;
                background-color: #f9fafc;
                color: #303133;
                font-size: 13.5px;
                outline: none;
                transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;

                &::placeholder {
                        color: #a8abb2;
                }

                &:focus {
                        border-color: #409eff;
                        background-color: #fff;
                        box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.12);
                }
        }

        .clear-btn {
                position: absolute;
                right: 8px;
                width: 20px;
                height: 20px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background-color: #e4e7ed;
                color: #606266;
                font-size: 13px;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s, color 0.2s;

                &:hover {
                        background-color: #c0c4cc;
                        color: #303133;
                }
        }
}

.empty-state {
        padding: 56px 20px;
        margin-bottom: 20px;
        border-radius: 10px;
        background-color: #fff;
        text-align: center;

        .empty-text {
                font-size: 15px;
                color: #909399;
                margin-bottom: 14px;
        }

        .reset-btn {
                padding: 6px 16px;
                border: 1px solid #b3d8ff;
                border-radius: 999px;
                background-color: #ecf5ff;
                color: #409eff;
                font-size: 13px;
                cursor: pointer;
                transition: background-color 0.2s, color 0.2s;

                &:hover {
                        background-color: #409eff;
                        border-color: #409eff;
                        color: #fff;
                }
        }
}

@media (max-width: 768px) {
        .filter-bar {
                padding: 10px 12px;
                margin-bottom: 14px;
        }

        .search-box {
                flex: 1 1 100%;
        }
}
</style>
