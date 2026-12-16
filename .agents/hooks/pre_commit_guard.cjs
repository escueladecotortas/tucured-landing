// Hook PreToolUse (run_command): compuerta mecánica pre-commit
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function emitAndExit(result) {
  process.stdout.write(JSON.stringify(result));
  process.exit(0);
}

function isProtectedEnvFile(filePath) {
  const baseName = path.basename(filePath).toLowerCase();
  return baseName === '.env' || (baseName.startsWith('.env.') && baseName !== '.env.example');
}

function main() {
  let payload;
  try {
    const rawInput = fs.readFileSync(0, 'utf8').trim();
    if (!rawInput) return emitAndExit({ decision: 'allow' });
    payload = JSON.parse(rawInput);
  } catch {
    return emitAndExit({ decision: 'allow' });
  }

  const args = (payload.toolCall && payload.toolCall.args) || {};
  const cmd = String(args.CommandLine || args.commandLine || args.command || args.cmd || '');
  if (!/\bgit\s+commit\b/i.test(cmd)) {
    return emitAndExit({ decision: 'allow' });
  }

  const repoDir = payload.cwd
    || (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0])
    || path.resolve(__dirname, '../..');

  let stagedOutput = '';
  try {
    stagedOutput = execFileSync(
      'git',
      ['diff', '--cached', '--name-only', '--diff-filter=ACMR'],
      { cwd: repoDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );
  } catch {
    return emitAndExit({ decision: 'allow' });
  }

  const stagedFiles = stagedOutput.split(/\r?\n/).map(f => f.trim()).filter(Boolean);
  for (const file of stagedFiles) {
    if (file.toLowerCase().endsWith('.pid')) {
      return emitAndExit({
        decision: 'deny',
        reason: `Protección Git: archivo runtime .pid staged (${file})`
      });
    }

    if (isProtectedEnvFile(file)) {
      return emitAndExit({
        decision: 'deny',
        reason: `Protección .env: prohibido commitear secretos (${file})`
      });
    }

    if (/\.(js|cjs|mjs)$/i.test(file)) {
      const fullPath = path.resolve(repoDir, file);
      if (fs.existsSync(fullPath)) {
        try {
          execFileSync(process.execPath, ['--check', fullPath], { cwd: repoDir, stdio: 'pipe' });
        } catch {
          return emitAndExit({
            decision: 'deny',
            reason: `Sintaxis inválida (node --check) en archivo staged: ${file}`
          });
        }
      }
    }
  }

  return emitAndExit({ decision: 'allow' });
}

main();
