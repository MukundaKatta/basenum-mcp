# basenum-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/basenum-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/basenum-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: convert integers between bases 2-36. Uses BigInt internally so
huge values are exact, not approximated.

## Tool

### `convert`

```json
{ "value": "255", "from_base": 10, "to_base": 16 }
```

→ `{ "input": "255", "from_base": 10, "to_base": 16, "decimal": "255", "result": "ff" }`

Pass `value` as a string so arbitrary-precision inputs round-trip safely.

## Configure

```json
{ "mcpServers": { "basenum": { "command": "npx", "args": ["-y", "@mukundakatta/basenum-mcp"] } } }
```

## License

MIT.

## Repository Health

This repository includes a dependency-free health check for core documentation, metadata, and CI wiring. Run it locally before publishing changes:

```sh
python3 scripts/check_repository_health.py
```

The same check runs in GitHub Actions on pushes and pull requests.
