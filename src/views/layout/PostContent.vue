<template>
        <div class="postcount">
                <div class="count">
                        <!-- 文章详情 -->
                        <el-row :gutter="20">
                                <el-col :span="24">
                                        <div class="grid-content ep-bg-purple">
                                                <el-page-header @back="goBack" icon="" title="返回">
                                                        <template #content>
                                                                <span class="text-large font-600 mr-3"> {{ tag }}
                                                                </span>
                                                        </template>

                                                </el-page-header>
                                                <!-- 内容：正文没到之前先占位，避免闪上一篇的正文 -->
                                                <div v-if="loading" class="mt-4 article-loading">
                                                        正在翻页…
                                                </div>
                                                <div v-else class="mt-4 text-sm article-content"
                                                        v-html="postContent">
                                                </div>
                                        </div>
                                </el-col>
                        </el-row>
                </div>
                <div class="sidebar">
                        <My></My>
                </div>

        </div>
</template>

<script setup lang='ts'>
import My from '../../components/post/My.vue';
// 接收文章
import { useRoute, useRouter } from 'vue-router';
import { useListStore } from '../../stores';
import { loadPostBody } from '../../stores/postBody';
import { onMounted, ref, watch } from 'vue';
import { setTitle } from '../../config';
import type { ListItem } from '../../stores/ListStore';
//引入 Markdown 渲染器
import MarkdownIt from 'markdown-it'
// 代码高亮：只注册实际用得到的语言，避免把整个 highlight.js 打进来
import hljs from 'highlight.js/lib/core'
import xml from 'highlight.js/lib/languages/xml'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import less from 'highlight.js/lib/languages/less'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import 'highlight.js/styles/github.css'

hljs.registerLanguage('xml', xml)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('css', css)
hljs.registerLanguage('less', less)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('json', json)
// html / vue 借用 xml 的语法
hljs.registerAliases(['html', 'vue'], { languageName: 'xml' })
const md = new MarkdownIt()
// 默认的 fence 规则不会加 .hljs 类，这里接管一下
const defaultFence = md.renderer.rules.fence!
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const info = tokens[idx].info.trim().split(/\s+/)[0]
        if (info && hljs.getLanguage(info)) {
                const code = hljs.highlight(tokens[idx].content, { language: info }).value
                return `<pre class="hljs"><code class="language-${info}">${code}</code></pre>\n`
        }
        return defaultFence(tokens, idx, options, env, self)
}

// 正文里的站外链接：新窗口打开，别把读者带离站点
const defaultLinkOpen = md.renderer.rules.link_open
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href') || ''
        if (/^https?:\/\//i.test(href)) {
                tokens[idx].attrSet('target', '_blank')
                tokens[idx].attrSet('rel', 'noopener noreferrer')
        }
        if (defaultLinkOpen) return defaultLinkOpen(tokens, idx, options, env, self)
        return self.renderToken(tokens, idx, options)
}
const route = useRoute()
const router = useRouter()
const ListStore = useListStore()
const postContent = ref(''); // 存储文章内容 HTML
const tag = ref('')
const article = ref<ListItem>(); // 存储整篇文章对象
const loading = ref(true); // 正文还没到，先显示占位，避免闪上一篇的内容
async function reader() {
        loading.value = true
        // 获取文章的id
        const post_id = parseInt(route.params.id as string)
        const found = ListStore.ListMap.find(item => item.id === post_id)
        if (!found) {
                article.value = undefined
                postContent.value = ` <div class="not-found">
        <h3>文章未找到</h3>
        <p>抱歉，您请求的文章不存在或已被删除</p>
      </div>`
                tag.value = ''
                setTitle('文章未找到')
                loading.value = false
                return
        }

        article.value = found
        tag.value = found.tag
        // 标题用索引里的就够了，不用等正文下载完
        setTitle(found.title)
        // 正文按需下载：只有打开这篇文章时，才加载它对应的 md
        const body = await loadPostBody(found.file)
        // 快速切换文章时，丢弃已经过期的结果（loading 交给新那一次去关）
        if (article.value?.id !== found.id) return
        postContent.value = md.render(body)
        loading.value = false
}
onMounted(() => {
        reader()
})
watch(
   ()=>route.params.id,reader
)
const goBack = () => {
        if (window.history.length > 1 && window.history.state?.back) {
                router.back()
        } else {
                router.push('/')
        }
}
</script>

<style lang="less" scoped>
//文章列表展示布局
.postcount {
        display: flex;

        .count {
                flex: 0 0 70%; // 🔥 真正控制宽度
                min-width: 0; // 防止溢出

                // 正文加载占位：给个最小高度，切文章时页面不跳
                .article-loading {
                        min-height: 320px;
                        padding: 60px 0;
                        text-align: center;
                        color: #999;
                        font-size: 14px;
                        letter-spacing: 1px;
                }

                // 文章内容样式
                :deep(.article-content) {
                        padding: 10px;
                        margin-top: 20px;
                        line-height: 1.8;
                        color: #333;
                        font-size: 18px;
                        border: 1px solid #eaeaea;

                        h1 {
                                font-size: 1.9rem;
                                margin: 0 0 1.4rem;
                                padding-bottom: 0.6rem;
                                border-bottom: 1px solid #eaeaea;
                                color: #2c3e50;
                                font-weight: 700;
                                line-height: 1.35;
                        }

                        h2 {
                                font-size: 1.45rem;
                                margin: 2rem 0 1rem;
                                padding-bottom: 0.4rem;
                                border-bottom: 1px solid #f0f0f0;
                                color: #2c3e50;
                                font-weight: 600;
                                line-height: 1.4;
                        }

                        h3 {
                                font-size: 1.8rem;
                                padding-bottom: 0.5rem;
                                color: #2c3e50;
                                font-weight: 600;
                        }

                        h4 {
                                font-size: 1.5rem;
                                margin: 2rem 0 1.2rem;
                                color: #34495e;
                                font-weight: 600;
                        }

                        p {
                                margin: 1.2rem 0;
                                font-size: 1.1rem;
                                color: #444;
                        }

                        ul,
                        ol {
                                margin: 1.2rem 0;
                                padding-left: 2rem;

                                li {
                                        margin: 0.7rem 0;
                                        line-height: 1.6;
                                }

                                ul,
                                ol {
                                        margin-top: 0.5rem;
                                        margin-bottom: 0.5rem;
                                }
                        }

                        blockquote {
                                background-color: #f9f9f9;
                                border-left: 4px solid #42b983;
                                padding: 1rem 1.5rem;
                                margin: 1.5rem 0;
                                border-radius: 0 4px 4px 0;
                                color: #555;

                                p {
                                        margin: 0.5rem 0;
                                }
                        }

                        pre {
                                background-color: #f8f8f8;
                                border-radius: 6px;
                                padding: 1.2rem;
                                margin: 1.5rem 0;
                                overflow: auto;
                                border: 1px solid #eaeaea;

                                code {
                                        font-family: 'Fira Code', 'Source Code Pro', monospace;
                                        font-size: 0.95rem;
                                        line-height: 1.5;
                                        color: #333;
                                }
                        }

                        .hljs {
                                background: transparent;
                                padding: 0;
                        }

                        :not(pre) > code {
                                background-color: #f3f4f6;
                                color: #c7254e;
                                padding: 2px 6px;
                                border-radius: 4px;
                                font-size: 0.9em;
                                font-family: 'Fira Code', 'Source Code Pro', monospace;
                        }

                        hr {
                                border: none;
                                border-top: 1px solid #eaeaea;
                                margin: 1.8rem 0;
                        }

                        img {
                                max-width: 100%;
                                height: auto;
                                display: block;
                                margin: 1.2rem auto;
                                border-radius: 6px;
                        }

                        a {
                                color: #3498db;
                                text-decoration: none;
                                transition: color 0.2s;

                                &:hover {
                                        color: #2980b9;
                                        text-decoration: underline;
                                }
                        }

                        // 表格：宽了就自己横向滑动，不能被外层 overflow 裁掉
                        table {
                                display: block;
                                width: 100%;
                                max-width: 100%;
                                overflow-x: auto;
                                margin: 1.5rem 0;
                                border-collapse: collapse;
                                font-size: 0.95rem;
                                -webkit-overflow-scrolling: touch;

                                th,
                                td {
                                        padding: 8px 12px;
                                        border: 1px solid #eaeaea;
                                        white-space: nowrap; // 中文不被压成竖排，靠滑动看全
                                }

                                th {
                                        background-color: #f7f8fa;
                                        font-weight: 600;
                                        color: #2c3e50;
                                }
                        }

                        strong {
                                // color: #e74c3c;
                                font-weight: 600;
                        }
                }

                .el-col {
                        margin-bottom: 20px;
                }

                .grid-content {
                        padding: 30px;
                        border-radius: 10px;
                        min-height: 320px;
                        background-color: #fff;

                }
        }

        .sidebar {
                flex: 0 0 30%; // 🔥 真正控制宽度
                min-width: 0;
                display: flex;
                flex-direction: column;
        }

        .sidebar>* {
                width: 100%; // 🔥 强制 My 铺满
                flex: 1;
        }
}

// 平板：侧边栏挪到正文下面，别让正文只剩 70% 宽
@media (max-width: 1024px) {
        .postcount {
                flex-direction: column;

                .count,
                .sidebar {
                        flex: 0 0 100%;
                }

                .sidebar {
                        display: block;
                }

                .sidebar>* {
                        flex: none;
                }
        }
}

@media (max-width: 768px) {
        .postcount {
                overflow-x: hidden;
                flex-direction: column;

                .count {
                        flex: 0 0 100%;

                        // 手机端保留返回入口，只是压紧一点
                        :deep(.el-page-header) {
                                margin-bottom: 10px;

                                .el-page-header__left {
                                        padding: 8px 4px;
                                        margin-left: -4px;
                                }
                        }

                        :deep(.article-content) {
                                padding: 5px;
                                margin-top: 0px;

                                h1 {
                                        font-size: 1.45rem;
                                }

                                h2 {
                                        font-size: 1.25rem;
                                }

                                h3 {
                                        font-size: 1.2rem;
                                }

                                h4 {
                                        font-size: 1.2rem;
                                }

                                p {
                                        font-size: 1rem;
                                }

                                // 列表跟着段落走，别比正文大一号
                                ul,
                                ol {
                                        li {
                                                font-size: 1rem;
                                        }
                                }

                                pre {
                                        margin: 1rem 0;
                                }
                        }


                        .grid-content {
                                padding: 5px;
                        }
                }

                .sidebar {
                        display: none;
                }
        }

}
</style>