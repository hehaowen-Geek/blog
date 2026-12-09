# 2_haowen_V 的博客

使用 Astro 和 Vue 生成静态页面。文章保存在 `content/posts/`，个人简介和友链资料位于 `src/data/`，站点设置位于 `blog.config.ts`。

## 本地运行

使用 Node.js 26 和 pnpm 11。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

使用 `pnpm new "文章标题"` 创建草稿，完成后将文章头部的 `draft` 设为 `false`。`pnpm build` 将站点输出到 `dist/`，可用 `pnpm preview` 预览。

文章订阅地址为 `/atom.xml`，友链订阅列表为 `/friends.opml`。仓库保留早期版本的许可证及历史记录。
