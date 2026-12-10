<div align="center">

# ChatDots

**Mark a thought. Jump back anytime.**

给长聊天打个点，随时回到值得重看的地方。

An Edge extension for paragraph bookmarks in ChatGPT conversations.

[中文](#中文使用指南) · [English](#english-guide) · [Download ZIP / 下载](https://github.com/Syt0709/ChatDots/archive/refs/heads/main.zip)

**Microsoft Edge · Manifest V3 · Local storage · No build required**

</div>

![ChatDots：正文左侧的圆点栏与快捷键 / Paragraph bookmarks and keyboard shortcuts](docs/images/reading.png)

> 配图由实际扩展代码在示例聊天页面中渲染；不是私人聊天截图。当前扩展界面为中文，中英文使用说明见下文。<br>
> Screenshots show the actual extension UI rendered on a synthetic conversation. No private chat content is included. The extension UI is currently in Chinese; bilingual instructions follow below.

## 中文使用指南

### 它能做什么？

一个 ChatGPT 聊天太长，想回看某个解释、方案或结论时，总要反复上翻。ChatDots 让你给具体段落打点，再通过左侧圆点、目录或快捷键直接返回。

- **按段落标记**：鼠标移到消息旁点击 **＋**，或选中文字使用快捷键。
- **左侧圆点栏**：标记随正文显示，当前跳转的圆点有外圈。
- **上下跳转**：按正文顺序跳到上一个、下一个圆点。
- **每个聊天独立保存**：切换 chat 后显示各自的书签，刷新后仍保留。
- **手动管理**：删除单个点，或清空某个聊天的全部点；支持查看所有聊天的书签。
- **不打断阅读**：打点和快捷键跳转不自动弹出目录。

### 安装到 Microsoft Edge

目前以本地扩展形式安装，尚未上架扩展商店。无需 Node.js、npm 或编译。

1. 点击页面上方的 **[Download ZIP](https://github.com/Syt0709/ChatDots/archive/refs/heads/main.zip)**，将文件解压到固定位置。
2. 在 Edge 地址栏输入 `edge://extensions`。
3. 打开左侧的 **开发人员模式**。
4. 点击 **加载解压缩的扩展**，选择解压后的 `ChatDots-main` 文件夹。
5. 确认所选文件夹内直接包含 `manifest.json`、`content.js` 和 `background.js`，然后刷新 ChatGPT 网页。

**保留这个文件夹**：Edge 会从该目录加载扩展。不要直接选择 ZIP 文件，也不要在安装后移动或删除源码目录。

安装方式也可参考 [Microsoft 官方说明](https://learn.microsoft.com/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)。

### 第一次使用

1. 打开一个已保存的 [ChatGPT 聊天](https://chatgpt.com/)，网址应包含 `/c/聊天ID`。
2. 鼠标移到想保留的段落上，点击左侧出现的 **＋**。右侧 **●** 按钮上的数量会更新。
3. 换一个段落继续打点。正文左侧会显示对应的圆点。
4. 使用 **Ctrl + Shift + ↑ / ↓** 往返跳转，或点击正文左侧的圆点。
5. 需要查看、删除书签时，再点击右侧 **●** 打开目录。

**定位单位是段落、列表项或代码块**，不是随着窗口宽度变化的视觉行。

### 快捷键

- **Ctrl + Shift + Y** — 标记选中文字所在的段落；未选中文字时，使用鼠标最近指向的消息段落。
- **Ctrl + Shift + ↑** — 跳到上一个圆点。
- **Ctrl + Shift + ↓** — 跳到下一个圆点。
- **Esc** — 关闭目录。

快捷键由浏览器原生扩展命令处理。若有冲突，在 `edge://extensions/shortcuts` 中找到 **ChatDots**，为对应功能重新指定按键，并确认焦点位于聊天网页。旧版的 **Alt + Shift** 组合不是当前推荐的快捷键。

上下跳转按正文顺序进行，首次以屏幕中部为界，后续从当前圆点继续。使用滚轮或触摸滚动后，会重新以屏幕位置为准；到达首尾后停止，不循环。

### 查看与删除书签

![ChatDots：书签目录、单点删除与整份清空 / Bookmark directory and deletion controls](docs/images/directory.png)

- 点击右侧 **●**：打开或关闭目录。
- 点击目录条目：定位到原段落，并短暂高亮。
- 点击条目右侧 **×**：删除这一处标记。
- 点击 **清空当前聊天**：确认后删除该聊天的全部标记。
- 将 **书签范围** 切换为 **所有聊天 · 管理**：查看其他聊天的标记，打开对应聊天，或删除其书签。
- 快捷键不方便时：先选中原文，再点击目录中的 **标记选中文字**。

### 数据、隐私与限制

书签保存在当前 Edge 配置文件的 `chrome.storage.local` 中，包含聊天 ID、标题、定位信息及被标记段落最多 500 个字符。扩展没有上传书签的网络请求，不使用外部服务或远程依赖；后台 service worker 只负责将快捷键命令转发给当前标签页。

- **不跨设备同步**；同一浏览器配置文件下的不同 ChatGPT 账号共用本地书签库。
- 卸载扩展或清除其数据会删除书签。删除 ChatGPT 聊天不会自动清理本地书签。
- 支持已保存的 ChatGPT 聊天；不支持尚无聊天 ID 的新聊天、临时聊天或共享链接。
- 网页尚未加载或已经卸载的历史消息，需要先上翻加载，再尝试定位。
- 编辑消息、切换回答分支或 ChatGPT 修改网页结构，可能使旧标记无法定位。
- 建议在一个标签页内修改同一聊天的书签，避免同时写入造成覆盖。

### 更新与排查

更新时，将新版文件覆盖到原扩展目录，在 `edge://extensions` 点击该扩展的 **重新加载**，再刷新已打开的 ChatGPT 标签页。不要卸载重装；保持同一安装和目录，可以保留本地书签。

如果没有加号，先确认网址包含 `/c/`，并已刷新聊天页；也可尝试选中文字后点击 **标记选中文字**。如果快捷键无反应，检查 `edge://extensions/shortcuts` 中是否已分配按键。如果提示段落未加载，先上翻加载历史内容。当前版本号显示在目录标题旁。

---

## English guide

### What is ChatDots?

Long ChatGPT conversations are hard to revisit. ChatDots lets you bookmark a paragraph and jump back to an explanation, plan, or decision without searching through the whole conversation.

- **Paragraph bookmarks:** hover over a message and click **＋**, or select text and use a shortcut.
- **Left-side dot gutter:** bookmarks appear beside the text; the active dot has an outline.
- **Previous / next navigation:** move between dots in document order.
- **Separate bookmarks for each chat:** switch conversations and keep the right set of dots. Bookmarks survive refreshes.
- **Manual management:** remove one bookmark, clear a conversation, or browse bookmarks across chats.
- **Quiet interaction:** adding a dot or navigating with shortcuts does not open the directory.

### Install in Microsoft Edge

ChatDots is currently an unpacked extension, not an Edge Add-ons listing. No Node.js, npm, or build step is needed.

1. **[Download ZIP](https://github.com/Syt0709/ChatDots/archive/refs/heads/main.zip)** and extract it to a permanent folder.
2. Open `edge://extensions` in Edge.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted `ChatDots-main` folder.
5. Make sure that folder directly contains `manifest.json`, `content.js`, and `background.js`. Refresh any open ChatGPT tabs.

Keep the source folder in place: Edge loads the extension from that directory. Select the extracted folder, not the ZIP file. See also [Microsoft's installation guide](https://learn.microsoft.com/microsoft-edge/extensions-chromium/getting-started/extension-sideloading).

### Add your first dots

1. Open a saved [ChatGPT conversation](https://chatgpt.com/) whose URL contains `/c/CONVERSATION_ID`.
2. Hover over a paragraph and click **＋** beside it. The counter on the right updates.
3. Mark another paragraph. Green dots appear in the gutter beside the bookmarked text.
4. Press **Ctrl + Shift + ↑ / ↓** to move between dots, or click a gutter dot.
5. Click the right-side **●** button when you want to browse or delete bookmarks.

Bookmarks target a paragraph, list item, or code block, rather than a visual line that changes when the window is resized.

### Keyboard shortcuts

- **Ctrl + Shift + Y** — bookmark the paragraph containing your selected text, or the message paragraph most recently hovered over if there is no selection.
- **Ctrl + Shift + ↑** — previous dot.
- **Ctrl + Shift + ↓** — next dot.
- **Esc** — close the directory.

Shortcuts use native browser extension commands. If a shortcut conflicts with another app or extension, open `edge://extensions/shortcuts`, find **ChatDots**, and assign a different combination. Focus the chat webpage before using it. The old **Alt + Shift** combinations are not the recommended shortcuts.

Navigation follows document order. The first jump uses the middle of the viewport as its reference; subsequent jumps continue from the active dot. Mouse-wheel or touch scrolling resets the reference to the viewport. Navigation stops at the beginning or end without wrapping.

### Browse and remove bookmarks

The current UI uses these Chinese labels:

- **●** opens or closes the directory. Click a bookmark entry to return to its paragraph.
- **×** removes a single bookmark.
- **清空当前聊天** means **Clear current chat**. It asks for confirmation before removing the entire set.
- **书签范围 → 所有聊天 · 管理** means **Bookmark scope → All chats / Manage**. Use it to open other conversations or remove their bookmarks.
- **标记选中文字** means **Bookmark selected text**, an alternative to the keyboard shortcut.

### Privacy and limitations

Bookmarks are stored in `chrome.storage.local` in the current Edge profile. Records contain the chat ID, title, anchor information, and up to 500 characters from the marked paragraph. ChatDots makes no bookmark-upload requests and uses no external service or remote dependency. Its background service worker only forwards shortcut commands to the active tab.

- No cross-device sync. ChatGPT accounts using the same browser profile share the local bookmark store.
- Uninstalling the extension or clearing its data removes bookmarks. Deleting a ChatGPT conversation does not automatically remove its local bookmarks.
- Only saved conversations are supported. New chats without a conversation ID, temporary chats, and shared links are not supported.
- If ChatGPT has not loaded an older message, or has unloaded it, scroll upward to load it before trying again.
- Edited messages, alternate response branches, or changes to ChatGPT's HTML can break old anchors.
- Avoid editing the same chat's bookmarks simultaneously in multiple tabs: concurrent writes can overwrite each other.

### Updates and troubleshooting

Replace the files in the existing source folder, click **Reload** for ChatDots at `edge://extensions`, and refresh your ChatGPT tabs. Keep the existing installation and path to preserve bookmarks; do not uninstall first.

No **＋** button? Check that the URL includes `/c/` and refresh the page. You can also select text and use **标记选中文字**. Shortcuts do nothing? Check their assignments at `edge://extensions/shortcuts`. A paragraph cannot be found? Scroll upward to load the relevant history. The installed script version appears beside the directory title.

## Development / 开发

**0.3.2 — 暂停滚动期间的定位 / No positioning during scrolling:** 滚轮、触摸滚动开始时暂时隐藏段落圆点和加号，停止约 180ms 后恢复。滚动期间不读取所有书签的布局位置；缓存单个段落定位，并忽略输入区、侧栏的无关内容变化。Dots and the hover button temporarily disappear while scrolling and return after about 180ms of inactivity. Anchor positioning is paused during scrolling; cached paragraph anchors and filtered mutation handling reduce follow-up work. In the 4,000-paragraph / 40-dot / 60-tick benchmark, layout reads fell from 2,520 in 0.3.1 to 40 in 0.3.2 (one positioning pass after scrolling stopped). This measures layout API calls, not actual FPS.

**0.3.1 — 滚动性能 / Scroll performance:** 缓存消息与书签定位、复用圆点按钮，分离布局读取与写入；滚动时暂停悬浮段落扫描，网页内容变化后在滚动结束时重新定位。Cached anchors and reused marker nodes keep document scans and marker creation out of steady-state scrolling. Content changes invalidate anchors; rebuilding is deferred until scrolling settles.

Run `node scripts/performance.cjs` for a reproducible headless Edge benchmark (4,000 paragraphs, 40 dots, 60 scroll ticks). In the same synthetic workload, 0.3.0 performed 4,674 document queries and inserted 173 marker nodes during scrolling; 0.3.1 performed zero of either and reused the original nodes. These are DOM-work counters, not FPS measurements or a guarantee for every ChatGPT page.

The extension is plain JavaScript with no package dependencies. / 扩展使用原生 JavaScript，无包依赖。

```text
manifest.json             Extension metadata and keyboard commands
content.js                Anchors, gutter, directory, and local storage
background.js             Native keyboard-command forwarding
test.cjs                  Headless Edge integration fixture
scripts/screenshots.cjs   Reproducible documentation screenshots
docs/images/              README screenshots
```

With Node.js and Microsoft Edge installed: / 安装 Node.js 和 Microsoft Edge 后：

```sh
node --check content.js
node --check background.js
node test.cjs
node scripts/screenshots.cjs
```

Set `EDGE_PATH` if Edge is installed in a different location. Automated fixtures use a synthetic conversation and mocked storage; they do not replace real-site testing. Version 0.3.0 was also tested manually in a real ChatGPT conversation in Edge: three distinct bookmarks, native shortcut marking, previous/next navigation, no automatic directory opening, and persistence after refresh.

如果 Edge 不在默认位置，可设置 `EDGE_PATH` 环境变量。自动化测试使用示例聊天和模拟存储，不能替代真实网页验收。0.3.0 已在 Edge 的真实 ChatGPT 聊天中验证三个不同段落书签、原生快捷键打点、上下跳转、操作不弹窗和刷新保留。
