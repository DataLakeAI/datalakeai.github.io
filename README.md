# DataLakeAI 技术博客

个人技术笔记，使用 GitHub Pages 内置 Jekyll 构建。

## 写文章

在 `_posts/` 新建文件，命名为 `YYYY-MM-DD-slug.md`，加入如下文章头：

```yaml
---
layout: post
title: "文章标题"
category: "数据库"
description: "一句话摘要"
---
```

将正文写成 Markdown，提交到 main 分支。GitHub Pages 会自动构建，首页自动列出文章。

## 维护

- `_config.yml`：站点名称、描述、路由
- `_layouts/`：页面布局与样式
- `index.html`：首页

网站： https://datalakeai.github.io

请注意仓库和网站均公开，不要提交客户数据、密钥、私有文档或个人敏感信息。
