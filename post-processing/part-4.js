import { promises as fs } from "fs";
import path from "path";

const BASE_PATH = './hugo/content/';

const LANG_TITLES = {
  sh:         'Run in terminal',
  bash:       'Run in terminal',
  console:    'Run in terminal',
  shell:      'Run in terminal',
  powershell: 'Run in terminal',
  yaml:       'example.yaml',
  yml:        'example.yaml',
  json:       'example.json',
  text:       'Output',
  txt:        'Output',
  dockerfile: 'Dockerfile',
  ts:         'example.ts',
  typescript: 'example.ts',
  go:         'example.go',
  py:         'example.py',
  python:     'example.py',
  js:         'example.js',
  javascript: 'example.js',
  html:       'example.html',
  css:        'example.css',
  toml:       'example.toml',
  xml:        'example.xml',
  md:         'example.md',
  mermaid:    null, // skip — rendered as diagrams
};

await main();

async function main() {
  if (!process.argv.includes('--add-code-titles')) {
    console.log('Available commands:');
    console.log('--add-code-titles : Add title="..." to fenced code blocks that are missing one');
    return;
  }
  await processDirectory(BASE_PATH);
}

async function processDirectory(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await processDirectory(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      await processFile(fullPath);
    }
  }
}

async function processFile(filePath) {
  const original = await fs.readFile(filePath, 'utf8');
  const updated = addMissingTitles(original);
  if (updated !== original) {
    await fs.writeFile(filePath, updated, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

function addMissingTitles(content) {
  const lines = content.split('\n');
  let insideFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  return lines.map(line => {
    if (!insideFence) {
      const match = line.match(/^(`{3,}|~{3,})(\S*)(.*)$/);
      if (!match) return line;

      const [, fence, lang, rest] = match;
      insideFence = true;
      fenceChar = fence[0];
      fenceLen = fence.length;

      if (rest.includes('title=') || lang.includes('title=')) return line;

      const langKey = lang.toLowerCase();
      if (langKey === 'mermaid') return line;

      const title = LANG_TITLES[langKey] ?? (lang ? `example.${langKey}` : 'Run in terminal');
      if (title === null) return line;

      return `${fence}${lang} title="${title}"${rest ? ' ' + rest.trim() : ''}`;
    }

    const closing = line.match(/^(`{3,}|~{3,})\s*$/);
    if (closing && closing[1][0] === fenceChar && closing[1].length >= fenceLen) {
      insideFence = false;
    }
    return line;
  }).join('\n');
}
