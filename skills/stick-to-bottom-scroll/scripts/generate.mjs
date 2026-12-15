#!/usr/bin/env node
/**
 * SpellTip · Stick-to-Bottom Scroll (#343) React / Vanilla Hook Generator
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
  --threshold <px>   Bottom pin tolerance in px (default: 24)
  --format <type>    react | json (default: react)
  --json             Alias for --format json
`);
    return;
  }

  const threshold = Math.round(numFlag(flags, 'threshold', 24, 4, 120));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'react', ['react', 'json']);

  const react = `import { useCallback, useEffect, useRef, useState } from 'react';

export function useStickToBottom(thresholdPx = ${threshold}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const programmaticRef = useRef(false);
  const [isPinned, setIsPinned] = useState(true);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    programmaticRef.current = true;
    el.scrollTop = el.scrollHeight;
    pinnedRef.current = true;
    setIsPinned(true);
    requestAnimationFrame(() => { programmaticRef.current = false; });
  }, []);

  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;

    const onScroll = () => {
      if (programmaticRef.current) return;
      const dist = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      const near = dist <= thresholdPx;
      pinnedRef.current = near;
      setIsPinned(near);
    };

    const ro = new ResizeObserver(() => {
      if (pinnedRef.current) scrollToBottom();
    });

    scroller.addEventListener('scroll', onScroll, { passive: true });
    ro.observe(content);
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, [thresholdPx, scrollToBottom]);

  return { scrollRef, contentRef, isPinned, scrollToBottom };
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'stick-to-bottom-scroll', thresholdPx: threshold, react }, null, 2));
    return;
  }
  console.log(react);
}

main();
