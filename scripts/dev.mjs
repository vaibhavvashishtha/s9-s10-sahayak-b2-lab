// npm run dev: the answer API on :3090 and Sahayak on http://localhost:5173 (Ctrl+C stops both).
// npm run dev:3g does the same with the rural 3G profile. Add ?sr=1 to the URL for the screen-reader log.
import { spawn } from 'node:child_process';

const run = (cmd, args) => spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
const procs = [run('npx', ['tsx', 'src/server/app.ts']), run('npx', ['vite'])];
const stop = () => { for (const p of procs) p.kill(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
