#!/usr/bin/env node
/**
 * SpellTip · Optimistic UI (#031) Race-Safe Mutation & Rollback Scaffold Generator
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

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --framework <name>   react | tanstack-query | vanilla (default: react)
  --mode <kind>        toggle | list-add (default: toggle)
  --json               Output structured JSON
`);
    return;
  }

  const framework = strFlag(flags, 'framework', 'react', ['react', 'tanstack-query', 'vanilla']);
  const mode = strFlag(flags, 'mode', 'toggle', ['toggle', 'list-add']);

  let code = '';
  if (framework === 'tanstack-query') {
    code = `import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useOptimisticMutation<TData, TVars>(
  queryKey: readonly unknown[],
  mutateFn: (vars: TVars) => Promise<unknown>,
  applyOptimistic: (prev: TData | undefined, vars: TVars) => TData,
  onRollbackError?: (err: unknown) => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: mutateFn,
    onMutate: async (vars: TVars) => {
      await qc.cancelQueries({ queryKey });
      const snapshot = qc.getQueryData<TData>(queryKey);
      qc.setQueryData<TData>(queryKey, (old) => applyOptimistic(old, vars));
      return { snapshot };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.snapshot !== undefined) qc.setQueryData(queryKey, ctx.snapshot);
      onRollbackError?.(err);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey });
    },
  });
}`;
  } else if (framework === 'react') {
    code = `import { useCallback, useRef, useState } from 'react';

export function useOptimisticAction<T>(
  initial: T,
  commit: (next: T) => Promise<void>,
  onError?: (err: unknown, retry: () => void) => void,
) {
  const [value, setValue] = useState<T>(initial);
  const [pending, setPending] = useState(false);
  const confirmedRef = useRef<T>(initial);
  const seqRef = useRef(0);

  const apply = useCallback(
    async (updater: (prev: T) => T) => {
      const seq = ++seqRef.current;
      let nextValue!: T;
      setValue((prev) => {
        nextValue = updater(prev);
        return nextValue;
      });
      setPending(true);
      try {
        await commit(nextValue);
        if (seq === seqRef.current) {
          confirmedRef.current = nextValue;
        }
      } catch (err) {
        if (seq === seqRef.current) {
          setValue(confirmedRef.current);
          onError?.(err, () => void apply(updater));
        }
      } finally {
        if (seq === seqRef.current) setPending(false);
      }
    },
    [commit, onError],
  );

  return { value, pending, apply };
}`;
  } else {
    code = `export function createOptimisticController<T>(initial: T, commit: (next: T) => Promise<void>) {
  let state = initial;
  let confirmed = initial;
  let seq = 0;

  return {
    getState: () => state,
    async update(updater: (prev: T) => T, onChange: (s: T) => void, onError: (err: unknown) => void) {
      const token = ++seq;
      state = updater(state);
      onChange(state); // 0ms optimistic render
      try {
        await commit(state);
        if (token === seq) confirmed = state;
      } catch (err) {
        if (token === seq) {
          state = confirmed;
          onChange(state); // Atomic rollback
          onError(err);
        }
      }
    },
  };
}`;
  }

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'optimistic-ui', framework, mode, code }, null, 2));
    return;
  }
  console.log(code);
}

main();
