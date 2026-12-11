import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SOURCE_DIR = path.resolve('src/content/actualites/fr');
const CONTENT_ROOT = path.resolve('src/content/actualites');

const TARGET_LANGS = {
  ar: { name: 'Arabic', deepl: 'AR' },
  en: { name: 'English', deepl: 'EN-GB' },
  es: { name: 'Spanish', deepl: 'ES' },
  pt: { name: 'Portuguese', deepl: 'PT-PT' },
  it: { name: 'Italian', deepl: 'IT' },
  de: { name: 'German', deepl: 'DE' },
  uk: { name: 'Ukrainian', deepl: 'UK' },
  ru: { name: 'Russian', deepl: 'RU' },
  tr: { name: 'Turkish', deepl: 'TR' },
  nl: { name: 'Dutch', deepl: 'NL' },
  ro: { name: 'Romanian', deepl: 'RO' },
  pl: { name: 'Polish', deepl: 'PL' },
  bg: { name: 'Bulgarian', deepl: 'BG' },
};

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const DEEPL_API_KEY = process.env.DEEPL_API_KEY || '';
const FORCE = process.env.FORCE_TRANSLATE === 'true';

if (!GEMINI_API_KEY && !DEEPL_API_KEY) {
  console.log('ℹ️ Aucune clé GEMINI_API_KEY ni DEEPL_API_KEY configurée : étape de traduction ignorée.');
  process.exit(0);
}

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex').slice(0, 16);
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('Frontmatter YAML introuvable');
  const rawYaml = match[1];
  const body = match[2].trim();
  const data = {};

  for (const line of rawYaml.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    }
    data[key] = val;
  }
  return { data, body };
}

function escapeYamlString(str) {
  return `"${String(str || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ')}"`;
}

function serializeArticle(meta, body) {
  const lines = [
    '---',
    `title: ${escapeYamlString(meta.title)}`,
    `date: ${meta.date}`,
    `draft: ${meta.draft}`,
    `category: ${escapeYamlString(meta.category)}`,
    `summary: ${escapeYamlString(meta.summary)}`,
    `source_hash: ${escapeYamlString(meta.source_hash)}`,
    '---',
    '',
    body.trim(),
    '',
  ];
  return lines.join('\n');
}

function stripDangerousHtml(text) {
  return String(text || '')
    .replace(/<\s*script[\s\S]*?<\/\s*script\s*>/gi, '')
    .replace(/<\s*iframe[\s\S]*?<\/\s*iframe\s*>/gi, '')
    .replace(/javascript\s*:/gi, '');
}

async function translateWithGemini(langCode, langName, meta, body) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
  const prompt = [
    `You are translating a French parent-teacher association (APE) school blog post into ${langName} (${langCode}).`,
    `Context: French public nursery & elementary school ("Groupe scolaire Pierre et Marie Curie", La Celle-Saint-Cloud, France).`,
    `Rules:`,
    `- Keep school-specific French acronyms clear (e.g. keep "ATSEM" and briefly explain if helpful, keep "ecolecurie.fr", "GS/MS/PS", proper names).`,
    `- Keep Markdown formatting (headings ###, bullet lists *, bold **).`,
    `- NEVER add raw HTML tags or scripts.`,
    `- Return ONLY valid JSON with exact keys: "title", "category", "summary", "body".`,
    ``,
    JSON.stringify({
      title: meta.title,
      category: meta.category,
      summary: meta.summary,
      body,
    }),
  ].join('\n');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: GEMINI_MODEL.startsWith('gemini-4')
        ? {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: 'LOW' },
          }
        : {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Réponse Gemini vide');

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    title: stripDangerousHtml(parsed.title || meta.title),
    category: stripDangerousHtml(parsed.category || meta.category),
    summary: stripDangerousHtml(parsed.summary || meta.summary),
    body: stripDangerousHtml(parsed.body || body),
  };
}

async function translateWithDeepL(deeplTarget, meta, body) {
  const isFree = DEEPL_API_KEY.endsWith(':fx');
  const endpoint = isFree
    ? 'https://api-free.deepl.com/v2/translate'
    : 'https://api.deepl.com/v2/translate';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: [meta.title, meta.category, meta.summary, body],
      source_lang: 'FR',
      target_lang: deeplTarget,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`DeepL API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const json = await res.json();
  const tr = json.translations || [];
  if (tr.length < 4) throw new Error('Réponse DeepL incomplète');

  return {
    title: stripDangerousHtml(tr[0].text),
    category: stripDangerousHtml(tr[1].text),
    summary: stripDangerousHtml(tr[2].text),
    body: stripDangerousHtml(tr[3].text),
  };
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.log('Aucun dossier source français trouvé.');
    return;
  }

  const files = fs.readdirSync(SOURCE_DIR).filter((f) => f.endsWith('.md'));
  let updatedCount = 0;

  for (const file of files) {
    const srcPath = path.join(SOURCE_DIR, file);
    const srcContent = fs.readFileSync(srcPath, 'utf8');
    const { data: srcMeta, body: srcBody } = parseFrontmatter(srcContent);
    const hash = sha256(srcContent);

    for (const [langCode, cfg] of Object.entries(TARGET_LANGS)) {
      const destDir = path.join(CONTENT_ROOT, langCode);
      const destPath = path.join(destDir, file);
      fs.mkdirSync(destDir, { recursive: true });

      if (!FORCE && fs.existsSync(destPath)) {
        const existing = fs.readFileSync(destPath, 'utf8');
        try {
          const { data: existingMeta } = parseFrontmatter(existing);
          if (existingMeta.source_hash === hash) {
            continue; // Déjà à jour !
          }
          // Si le fichier a été relu/modifié manuellement sans source_hash, ne pas écraser sauf FORCE
          if (!existingMeta.source_hash && existingMeta.title) {
            console.log(`⏭️  ${langCode}/${file} existe déjà (traduction manuelle préservée).`);
            continue;
          }
        } catch {
          // On régénère si malformé
        }
      }

      console.log(`🌍 Traduction de ${file} vers ${langCode} (${DEEPL_API_KEY ? 'DeepL' : 'Gemini'})...`);
      const translated = DEEPL_API_KEY
        ? await translateWithDeepL(cfg.deepl, srcMeta, srcBody)
        : await translateWithGemini(langCode, cfg.name, srcMeta, srcBody);

      const output = serializeArticle(
        {
          title: translated.title,
          date: srcMeta.date,
          draft: srcMeta.draft || 'false',
          category: translated.category,
          summary: translated.summary,
          source_hash: hash,
        },
        translated.body
      );

      fs.writeFileSync(destPath, output, 'utf8');
      updatedCount++;

      // Petite pause anti rate-limit sur les offres gratuites
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  console.log(`✅ Terminé : ${updatedCount} fichier(s) traduit(s) ou mis à jour.`);
}

main().catch((err) => {
  console.error('❌ Erreur traduction :', err.message);
  process.exit(1);
});
