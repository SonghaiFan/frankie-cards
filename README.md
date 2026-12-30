<p align="center"><a href="https://cards.songhai.site/"><img src="public/media/frankie-cards.png" width="960" alt="Frankie Cards · 聊会儿么？ Bilingual conversation cards. Play in your browser, no download required."></a></p>

<p align="center">
  <a href="https://cards.songhai.site/"><img src="https://img.shields.io/badge/Live_Demo-Open_Frankie_Cards-344d41?style=for-the-badge" alt="Live Demo · 打开 Frankie Cards"></a>
</p>

<p align="center"><a href="https://cards.songhai.site/packs/long-distance/">Long Distance · 异地恋</a>　 /　 <a href="https://cards.songhai.site/packs/laugh-out-loud/">Laugh Out Loud · 朋友破冰</a>　 /　 <a href="https://cards.songhai.site/packs/talking-with-parents/">Talking with Parents · 与父母的对话</a></p>

<p align="center"><img src="docs/readme/assets/demo.gif" width="760" alt="Frankie Cards in action — change questions, switch themes and write your own question"></p>

<p align="center">Pass the phone, switch themes, or write your own questions.<br>轮流读题，切换明暗主题，或写下自己的问题。</p>

## Opening a conversation / 从一张牌开始

Place your phone on the table like a physical card deck—each pack moves from an easy opening, through deeper reflection, to a natural close:

把手机放在桌中央，像一副实体对话卡一样，从轻松开场走到更深的交流与自然收尾：

- **Alternating Card Orientation / 交替旋转卡片**：Turn on alternating direction in settings so every other card rotates to face the person sitting across from you. / 开启「交替旋转卡片」后，每隔一张会自动转向坐在对面的人。
- **Bouba & Kiki Question Energy / Bouba 与 Kiki 提问能量**：Rounded **Bouba** prompts invite warm stories and detail; pointed **Kiki** prompts ask about tension, contradiction, and deeper honesty. Each pack can define an opening card and a fixed closing card that stays last when shuffled. / 圆润的 **Bouba** 展开温暖故事与细节，尖锐的 **Kiki** 追问张力与坦诚；每组牌包可指定开场卡与固定收尾卡。
- **Curated & Custom Packs / 精选与自建卡包**：Play built-in English and Chinese packs right away, mix topics, or draft private custom packs and submit them for community publishing. / 内置中英双语精选卡包即开即玩，也支持混搭主题或自编私人草稿并提交社区公开。

**Share a pack / 分享卡包** — Select a public pack and use the share button beside Start. The link opens the same pack in your friend's preferred language. Custom creation requires an account. After the first online load, supported browsers can reopen built-in packs offline.

选择公开卡包，点击开始按钮旁的分享图标。朋友打开链接，会按自己的语言偏好看到同一副卡。自建卡包需要登录，内置卡包在支持的浏览器中完成首次缓存后可离线使用。

[How to play / 玩法](https://cards.songhai.site/marketing/) · [Issues / 反馈](https://github.com/SonghaiFan/frankie-cards/issues)

### Screenshots / 界面截图

<table>
  <tr>
    <td width="33%"><img src="docs/readme/assets/ui.png" alt="Curated conversation packs on the table"><br>Pack library / 卡包大厅</td>
    <td width="33%"><img src="docs/readme/assets/question-current.png" alt="Single focused question card with Bouba/Kiki indicator"><br>Question card / 单张问题卡</td>
    <td width="33%"><img src="docs/readme/assets/settings-current.png" alt="Language, appearance, and alternating card direction settings"><br>Settings / 偏好与交替旋转</td>
  </tr>
</table>

[Pack format / 牌包结构](src/types/ConversationGame.ts) · [Supabase setup / 后端配置](supabase/README.md)

## Quick Start / 本地运行

Requires Node.js 20+ and npm. Built-in packs work locally with no environment variables; for authentication, custom topics, and community features, copy [`.env.example`](.env.example) to `.env.local` and configure `VITE_FRANKIE_ONE_URL` and `VITE_FRANKIE_ONE_PUBLISHABLE_KEY` (see [supabase/README.md](supabase/README.md)).

需要 Node.js 20+ 与 npm。内置卡包无需环境变量即可本地运行；如需启用账号、自定义话题与社区功能，请复制 [`.env.example`](.env.example) 为 `.env.local` 并配置 Frankie One / Supabase 环境变量（详见 [supabase/README.md](supabase/README.md)）。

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
<a href="https://github.com/SonghaiFan/frankie-dictionary"><picture data-monochrome="frankie-dictionary"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-dictionary-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-dictionary.png" width="32" height="32" alt="Blue Dictionary" title="Blue Dictionary" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-mbti"><picture data-monochrome="frankie-mbti"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-mbti-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-mbti.png" width="32" height="32" alt="Frankie MBTI" title="Frankie MBTI" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-cards"><picture data-monochrome="frankie-cards"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-cards-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-cards.png" width="32" height="32" alt="Frankie Cards" title="Frankie Cards" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-onitama"><picture data-monochrome="frankie-onitama"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-onitama-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-onitama.png" width="32" height="32" alt="Frankie Onitama" title="Frankie Onitama" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-owspace-api"><picture data-monochrome="frankie-owspace-api"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-owspace-api-badge-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-owspace-api-badge.png" width="32" height="32" alt="OWSPACE Archive" title="OWSPACE Archive · API" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-poker"><picture data-monochrome="frankie-poker"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-poker-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-poker.png" width="32" height="32" alt="Frankie Poker" title="Frankie Poker" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-werewolf"><picture data-monochrome="frankie-werewolf"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-werewolf-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-werewolf.png" width="32" height="32" alt="Werewolf Local" title="Werewolf Local" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-guitar"><picture data-monochrome="frankie-guitar"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-guitar-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-guitar.png" width="32" height="32" alt="Frankie Guitar" title="Frankie Guitar" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-generative-art"><picture data-monochrome="frankie-generative-art"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-generative-art-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-generative-art.png" width="32" height="32" alt="Frankie Generative Art Gallery" title="Frankie Generative Art Gallery" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-brain"><picture data-monochrome="frankie-brain"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-brain-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-brain.png" width="32" height="32" alt="Frankie Brain" title="Frankie Brain" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-stocks"><picture data-monochrome="frankie-stocks"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-stocks-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-stocks.png" width="32" height="32" alt="Frankie Stocks" title="Frankie Stocks" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-tarot-api"><picture data-monochrome="frankie-tarot-api"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-tarot-api-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-tarot-api.png" width="32" height="32" alt="Frankie Tarot API" title="Frankie Tarot · API" /></picture></a>&nbsp;
  <a href="https://github.com/SonghaiFan/frankie-goal"><picture data-monochrome="frankie-goal"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-goal-dark.png"><img src="https://raw.githubusercontent.com/SonghaiFan/SonghaiFan/main/assets/series/frankie-goal.png" width="32" height="32" alt="Frankie Goal" title="Frankie Goal" /></picture></a>
</p>

<p align="center"><sub>Frankie series · Made by <a href="https://github.com/SonghaiFan">Songhai Fan</a></sub></p>

<!-- series-footer:end -->

<p align="right"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/brand/signature-dark.svg"><img src=".github/brand/signature-light.svg" width="90" alt="Frankie"></picture></p>
