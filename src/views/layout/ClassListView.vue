<template>
        <div class="postlist">
                <div class="post">
                        <!-- 文章列表 -->
                        <el-row v-if="displayList.length" :gutter="20">
                                <el-col v-for="item in displayList" :key="item.id" :xs="24" :sm="12" :md="8">
                                        <div class="grid-content ep-bg-purple">
                                                <List :ListMap="item" />
                                        </div>
                                </el-col>
                        </el-row>

                        <!-- 空分类兜底 -->
                        <div v-else class="empty-state">
                                <div class="empty-text">这个分类下还没有文章~</div>
                                <router-link to="/" class="reset-btn">回到首页</router-link>
                        </div>

                        <!-- 下拉线 -->
                        <template v-if="ClassList.length">
                                <div v-if="showExpand" class="expand-line" @click="expand">
                                        <span>{{ '再来一些吧' }}</span>
                                        <i v-if="!expanded" class="arrow"></i>
                                </div>
                                <div v-else class="expand-line" style="pointer-events: none;">
                                        <span>{{ '就这么多了~' }}</span>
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
import { computed, ref, watch } from 'vue';
import List from '../../components/post/List.vue';
import My from '../../components/post/My.vue';
//获取分类文章列表
import { useListStore } from '../../stores';
import { useRoute } from 'vue-router';
import { setTitle } from '../../config';

const ListStore = useListStore()
const route = useRoute()

// 用 computed 而不是直接取值：同一个组件内换分类时，列表要跟着变
const tagId = computed(() => parseInt(route.params.id as string))
const ClassList = computed(() => {
        return ListStore.ListMap.filter(item => item.tagId === tagId.value)
})

// 文章超3行隐藏
const LIMIT = 9
// 控制展开（切换分类时重置回未展开状态）
const expanded = ref(false)
watch(tagId, () => {
        expanded.value = false
})

// 标签页标题跟着分类名走
watch(ClassList, (list) => {
        setTitle(list[0]?.tag || '分类')
}, { immediate: true })

// 展示列表
const displayList = computed(() => {
        if (expanded.value) {
                return ClassList.value
        }
        return ClassList.value.slice(0, LIMIT)
})

// 控制显示下拉线
const showExpand = computed(() => {
        return !expanded.value && ClassList.value.length > LIMIT
})

const expand = () => {
        expanded.value = true
}
</script>

<style lang="less" scoped>
// 统一封装css
@import '@/less/post_layout.less';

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
                display: inline-block;
                padding: 6px 16px;
                border: 1px solid #b3d8ff;
                border-radius: 999px;
                background-color: #ecf5ff;
                color: #409eff;
                font-size: 13px;
                transition: background-color 0.2s, color 0.2s;

                &:hover {
                        background-color: #409eff;
                        border-color: #409eff;
                        color: #fff;
                }
        }
}
</style>
