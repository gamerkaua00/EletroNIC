import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
const www = join(root, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, 'css'), { recursive: true });
mkdirSync(join(www, 'js'), { recursive: true });
mkdirSync(join(www, 'vendor'), { recursive: true });
// CSS dividido por seção; prefixo numérico define a ordem da cascata.
const css = readdirSync(join(root, 'css')).filter(f => f.endsWith('.css')).sort()
  .map(f => readFileSync(join(root, 'css', f), 'utf8')).join('\n');
writeFileSync(join(www, 'css', 'styles.css'), css);
cpSync(join(root, 'js'), join(www, 'js'), { recursive: true });
cpSync(join(root, 'vendor'), join(www, 'vendor'), { recursive: true });
cpSync(join(root, 'index.html'), join(www, 'index.html'));
if (existsSync(join(root, 'privacy-policy.html'))) cpSync(join(root, 'privacy-policy.html'), join(www, 'privacy-policy.html'));
// Ícone otimizado (512px) gerado em assets/icon-512.png; fallback para icon.png.
const icon = existsSync(join(root, 'assets', 'icon-512.png')) ? join(root, 'assets', 'icon-512.png') : join(root, 'icon.png');
cpSync(icon, join(www, 'icon.png'));
console.log('www preparado:', www);
