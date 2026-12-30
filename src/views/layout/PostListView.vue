<template>
        <div class="postlist">
                <div class="post">
                        <!-- 顶栏：极简底线分类切换 + 内联底线搜索 -->
                        <div class="filter-bar">
                                <div class="tag-tabs" role="tablist" aria-label="文章分类筛选">
                                        <button
                                                v-for="cat in categories"
                                                :key="cat.tagId"
                                                type="button"
                                                role="tab"
                                                :aria-selected="activeTagId === cat.tagId"
                                                class="tag-tab"
                                                :class="{ active: activeTagId === cat.tagId }"
                                                @click="activeTagId = cat.tagId"
                                        >
                                                <span class="tab-label">{{ cat.tag }}</span>
                                                <em class="tab-count">{{ cat.count }}</em>
                                        </button>
                                </div>

                                <div class="search-box" :class="{ filled: keyword.length > 0 }">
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
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px 24px;
        padding: 4px 2px 0;
        margin-bottom: 20px;
        border-bottom: 1px solid #e4e8ee;
}

.tag-tabs {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 24px;
}

.tag-tab {
        position: relative;
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
        padding: 8px 2px 11px;
        border: none;
        background: transparent;
        color: #86909c;
        font-family: "阿里巴巴普惠体 Light", sans-serif;
        font-size: 16px;
        font-weight: 700;
        line-height: 1.3;
        cursor: pointer;
        transition: color 0.2s ease;

        .tab-count {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                font-style: normal;
                font-size: 12px;
                font-weight: 400;
                color: #b4bbc5;
                font-variant-numeric: tabular-nums;
                transition: color 0.2s ease;
        }

        &::after {
                content: '';
                position: absolute;
                left: 50%;
                bottom: -1px;
                width: 0;
                height: 2px;
                border-radius: 2px;
                background-color: #409eff;
                transform: translateX(-50%);
                transition: width 0.25s ease, opacity 0.25s ease;
                opacity: 0;
        }

        &:hover {
                color: #303133;

                .tab-count {
                        color: #7c8591;
                }

                &::after {
                        width: 45%;
                        opacity: 0.35;
                }
        }

        &.active {
                color: #1f2329;

                .tab-count {
                        color: #409eff;
                }

                &::after {
                        width: 100%;
                        opacity: 1;
                }
        }
}

.search-box {
        position: relative;
        display: flex;
        align-items: center;
        flex: 0 1 200px;
        min-width: 168px;
        margin-bottom: -1px;
        border-bottom: 1px solid transparent;
        transition: flex-basis 0.25s ease, border-color 0.2s ease;

        &::after {
                content: '';
                position: absolute;
                left: 50%;
                bottom: -1px;
                width: 0;
                height: 2px;
                border-radius: 2px;
                background-color: #409eff;
                transform: translateX(-50%);
                transition: width 0.25s ease;
                pointer-events: none;
        }

        &:hover {
                border-bottom-color: #cbd3de;

                .search-icon {
                        color: #606875;
                }
        }

        &:focus-within {
                flex-basis: 236px;

                .search-icon {
                        color: #409eff;
                }

                &::after {
                        width: 100%;
                }
        }

        &.filled .search-icon {
                color: #409eff;
        }

        .search-icon {
                position: absolute;
                left: 2px;
                color: #9aa3af;
                pointer-events: none;
                transition: color 0.2s ease;
        }

        .search-input {
                width: 100%;
                height: 38px;
                padding: 4px 24px 7px 24px;
                border: none;
                background: transparent;
                color: #222;
                font-size: 13.5px;
                outline: none;

                &::placeholder {
                        color: #a3acb8;
                }
        }

        .clear-btn {
                position: absolute;
                right: 0;
                width: 22px;
                height: 22px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background: transparent;
                color: #9aa3af;
                font-size: 16px;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s ease, color 0.2s ease;

                &:hover {
                        background-color: rgba(0, 0, 0, 0.06);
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
                border: 1px solid #dcdfe6;
                border-radius: 6px;
                background-color: transparent;
                color: #606266;
                font-size: 13px;
                cursor: pointer;
                transition: border-color 0.2s, color 0.2s, background-color 0.2s;

                &:hover {
                        border-color: #409eff;
                        background-color: #409eff0d;
                        color: #409eff;
                }
        }
}

@media (max-width: 768px) {
        .filter-bar {
                flex-direction: column;
                align-items: stretch;
                gap: 8px;
                padding: 0;
                margin-bottom: 14px;
                border-bottom: none;
        }

        .tag-tabs {
                flex-wrap: nowrap;
                overflow-x: auto;
                gap: 20px;
                padding: 0 2px;
                border-bottom: 1px solid #e4e8ee;
                scrollbar-width: none;

                &::-webkit-scrollbar {
                        display: none;
                }
        }

        .tag-tab {
                flex-shrink: 0;
                font-size: 15px;
        }

        .search-box {
                flex: none;
                width: 100%;
                margin-bottom: 0;
                border-bottom: 1px solid #e4e8ee;

                &:focus-within {
                        flex-basis: auto;
                }
        }
}
</style>
