// npm test: unit and component tests in tests/s9. The accessibility gate (tests/a11y) runs from npm run a11y.
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/s9/**/*.test.ts', 'tests/s9/**/*.test.tsx'] } });
