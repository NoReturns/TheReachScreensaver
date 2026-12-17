// Lets Node import the Universe TypeScript sources (type stripping) with extensionless relative imports.
import { register } from 'node:module'; register('./ts-resolve-hook.mjs', import.meta.url);
