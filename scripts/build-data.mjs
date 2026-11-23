import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'public', 'data', 'projects');
const out = join(process.cwd(), 'public', 'data', 'projects.json');

if (!existsSync(dir)) {
  console.log('Nenhum diretório public/data/projects encontrado; mantendo projects.json atual.');
  process.exit(0);
}

const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const projects = files
  .map((file) => {
    const id = file.replace(/\.json$/i, '');
    const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    return { id, ...data };
  })
  .filter((p) => p.published !== false)
  .sort((a, b) => {
    const fa = a.featured ? 1 : 0;
    const fb = b.featured ? 1 : 0;
    if (fb !== fa) return fb - fa;
    const oa = Number.isFinite(a.order) ? a.order : 100;
    const ob = Number.isFinite(b.order) ? b.order : 100;
    if (oa !== ob) return oa - ob;
    return (b.year || 0) - (a.year || 0);
  });

writeFileSync(out, JSON.stringify({ projects }, null, 2) + '\n', 'utf8');
console.log(`Gerado public/data/projects.json com ${projects.length} projeto(s) publicado(s).`);
