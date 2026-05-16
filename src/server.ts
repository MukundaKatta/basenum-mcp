#!/usr/bin/env node
/**
 * basenum MCP server. One tool: `convert`.
 *
 * Convert integers between bases 2-36. Uses BigInt internally so arbitrarily
 * large values are exact. Negative numbers preserve their sign.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const VERSION = '0.1.0';

function parseInBase(s: string, base: number): bigint {
  if (base < 2 || base > 36) throw new Error('base must be in [2, 36]');
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  if (!body) throw new Error('empty number');
  const re = new RegExp(`^[0-9a-z]+$`, 'i');
  if (!re.test(body)) throw new Error('invalid digit for number: ' + s);
  let n = 0n;
  const B = BigInt(base);
  for (const c of body.toLowerCase()) {
    const v = c >= 'a' ? c.charCodeAt(0) - 87 : c.charCodeAt(0) - 48;
    if (v >= base) throw new Error(`digit "${c}" not valid for base ${base}`);
    n = n * B + BigInt(v);
  }
  return neg ? -n : n;
}

function toBaseString(n: bigint, base: number): string {
  if (base < 2 || base > 36) throw new Error('base must be in [2, 36]');
  if (n === 0n) return '0';
  const neg = n < 0n;
  let v = neg ? -n : n;
  const B = BigInt(base);
  let out = '';
  while (v > 0n) {
    const r = Number(v % B);
    out = (r < 10 ? String(r) : String.fromCharCode(87 + r)) + out;
    v /= B;
  }
  return neg ? '-' + out : out;
}

export interface ConvertResult {
  input: string;
  from_base: number;
  to_base: number;
  decimal: string;
  result: string;
}

export function convert(value: string, fromBase: number, toBase: number): ConvertResult {
  const n = parseInBase(value, fromBase);
  return {
    input: value,
    from_base: fromBase,
    to_base: toBase,
    decimal: n.toString(),
    result: toBaseString(n, toBase),
  };
}

const server = new Server({ name: 'basenum', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'convert',
    description:
      'Convert an integer between two bases (2-36). Supports arbitrary precision via BigInt.',
    inputSchema: {
      type: 'object',
      properties: {
        value: { type: 'string', description: 'Number as a string. Negatives allowed.' },
        from_base: { type: 'integer', minimum: 2, maximum: 36 },
        to_base: { type: 'integer', minimum: 2, maximum: 36 },
      },
      required: ['value', 'from_base', 'to_base'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name !== 'convert') return errorResult('unknown tool: ' + name);
    const a = args as unknown as { value: string; from_base: number; to_base: number };
    return jsonResult(convert(a.value, a.from_base, a.to_base));
  } catch (err) {
    return errorResult('basenum failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`basenum MCP server v${VERSION} ready on stdio\n`);
}
