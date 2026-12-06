import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateContentBundle } from './validator';

function readJsonFile(filePath: string, required: boolean, errors: string[]): unknown {
  if (!existsSync(filePath)) {
    if (required) {
      errors.push(`Missing required data file: ${filePath}`);
    }
    return undefined;
  }

  try {
    const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw) as unknown;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    errors.push(`Invalid JSON in ${filePath}: ${detail}`);
    return null;
  }
}

export function runDataValidation(rootDir = process.cwd()): number {
  const dataDir = resolve(rootDir, 'data');
  const readErrors: string[] = [];

  const topics = readJsonFile(resolve(dataDir, 'topics.json'), true, readErrors);
  const words = readJsonFile(resolve(dataDir, 'words.json'), true, readErrors);
  const sentences = readJsonFile(resolve(dataDir, 'sentences.json'), false, readErrors);
  const videos = readJsonFile(resolve(dataDir, 'videos.json'), false, readErrors);

  if (readErrors.length > 0) {
    for (const err of readErrors) {
      console.error(`ERROR: ${err}`);
    }
    return 1;
  }

  const result = validateContentBundle({ topics, words, sentences, videos });

  for (const warn of result.warnings) {
    console.warn(`WARN: ${warn}`);
  }

  if (!result.valid) {
    for (const err of result.errors) {
      console.error(`ERROR: ${err}`);
    }
    console.error(`FAIL: ${result.errors.length} validation error(s) found.`);
    return 1;
  }

  const { topicsCount, wordsCount, coreWordsCount, sentencesCount, videosCount } = result.summary;
  console.log(
    `PASS: ${topicsCount} topics, ${wordsCount} words (${coreWordsCount} core), ${sentencesCount} sentence patterns, ${videosCount} videos`,
  );
  return 0;
}

const code = runDataValidation();
if (code !== 0) {
  process.exitCode = code;
}
