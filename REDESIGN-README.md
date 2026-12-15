# 助力每一块面包的诞生 · V0.6 原站整合版

基于上传的 site-main.zip。保留原 Hugo 配置、Shibui 主题、原始 content 文件、原有网址、图片、音乐、favicon 等。本补丁只新增文件，不删除或替换任何原站文件（如果之后已有同名新版文件，则应正常覆盖新版文件）。

## 推荐安装：先在测试分支使用补丁

1. 在 GitHub Desktop 打开原仓库，从 main 创建新分支 `redesign`。
2. 解压 `site-redesign-patch-v06.zip`。打开解压后的 `site-redesign-patch` 目录，将里面的 `content`、`data`、`layouts`、`scripts`、`static` 目录及本说明合并到原仓库根目录（和 `hugo.toml` 同级）。**合并目录，不能用 Finder 的“替换文件夹”选项！**
3. Mac 上更安全的合并方式：打开终端，进入原仓库根目录，用 `rsync -av ~/Downloads/site-redesign-patch/ ./`（路径按解压位置调整；末尾斜杠保留）。它会合并目录而不是删除原有内容。不要加 `--delete`。
4. 本地安装 Hugo（如果尚未安装，且已有 Homebrew：`brew install hugo`），在仓库根目录执行 `hugo server`，浏览器打开 `http://localhost:1313/`。
5. 检查首页、绿洲八章、反进化子目录、夜以继日、评论与音乐。运行 `hugo --minify` 检查构建。然后 commit、push `redesign`；如 Vercel 已启用 Preview Deployments，查看预览部署。满意后合并 main，旧站备份仍在 Git 历史中。

亦可解压完整整合版 `site-redesign-full-v06.zip`，进入 `site-redesign` 目录，直接运行 `hugo server` 测试。完整 ZIP 不是 Git 仓库，不含 .git 历史；不要用它覆盖已有仓库文件夹或直接发布。

## 日后如何更新

- 修改已有章节正文：照旧编辑原 Markdown，不必改任何新版数据。
- 添加新作品/章节：照旧增加 Markdown、更新 `content/_index.md` 里的原栏目以及对应的 `content/posts/作品名.md` 章节链接（若有目录页）；然后在仓库根目录执行 `python3 scripts/rebuild_archive.py`，将生成的 `data/archive.json` 与新增文章一起提交。
- `data/archive.json` 是自动生成的导航数据；以原始首页及各作品目录页为准。脚本只读取现有的 Markdown 和首页，生成目录数据以及三类无独立原始入口的系列页面；不会修改任何原有 Markdown。若手动修改生成文件，下次运行脚本会重新生成。脚本针对目前的首页 details/summary/blockquote 格式；若未来大改源首页结构，需要同步修改脚本。
- 原来没有独立入口的《苹果》《反进化》《在水之涘》新增 `/works/apple/`、`/works/anti-evolution/`、`/works/waterside/` 三个目录地址，原章节地址不变。原有作品目录地址直接默认展开目录；点击章节则正常阅读。收起目录可查看原作品说明和预警。
- `static/archive-skeleton/archive.css` 控制所有新版外观；`archive.js` 控制侧栏和目录。主页原有作品简介及原始排列保留。《大世界》地图的专用 CSS 单独保存在 map.css；原有文章文件仍含旧 CSS，但新版渲染时去掉旧页面级样式、统一正文颜色与字体。保留 HTML 内容、段落、强调、原有音频调用和图片引用；旧的特殊颜色、字体及部分版式不再生效。地图和播放器的实际在线呈现还须验证。
- Twikoo 仍使用原评论服务和原页面路径；APlayer CDN 与 Vercel Analytics 也保留。未连接线上服务实际测试。
- 新旧 Hugo 两套模板路径都包含在补丁内（v0.146 前后命名规则不同）。维护模板时同类文件保持一致：home.html 与 index.html；page.html 与 _default/single.html；section.html、taxonomy.html、term.html 与 _default/list.html。

## 验证范围

已核对 12 个主页作品条目、12 组目录（包括嵌套子作品）、70 条导航记录。原有 ZIP 文件逐一校验，保证完整整合版原文件字节不变。以 Go html/template 模拟 Hugo 数据执行主页和代表性阅读模板，并用 Chromium 1280px 与 390px 视口测试侧栏、自动目录、关闭恢复阅读位置与章节链接。此环境没有 Hugo 可执行文件、无法联网安装，尚未完成真正的 Hugo 编译或 Vercel 线上测试。原来的未列入目录的 HTML 文件保持原样，未主动加入公开索引。
