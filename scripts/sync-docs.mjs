// Builds pro/*.md and lite/*.md from the docs/ folders of the two theme repositories, so the site never drifts from them.
// Usage: node scripts/sync-docs.mjs <path to corbel-next> <path to corbel-next-lite>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [proRepo, liteRepo] = process.argv.slice(2);
if (!proRepo || !liteRepo) throw new Error('usage: sync-docs.mjs <corbel-next> <corbel-next-lite>');

const LEADS = {
  'deploy-in-5-minutes': 'Go from the code to a live Vercel deployment with only the required settings.',
  'getting-started': 'Install the app, connect a Shopify store, run it locally and deploy it.',
  configuration: 'Every setting in lib/config/index.ts, its default and what it changes.',
  'shopify-content': 'The metafields, metaobjects, menus, pages and blog the storefront reads from Shopify.',
  customization: 'Change colors, fonts and presets, add a section and find the files behind each page.',
  troubleshooting: 'Fix a build that fails, a page that does not update, an empty menu or a missing feature.',
};
const LITE_BLOB = 'https://github.com/allcommerce/corbel-next-lite/blob/main/';

function convert(edition, name, source) {
  let md = source.replace(/\r\n/g, '\n');
  const title = md.match(/^# (.+)$/m)[1];
  md = md.replace(/^# .+\n+/m, '');
  // Liquid would read these as its own syntax.
  md = md.replace(/\{\{|\{%/g, (m) => `{% raw %}${m}{% endraw %}`);
  md = md.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (all, image, text, url) => {
    if (image) throw new Error(`${edition}/${name}: images are not supported: ${url}`);
    if (/^(https?:|mailto:|#)/.test(url)) return all;
    const [path, hash] = url.split('#');
    const page = path.replace(/^\.\//, '').replace(/\.md$/, '');
    if (page in LEADS) return `[${text}]({{ '/${edition}/${page}/' | relative_url }}${hash ? `#${hash}` : ''})`;
    if (page === 'README') return `[${text}]({{ '/' | relative_url }})`;
    if (!path.startsWith('../')) throw new Error(`${edition}/${name}: unknown link ${url}`);
    // Files outside docs/: public for Lite, inside the download for Pro.
    return edition === 'lite' ? `[${text}](${LITE_BLOB}${url.slice(3)})` : text;
  });
  return `---\nlayout: default\ntitle: ${title}\npermalink: /${edition}/${name}/\nedition: ${edition}\nlead: ${LEADS[name]}\n---\n\n${md.trim()}\n`;
}

for (const [edition, repo] of [['pro', proRepo], ['lite', liteRepo]]) {
  mkdirSync(join(root, edition), { recursive: true });
  for (const name of Object.keys(LEADS)) {
    writeFileSync(join(root, edition, `${name}.md`), convert(edition, name, readFileSync(join(repo, 'docs', `${name}.md`), 'utf8')));
  }
}
console.log('synced', Object.keys(LEADS).length * 2, 'pages');
