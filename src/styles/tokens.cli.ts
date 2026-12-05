import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateTokensCss } from './tokensGenerator';

export function runTokenGeneration(rootDir = process.cwd()): number {
  const inputPath = resolve(rootDir, 'design/tokens.json');
  const outputPath = resolve(rootDir, 'src/styles/tokens.css');

  const rawText = readFileSync(inputPath, 'utf8');
  const parsed = JSON.parse(rawText) as unknown;
  const css = generateTokensCss(parsed);

  writeFileSync(outputPath, css, 'utf8');
  console.log(`Generated ${outputPath} from ${inputPath}`);
  return 0;
}

const code = runTokenGeneration();
if (code !== 0) {
  process.exitCode = code;
}
