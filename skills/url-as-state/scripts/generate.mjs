#!/usr/bin/env node
/**
 * SpellTip · URL as State (#705) Type-Safe Search-Param Codec Generator
 */

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      flags.help = true;
      continue;
    }
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const eq = token.indexOf('=');
    if (eq !== -1) {
      flags[token.slice(2, eq)] = token.slice(eq + 1);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next;
      i++;
    } else {
      flags[key] = true;
    }
  }
  return { flags, positional };
}

function numFlag(flags, key, fallback, min = -Infinity, max = Infinity) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const parsed = Number(flags[key]);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value for --${key}: ${flags[key]}`);
  }
  return Math.min(max, Math.max(min, parsed));
}

function strFlag(flags, key, fallback, allowed) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const val = String(flags[key]).trim();
  if (allowed && !allowed.includes(val)) {
    throw new Error(`Invalid value for --${key}: "${val}". Expected one of: ${allowed.join(', ')}`);
  }
  return val;
}

function parseSchemaString(schemaStr) {
  return schemaStr
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      const [lhs, defaultVal] = entry.split('=');
      const [name, rawType] = lhs.split(':').map((s) => s.trim());
      if (!name || !rawType) throw new Error(`Malformed field spec: "${entry}"`);
      const enumMatch = rawType.match(/^enum\(([^)]+)\)$/);
      if (enumMatch) {
        const values = enumMatch[1].split('|').map((v) => v.trim()).filter(Boolean);
        return { name, kind: 'enum', values, defaultValue: defaultVal ?? values[0] };
      }
      if (rawType === 'string[]') {
        return { name, kind: 'string[]', defaultValue: [] };
      }
      if (rawType === 'number') {
        return { name, kind: 'number', defaultValue: defaultVal !== undefined ? Number(defaultVal) : 1 };
      }
      if (rawType === 'boolean') {
        return { name, kind: 'boolean', defaultValue: defaultVal === 'true' };
      }
      return { name, kind: 'string', defaultValue: defaultVal ?? '' };
    });
}

function generateCodec(fields, framework) {
  const tsInterface = fields
    .map((f) => {
      const t = f.kind === 'enum'
        ? f.values.map((v) => `'${v}'`).join(' | ')
        : f.kind === 'string[]'
          ? 'readonly string[]'
          : f.kind;
      return `  readonly ${f.name}: ${t};`;
    })
    .join('\n');

  const defaults = fields
    .map((f) => `  ${f.name}: ${JSON.stringify(f.defaultValue)},`)
    .join('\n');

  const parseBody = fields
    .map((f) => {
      if (f.kind === 'number') {
        return `  const raw_${f.name} = Number(sp.get('${f.name}'));
  const ${f.name} = sp.has('${f.name}') && Number.isFinite(raw_${f.name}) ? Math.max(1, Math.floor(raw_${f.name})) : DEFAULT_URL_STATE.${f.name};`;
      }
      if (f.kind === 'boolean') {
        return `  const ${f.name} = sp.has('${f.name}') ? sp.get('${f.name}') === '1' || sp.get('${f.name}') === 'true' : DEFAULT_URL_STATE.${f.name};`;
      }
      if (f.kind === 'string[]') {
        return `  const ${f.name} = Array.from(new Set(sp.getAll('${f.name}').flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean)));`;
      }
      if (f.kind === 'enum') {
        return `  const allowed_${f.name} = new Set(${JSON.stringify(f.values)} as const);
  const raw_${f.name} = sp.get('${f.name}');
  const ${f.name} = (raw_${f.name} && allowed_${f.name}.has(raw_${f.name} as never) ? raw_${f.name} : DEFAULT_URL_STATE.${f.name}) as UrlState['${f.name}'];`;
      }
      return `  const ${f.name} = sp.get('${f.name}') ?? DEFAULT_URL_STATE.${f.name};`;
    })
    .join('\n');

  const serializeBody = fields
    .map((f) => {
      if (f.kind === 'string[]') {
        return `  if (state.${f.name}.length > 0) sp.set('${f.name}', state.${f.name}.join(','));`;
      }
      if (f.kind === 'boolean') {
        return `  if (state.${f.name} !== DEFAULT_URL_STATE.${f.name}) sp.set('${f.name}', state.${f.name} ? '1' : '0');`;
      }
      return `  if (state.${f.name} !== DEFAULT_URL_STATE.${f.name}) sp.set('${f.name}', String(state.${f.name}));`;
    })
    .join('\n');

  const core = `export interface UrlState {
${tsInterface}
}

export const DEFAULT_URL_STATE: UrlState = {
${defaults}
};

export function parseUrlState(search: string): UrlState {
  const sp = new URLSearchParams(search);
${parseBody}
  return { ${fields.map((f) => f.name).join(', ')} };
}

export function serializeUrlState(state: UrlState): string {
  const sp = new URLSearchParams();
${serializeBody}
  const qs = sp.toString();
  return qs ? '?' + qs : '';
}`;

  if (framework === 'react') {
    return `import { useCallback, useEffect, useState } from 'react';

${core}

export function useUrlState() {
  const [state, setState] = useState<UrlState>(() =>
    typeof window === 'undefined' ? DEFAULT_URL_STATE : parseUrlState(window.location.search),
  );

  useEffect(() => {
    const onPopState = () => setState(parseUrlState(window.location.search));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const update = useCallback((patch: Partial<UrlState>, historyMode: 'push' | 'replace' = 'replace') => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      const nextUrl = window.location.pathname + serializeUrlState(next) + window.location.hash;
      window.history[historyMode === 'push' ? 'pushState' : 'replaceState'](null, '', nextUrl);
      return next;
    });
  }, []);

  return [state, update] as const;
}`;
  }

  return core;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --schema <spec>      Comma-separated fields: name:type[=default]
                       Types: string, number, boolean, string[], enum(a|b|c)
                       Default: "q:string,page:number=1,tags:string[],sort:enum(new|top)=new"
  --framework <name>   react | vanilla (default: react)
  --json               Output structured JSON
`);
    return;
  }

  const schemaStr = strFlag(flags, 'schema', 'q:string,page:number=1,tags:string[],sort:enum(new|top)=new');
  const framework = strFlag(flags, 'framework', 'react', ['react', 'vanilla']);
  const fields = parseSchemaString(schemaStr);
  const code = generateCodec(fields, framework);

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'url-as-state', fields, framework, code }, null, 2));
    return;
  }
  console.log(code);
}

main();
