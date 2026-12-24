# Muse 用量面板 · MusePanelShare

把 Muse 用量放上 iPhone 桌面：每周额度剩余、追加额度、今日/累计 token、逐时逐日趋势、云存储、活跃数据（今日消息、活跃天数、进行中目标、定时任务、空间、对话总数），小/中/大/超大四种尺寸。

[点击导入 Scripting](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fsngxpro3%2Fmuse-panel-share%22%5D)

## 实现原理

手机上的小组件够不着你的 Muse 账号，所以中间加一层中转：你的 Muse 每小时把真实用量（额度、token 明细、存储实测、活跃计数）同步成一份 JSON，放到免登录托管 superjsonblob（不用注册、不用 VPS/GitHub，地址固定）；小组件只定时拉这个固定地址渲染。数据全是真实值，查不到的格子自动隐藏，不编造。

## 三步实装

1. 导入本脚本到 Scripting
2. 打开脚本点「复制提示词」，整段发给自己的 Muse，它会全流程实装并回你一个数据地址
3. 地址粘回脚本设置页保存测试，再长按桌面添加 Scripting 小组件选 MusePanelShare

## 更安全的托管方式

免登录托管是链接即钥匙，数据地址不要外传。介意的话：用 Scripting 自带 AI 打开脚本，把提示词里的托管方式改成 GitHub secret Gist，再让你的 Muse 去自己的 GitHub 取回数据——前提是给自己的 Muse 对应 Gist 权限（token 勾 gist），同步和拉取逻辑不变，只换存放处。

## 说明

- 数据每小时同步一次，小组件每 30 分钟自动刷新，点右上角立即拉最新
- 只同步用量数字，不含对话内容；不需要提供任何账号、密码或 Key
- 频道：[少年歌行频道](https://t.me/sngxpost)
