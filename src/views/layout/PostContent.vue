<template>
        <div class="postcount">
                <div class="count">
                        <!-- 文章详情 -->
                        <el-row :gutter="20">
                                <el-col :span="24">
                                        <div class="grid-content ep-bg-purple">
                                                <el-page-header @back="goHome" icon="" title="返回">
                                                        <template #content>
                                                                <router-link
                                                                        v-if="article"
                                                                        :to="`/class/${article.tagId}`"
                                                                        class="header-tag"
                                                                        title="查看该分类全部文章"
                                                                >
                                                                        {{ article.tag }}
                                                                </router-link>
                                                        </template>
                                                        <template v-if="article" #extra>
                                                                <div class="post-meta">
                                                                        <span>{{ article.date }}</span>
                                                                        <template v-if="wordCount > 0">
                                                                                <span class="meta-dot">·</span>
                                                                                <span>{{ wordCount }} 字</span>
                                                                                <span class="meta-dot">·</span>
                                                                                <span>约 {{ readMinutes }} 分钟</span>
                                                                        </template>
                                                                </div>
                                                        </template>
                                                </el-page-header>

                                                <!-- 平板 / 手机端长文目录：侧栏在窄屏会下移或隐藏，放在正文开头才用得上 -->
                                                <div v-if="showToc" class="toc-inline">
                                                        <button
                                                                type="button"
                                                                class="toc-toggle"
                                                                @click="inlineTocOpen = !inlineTocOpen"
                                                        >
                                                                <span class="toc-toggle-title">文章目录（{{ tocItems.length }} 节）</span>
                                                                <span class="toc-toggle-action">{{ inlineTocOpen ? '收起' : '展开' }}</span>
                                                        </button>
                                                        <div v-show="inlineTocOpen" class="toc-list">
                                                                <button
                                                                        v-for="item in tocItems"
                                                                        :key="item.id"
                                                                        type="button"
                                                                        class="toc-item-btn"
                                                                        :class="[`depth-${item.depth}`, { active: activeHeadingId === item.id }]"
                                                                        @click="scrollToHeading(item.id)"
                                                                >
                                                                        {{ item.text }}
                                                                </button>
                                                        </div>
                                                </div>

                                                <!-- 内容：正文没到之前先占位，避免闪上一篇的正文 -->
                                                <div v-if="loading" class="mt-4 article-loading">
                                                        正在翻页…
                                                </div>
                                                <div
                                                        v-else
                                                        class="mt-4 text-sm article-content"
                                                        v-html="postContent"
                                                        @click="onArticleClick"
                                                >
                                                </div>

                                                <!-- 正文底部：上一篇 / 下一篇 -->
                                                <nav v-if="!loading && article" class="post-nav" aria-label="上下篇导航">
                                                        <router-link
                                                                v-if="prevPost"
                                                                :to="`/post/${prevPost.id}`"
                                                                class="nav-card prev"
                                                        >
                                                                <div class="nav-thumb">
                                                                        <img :src="coverUrl(prevPost.cover)" :alt="prevPost.title" loading="lazy" />
                                                                </div>
                                                                <div class="nav-body">
                                                                        <div class="nav-top">
                                                                                <span class="nav-dir">
                                                                                        <svg class="nav-arrow" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                                                                <path d="M10 3.5L5.5 8 10 12.5" />
                                                                                        </svg>
                                                                                        上一篇
                                                                                </span>
                                                                                <span class="nav-meta">{{ prevPost.date }} · {{ prevPost.tag }}</span>
                                                                        </div>
                                                                        <div class="nav-title">{{ prevPost.title }}</div>
                                                                        <div class="nav-desc">{{ prevPost.content }}</div>
                                                                </div>
                                                        </router-link>
                                                        <div v-else class="nav-card prev disabled">
                                                                <div class="nav-empty-icon">✦</div>
                                                                <div class="nav-body">
                                                                        <div class="nav-top">
                                                                                <span class="nav-dir">上一篇</span>
                                                                        </div>
                                                                        <div class="nav-title">已是最新一篇</div>
                                                                        <div class="nav-desc">有新故事再继续往前写~</div>
                                                                </div>
                                                        </div>

                                                        <router-link
                                                                v-if="nextPost"
                                                                :to="`/post/${nextPost.id}`"
                                                                class="nav-card next"
                                                        >
                                                                <div class="nav-thumb">
                                                                        <img :src="coverUrl(nextPost.cover)" :alt="nextPost.title" loading="lazy" />
                                                                </div>
                                                                <div class="nav-body">
                                                                        <div class="nav-top">
                                                                                <span class="nav-dir">
                                                                                        下一篇
                                                                                        <svg class="nav-arrow" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                                                                <path d="M6 3.5L10.5 8 6 12.5" />
                                                                                        </svg>
                                                                                </span>
                                                                                <span class="nav-meta">{{ nextPost.tag }} · {{ nextPost.date }}</span>
                                                                        </div>
                                                                        <div class="nav-title">{{ nextPost.title }}</div>
                                                                        <div class="nav-desc">{{ nextPost.content }}</div>
                                                                </div>
                                                        </router-link>
                                                        <div v-else class="nav-card next disabled">
                                                                <div class="nav-empty-icon">✦</div>
                                                                <div class="nav-body">
                                                                        <div class="nav-top">
                                                                                <span class="nav-dir">下一篇</span>
                                                                        </div>
                                                                        <div class="nav-title">已是第一篇</div>
                                                                        <div class="nav-desc">建站最初的起点就在这里~</div>
                                                                </div>
                                                        </div>
                                                </nav>
                                        </div>
                                </el-col>
                        </el-row>

                        <!-- 手机端侧栏隐藏了，把推荐文章放到正文下方承接阅读 -->
                        <div v-if="!loading && article" class="mobile-recommend">
                                <Recommend />
                        </div>
                </div>

                <div class="sidebar">
                        <My>
                                <template v-if="showToc" #sticky-top>
                                        <div class="toc-sidebar">
                                                <div class="toc-header">
                                                        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                                                                <path d="M4 6h16M4 12h12M4 18h14" />
                                                        </svg>
                                                        <span>文章目录</span>
                                                </div>
                                                <div class="toc-list">
                                                        <button
                                                                v-for="item in tocItems"
                                                                :key="item.id"
                                                                type="button"
                                                                class="toc-item-btn"
                                                                :class="[`depth-${item.depth}`, { active: activeHeadingId === item.id }]"
                                                                @click="scrollToHeading(item.id)"
                                                        >
                                                                {{ item.text }}
                                                        </button>
                                                </div>
                                        </div>
                                </template>
                        </My>
                </div>

                <!-- 正文图片点击全屏放大预览 -->
                <Teleport to="body">
                        <transition name="lightbox-fade">
                                <div
                                        v-if="previewImgSrc"
                                        class="img-lightbox"
                                        role="dialog"
                                        aria-modal="true"
                                        aria-label="图片放大预览"
                                        @click="closePreview"
                                >
                                        <button
                                                type="button"
                                                class="lightbox-close"
                                                aria-label="关闭预览"
                                                @click.stop="closePreview"
                                        >
                                                ×
                                        </button>
                                        <img
                                                :src="previewImgSrc"
                                                :alt="previewImgAlt"
                                                class="lightbox-img"
                                                @click="closePreview"
                                        />
                                </div>
                        </transition>
                </Teleport>
        </div>
</template>

<script setup lang='ts'>
import My from '../../components/post/My.vue';
import Recommend from '../../components/post/Recommend.vue';
// 接收文章
import { useRoute, useRouter } from 'vue-router';
import { useListStore } from '../../stores';
import { loadPostBody } from '../../stores/postBody';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { setTitle } from '../../config';
import { coverUrl } from '../../utils/cover';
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

interface TocItem {
        id: string
        text: string
        level: number
        depth: number
}

function escapeHtml(str: string): string {
        return str
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
}

const md = new MarkdownIt()

// txt / 纯文本块保持原来的朴素 <pre> 样式；带代码语言标记的代码块才挂顶栏和一键复制
const defaultFence = md.renderer.rules.fence!
const PLAIN_FENCE_LANGS = new Set(['', 'txt', 'text', 'plaintext'])
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const rawCode = tokens[idx].content
        const info = tokens[idx].info.trim().split(/\s+/)[0]
        const langLabel = info.toLowerCase()
        if (PLAIN_FENCE_LANGS.has(langLabel)) {
                return defaultFence(tokens, idx, options, env, self)
        }
        const highlighted = hljs.getLanguage(info)
                ? hljs.highlight(rawCode, { language: info }).value
                : escapeHtml(rawCode)
        return (
                `<div class="code-block">` +
                `<div class="code-toolbar"><span class="code-lang">${escapeHtml(langLabel)}</span><button type="button" class="code-copy-btn" data-copy>复制</button></div>` +
                `<pre class="hljs"><code class="language-${escapeHtml(info)}">${highlighted}</code></pre>` +
                `</div>\n`
        )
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

// 解析 Markdown，顺便给 h2~h4 打锚点并抽目录（h1 是文章主标题，不进目录）
function extractTocAndRender(markdown: string): { html: string; toc: TocItem[] } {
        const tokens = md.parse(markdown, {})
        const raw: { id: string; text: string; level: number }[] = []

        for (let i = 0; i < tokens.length; i++) {
                const token = tokens[i]
                if (token.type !== 'heading_open') continue
                const level = Number(token.tag.slice(1))
                if (level < 2 || level > 4) continue

                const inline = tokens[i + 1]
                const text = inline?.children
                        ? inline.children
                                .filter((t) => t.type === 'text' || t.type === 'code_inline')
                                .map((t) => t.content)
                                .join('')
                                .trim()
                        : (inline?.content || '').trim()

                if (!text) continue
                const id = `toc-sec-${raw.length + 1}`
                token.attrSet('id', id)
                raw.push({ id, text, level })
        }

        // 按实际出现的标题层级归一化缩进（比如 h2 直接跳 h4 时只缩进一级）
        const uniqueLevels = [...new Set(raw.map((item) => item.level))].sort((a, b) => a - b)
        const toc: TocItem[] = raw.map((item) => ({
                ...item,
                depth: Math.max(0, uniqueLevels.indexOf(item.level)),
        }))

        return {
                html: md.renderer.render(tokens, md.options, {}),
                toc,
        }
}

function calcReadingStats(markdown: string): { total: number; minutes: number } {
        const cleaned = markdown
                .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
                .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
                .replace(/<[^>]+>/g, '')
        const cjk = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length
        const words = (cleaned.match(/[A-Za-z0-9_]+/g) || []).length
        const total = cjk + words
        const minutes = total > 0 ? Math.max(1, Math.round(total / 350)) : 0
        return { total, minutes }
}

const route = useRoute()
const router = useRouter()
const ListStore = useListStore()

const postContent = ref('')
const article = ref<ListItem>()
const loading = ref(true)
const wordCount = ref(0)
const readMinutes = ref(0)
const tocItems = ref<TocItem[]>([])
const activeHeadingId = ref('')
const inlineTocOpen = ref(true)
const previewImgSrc = ref('')
const previewImgAlt = ref('')

function closePreview() {
        previewImgSrc.value = ''
        previewImgAlt.value = ''
}

function onPreviewKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') closePreview()
}

watch(previewImgSrc, (src) => {
        if (src) {
                document.body.style.overflow = 'hidden'
                window.addEventListener('keydown', onPreviewKeydown)
        } else {
                document.body.style.overflow = ''
                window.removeEventListener('keydown', onPreviewKeydown)
        }
})

// 小标题不少于 3 个才算长文，随笔自动隐藏目录保持留白
const showToc = computed(() => !loading.value && tocItems.value.length >= 3)

// ListMap 按日期新 -> 旧排：前一个是更新的「上一篇」，后一个是更早的「下一篇」
const currentIndex = computed(() => {
        if (!article.value) return -1
        return ListStore.ListMap.findIndex((item) => item.id === article.value?.id)
})
const prevPost = computed(() =>
        currentIndex.value > 0 ? ListStore.ListMap[currentIndex.value - 1] : undefined
)
const nextPost = computed(() =>
        currentIndex.value >= 0 && currentIndex.value < ListStore.ListMap.length - 1
                ? ListStore.ListMap[currentIndex.value + 1]
                : undefined
)

async function reader() {
        closePreview()
        loading.value = true
        const post_id = parseInt(route.params.id as string)
        const found = ListStore.ListMap.find((item) => item.id === post_id)
        if (!found) {
                article.value = undefined
                wordCount.value = 0
                readMinutes.value = 0
                tocItems.value = []
                activeHeadingId.value = ''
                postContent.value = ` <div class="not-found">
        <h3>文章未找到</h3>
        <p>抱歉，您请求的文章不存在或已被删除</p>
      </div>`
                setTitle('文章未找到')
                loading.value = false
                return
        }

        article.value = found
        setTitle(found.title)
        const body = await loadPostBody(found.file)
        if (article.value?.id !== found.id) return

        const stats = calcReadingStats(body)
        wordCount.value = stats.total
        readMinutes.value = stats.minutes

        const rendered = extractTocAndRender(body)
        postContent.value = rendered.html
        tocItems.value = rendered.toc
        activeHeadingId.value = rendered.toc[0]?.id || ''
        inlineTocOpen.value = true
        loading.value = false

        await nextTick()
        updateActiveHeading()
}

function scrollToHeading(id: string) {
        const el = document.getElementById(id)
        if (!el) return
        activeHeadingId.value = id
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function updateActiveHeading() {
        if (tocItems.value.length < 3) return
        let current = tocItems.value[0].id
        for (const item of tocItems.value) {
                const el = document.getElementById(item.id)
                if (!el) continue
                if (el.getBoundingClientRect().top <= 105) {
                        current = item.id
                } else {
                        break
                }
        }
        activeHeadingId.value = current
}

const copyTimers = new Map<HTMLButtonElement, number>()

async function copyText(text: string): Promise<boolean> {
        if (navigator.clipboard && window.isSecureContext) {
                try {
                        await navigator.clipboard.writeText(text)
                        return true
                } catch {
                        // 回退到 execCommand
                }
        }
        const ta = document.createElement('textarea')
        ta.value = text
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        let ok = false
        try {
                ok = document.execCommand('copy')
        } finally {
                document.body.removeChild(ta)
        }
        return ok
}

async function onArticleClick(e: MouseEvent) {
        const target = e.target as HTMLElement | null

        const img = target?.closest('img') as HTMLImageElement | null
        if (img && img.src) {
                previewImgSrc.value = img.currentSrc || img.src
                previewImgAlt.value = img.alt || ''
                return
        }

        const btn = target?.closest('button[data-copy]') as HTMLButtonElement | null
        if (!btn) return
        const codeEl = btn.closest('.code-block')?.querySelector('pre code')
        const text = codeEl?.textContent ?? ''
        if (!text) return

        const ok = await copyText(text)
        const prevTimer = copyTimers.get(btn)
        if (prevTimer) window.clearTimeout(prevTimer)

        btn.textContent = ok ? '已复制' : '复制失败'
        btn.classList.toggle('copied', ok)
        const timer = window.setTimeout(() => {
                btn.textContent = '复制'
                btn.classList.remove('copied')
                copyTimers.delete(btn)
        }, 1800)
        copyTimers.set(btn, timer)
}

onMounted(() => {
        reader()
        window.addEventListener('scroll', updateActiveHeading, { passive: true })
})

onBeforeUnmount(() => {
        window.removeEventListener('scroll', updateActiveHeading)
        window.removeEventListener('keydown', onPreviewKeydown)
        if (previewImgSrc.value) document.body.style.overflow = ''
        for (const timer of copyTimers.values()) window.clearTimeout(timer)
        copyTimers.clear()
})

watch(() => route.params.id, reader)

const goHome = () => {
        router.push('/')
}
</script>

<style lang="less" scoped>
//文章列表展示布局
.postcount {
        display: flex;

        .count {
                flex: 0 0 70%;
                min-width: 0;

                :deep(.el-page-header__header) {
                        flex-wrap: wrap;
                        row-gap: 6px;
                }

                .header-tag {
                        display: inline-flex;
                        align-items: center;
                        padding: 3px 12px;
                        border-radius: 999px;
                        font-size: 14px;
                        font-weight: 600;
                        color: #409eff;
                        background-color: #409eff14;
                        transition: background-color 0.2s, color 0.2s;

                        &:hover {
                                background-color: #409eff26;
                                color: #2b7fd4;
                        }
                }

                .post-meta {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        font-size: 13px;
                        color: #909399;
                        white-space: nowrap;

                        .meta-dot {
                                color: #c0c4cc;
                        }
                }

                // 窄屏内联目录（桌面端由右侧吸顶目录接管）
                .toc-inline {
                        display: none;
                        margin-top: 16px;
                        padding: 10px 14px;
                        border-radius: 8px;
                        background-color: #f8fafc;
                        border: 1px solid #ebeef5;

                        .toc-toggle {
                                width: 100%;
                                display: flex;
                                align-items: center;
                                justify-content: space-between;
                                padding: 2px 0;
                                border: none;
                                background: transparent;
                                cursor: pointer;
                                font-size: 14px;
                                font-weight: 600;
                                color: #303133;

                                .toc-toggle-action {
                                        font-size: 12px;
                                        font-weight: 400;
                                        color: #409eff;
                                }
                        }

                        .toc-list {
                                margin-top: 8px;
                                padding-top: 8px;
                                border-top: 1px dashed #e4e7ed;
                        }
                }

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
                        padding: 16px 20px;
                        margin-top: 20px;
                        line-height: 1.8;
                        color: #333;
                        font-size: 18px;
                        border: 1px solid #eaeaea;
                        border-radius: 6px;

                        h2,
                        h3,
                        h4 {
                                scroll-margin-top: 72px;
                        }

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
                                font-size: 1.3rem;
                                margin: 1.6rem 0 0.8rem;
                                padding-bottom: 0.3rem;
                                color: #2c3e50;
                                font-weight: 600;
                        }

                        h4 {
                                font-size: 1.18rem;
                                margin: 1.5rem 0 0.8rem;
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

                        .code-block {
                                margin: 1.5rem 0;
                                border: 1px solid #eaeaea;
                                border-radius: 8px;
                                overflow: hidden;
                                background-color: #f8f9fb;

                                .code-toolbar {
                                        display: flex;
                                        align-items: center;
                                        justify-content: space-between;
                                        padding: 6px 12px;
                                        background-color: #f1f3f7;
                                        border-bottom: 1px solid #eaeaea;
                                        line-height: 1.2;
                                }

                                .code-lang {
                                        font-family: 'Fira Code', 'Source Code Pro', monospace;
                                        font-size: 12px;
                                        color: #8a939e;
                                        user-select: none;
                                }

                                .code-copy-btn {
                                        padding: 2px 10px;
                                        font-size: 12px;
                                        line-height: 1.5;
                                        color: #555;
                                        background-color: #fff;
                                        border: 1px solid #dcdfe6;
                                        border-radius: 4px;
                                        cursor: pointer;
                                        pointer-events: auto;
                                        transition: color 0.2s, border-color 0.2s, background-color 0.2s;

                                        &:hover {
                                                color: #409eff;
                                                border-color: #c6e2ff;
                                                background-color: #ecf5ff;
                                        }

                                        &.copied {
                                                color: #67c23a;
                                                border-color: #c2e7b0;
                                                background-color: #f0f9eb;
                                        }
                                }

                                pre {
                                        margin: 0;
                                        border: none;
                                        border-radius: 0;
                                        background-color: transparent;
                                        padding: 1rem 1.2rem;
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
                                cursor: zoom-in;
                                transition: box-shadow 0.2s ease;

                                &:hover {
                                        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
                                }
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
                                        white-space: nowrap;
                                }

                                th {
                                        background-color: #f7f8fa;
                                        font-weight: 600;
                                        color: #2c3e50;
                                }
                        }

                        strong {
                                font-weight: 600;
                        }
                }

                // 上一篇 / 下一篇（左右封面书挡对称卡片）
                .post-nav {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 16px;
                        margin-top: 24px;

                        .nav-card {
                                display: flex;
                                align-items: center;
                                gap: 14px;
                                padding: 14px;
                                border-radius: 12px;
                                border: 1px solid #ebeef5;
                                background: linear-gradient(180deg, #ffffff 0%, #f9fbfe 100%);
                                box-shadow: 0 2px 10px rgba(31, 45, 61, 0.03);
                                color: inherit;
                                overflow: hidden;
                                transition:
                                        transform 0.25s cubic-bezier(0.22, 0.61, 0.36, 1),
                                        border-color 0.25s ease,
                                        box-shadow 0.25s ease,
                                        background 0.25s ease;

                                &.next {
                                        flex-direction: row-reverse;
                                        text-align: right;

                                        .nav-top {
                                                flex-direction: row-reverse;
                                        }
                                }

                                &:not(.disabled):hover {
                                        transform: translateY(-2px);
                                        border-color: #b8daff;
                                        background: linear-gradient(135deg, #f2f8ff 0%, #ffffff 68%);
                                        box-shadow: 0 10px 24px rgba(64, 158, 255, 0.12);

                                        .nav-title {
                                                color: #409eff;
                                        }

                                        .nav-dir {
                                                background-color: #409eff;
                                                color: #fff;
                                        }

                                        .nav-thumb img {
                                                transform: scale(1.07);
                                        }

                                        &.prev .nav-arrow {
                                                transform: translateX(-2px);
                                        }

                                        &.next .nav-arrow {
                                                transform: translateX(2px);
                                        }
                                }

                                &.disabled {
                                        background: #fafbfc;
                                        box-shadow: none;
                                        opacity: 0.72;
                                        cursor: default;

                                        .nav-dir {
                                                color: #909399;
                                                background-color: #f0f2f5;
                                        }
                                }

                                .nav-thumb {
                                        width: 106px;
                                        height: 70px;
                                        border-radius: 8px;
                                        overflow: hidden;
                                        flex-shrink: 0;
                                        background-color: #f2f4f8;
                                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

                                        img {
                                                width: 100%;
                                                height: 100%;
                                                object-fit: cover;
                                                display: block;
                                                transition: transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1);
                                        }
                                }

                                .nav-empty-icon {
                                        width: 58px;
                                        height: 58px;
                                        border-radius: 10px;
                                        background-color: #f2f4f8;
                                        color: #c0c7d1;
                                        font-size: 18px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        flex-shrink: 0;
                                }

                                .nav-body {
                                        flex: 1;
                                        min-width: 0;
                                        display: flex;
                                        flex-direction: column;
                                        gap: 5px;
                                }

                                .nav-top {
                                        display: flex;
                                        align-items: center;
                                        justify-content: space-between;
                                        gap: 8px;
                                }

                                .nav-dir {
                                        display: inline-flex;
                                        align-items: center;
                                        gap: 3px;
                                        padding: 2px 9px;
                                        border-radius: 999px;
                                        font-size: 12px;
                                        font-weight: 600;
                                        color: #409eff;
                                        background-color: #409eff14;
                                        flex-shrink: 0;
                                        transition: background-color 0.22s, color 0.22s;

                                        .nav-arrow {
                                                transition: transform 0.22s ease;
                                        }
                                }

                                .nav-meta {
                                        font-size: 12px;
                                        color: #9aa3af;
                                        white-space: nowrap;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                }

                                .nav-title {
                                        max-width: 100%;
                                        font-family: "阿里巴巴普惠体 Light";
                                        font-size: 16px;
                                        font-weight: 700;
                                        line-height: 1.35;
                                        color: #1f2937;
                                        white-space: nowrap;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                        transition: color 0.2s;
                                }

                                .nav-desc {
                                        font-size: 12.5px;
                                        line-height: 1.4;
                                        color: #8c95a2;
                                        white-space: nowrap;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                }
                        }
                }

                .mobile-recommend {
                        display: none;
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
                flex: 0 0 30%;
                min-width: 0;
                display: flex;
                flex-direction: column;
        }

        .sidebar > * {
                width: 100%;
                flex: 1;
        }
}

// 桌面吸顶目录卡片（与 Recommend.vue 视觉一致）
.toc-sidebar {
        border-radius: 10px;
        background-color: #fff;
        padding: 18px 20px;

        .toc-header {
                display: flex;
                align-items: center;
                gap: 6px;
                font-weight: 700;
                margin-bottom: 12px;
                color: #303133;
        }

        .toc-list {
                max-height: 260px;
                overflow-y: auto;
                padding-right: 4px;

                &::-webkit-scrollbar {
                        width: 4px;
                }

                &::-webkit-scrollbar-thumb {
                        background-color: #e4e7ed;
                        border-radius: 2px;
                }
        }
}

// 目录列表通用条目样式（桌面侧栏 & 窄屏内联共用）
.toc-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
}

.toc-item-btn {
        display: block;
        width: 100%;
        text-align: left;
        padding: 6px 10px;
        border: none;
        border-left: 2px solid transparent;
        border-radius: 0 6px 6px 0;
        background: transparent;
        color: #606266;
        font-size: 13.5px;
        line-height: 1.45;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: color 0.18s, background-color 0.18s, border-color 0.18s;

        &.depth-1 {
                padding-left: 22px;
                font-size: 13px;
        }

        &.depth-2 {
                padding-left: 34px;
                font-size: 12.5px;
        }

        &:hover {
                color: #409eff;
                background-color: #f5f7fa;
        }

        &.active {
                color: #409eff;
                font-weight: 600;
                border-left-color: #409eff;
                background-color: #409eff12;
        }
}

// 平板：侧边栏挪到正文下面，目录改用正文顶部的折叠卡片
@media (max-width: 1024px) {
        .postcount {
                flex-direction: column;

                .count,
                .sidebar {
                        flex: 0 0 100%;
                }

                .count .toc-inline {
                        display: block;
                }

                .sidebar {
                        display: block;
                }

                .sidebar > * {
                        flex: none;
                }
        }

        .toc-sidebar {
                display: none;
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
                                        padding: 6px 4px;
                                        margin-left: -4px;
                                }
                        }

                        .post-meta {
                                font-size: 12px;
                        }

                        .toc-inline {
                                margin-top: 8px;
                                margin-bottom: 10px;
                        }

                        :deep(.article-content) {
                                padding: 10px 8px;
                                margin-top: 0px;

                                h1 {
                                        font-size: 1.45rem;
                                }

                                h2 {
                                        font-size: 1.25rem;
                                }

                                h3 {
                                        font-size: 1.15rem;
                                }

                                h4 {
                                        font-size: 1.08rem;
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

                                .code-block,
                                pre {
                                        margin: 1rem 0;
                                }
                        }

                        .post-nav {
                                grid-template-columns: 1fr;
                                gap: 10px;
                                margin-top: 16px;

                                .nav-card {
                                        padding: 12px;

                                        .nav-thumb {
                                                width: 92px;
                                                height: 62px;
                                        }

                                        &.next {
                                                flex-direction: row;
                                                text-align: left;

                                                .nav-top {
                                                        flex-direction: row;
                                                }
                                        }
                                }
                        }

                        .mobile-recommend {
                                display: block;
                                padding: 0 8px 20px;
                        }

                        .grid-content {
                                padding: 12px 10px;
                        }
                }

                .sidebar {
                        display: none;
                }
        }
}
</style>

<style lang="less">
.img-lightbox {
        position: fixed;
        inset: 0;
        z-index: 100000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background-color: rgba(15, 23, 42, 0.82);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        cursor: zoom-out;

        .lightbox-img {
                max-width: min(94vw, 1280px);
                max-height: 90vh;
                object-fit: contain;
                border-radius: 8px;
                box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
                user-select: none;
        }

        .lightbox-close {
                position: fixed;
                top: 18px;
                right: 20px;
                width: 38px;
                height: 38px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background-color: rgba(255, 255, 255, 0.16);
                color: #fff;
                font-size: 24px;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s ease, transform 0.2s ease;

                &:hover {
                        background-color: rgba(255, 255, 255, 0.28);
                        transform: scale(1.06);
                }
        }
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
        transition: opacity 0.2s ease;

        .lightbox-img {
                transition: transform 0.22s cubic-bezier(0.22, 0.61, 0.36, 1);
        }
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
        opacity: 0;

        .lightbox-img {
                transform: scale(0.95);
        }
}
</style>
