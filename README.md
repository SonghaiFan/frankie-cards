<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/brand/icon-dark.svg"><img src=".github/brand/icon-light.svg" width="56" height="56" alt=""></picture><br>Frankie Cards</h1>

<p align="center"><b>Turn hard-to-start conversations into cards you can open together—for partners, friends, families, and people who have only just met.</b></p>

<p align="center">把难开口的话，变成可以一起翻开的卡片。为伴侣、朋友、家人，以及刚刚认识的人准备。</p>

<p align="center"><a href="https://songhaifan.github.io/frankie-cards/">Introduction / 项目介绍</a> · <a href="https://frank-cards.vercel.app">Open app / 打开应用</a> · <a href="https://github.com/SonghaiFan/frankie-cards/issues">Issues</a></p>

<p align="center"><img src="docs/readme/assets/ui.png" width="900" alt="Frankie Cards — project preview"></p>

## Quick Start / 本地运行

Requires Node.js 20+ and npm. Built-in packs work locally with no environment variables; for authentication, custom topics, and community features, copy [`.env.example`](.env.example) to `.env.local` and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see [supabase/README.md](supabase/README.md)).

需要 Node.js 20+ 与 npm。内置卡包无需环境变量即可本地运行；如需启用账号、自定义话题与社区功能，请复制 [`.env.example`](.env.example) 为 `.env.local` 并填写 `VITE_SUPABASE_URL` 与 `VITE_SUPABASE_PUBLISHABLE_KEY`（详见 [supabase/README.md](supabase/README.md)）。

```sh
git clone https://github.com/SonghaiFan/frankie-cards.git
cd frankie-cards
npm ci
npm run dev
```

## Architecture & Structure / 技术栈与目录结构

Built with **React 18**, **TypeScript**, **Vite 6**, **Tailwind CSS 4**, **Motion**, **i18next**, **Supabase**, **Vercel AI SDK**, and **Tauri v2** for native desktop/iOS packaging.

基于 **React 18**、**TypeScript**、**Vite 6**、**Tailwind CSS 4**、**Motion**、**i18next**、**Supabase**、**Vercel AI SDK** 与 **Tauri v2**（原生桌面与 iOS 打包）构建。

- `src/` — React UI, card deck views, auth, social/community features, i18n, and optional AI drafting (`src/ai/`, `src/auth/`, `src/components/`, `src/social/`)<br>React 界面、卡片互动、登录认证、社区模块、多语言与可选 AI 草拟逻辑
- `public/games/` — Bundled English and Chinese conversation card packs<br>内置中英文对话卡包数据
- `supabase/` — Database migrations, edge functions, and backend setup docs ([supabase/README.md](supabase/README.md))<br>数据库迁移脚本、Edge Functions 与后端配置文档
- `src-tauri/` — Tauri v2 native app configuration and Rust entry ([DEV-README.md](DEV-README.md))<br>Tauri v2 原生壳配置与 Rust 入口
- `scripts/` — Game index generator and brand/iOS icon automation scripts<br>卡包索引生成脚本与品牌/iOS 图标构建工具

## Development & Testing / 开发与测试

| Command / 命令 | Description / 说明 |
| --- | --- |
| `npm run dev` | Start the Vite dev server / 启动 Vite 开发服务器 |
| `npm run build` | Generate game index, run `tsc`, and build production assets / 生成卡包索引、TypeScript 检查并构建生产产物 |
| `npm run preview` | Preview the production build locally / 本地预览生产构建 |
| `npm run generate-games` | Rebuild bundled pack index (`scripts/generate-game-index.js`) / 重新生成内置卡包索引 |
| `npm run tauri` | Invoke Tauri v2 CLI for native desktop/iOS development / 调用 Tauri v2 CLI 进行原生开发与打包 |
| `npm run icons:generate` | Regenerate brand assets and icon composer layers / 重新生成品牌素材与图标图层 |

Native setup details are in [DEV-README.md](DEV-README.md).

原生开发环境配置见 [DEV-README.md](DEV-README.md)。

## Contributing / 参与贡献

1. Fork the repo and create a branch from `main`; review [CONTRIBUTING_GUIDE.md](CONTRIBUTING_GUIDE.md) before making changes.<br>Fork 本仓库并从 `main` 创建分支，改动前请先阅读 [CONTRIBUTING_GUIDE.md](CONTRIBUTING_GUIDE.md)。
2. Verify your changes locally with `npm run build`.<br>本地运行 `npm run build` 验证构建与类型检查通过。
3. Open a Pull Request describing the change and verification steps.<br>提交 Pull Request，说明改动背景与验证方式。

## License / 许可证

Licensed under the [MIT License](LICENSE).

本项目采用 [MIT 许可证](LICENSE)。

---

<!-- series-footer:start -->

<p align="center">
<a href="https://github.com/SonghaiFan/frankie-dictionary"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-dictionary.svg" width="32" height="32" alt="Blue Dictionary" title="Blue Dictionary" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-mbti"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-mbti.svg" width="32" height="32" alt="Frankie MBTI" title="Frankie MBTI" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-cards"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-cards.svg" width="32" height="32" alt="Frankie Cards" title="Frankie Cards" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-onitama"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-onitama.svg" width="32" height="32" alt="Frankie Onitama" title="Frankie Onitama" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-tarot"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-tarot.svg" width="32" height="32" alt="Frankie Tarot" title="Frankie Tarot" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-owspace-api"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-owspace-api-badge.svg" width="32" height="32" alt="OWSPACE Archive" title="OWSPACE Archive · API" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-poker"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-poker.svg" width="32" height="32" alt="Frankie Poker" title="Frankie Poker" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-werewolf"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-werewolf.svg" width="32" height="32" alt="Werewolf Local" title="Werewolf Local" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-guitar"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-guitar.svg" width="32" height="32" alt="Frankie Guitar" title="Frankie Guitar" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-generative-art"><picture data-monochrome="frankie-generative-art"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-generative-art-dark.svg"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-generative-art.svg" width="32" height="32" alt="Frankie Generative Art Gallery" title="Frankie Generative Art Gallery" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-brain"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-brain.svg" width="32" height="32" alt="Frankie Brain" title="Frankie Brain" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-list"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-list.svg" width="32" height="32" alt="Frank’s Life List" title="Frank’s Life List" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-stocks"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-stocks.svg" width="32" height="32" alt="Frankie Stocks" title="Frankie Stocks" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-tarot-api"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-tarot-api.svg" width="32" height="32" alt="Frankie Tarot API" title="Frankie Tarot · API" /></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-goal"><picture data-monochrome="frankie-goal"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-goal-dark.svg"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-goal.svg" width="32" height="32" alt="Frankie Goal" title="Frankie Goal" /></picture></a>
</p>

<p align="center"><sub>Frankie series · Made by <a href="https://github.com/SonghaiFan">Songhai Fan</a></sub></p>

<!-- series-footer:end -->

<p align="right"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/brand/signature-dark.svg"><img src=".github/brand/signature-light.svg" width="90" alt="Frankie"></picture></p>
