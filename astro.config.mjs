// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import { LikeC4VitePlugin } from 'likec4/vite-plugin';
import rehypeBaseLinks from './src/rehype-base-links.mjs';
import remarkSourceLinks from './src/remark-source-links.mjs';

const site = process.env.SITE_URL || 'http://localhost:4321';
const rawBase = process.env.BASE_PATH || '/';
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

// Blob root của repo chứa source Unreal, ví dụ
// `https://github.com/<org>/PrototypeRacing/blob/main`. Chưa set (project chưa
// lên GitHub) nghĩa là link `../../Source/...` hiện thành text thường thay vì
// link bấm được — xem src/remark-source-links.mjs.
const sourceBaseUrl = process.env.SOURCE_BASE_URL || '';

const sidebar = [
  { label: 'Tổng quan', slug: 'index' },
  { label: 'C1 · C2 · C3 — Kiến trúc Inbox', slug: 'architecture' },
  {
    label: 'C4 · Code (Mermaid)',
    items: [
      { label: 'Class Diagram', slug: 'c4/class' },
      { label: 'ERD — dữ liệu', slug: 'c4/erd' },
      { label: 'Sequence — các luồng chính', slug: 'c4/sequence' },
    ],
  },
];

export default defineConfig({
  site,
  base,
  output: 'static',
  markdown: {
    remarkPlugins: [[remarkSourceLinks, { baseUrl: sourceBaseUrl }]],
    rehypePlugins: [[rehypeBaseLinks, { base }]],
  },
  integrations: [
    // Phải chạy trước mdx() để fence ```mermaid được biến đổi trước khi MDX
    // tiếp quản pipeline.
    mermaid({ autoTheme: true }),
    react(),
    starlight({
      title: 'VNRacing · Inbox Architecture',
      description: 'Kiến trúc tính năng Inbox của VNRacing theo mô hình C4.',
      defaultLocale: 'root',
      locales: { root: { label: 'Tiếng Việt', lang: 'vi' } },
      sidebar,
      customCss: ['./src/styles/layout.css', './src/styles/mermaid.css'],
      head: [
        {
          tag: 'script',
          attrs: { src: `${base === '/' ? '' : base}/mermaid-zoom.js`, defer: true },
        },
      ],
    }),
    mdx(),
  ],
  vite: {
    plugins: [
      LikeC4VitePlugin({
        workspace: './likec4',
        throwIfInvalid: true,
      }),
    ],
  },
});
