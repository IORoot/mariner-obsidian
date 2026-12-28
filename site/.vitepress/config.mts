import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';
import { mariner } from './mariner.mts';

// The path GitHub Pages serves the site from.
const base = '/mariner-obsidian/';

// The versions this project runs, shown beside the title on every page.
const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const versions = `Plugin ${pkg.version} · Mariner.js ${pkg.dependencies['mariner-js']}`;

export default defineConfig({
  base,
  title: 'Mariner for Obsidian',
  description: 'Draw interactive isometric diagrams from text in your Obsidian notes',
  srcExclude: ['README.md'],
  cleanUrls: true,
  lastUpdated: true,
  appearance: 'dark',
  head: [
    ['style', {}, '.versions{display:block;width:max-content;padding:0 7px;border:1px solid var(--vp-c-divider);border-radius:999px;font-size:10px;line-height:14px;font-weight:500;color:var(--vp-c-text-2)}'],
    ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
    ['link', { rel: 'icon', href: `${base}favicon-32.png`, type: 'image/png', sizes: '32x32' }],
  ],
  markdown: { languages: [mariner] },
  themeConfig: {
    siteTitle: `Mariner for Obsidian <span class="versions">${versions}</span>`,
    logo: { light: '/logo.svg', dark: '/logo-dark.svg', alt: '' },
    search: { provider: 'local' },
    outline: [2, 3],
    nav: [
      { text: 'Getting started', link: '/getting-started' },
      { text: 'Diagram syntax', link: 'https://marinerjs.com/syntax/' },
    ],
    sidebar: [
      {
        text: 'Start here',
        items: [
          { text: 'Install', link: '/install' },
          { text: 'Getting started', link: '/getting-started' },
        ],
      },
      {
        text: 'Using the plugin',
        items: [
          { text: 'Diagrams in your notes', link: '/diagrams' },
          { text: 'Look around a diagram', link: '/looking-around' },
          { text: 'Settings and limits', link: '/settings' },
          { text: 'Troubleshooting', link: '/troubleshooting' },
        ],
      },
      { text: 'Changelog', items: [{ text: 'What changed', link: '/changelog' }] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/IORoot/mariner-obsidian' }],
  },
});
