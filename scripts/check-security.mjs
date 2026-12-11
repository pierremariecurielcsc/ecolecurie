import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = path.resolve('src/content/actualites');
const FORBIDDEN_MD_PATTERNS = [
  { name: 'Balise <script>', regex: /<\s*script\b/i },
  { name: 'Balise <iframe>', regex: /<\s*iframe\b/i },
  { name: 'Balise <object>/<embed>', regex: /<\s*(object|embed)\b/i },
  { name: 'Lien javascript:', regex: /javascript\s*:/i },
  { name: 'Attribut événement HTML (onclick, onerror...)', regex: /\son[a-z]{2,15}\s*=/i },
];

const FORBIDDEN_SECRET_PATTERNS = [
  { name: 'Clé API Google/Gemini potentielle', regex: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'Token GitHub potentiel', regex: /gh[pousr]_[0-9A-Za-z]{30,}/ },
  { name: 'Clé privée SSH/PEM', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

const errors = [];

function walk(dir, callback) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.astro', '.git'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, callback);
    else callback(full);
  }
}

// 1. Vérifier tous les articles Markdown contre les injections HTML/XSS
walk(CONTENT_DIR, (file) => {
  if (!file.endsWith('.md')) return;
  const text = fs.readFileSync(file, 'utf8');
  for (const rule of FORBIDDEN_MD_PATTERNS) {
    if (rule.regex.test(text)) {
      errors.push(`[XSS/HTML interdit] ${path.relative(process.cwd(), file)} : ${rule.name}`);
    }
  }
});

// 2. Vérifier qu'aucune clé API ou clé privée n'a été commitée par erreur
walk(process.cwd(), (file) => {
  const rel = path.relative(process.cwd(), file);
  if (rel.endsWith('check-security.mjs')) return;
  if (!/\.(md|ts|js|mjs|astro|yml|yaml|json|css|html|txt)$/.test(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  for (const rule of FORBIDDEN_SECRET_PATTERNS) {
    if (rule.regex.test(text)) {
      errors.push(`[Secret détecté] ${rel} : ${rule.name}`);
    }
  }
});

if (errors.length > 0) {
  console.error('❌ Échec du contrôle de sécurité :');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log('✅ Contrôle de sécurité OK (zéro XSS dans les articles, zéro secret détecté).');
