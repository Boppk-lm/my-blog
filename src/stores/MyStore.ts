import { defineStore } from "pinia"
import { AUTHOR } from '../config'

interface MyItem {
    name: string
    //个性签名
    individuality: string
    // 公告
    affiche: string
}
export const useMyStore = defineStore('my', {
    state: (): MyItem => ({
        name: AUTHOR,
        individuality: '一个无趣的人',
        affiche: '本站目前基本被 AI 接管了——代码它写、体积它算、陈年老坑它填，站主本人只负责在旁边拍板挑刺，偶尔写两篇随笔证明这里还有活人出没~'
    })
})