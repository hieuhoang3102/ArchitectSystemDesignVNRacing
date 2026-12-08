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
  {
    label: 'C4 · Tính năng (Features)',
    items: [
      {
        label: 'Auth & Session',
        items: [
          { label: 'Class Diagram', slug: 'features/auth/class' },
          { label: 'Sequence Diagram', slug: 'features/auth/sequence' },
          { label: 'ERD', slug: 'features/auth/erd' },
        ],
      },
      {
        label: 'Core Services & Event Bus',
        items: [
          { label: 'Class Diagram', slug: 'features/core-services/class' },
          { label: 'Sequence Diagram', slug: 'features/core-services/sequence' },
        ],
      },
      {
        label: 'CDN, Loading & PSO',
        items: [
          { label: 'Class Diagram', slug: 'features/cdn-loading/class' },
          { label: 'Sequence Diagram', slug: 'features/cdn-loading/sequence' },
        ],
      },
      {
        label: 'Profile & Rank',
        items: [
          { label: 'Class Diagram', slug: 'features/profile/class' },
          { label: 'Sequence Diagram', slug: 'features/profile/sequence' },
          { label: 'ERD', slug: 'features/profile/erd' },
        ],
      },
      {
        label: 'Inventory & Wallet',
        items: [
          { label: 'Class Diagram', slug: 'features/inventory/class' },
          { label: 'Sequence Diagram', slug: 'features/inventory/sequence' },
          { label: 'ERD', slug: 'features/inventory/erd' },
        ],
      },
      {
        label: 'Shop & IAP',
        items: [
          { label: 'Class Diagram', slug: 'features/shop/class' },
          { label: 'Sequence Diagram', slug: 'features/shop/sequence' },
          { label: 'ERD', slug: 'features/shop/erd' },
        ],
      },
      {
        label: 'Daily Reward',
        items: [
          { label: 'Class Diagram', slug: 'features/daily-reward/class' },
          { label: 'Sequence Diagram', slug: 'features/daily-reward/sequence' },
          { label: 'ERD', slug: 'features/daily-reward/erd' },
        ],
      },
      {
        label: 'Achievement',
        items: [
          { label: 'Class Diagram', slug: 'features/achievement/class' },
          { label: 'Sequence Diagram', slug: 'features/achievement/sequence' },
          { label: 'ERD', slug: 'features/achievement/erd' },
        ],
      },
      {
        label: 'Battle Pass',
        items: [
          { label: 'Class Diagram', slug: 'features/battlepass/class' },
          { label: 'Sequence Diagram', slug: 'features/battlepass/sequence' },
          { label: 'ERD', slug: 'features/battlepass/erd' },
        ],
      },
      {
        label: 'Customize & Theme',
        items: [
          { label: 'Class Diagram', slug: 'features/customize/class' },
          { label: 'Sequence Diagram', slug: 'features/customize/sequence' },
          { label: 'ERD', slug: 'features/customize/erd' },
        ],
      },
      {
        label: 'Social & Rivals',
        items: [
          { label: 'Class Diagram', slug: 'features/social/class' },
          { label: 'Sequence Diagram', slug: 'features/social/sequence' },
          { label: 'ERD', slug: 'features/social/erd' },
        ],
      },
      {
        label: 'Inbox',
        items: [
          { label: 'Class Diagram', slug: 'features/inbox/class' },
          { label: 'Sequence Diagram', slug: 'features/inbox/sequence' },
          { label: 'ERD', slug: 'features/inbox/erd' },
        ],
      },
      {
        label: 'In-Match & Progression',
        items: [
          { label: 'Class Diagram', slug: 'features/in-match/class' },
          { label: 'Sequence Diagram', slug: 'features/in-match/sequence' },
        ],
      },
      {
        label: 'Setting System',
        items: [
          { label: 'Class Diagram', slug: 'features/setting/class' },
          { label: 'Sequence Diagram', slug: 'features/setting/sequence' },
        ],
      },
      {
        label: 'Tutorial & FTUE',
        items: [
          { label: 'Class Diagram', slug: 'features/tutorial/class' },
          { label: 'Sequence Diagram', slug: 'features/tutorial/sequence' },
        ],
      },
      {
        label: 'Multiplayer',
        items: [
          { label: 'Class Diagram', slug: 'features/multiplayer/class' },
          { label: 'Sequence Diagram', slug: 'features/multiplayer/sequence' },
          { label: 'ERD', slug: 'features/multiplayer/erd' },
        ],
      },
      {
        label: 'Visual, Audio & UI',
        items: [
          { label: 'Class Diagram', slug: 'features/visual/class' },
          { label: 'Sequence Diagram', slug: 'features/visual/sequence' },
        ],
      },
      {
        label: 'Debug & TrackTest',
        items: [
          { label: 'Class Diagram', slug: 'features/debug-tracktest/class' },
          { label: 'Sequence Diagram', slug: 'features/debug-tracktest/sequence' },
        ],
      },
      {
        label: 'Editor & LiveOps Tools',
        items: [
          { label: 'Class Diagram', slug: 'features/editor-liveops/class' },
          { label: 'Sequence Diagram', slug: 'features/editor-liveops/sequence' },
        ],
      },
    ],
  },
  { label: 'ERD — Dữ liệu tổng thể', slug: 'erd' },
  {
    label: 'Reference — Tra cứu',
    items: [
      { label: 'Tổng quan', slug: 'reference' },
      { label: 'Class · Struct · Interface · Enum', slug: 'reference/types' },
      { label: 'Nakama RPC & Storage', slug: 'reference/nakama' },
      { label: 'Bản đồ thư mục', slug: 'reference/folders' },
      { label: 'Thuật ngữ', slug: 'reference/glossary' },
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
