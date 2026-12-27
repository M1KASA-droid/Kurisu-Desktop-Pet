# 从源码运行 · Build from source · ソースから起動

Windows x64 · Node.js 26 + npm · Windows tar.exe · .NET Framework 4.x C# compiler

在项目根目录打开 PowerShell。第一次构建会生成全屏检测工具、两套动作脚本和高清歪头动画。无需下载几 GB 的预渲染文件。

Open PowerShell at the repository root. The build compiles the fullscreen helper, both outfits and the high-resolution head tilt. The other actions render in real time.

プロジェクト直下で PowerShell を開きます。全画面検出ツール、衣装別のスクリプト、首をかしげるアニメーションを生成します。

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

## Windows ZIP

首次打包在干净目录执行。已有 dist/Kurisu 时，先将旧目录移出。  
Run in a clean checkout after npm ci. Move any previous dist/Kurisu folder aside first.  
既存の dist/Kurisu があれば、先に別の場所へ移動してください。

```powershell
npm.cmd run portable
```

Output · 输出 · 出力先　`dist/Kurisu-0.2.1-Windows-x64.zip`

## Tests

Run `npm run test:chat` with the local mock server. No provider key is needed.

```powershell
npm.cmd run check
node tests/circle.cjs
npm.cmd run test:manager
npm.cmd run test:usage
npm.cmd run test:menu
npm.cmd run test:shortcuts
```

## Animation sources

- `action/*/render.cjs` — editable drawing and pose scripts. Use trusted local scripts only. The compiler embeds them into workers.
- `tools/motion/stage.cjs` — shared character layers and compositing.
- `tools/motion/frames.json` — frame counts and trailing holds. Update these if an edit changes timing.
- `src/actions.json` — catalog. Keep action names aligned with dialogue and localized titles.
- `src/idle.js` — idle motion, including blinking and hair movement.

For optional offline previews, run `npm.cmd ci --prefix tools/motion` and then `node action/蝴蝶着陆/render.cjs`. The desktop build does not need this optional dependency.
