---
title: "代码块、排版、Mermaid 与 KaTeX"
date: 2025-10-10T16:15:00+08:00
categories: ["排版测试"]
tags: ["代码块", "Mermaid", "KaTeX"]
mermaid: true
math: true
description: "用于回归验证 Chroma 语法高亮、长代码折叠、Markdown 表格与脚注、Mermaid 13 缩放与暗黑重绘，以及 KaTeX 数学公式。"
---

本文集中验证文章正文排版、内置代码高亮折叠、Mermaid 13 图表与 KaTeX 数学公式渲染。

## 内置代码高亮与长代码折叠

短代码片段（因 `code_block.expand: 12`，默认展开）：

```yaml
code_block:
  expand: 12
mermaid:
  zoom: true
```

超过 12 行的长代码片段（默认折叠，支持展开与一键复制）：

```typescript
interface PostMetrics {
  slug: string;
  words: number;
  readingMinutes: number;
  hasDiagram: boolean;
  hasMath: boolean;
}

export function summarizeSite(posts: PostMetrics[]) {
  const totalWords = posts.reduce((acc, post) => acc + post.words, 0);
  const totalMinutes = posts.reduce((acc, post) => acc + post.readingMinutes, 0);
  const diagramCount = posts.filter((post) => post.hasDiagram).length;
  const mathCount = posts.filter((post) => post.hasMath).length;

  return {
    postCount: posts.length,
    totalWords,
    totalMinutes,
    diagramCount,
    mathCount,
  };
}
```

## 表格、任务列表与脚注

| 功能模块 | 实现方案 | 按需加载策略 |
| --- | --- | --- |
| 代码高亮 | Hugo Chroma + `render-codeblock` | 构建期完成（零前端高亮脚本） |
| 流程图 | Mermaid 13 + 原生缩放拖拽 | 仅 `mermaid: true` 页面加载 |
| 数学公式 | KaTeX（或 MathJax 4） | 仅 `math: true` 页面加载 |
| 图片灯箱 | PhotoSwipe 5.x | 仅存在图片节点时加载[^1] |

- [x] 验证亮暗模式下代码块配色对比度
- [x] 验证切换暗黑模式时 Mermaid 自动重绘
- [x] 验证窄屏下 KaTeX 长公式横向滚动表现

[^1]: 灯箱初始化脚本会先检查页面是否存在 `.article-gallery-item`，无图文章不会额外请求模块资源。

## Mermaid 13 图表

切换顶栏明暗主题，或使用图表右上角缩放按钮，验证原生缩放拖拽与重绘逻辑：

```mermaid
flowchart LR
    A[Markdown 文章] --> B[Hugo 渲染钩子]
    B --> C{Front Matter 开关}
    C -->|mermaid: true| D[按需加载 Mermaid 13]
    C -->|math: true| E[按需加载 KaTeX]
    C -->|默认| F[零额外运行时]
```

```mermaid
sequenceDiagram
    participant 读者
    participant 浏览器
    participant 本地索引
    读者->>浏览器: 打开搜索弹窗
    浏览器->>本地索引: 按需拉取 /zh-cn/algolia.json
    本地索引-->>浏览器: 返回当前语言文章数据
    浏览器-->>读者: 即时过滤并展示结果
```

## KaTeX 数学公式

行内公式使用 `\(...\)`，例如 \(E = mc^2\) 与 \(\sum_{i=1}^{n} i = \frac{n(n+1)}{2}\)。

块级公式使用 `$$...$$`：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

$$
\mathbf{R}(\theta) = \begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}, \qquad \det \mathbf{R}(\theta) = 1
$$
