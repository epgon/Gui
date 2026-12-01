<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Novidades do Sistema

Every PR that changes something the user can see must add one entry at the TOP of `src/lib/novidades/registro.ts`
(shown in Administração > Novidades do Sistema). Write it in Brazilian Portuguese, in plain user language. See
"Regras do projeto" in README.md for the fields; `src/lib/novidades/registro.test.ts` checks the format.
