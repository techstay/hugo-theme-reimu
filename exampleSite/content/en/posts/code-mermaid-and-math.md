---
title: "Code Blocks, Typography, Mermaid & KaTeX"
date: 2025-10-10T16:15:00+08:00
categories: ["Typography"]
tags: ["Code", "Mermaid", "KaTeX"]
mermaid: true
math: true
description: "Regression test for Chroma highlighting, long code folding, Markdown tables and footnotes, Mermaid 13 diagrams with zoom/theme redraw, and KaTeX formulas."
---

This article exercises typography, built-in syntax highlighting, Mermaid 13 diagrams, and KaTeX math rendering.

## Built-in Code Highlighting & Folding

Short snippet (remains expanded because `code_block.expand: 12`):

```yaml
code_block:
  expand: 12
mermaid:
  zoom: true
```

Longer snippet (> 12 lines, collapsed by default with copy and expand buttons):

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

## Tables, Task Lists & Footnotes

| Feature | Engine | Loaded On Demand |
| --- | --- | --- |
| Code Highlight | Hugo Chroma + `render-codeblock` | Always (zero JS highlighter) |
| Diagrams | Mermaid 13 + native zoom/pan | Only when `mermaid: true` |
| Math | KaTeX (or MathJax 4) | Only when `math: true` |
| Lightbox | PhotoSwipe 5.x | Only when images exist[^1] |

- [x] Verify dark-mode syntax token contrast
- [x] Verify Mermaid theme redraw on dark-mode toggle
- [x] Verify KaTeX display overflow handling on narrow screens

[^1]: Lightbox initialization skips pages without `.article-gallery-item` anchors, avoiding unnecessary module downloads.

## Mermaid 13 Diagrams

Toggle light/dark mode or use the zoom controls to verify native redraw and pan/zoom behavior:

```mermaid
flowchart LR
    A[Markdown Post] --> B[Hugo Render Hooks]
    B --> C{Front Matter Flags}
    C -->|mermaid: true| D[Load Mermaid 13]
    C -->|math: true| E[Load KaTeX]
    C -->|default| F[Zero Extra Runtime]
```

```mermaid
sequenceDiagram
    participant Reader
    participant Browser
    participant SearchIndex
    Reader->>Browser: Open Search Modal
    Browser->>SearchIndex: Fetch /algolia.json on demand
    SearchIndex-->>Browser: Language-scoped JSON records
    Browser-->>Reader: Instant filtered results
```

## KaTeX Math Formulas

Inline math uses `\(...\)`, such as \(E = mc^2\) and \(\sum_{i=1}^{n} i = \frac{n(n+1)}{2}\).

Display equations use `$$...$$`:

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

$$
\mathbf{R}(\theta) = \begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}, \qquad \det \mathbf{R}(\theta) = 1
$$
