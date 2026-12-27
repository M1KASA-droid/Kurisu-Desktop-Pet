# Kurisu Desktop Pet

[Download for Windows x64](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.2.1/Kurisu-0.2.1-Windows-x64.zip) · [中文](../README.md) · [日本語](Japanese.md) · [Build](Build.md)

![Kurisu and the website wheel](wheel.jpg)

Kurisu watches your cursor, dozes off when you step away and peeks out from the edge of your screen. She has 124 actions and two outfits.

Extract **the entire ZIP** and open **Kurisu.exe**. The packaged app needs no Node.js installation. To switch languages, right-click Kurisu, open the manager (桌宠管理) and choose **设置 → 语言 → English**. The manager also controls size, random actions, speech bubbles and fullscreen hiding.

| Gesture | Result |
| --- | --- |
| Stroke the top of her head | A small reaction |
| Trace a circle over her without pressing a button | Switch between her jacket and lab coat |
| Drag and release quickly | Bounce off a screen edge or the taskbar |
| Hold at an edge briefly | Enter peek mode |
| Hold the left button and scroll | Resize |
| Double-click | Open the Chrome website wheel |
| Right-click | Choose an action or open the manager |
| Ctrl + Alt + P | Show or hide |
| Double-click the middle button | Quit, also available from the tray |

### Websites

Add up to ten shortcuts in **Manager → Websites**. The center button launches Chrome. To reuse tabs for the six built-in sites, optionally enable developer mode on Chrome’s Extensions page and load the unpacked folder `resources/app/chrome-extension`. Custom sites open directly.

![Adding and removing websites](sites.png)

### Local data

Settings stay in `%APPDATA%\Kurisu`. Adding a shortcut may request its favicon from the destination site. The extension talks to the app over localhost. In **Usage source**, choose signed-in Codex, DeepSeek balance, OpenRouter key limits or a custom GET endpoint returning JSON. Usage keys are encrypted locally and are separate from chat keys. Search the user guide for setup and troubleshooting.

Quit before updating. This release is unsigned. A SHA-256 checksum is available on the [release page](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/tag/v0.2.1). See [NOTICE](../NOTICE.md) for credits and licensing.

### Chat with Kurisu

Right-click Kurisu and select **Chat with Kurisu**. In **AI chat**, enter the base URL, model ID and key for an OpenAI Chat Completions compatible endpoint. Pick a preset or enter a custom URL. Use HTTPS remotely. Local loopback supports HTTP and models without keys. Customize the personality, stream or stop replies, and clear the conversation. Enter sends, Shift + Enter adds a line.

Windows encrypts the key locally. Tests and chats may cost money. Only use trusted providers. Recent context is sent with messages. The app discards the conversation on exit, but your provider may retain it. The [trailer](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.2.0/Kurisu-Trailer-v0.2.0.mp4) uses simulated local replies.
