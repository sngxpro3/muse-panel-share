// Muse 用量面板（分享版）· 数据层：地址由用户粘贴，存钥匙串
import * as S from 'scripting'
export type Entry = { when: number; usedPct: number; resetText: string; extraUsedPct?: number; extraLeftYi?: number; plan?: string }
export type Space = {
  capturedAt?: string
  cloud?: { usedBytes: number; totalBytes: number; categories: { label: string; bytes: number }[] }
  daily?: { date: string; chat: number; background: number; other: number; space?: number }[]
  hourlyToday?: { hour: number; chat: number; background: number; other: number; space?: number }[]
  media?: { imageCount: number; videoCount: number; imageBytesApprox: number; videoBytesApprox: number }
  activity?: { msgsToday?: number; activeDays?: number; goalsActive?: number; cronCount?: number; cronNextText?: string; spacesCount?: number; chatsCount?: number }
  totals?: { totalTokens: number; inputTokens: number; outputTokens: number; records: number;
    byCategory: { chat: number; background: number; other: number; space: number }; firstRecordAt?: string }
}
export type Payload = { current: Entry; history: Entry[]; space?: Space }
export function fmtTokens(n?: number): string {
  if (n == null || !Number.isFinite(n)) return '—'
  if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿'
  if (n >= 1e4) return (n / 1e4).toFixed(1) + '万'
  return String(Math.round(n))
}
export function fmtBytes(n?: number): string {
  if (n == null || !Number.isFinite(n)) return '—'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.max(0, Math.min(4, Math.floor(Math.log(Math.max(1, n)) / Math.log(1024))))
  return (n / 1024 ** i).toFixed(i === 0 ? 0 : 2) + ' ' + u[i]
}
const vault = (globalThis as any).Keychain ?? (S as any).Keychain
const SLOT = 'muse.panel.share.cache.v1'
const URL_SLOT = 'muse.panel.share.url.v1'
export function dataUrl(): string {
  try { return vault.get(URL_SLOT) || '' } catch { return '' }
}
export function saveDataUrl(url: string) {
  vault.set(URL_SLOT, url.trim())
  if (vault.get(URL_SLOT) !== url.trim()) throw Error('钥匙串不可用')
}
export function cached(): Payload | null {
  try { return JSON.parse(vault.get(SLOT) || 'null') } catch { return null }
}
export async function fetchUsage(): Promise<Payload> {
  const request = (S as any).fetch ?? globalThis.fetch
  const url = dataUrl()
  if (!url) throw Error('还没填写数据地址')
  const res = await request(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), {
    signal: (globalThis as any).AbortSignal?.timeout?.(4000),
  })
  if (!res.ok) throw Error('拉不到用量数据')
  const data = await res.json() as Payload
  try { vault.set(SLOT, JSON.stringify(data)) } catch {}
  return data
}
export function resetCountdown(text: string): string {
  const m = /([A-Z][a-z]{2}) (\d+) at (\d+):(\d+) (AM|PM)/.exec(text || '')
  if (!m) return text || ''
  const months: Record<string, number> = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11 }
  const now = new Date()
  let hour = Number(m[3]) % 12 + (m[5] === 'PM' ? 12 : 0)
  let target = new Date(now.getFullYear(), months[m[1]], Number(m[2]), hour, Number(m[4]))
  if (target.getTime() < now.getTime() - 86400000) target = new Date(now.getFullYear() + 1, months[m[1]], Number(m[2]), hour, Number(m[4]))
  const diff = target.getTime() - now.getTime()
  if (diff <= 0) return '即将重置'
  const d = Math.floor(diff / 86400000), h = Math.floor(diff % 86400000 / 3600000), min = Math.floor(diff % 3600000 / 60000)
  return d > 0 ? d + '天' + h + '小时后重置' : h > 0 ? h + '小时' + min + '分后重置' : min + '分钟后重置'
}
export function dailyBars(history: Entry[]): { label: string; pct: number }[] {
  const byDay = new Map<string, number>()
  for (const e of history || []) {
    const d = new Date(e.when)
    const key = (d.getMonth() + 1) + '/' + d.getDate()
    byDay.set(key, Math.max(byDay.get(key) || 0, e.usedPct))
  }
  return Array.from(byDay.entries()).slice(-7).map(([label, pct]) => ({ label, pct }))
}
