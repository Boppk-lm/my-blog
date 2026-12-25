import type { ListItem } from '../stores/ListStore'

export const RECOMMEND_COUNT = 3

export interface RecommendContext {
  postId?: number
  tagId?: number
}

export interface RecommendPool {
  pool: ListItem[]
  tagName: string
}

function isPositiveInt(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

export function getRecommendPool(
  list: ListItem[],
  context: RecommendContext = {},
): RecommendPool {
  if (isPositiveInt(context.postId)) {
    const current = list.find((item) => item.id === context.postId)
    if (current) {
      const sameTag = list.filter(
        (item) => item.tagId === current.tagId && item.id !== current.id,
      )
      if (sameTag.length > 0) {
        return { pool: sameTag, tagName: current.tag }
      }
      return {
        pool: list.filter((item) => item.id !== current.id),
        tagName: '',
      }
    }
  }

  if (isPositiveInt(context.tagId)) {
    const sameTag = list.filter((item) => item.tagId === context.tagId)
    if (sameTag.length > 0) {
      return { pool: sameTag, tagName: sameTag[0].tag }
    }
  }

  return { pool: list, tagName: '' }
}

function isSameSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false
  const sortedA = [...a].sort((x, y) => x - y)
  const sortedB = [...b].sort((x, y) => x - y)
  return sortedA.every((id, index) => id === sortedB[index])
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickRandomPosts(
  pool: ListItem[],
  count = RECOMMEND_COUNT,
  prevIds: number[] = [],
): ListItem[] {
  if (pool.length === 0 || count <= 0) return []
  const target = Math.min(count, pool.length)
  const shouldAvoidRepeat = pool.length > target && prevIds.length > 0
  const maxAttempts = shouldAvoidRepeat ? 6 : 1

  let picked: ListItem[] = []
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    picked = shuffle(pool).slice(0, target)
    if (!shouldAvoidRepeat) break
    const pickedIds = picked.map((item) => item.id)
    if (!isSameSet(pickedIds, prevIds)) break
  }
  return picked
}
