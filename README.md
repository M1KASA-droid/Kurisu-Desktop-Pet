<div align="center">

# Kurisu · 红莉栖桌宠

**Windows x64**　·　**124 个动作**　·　**两套服装**　·　**中文 / English / 日本語**

[**下载 Windows 便携版 · v0.2.1 · 179 MB**](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.2.1/Kurisu-0.2.1-Windows-x64.zip)　｜　[全部版本](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases)　｜　[作者主页](https://x.com/nai_guo95429)

[English](docs/English.md) · [日本語](docs/Japanese.md) · [Build from source](docs/Build.md)

[![双击 Kurisu，打开网站轮盘](docs/wheel.jpg)](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.2.0/Kurisu-Trailer-v0.2.0.mp4)

[▶ 观看或下载宣传片 · 76 秒 · 1080p](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.2.0/Kurisu-Trailer-v0.2.0.mp4)

</div>

写东西的时候，她在屏幕角落眨眨眼，偶尔接住一颗星。想看视频了？双击她，点轮盘上的哔哩哔哩或抖音。需要腾出桌面时，拖到屏幕边缘稍停，她会藏起来，只探出一个脑袋。

## 第一次使用

1. 下载上方的 **Windows x64** 压缩包。GitHub 自动生成的 Source code 是给开发者的源码。
2. **全部解压**，打开 Kurisu 文件夹，双击 **Kurisu.exe**。请保留同目录下的文件。无需安装 Node.js。
3. 右键点击角色，进入 **桌宠管理**。可以更改语言、调整大小和随机动作间隔，也可以关掉不喜欢的动作。

本版尚未数字签名。[发布页](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/tag/v0.2.1) 提供 SHA-256 校验文件。更新前请先从系统托盘退出旧版。

## 和 Kurisu 聊天

右键点击桌宠，选择「和 Kurisu 聊天」。第一次使用时，在管理器的「AI 对话」里填写接口地址、模型 ID 和密钥。可选 OpenAI、DeepSeek、Ollama、LM Studio 预设，或自填兼容 OpenAI Chat Completions 的地址。远程接口需用 HTTPS，本机回环地址可用 HTTP，免认证的本地模型可留空密钥。

<img src="docs/api.png" width="62%" alt="设置 API 和回复风格"> <img src="docs/chat.png" width="33%" alt="与 Kurisu 连续对话">

可以自定义回复风格，开启流式显示，按 Enter 发送、Shift + Enter 换行，也可以中途停止或清空对话。宣传片和截图使用本地模拟回复，实际效果取决于你选的模型。

**费用与隐私**　连接测试和聊天会向所选服务发送请求，可能收费。请只使用可信接口。密钥由 Windows 加密保存在本机。应用只在内存中保留本次会话，发送时附带最近的上下文。退出后本机会话清空，服务商的数据保留规则另计。

## 试试这些小动作

| 你做什么 | 她会怎么回应 |
| --- | --- |
| 鼠标在头顶轻轻来回滑动 | 闭眼、脸红，偶尔还会嫌弃你 |
| 不按键，在身上画一圈 | 换上白大褂，再画一圈换回常服 |
| 左键拖住再甩出 | 撞到屏幕边缘或任务栏会挤压、回弹 |
| 按住左键滚动滚轮 | 在 80–480 像素之间调整大小 |
| 左键双击 | 打开网站轮盘 |
| 右键 | 打开菜单，点播动作或进入管理器 |
| 暂时离开电脑 | 她会慢慢睡着，等你回来 |
| Ctrl + Alt + P | 隐藏或显示桌宠 |

单击和拖动不会打断动作。随机动作结束后，她会回到待机状态，说一句话。玩游戏时可在设置中开启全屏隐藏。双击鼠标中键或使用托盘菜单可以完全退出。

## 把常用网站放进轮盘

打开 **桌宠管理 → 网站管理**，粘贴网址即可添加。外圈最多 10 个网站，中间的 Chrome 按钮不占名额。

<img src="docs/sites.png" width="760" alt="网站管理界面，可添加或移除网站">

网站轮盘需要 Google Chrome。要复用默认六个网站已经打开的标签页，可在 Chrome 的扩展程序页面开启开发者模式，选择「加载未打包的扩展程序」，指定解压目录中的 `resources/app/chrome-extension`。自定义网站直接打开。扩展可以不安装。

## 查看额度

打开管理器的「额度来源」，选择服务并保存。右键 Kurisu 或系统托盘图标，点击「查看额度」即可在角色旁查看结果。

| 来源 | 显示内容 |
| --- | --- |
| ChatGPT / Codex | 本机登录 Codex 后显示五小时和每周剩余百分比 |
| DeepSeek | 账户可用余额及币种 |
| OpenRouter | 当前密钥的剩余消费上限 |
| 自定义 | 通过 GET 接口读取 JSON 数值，或按总量减去已用量计算 |

查询密钥与聊天密钥分开设置，由 Windows 加密保存在本机。只使用可信的查询地址。管理器的「使用说明」支持搜索配置步骤和常见问题。

## 数据与可选功能

- 设置、网站列表和角色位置保存在本机 `%APPDATA%\Kurisu`。删除程序文件夹不会清除这些设置。
- 添加网站时会尝试从目标网站获取图标。扩展通过本机回环地址与桌宠通信。
- 普通桌宠功能无需 Codex 账号。

## 开发与反馈

[从源码构建](docs/Build.md) · [提交问题](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/issues) · [MIT 许可证](LICENSE)

这是一个非官方同人项目。项目自有程序代码和动画绘制脚本采用 MIT 许可证。角色、插画、商标及第三方组件的权利说明见 [NOTICE](NOTICE.md)。
