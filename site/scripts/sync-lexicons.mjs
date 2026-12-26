import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEXICONS_SRC = path.resolve(__dirname, '../../lexicons');
const DOCS_OUT = path.resolve(__dirname, '../src/content/docs/lexicons');
const PUBLIC_OUT = path.resolve(__dirname, '../public/lexicons');

const NAMESPACE_META = {
  actor: {
    order: 1,
    title: 'Actor Namespace',
    summary: 'Industry identity, talent/company media kits, submission hooks, and external registry links.',
  },
  catalog: {
    order: 2,
    title: 'Catalog Namespace',
    summary: 'Canonical and spoke creative-work schemas for movies, series, seasons, episodes, and credits.',
  },
  delivery: {
    order: 3,
    title: 'Delivery Namespace',
    summary: 'Streaming offers, territory eligibility, 24/7 linear channels, broadcast EPG slots, venues, and theatrical screenings.',
  },
  social: {
    order: 4,
    title: 'Social & Industry Namespace',
    summary: 'Reviews, linked AT Protocol blog essays, watchlists, festival lineups, sales representation, and casting/crew opportunities.',
  },
};

async function walkJsonFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkJsonFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(full);
    }
  }
  return files.sort();
}

function escapeCell(text) {
  if (!text) return '—';
  return String(text)
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function resolveRefLink(ref, currentId) {
  if (!ref) return '`ref`';
  if (ref.startsWith('#')) {
    const anchor = ref.slice(1).toLowerCase();
    return `[\`${ref}\`](#${anchor})`;
  }
  const [nsid, hash] = ref.split('#');
  const parts = nsid.split('.');
  if (parts.length === 4 && parts[0] === 'org' && parts[1] === 'titlegraph') {
    const ns = parts[2];
    const name = parts[3];
    const suffix = hash ? `#${hash.toLowerCase()}` : '';
    const label = nsid === currentId && hash ? `#${hash}` : ref;
    return `[\`${label}\`](/lexicons/${ns}/${name}/${suffix})`;
  }
  return `\`${ref}\``;
}

function formatPropertyType(prop, currentId) {
  if (!prop || typeof prop !== 'object') return '`unknown`';
  const details = [];

  let base = `\`${prop.type || 'unknown'}\``;
  if (prop.type === 'ref' && prop.ref) {
    base = resolveRefLink(prop.ref, currentId);
  } else if (prop.type === 'array' && prop.items) {
    const inner =
      prop.items.type === 'ref' && prop.items.ref
        ? resolveRefLink(prop.items.ref, currentId)
        : `\`${prop.items.type || 'any'}\``;
    base = `array of ${inner}`;
    if (prop.items.format) details.push(`item format: \`${prop.items.format}\``);
    if (prop.items.maxLength) details.push(`item maxLen: ${prop.items.maxLength}`);
  } else if (prop.type === 'blob') {
    if (Array.isArray(prop.accept) && prop.accept.length > 0) {
      details.push(`accept: ${prop.accept.map((a) => `\`${a}\``).join(', ')}`);
    }
  }

  if (prop.format) details.push(`format: \`${prop.format}\``);
  if (prop.const !== undefined) details.push(`const: \`"${prop.const}"\``);
  if (Array.isArray(prop.enum)) {
    details.push(`enum: ${prop.enum.map((e) => `\`"${e}"\``).join(', ')}`);
  }
  if (prop.minimum !== undefined) details.push(`min: ${prop.minimum}`);
  if (prop.maximum !== undefined) details.push(`max: ${prop.maximum}`);
  if (prop.maxLength !== undefined) details.push(`maxLen: ${prop.maxLength}`);

  return details.length > 0 ? `${base} (${details.join('; ')})` : base;
}

function renderObjectTable(objSchema, currentId) {
  const props = objSchema?.properties || {};
  const requiredSet = new Set(objSchema?.required || []);
  const entries = Object.entries(props);
  if (entries.length === 0) return '_No properties defined._\n';

  const lines = [
    '| Property | Type & Constraints | Required | Description |',
    '| :--- | :--- | :---: | :--- |',
  ];

  for (const [propName, propDef] of entries) {
    const isReq = requiredSet.has(propName) ? '**Yes**' : 'No';
    const typeCol = escapeCell(formatPropertyType(propDef, currentId));
    const descCol = escapeCell(propDef?.description || '');
    lines.push(`| \`${propName}\` | ${typeCol} | ${isReq} | ${descCol} |`);
  }
  return lines.join('\n') + '\n';
}

function renderLexiconMarkdown(schema, relJsonPath) {
  const id = schema.id;
  const parts = id.split('.');
  const ns = parts[2];
  const shortName = parts[3];
  const defs = schema.defs || {};
  const mainDef = defs.main;

  const mainDesc =
    mainDef?.description ||
    defs.metadata?.description ||
    `Official AT Protocol Lexicon definition for ${id}.`;

  const githubUrl = `https://github.com/titlegraph/standard/blob/main/lexicons/${relJsonPath}`;
  const rawUrl = `/lexicons/${relJsonPath}`;

  const out = [];
  out.push('---');
  out.push(`title: "${ns}.${shortName}"`);
  out.push(`description: ${JSON.stringify(mainDesc)}`);
  out.push('---');
  out.push('');
  out.push(`**NSID:** \`${id}\``);
  out.push('');
  out.push(mainDesc);
  out.push('');

  const metaBadges = [`**Lexicon Version:** \`${schema.lexicon}\``];
  if (mainDef?.type === 'record') {
    metaBadges.push(`**Kind:** \`record\``);
    metaBadges.push(`**Record Key (\`rkey\`):** \`${mainDef.key || 'any'}\``);
  } else {
    metaBadges.push(`**Kind:** \`shared definitions\``);
  }
  out.push(metaBadges.join(' · '));
  out.push('');
  out.push(
    `[View Source on GitHub](${githubUrl}) · [Download Raw JSON Schema](${rawUrl})`
  );
  out.push('');
  out.push('---');
  out.push('');

  // Render `main` first if present, followed by all remaining defs alphabetically
  const orderedDefNames = [
    ...(defs.main ? ['main'] : []),
    ...Object.keys(defs)
      .filter((k) => k !== 'main')
      .sort(),
  ];

  for (const defName of orderedDefNames) {
    const def = defs[defName];
    out.push(`## ${defName}`);
    out.push('');
    out.push(`**Type:** \`${def.type}\``);
    out.push('');
    if (def.description && defName !== 'main') {
      out.push(def.description);
      out.push('');
    }
    if (def.type === 'record' && def.record) {
      out.push(renderObjectTable(def.record, id));
    } else if (def.type === 'object') {
      out.push(renderObjectTable(def, id));
    } else {
      out.push('```json');
      out.push(JSON.stringify(def, null, 2));
      out.push('```');
    }
    out.push('');
  }

  out.push('---');
  out.push('');
  out.push('<details>');
  out.push(`<summary>View Full Raw Lexicon JSON (<code>${id}</code>)</summary>`);
  out.push('');
  out.push('```json');
  out.push(JSON.stringify(schema, null, 2));
  out.push('```');
  out.push('');
  out.push('</details>');
  out.push('');

  return out.join('\n');
}

async function main() {
  await fs.rm(DOCS_OUT, { recursive: true, force: true });
  await fs.rm(PUBLIC_OUT, { recursive: true, force: true });
  await fs.mkdir(DOCS_OUT, { recursive: true });
  await fs.mkdir(PUBLIC_OUT, { recursive: true });

  const jsonFiles = await walkJsonFiles(LEXICONS_SRC);
  const byNamespace = new Map();

  for (const file of jsonFiles) {
    const relPath = path.relative(LEXICONS_SRC, file).replace(/\\/g, '/');
    const raw = await fs.readFile(file, 'utf8');
    const schema = JSON.parse(raw);

    // 1. Copy raw JSON to public/lexicons/... so https://titlegraph.org/lexicons/... works directly
    const pubDest = path.join(PUBLIC_OUT, relPath);
    await fs.mkdir(path.dirname(pubDest), { recursive: true });
    await fs.writeFile(pubDest, raw, 'utf8');

    // 2. Generate Markdown reference page in src/content/docs/lexicons/<ns>/<name>.md
    const parts = schema.id.split('.');
    const ns = parts[2];
    const name = parts[3];

    const docDest = path.join(DOCS_OUT, ns, `${name}.md`);
    await fs.mkdir(path.dirname(docDest), { recursive: true });
    await fs.writeFile(docDest, renderLexiconMarkdown(schema, relPath), 'utf8');

    if (!byNamespace.has(ns)) byNamespace.set(ns, []);
    byNamespace.get(ns).push({
      id: schema.id,
      ns,
      name,
      kind: schema.defs?.main?.type || 'defs',
      key: schema.defs?.main?.key || '—',
      description:
        schema.defs?.main?.description ||
        schema.defs?.metadata?.description ||
        '',
      rawUrl: `/lexicons/${relPath}`,
    });
  }

  // 3. Generate Overview Index Page at src/content/docs/lexicons/index.md
  const indexLines = [
    '---',
    'title: "All Lexicons (Overview)"',
    'description: "Complete directory of official AT Protocol Lexicons in the org.titlegraph.* standard."',
    'sidebar:',
    '  order: 0',
    '---',
    '',
    'Every schema below is automatically generated from [`lexicons/org/titlegraph/`](https://github.com/titlegraph/standard/tree/main/lexicons/org/titlegraph) and published both as TypeScript types in [`@titlegraph/lexicons`](https://www.npmjs.com/package/@titlegraph/lexicons) and as raw JSON endpoints on `titlegraph.org`.',
    '',
  ];

  const sortedNamespaces = Array.from(byNamespace.keys()).sort(
    (a, b) => (NAMESPACE_META[a]?.order ?? 99) - (NAMESPACE_META[b]?.order ?? 99)
  );

  for (const ns of sortedNamespaces) {
    const meta = NAMESPACE_META[ns] || { title: `${ns} Namespace`, summary: '' };
    indexLines.push(`## ${meta.title} (\`org.titlegraph.${ns}.*\`)`);
    indexLines.push('');
    if (meta.summary) {
      indexLines.push(meta.summary);
      indexLines.push('');
    }
    indexLines.push('| NSID | Kind | Key (`rkey`) | Description | Raw JSON |');
    indexLines.push('| :--- | :---: | :---: | :--- | :---: |');
    for (const item of byNamespace.get(ns)) {
      indexLines.push(
        `| [\`${item.id}\`](/lexicons/${item.ns}/${item.name}/) | \`${item.kind}\` | \`${item.key}\` | ${escapeCell(
          item.description
        )} | [JSON](${item.rawUrl}) |`
      );
    }
    indexLines.push('');
  }

  await fs.writeFile(path.join(DOCS_OUT, 'index.md'), indexLines.join('\n'), 'utf8');
  console.log(`[sync-lexicons] Generated ${jsonFiles.length} lexicon pages and raw JSON endpoints.`);
}

main().catch((err) => {
  console.error('[sync-lexicons] Failed:', err);
  process.exit(1);
});
