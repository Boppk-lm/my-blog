<template>
        <div class="my">
                <el-row>
                        <!-- 站主 -->
                        <el-col :xs="24" :md="22">
                                <div class="grid-content ep-bg-purple">
                                        <div class="users">
                                                <div class="cover">
                                                        <!-- 头像+呼吸灯效果 -->
                                                        <div class="avatar-wrapper">
                                                                <span class="breath-ring"></span>
                                                                <!-- <el-avatar :size="80" :src="nameAvatar" class="name" /> -->
                                                                <img :src="nameAvatar" class="name avatar-img"
                                                                        loading="lazy" />
                                                        </div>

                                                </div>

                                                <div class="user">
                                                        <span style="font-size: 24px; font-weight: 700;">{{ name
                                                                }}</span>
                                                        <span>{{ individuality }}</span>
                                                        <div class="count">
                                                                <div>
                                                                        <div class="title">
                                                                                文章
                                                                        </div>
                                                                        <div class="number">
                                                                                {{ listLength }}
                                                                        </div>
                                                                </div>
                                                                <div>
                                                                        <div class="title">
                                                                                分类
                                                                        </div>
                                                                        <div class="number">
                                                                                {{ tagLength }}
                                                                        </div>
                                                                </div>
                                                                <div>
                                                                        <div class="title">
                                                                                建站
                                                                        </div>
                                                                        <div class="number">
                                                                                {{ siteDay }}
                                                                        </div>
                                                                </div>
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </el-col>
                        <!-- 公告栏 -->
                        <el-col :xs="24" :md="22">
                                <div class="grid-content ep-bg-purple" style=" min-height: 150px;">
                                        <div class="noticeboard">
                                                <div class="title">
                                                        <el-icon size="22">
                                                                <SvgIcon iconName="icon-tongzhi"></SvgIcon>
                                                        </el-icon>
                                                        <span>公告栏</span>
                                                </div>
                                                <div class="content">
                                                        {{ affiche }}
                                                </div>
                                        </div>
                                </div>
                        </el-col>
                        <!-- 微信二维码 -->
                        <el-col :xs="24" :md="22">
                                <div class="grid-content ep-bg-purple" style=" min-height: 120px;">
                                        <div class="weixin">
                                                <div class="QR"></div>
                                                <div class="search">
                                                        <div class="top">
                                                                <img src="../../assets/weixin.webp" alt="">
                                                                <span>微信搜一搜</span>
                                                        </div>
                                                        <div class="bottom">
                                                                <span>
                                                                        <el-icon :size="18" color="#fff">

                                                                                <Search />
                                                                        </el-icon>
                                                                </span>
                                                                <span>{{ name }}</span>
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </el-col>
                </el-row>
                <!-- 推荐文章：跟随页面自然上下滚动，不吸顶固定 -->
                <el-row class="recommend-row">
                        <el-col :xs="24" :md="22">
                                <Recommend />
                        </el-col>
                </el-row>
                <!-- 仅长文目录等阅读辅助插槽在桌面端吸顶 -->
                <div v-if="$slots['sticky-top']" class="sidebar-sticky">
                        <el-row>
                                <el-col :xs="24" :md="22">
                                        <slot name="sticky-top" />
                                </el-col>
                        </el-row>
                </div>
        </div>
</template>

<script setup lang='ts'>
import nameAvatar from '@/assets/name.webp'
import Recommend from './Recommend.vue'
//用pinia控制My部分
import { useMyStore, useListStore } from '../../stores';
import { storeToRefs } from 'pinia'
import { siteDays } from '../../config'
const MyStore = useMyStore()
const listStore = useListStore()
const { listLength, tagLength } = storeToRefs(listStore)
const { name, individuality, affiche } = storeToRefs(MyStore)
// 建站天数：建站日在 config.ts 里改
const siteDay = siteDays()
</script>

<style lang="less" scoped>
/* 呼吸灯动画 */
@keyframes breath {

        0%,
        100% {
                transform: translate(-50%, -50%) scale(1);
                opacity: 0.4;
        }

        50% {
                transform: translate(-50%, -50%) scale(1.5);
                opacity: 0;
        }
}

.my {
        width: 30%;

        .el-row {
                margin-left: 20px;
        }

        .el-col {

                margin-bottom: 20px;
        }

        .grid-content {
                overflow: hidden;
                border-radius: 10px;
                min-height: 360px;
                background-color: #fff;
        }

        //我的信息
        .users {

                //封面头像
                .cover {
                        position: relative;
                        height: 150px;

                        background-image: url('../../assets/blog_meme.webp');
                        background-size: 90%;
                        //   background-size: cover;       /* 图片覆盖整个区域 */
                        background-position: center;
                        /* 图片居中 */
                        background-repeat: no-repeat;

                        /* 禁止重复 */
                        .avatar-wrapper {
                                position: absolute;
                                top: 100px;
                                left: 50%;
                                transform: translateX(-50%);
                                width: 80px;
                                height: 80px;
                                z-index: 1;


                                .breath-ring {
                                        position: absolute;
                                        top: 50%;
                                        left: 50%;
                                        width: 100%;
                                        height: 100%;
                                        transform: translate(-50%, -50%);
                                        border-radius: 50%;
                                        background: rgba(255, 247, 0, 0.9); // 清爽科技蓝
                                        filter: blur(8px);
                                        animation: breath 2.4s ease-in-out infinite;
                                        z-index: 0;
                                }

                                .name {
                                        position: relative;
                                        width: 80px;
                                        height: 80px;
                                        border-radius: 50%;
                                        object-fit: cover;
                                        z-index: 2;
                                }





                        }

                }

                .user {
                        margin-top: 20px;
                        padding: 20px;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;

                        .count {
                                pointer-events: none;
                                font-size: 18px;
                                margin-top: 10px;
                                width: 100%;
                                display: flex;
                                justify-content: space-around;
                                text-align: center;

                                // 「475天」里的「天」：跟着数字缩放，别喧宾夺主
                                .unit {
                                        font-size: 0.66em;
                                        margin-left: 2px;
                                        opacity: 0.65;
                                }
                        }
                }
        }

        //公告栏
        .noticeboard {
                padding: 20px;
                pointer-events: none;

                .title {

                        display: flex;
                        align-items: center;
                        font-weight: 700;

                        span {
                                margin-left: 5px; // 让文字和头像之间留一点间距
                        }
                }

                .content {
                        font-size: 15px;
                        margin-top: 10px;
                }
        }

        //微信
        .weixin {
                display: flex;
                padding: 20px;

                .QR {
                        margin-left: 15px;
                        width: 80px;
                        height: 80px;
                        background-image: url(../../assets/QR.webp);
                        background-size: cover;
                        /* 图片覆盖整个区域 */
                        background-position: center;
                        /* 图片居中 */
                        background-repeat: no-repeat;
                        /* 禁止重复 */
                }

                .search {
                        margin-left: 30px;
                        height: 80px;

                        .top {
                                margin-top: -5px;
                                display: flex;
                                align-items: center;

                                img {
                                        width: 40px;
                                        height: 40px;
                                }

                                span {
                                        font-family: "YouYuan";
                                        margin-left: 10px;
                                        font-size: 24px;
                                        font-weight: 600;
                                }
                        }

                        .bottom {
                                margin-top: 5px;
                                width: 100%;
                                height: 40px;
                                display: flex;
                                align-items: center;
                                border-radius: 4px;
                                background-color: #07c160;
                                color: #fff;

                                span {
                                        display: inline-flex;
                                        align-items: center;
                                        line-height: 1;
                                        margin-left: 10px;
                                        font-size: 18px;
                                }
                        }
                }
        }
        .sidebar-sticky {
                position: sticky;
                top: 20px;
        }
}

@media (max-width: 1024px) {
        .my .sidebar-sticky {
                position: static;
        }
}

@media (max-width: 768px) {
        .my {
                width: 100%;
                margin: 0px;

                .recommend-row,
                .sidebar-sticky {
                        display: none;
                }

                .el-row {
                        margin-left: 0;
                        margin-right: 0;
                }

                .el-col {
                        padding-left: 8px;
                        padding-right: 8px;
                }

                .grid-content {
                        min-height: auto;
                }

                // 用户信息
                .users {
                        .user {
                                margin-top: 12px;
                                padding: 12px;

                                span:first-child {
                                        font-size: 18px; // 用户名
                                }

                                span:last-child {
                                        font-size: 13px; // 个性签名
                                }

                                .count {
                                        font-size: 14px;
                                        margin-top: 8px;
                                }
                        }
                }

                // 公告栏
                .noticeboard {
                        padding: 14px;
                        .title {
                                font-size: 15px;
                        }

                        .content {
                                font-size: 14px;
                        }
                }

                // 微信模块
                .weixin {
                        display: flex;
                        padding: 14px;
                        .search {
                            
                                .top span {
                                        font-size: 16px;
                                }

                                .bottom span {
                                        font-size: 14px;
                                }
                        }
                }
        }
}
</style>