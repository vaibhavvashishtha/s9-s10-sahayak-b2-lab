// npm run a11y runs these through scripts/a11y.ts. Don't edit the tests to make the gate pass.
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/a11y/**/*.test.tsx'], testTimeout: 15000 } });
