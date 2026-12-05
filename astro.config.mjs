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
  { label: 'C1 · C2 · C3 — Kiến trúc hệ thống', slug: 'architecture' },
  { label: 'ERD — Dữ liệu tổng thể', slug: 'erd' },
  {
    label: 'C4 · Tính năng (Features)',
    items: [
      {
        label: 'Inbox',
        items: [
          { label: 'Class Diagram', slug: 'features/inbox/class' },
          { label: 'Sequence Diagram', slug: 'features/inbox/sequence' },
          { label: 'ERD', slug: 'features/inbox/erd' },
        ],
      },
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
      title: 'VNRacing · System Architecture',
      description: 'Kiến trúc tổng thể hệ thống VNRacing theo mô hình C4 (C1–C3 bằng LikeC4, C4 theo từng tính năng bằng Mermaid).',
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
      // Cast Vite 8 PluginOption from likec4@1.61.x to Astro 6's Vite 7 PluginOption type.
      /** @type {any} */ (
        LikeC4VitePlugin({
          workspace: './likec4',
          throwIfInvalid: true,
        })
      ),
    ],
  },
});
