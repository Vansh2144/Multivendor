import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Starting MultiMart Marketplace Development Environment...\n');

// Helper to spawn processes with prefix logs
function runService(name, command, args, cwd) {
  const serviceProcess = spawn(command, args, { 
    cwd, 
    shell: true,
    env: { ...process.env, FORCE_COLOR: 'true' }
  });

  serviceProcess.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.log(`[${name}] ${line}`);
    });
  });

  serviceProcess.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.error(`[${name} ERROR] ${line}`);
    });
  });

  serviceProcess.on('close', (code) => {
    console.log(`[${name}] Process exited with code ${code}`);
  });

  return serviceProcess;
}

const backendDir = path.join(__dirname, 'backend');
const frontendDir = path.join(__dirname, 'frontend');

const backendProc = runService('Backend', 'npm', ['run', 'dev'], backendDir);
const frontendProc = runService('Frontend', 'npm', ['run', 'dev'], frontendDir);

// Handle clean shutdown on Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down MultiMart services...');
  backendProc.kill();
  frontendProc.kill();
  process.exit(0);
});
