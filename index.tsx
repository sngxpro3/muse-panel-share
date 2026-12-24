// Muse 用量面板（分享版）· 设置页
import { Navigation, NavigationStack, Script, ScrollView, VStack, Text, TextField, Button, Widget, useState } from 'scripting'
import { fetchUsage, dataUrl, saveDataUrl, resetCountdown } from './client'
import { SETUP_PROMPT } from './prompt'

function Setup() {
  const [url, setUrl] = useState(dataUrl())
  const [msg, setMsg] = useState(dataUrl()
    ? '已绑定数据地址，可以直接添加桌面小组件。'
    : '三步搞定：① 复制下面提示词发给你的 Muse ② 它实装后会回你一个数据地址 ③ 粘贴到这里保存。')
  const [showPrompt, setShowPrompt] = useState(false)
  const dismiss = Navigation.useDismiss()

  async function copyPrompt() {
    const g = globalThis as any
    try {
      if (g.Clipboard?.setString) { await g.Clipboard.setString(SETUP_PROMPT); setMsg('提示词已复制，去发给你的 Muse 吧。'); return }
      if (g.Pasteboard?.setString) { await g.Pasteboard.setString(SETUP_PROMPT); setMsg('提示词已复制，去发给你的 Muse 吧。'); return }
      if (g.UIPasteboard?.generalPasteboard) { g.UIPasteboard.generalPasteboard.string = SETUP_PROMPT; setMsg('提示词已复制，去发给你的 Muse 吧。'); return }
      throw Error('no clipboard')
    } catch {
      setShowPrompt(true)
      setMsg('自动复制不可用，提示词已展开在下方，长按全选复制。')
    }
  }

  async function saveAndTest() {
    const u = url.trim()
    if (!/^https:\/\//.test(u)) { setMsg('地址要以 https:// 开头，把 Muse 给你的完整地址粘进来。'); return }
    try {
      saveDataUrl(u)
      setMsg('已保存，拉取测试中…')
      const d = await fetchUsage()
      const c = d.current
      setMsg('绑定成功：每周额度剩余 ' + (100 - c.usedPct).toFixed(0) + '%，' + resetCountdown(c.resetText)
        + '。现在长按桌面添加 Scripting 小组件，选 MusePanelShare。')
      Widget.reloadAll()
    } catch (e) {
      setMsg('拉取失败：' + (e instanceof Error ? e.message : '未知错误') + '。确认地址完整、Muse 那边已同步成功。')
    }
  }

  return (
    <NavigationStack>
    <ScrollView>
      <VStack alignment="leading" spacing={14} padding={16}>
        <Text font={22} fontWeight="bold">Muse 用量面板</Text>
        <Button title="关闭设置" action={() => dismiss()} />
        <Text font={13} foregroundStyle="#5F7086">
          每周额度、追加额度、今日/累计 token、逐时逐日趋势、云存储，桌面一眼看完。数据由你自己的 Muse 每小时同步到免登录托管，你不用提供任何账号或 Key。
        </Text>
        <Button title="① 复制提示词，发给我的 Muse" action={copyPrompt} />
        <TextField title="② 粘贴 Muse 回给你的数据地址" value={url} onChanged={setUrl} />
        <Button title="③ 保存并测试" action={saveAndTest} />
        <Text font={13}>{msg}</Text>
        <Button title={showPrompt ? '收起提示词' : '查看提示词全文'} action={() => setShowPrompt(!showPrompt)} />
        {showPrompt ? <Text font={11} foregroundStyle="#5F7086">{SETUP_PROMPT}</Text> : null}
        <Text font={12} foregroundStyle="#5F7086">
          小组件尺寸：小号看剩余大字+今日 token，中号加追加额度/累计/云存储，大号和超大号全量趋势图。数据地址是链接即钥匙，不要外传。
        </Text>
        <Button title="完成，关闭设置页" action={() => dismiss()} />
      </VStack>
    </ScrollView>
    </NavigationStack>
  )
}
async function main() {
  try { await Navigation.present({ element: <Setup />, modalPresentationStyle: 'fullScreen' }) } catch {}
  Script.exit()
}
main().catch(() => {})
