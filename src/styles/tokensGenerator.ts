import { z } from 'zod';

const TokenVariableSchema = z.object({
  name: z.string().min(1),
  value: z.union([z.string().min(1), z.number()]),
});

const TextStyleSchema = z.object({
  name: z.string().min(1),
  family: z.string().min(1),
  style: z.string().min(1),
  size: z.number().positive(),
  lineHeight: z.object({
    unit: z.literal('PIXELS'),
    value: z.number().positive(),
  }),
});

export const DesignTokensSchema = z.object({
  source: z.string().min(1),
  variables: z.array(TokenVariableSchema).min(1),
  textStyles: z.array(TextStyleSchema).min(1),
  touchMin: z.number().positive(),
});

export type DesignTokensFile = z.infer<typeof DesignTokensSchema>;

const FONT_WEIGHT_MAP: Record<string, number> = {
  Regular: 400,
  Medium: 500,
  SemiBold: 600,
  Bold: 700,
  ExtraBold: 800,
};

function toCssVarSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[/.\\_\s]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatVariableValue(name: string, value: string | number): string {
  if (typeof value === 'number') {
    return `${value}px`;
  }
  if (/^#[0-9A-Fa-f]{3,8}$/.test(value)) {
    return value.toLowerCase();
  }
  if (name.startsWith('space/') || name.startsWith('radius/')) {
    return value;
  }
  return value;
}

export function generateTokensCss(raw: unknown): string {
  const tokens = DesignTokensSchema.parse(raw);

  const colorLines: string[] = [];
  const spaceLines: string[] = [];
  const radiusLines: string[] = [];
  const otherLines: string[] = [];

  for (const variable of tokens.variables) {
    const varName = `--${toCssVarSlug(variable.name)}`;
    const cssValue = formatVariableValue(variable.name, variable.value);
    const line = `  ${varName}: ${cssValue};`;

    if (variable.name.startsWith('color/')) {
      colorLines.push(line);
    } else if (variable.name.startsWith('space/')) {
      spaceLines.push(line);
    } else if (variable.name.startsWith('radius/')) {
      radiusLines.push(line);
    } else {
      otherLines.push(line);
    }
  }

  const emittedFontKeys = new Set(['word', 'title', 'ui']);
  const textLines: string[] = [];
  for (const style of tokens.textStyles) {
    const slug = toCssVarSlug(style.name);
    const weight = FONT_WEIGHT_MAP[style.style] ?? 400;
    if (!emittedFontKeys.has(slug)) {
      textLines.push(`  --font-${slug}: '${style.family}', sans-serif;`);
      emittedFontKeys.add(slug);
    }
    textLines.push(`  --text-${slug}: ${style.size}px;`);
    textLines.push(`  --leading-${slug}: ${style.lineHeight.value}px;`);
    textLines.push(`  --weight-${slug}: ${weight};`);
  }

  const sections: string[] = [
    `/*`,
    ` * Design tokens generated from design/tokens.json (Figma source: ${tokens.source}).`,
    ` * Do not edit manually — run \`npm run tokens\` to regenerate.`,
    ` */`,
    `:root {`,
    `  /* Colors */`,
    ...colorLines,
    ``,
    `  /* Typography */`,
    `  --font-word: 'Andika', sans-serif;`,
    `  --font-title: 'Baloo 2', sans-serif;`,
    `  --font-ui: 'Nunito', sans-serif;`,
    ...textLines,
    ``,
    `  /* Spacing */`,
    ...spaceLines,
    ``,
    `  /* Radii */`,
    ...radiusLines,
    `  --radius-sm: var(--radius-12);`,
    `  --radius-card: var(--radius-20);`,
    `  --radius-flashcard: var(--radius-32);`,
    `  --radius-pill: var(--radius-999);`,
  ];

  if (otherLines.length > 0) {
    sections.push(``, `  /* Other Variables */`, ...otherLines);
  }

  sections.push(
    ``,
    `  /* Shadows & Focus (docs/04 §2, §8) */`,
    `  --shadow-card: 0 4px 0 rgba(31, 42, 68, 0.12);`,
    `  --shadow-card-pressed: 0 2px 0 rgba(31, 42, 68, 0.12);`,
    `  --shadow-floating: 0 10px 28px rgba(31, 42, 68, 0.16);`,
    `  --focus-ring: 0 0 0 4px rgba(47, 128, 237, 0.35);`,
    ``,
    `  /* Touch & Responsive Layout (docs/04 §8) */`,
    `  --touch-min: ${tokens.touchMin}px;`,
    `  --touch-min-mobile: 48px;`,
    `  --container-max: 1200px;`,
    `  --margin-desktop: 48px;`,
    `  --margin-tablet: 32px;`,
    `  --margin-mobile: 16px;`,
    `}`,
    ``,
  );

  return sections.join('\n');
}
