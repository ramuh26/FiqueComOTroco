import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const iconSrc = path.join(root, 'assets', 'icon.png');
const appleIconDest = path.join(distDir, 'apple-touch-icon.png');
const indexPath = path.join(distDir, 'index.html');
const manifestPath = path.join(distDir, 'manifest.json');

if (!fs.existsSync(distDir)) {
  console.error('Pasta dist/ não encontrada. Rode "npx.cmd expo export --platform web" primeiro.');
  process.exit(1);
}

// 1. Copia o ícone 1024x1024 para apple-touch-icon.png
fs.copyFileSync(iconSrc, appleIconDest);

// 2. Cria manifest.json para suporte PWA completo
const manifest = {
  name: 'Fique Com o Troco',
  short_name: 'Troco',
  description: 'Calcule e confira seu troco em dinheiro vivo na hora.',
  start_url: '/',
  display: 'standalone',
  background_color: '#F1F5F9',
  theme_color: '#FFFFFF',
  lang: 'pt-BR',
  icons: [
    {
      src: '/apple-touch-icon.png',
      sizes: '1024x1024',
      type: 'image/png',
      purpose: 'any',
    },
  ],
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

// 3. Injeta meta tags do iOS Safari e link do manifest no index.html
let html = fs.readFileSync(indexPath, 'utf8');
const pwaTags = [
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
  '<meta name="apple-mobile-web-app-title" content="Fique Com o Troco" />',
  '<link rel="manifest" href="/manifest.json" />',
].join('\n    ');

if (!html.includes('apple-touch-icon')) {
  html = html.replace('</head>', `    ${pwaTags}\n  </head>`);
  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log('PWA configurado com sucesso em dist/ (apple-touch-icon.png + manifest.json + index.html).');
