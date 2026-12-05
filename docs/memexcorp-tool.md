# MEMEXCORP OpenSea tool

The gallery layout, room geometry, controls, and entrance are unchanged. Existing collection search accepts `MEMEXCORP`, its Polygon contract address, or its OpenSea collection URL. NFT descriptions identify Polygon and ERC-1155 before the creator-supplied OpenSea description.

## Public read-only endpoint

`POST /api/public/memexcorp` accepts JSON `{ "limit": 20 }` or `{ "limit": 20, "cursor": "<next from previous response>" }`. The limit is 1–50. Returns collection identity, live creator-supplied description, supply, item count, website, NFT metadata, traits, Polygon OpenSea links, a timestamp, and the next cursor. No purchases, minting, wallet access, or private data are exposed. It uses the existing server-only `OPENSEA_API_KEY`.

## Registration on Base

The uploaded SDK was reviewed; `@opensea/tool-sdk` is installed for development-time validation and registration. The requested skill installation was attempted but the installer failed at repository cloning due to the sandbox hook configuration restriction; it is not an activated skill. Activate it through Settings → Skills before asking the agent to use it.

Registration is not complete. The owner must provide their public Base wallet address and approve signing; do not use the Polygon NFT contract as a Base ownership gate. Set `OPENSEA_TOOL_OWNER_ADDRESS` to that public address. The manifest deliberately returns 503 until a real address is configured.

After publishing the endpoints, validate and register from a trusted wallet-enabled environment:

```sh
bunx tool-sdk verify https://thespacex.lovable.app/.well-known/ai-tool/memexcorp.json
bunx tool-sdk register --metadata https://thespacex.lovable.app/.well-known/ai-tool/memexcorp.json --network base --dry-run
bunx tool-sdk register --metadata https://thespacex.lovable.app/.well-known/ai-tool/memexcorp.json --network base
```

Registration is a Base transaction and requires the owner's approval and gas. Never put a wallet private key in source or chat. Record the resulting tool ID and transaction hash only after confirmation. No paid access or token-holder gate has been added.