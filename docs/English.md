# Kurisu Desktop Pet

[Download for Windows x64](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/download/v0.1.0/Kurisu-0.1.0-Windows-x64.zip) · [中文](../README.md) · [日本語](Japanese.md) · [Build](Build.md)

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

Settings stay in `%APPDATA%\Kurisu`. Adding a shortcut may request its favicon from the destination site. The extension talks to the app over localhost. Checking usage requires a signed-in local Codex installation. The desktop pet works without Codex.

Quit before updating. This release is unsigned. A SHA-256 checksum is available on the [release page](https://github.com/M1KASA-droid/Kurisu-Desktop-Pet/releases/tag/v0.1.0). See [NOTICE](../NOTICE.md) for credits and licensing.
