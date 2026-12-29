import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const schemaPath = path.join(rootDir, 'data', 'schema.json');
const dataPath = path.join(rootDir, 'data', 'breaches.json');

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const validate = ajv.compile(schema);
const valid = validate(data);

if (!valid) {
  console.error('❌ data/breaches.json failed schema validation:\n');
  for (const err of validate.errors ?? []) {
    console.error(`  • ${err.instancePath || '(root)'}: ${err.message}`);
  }
  process.exit(1);
}

// Additional integrity checks beyond JSON Schema
const ids = new Set();
const blockedHosts = ['vertexaisearch.cloud.google.com', 'reddit.com', 'facebook.com', 'twitter.com', 'x.com', 't.me'];
const errors = [];

for (const item of data.breaches) {
  if (ids.has(item.id)) {
    errors.push(`Duplicate breach id: ${item.id}`);
  }
  ids.add(item.id);

  for (const src of item.sources) {
    try {
      const host = new URL(src.url).hostname.replace(/^www\./, '');
      if (blockedHosts.some((b) => host === b || host.endsWith(`.${b}`))) {
        errors.push(`Non-authoritative or redirect URL in ${item.id}: ${src.url}`);
      }
    } catch {
      errors.push(`Invalid URL in ${item.id}: ${src.url}`);
    }
  }
}

if (errors.length > 0) {
  console.error('❌ Integrity checks failed:\n');
  for (const e of errors) console.error(`  • ${e}`);
  process.exit(1);
}

console.log(`✅ Validated ${data.breaches.length} breach records against data/schema.json (all authoritative sources verified).`);
