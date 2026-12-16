// Hook PreToolUse: protección de .env y Ley 200L para módulos nuevos
const fs = require('fs');
const path = require('path');

const CODE_EXTENSIONS = new Set(['.js', '.cjs', '.mjs', '.ts', '.jsx', '.tsx']);
const WRITE_TOOLS = new Set(['write_file', 'write_to_file']);

function emitAndExit(result) {
  process.stdout.write(JSON.stringify(result));
  process.exit(0);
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

  const toolCall = payload.toolCall || {};
  const toolName = String(toolCall.name || '').toLowerCase();
  const args = toolCall.args || {};

  // Extraer ruta destino contemplando variantes de esquema de herramienta
  const rawPath = args.Path || args.path || args.filePath || args.FilePath || args.targetFile || args.TargetFile || '';
  if (!rawPath || typeof rawPath !== 'string') {
    return emitAndExit({ decision: 'allow' });
  }

  // Guardia de secretos: bloquear .env y .env.* excepto .env.example
  const baseName = path.basename(rawPath).toLowerCase();
  if (baseName === '.env' || (baseName.startsWith('.env.') && baseName !== '.env.example')) {
    return emitAndExit({
      decision: 'deny',
      reason: 'Protección .env: prohibido editar secretos directamente'
    });
  }

  // Guardia Ley 200L únicamente al crear archivos de código nuevos
  if (WRITE_TOOLS.has(toolName)) {
    const baseDir = payload.cwd || path.resolve(__dirname, '../..');
    const resolvedPath = path.isAbsolute(rawPath) ? rawPath : path.resolve(baseDir, rawPath);
    const ext = path.extname(resolvedPath).toLowerCase();

    if (CODE_EXTENSIONS.has(ext) && !fs.existsSync(resolvedPath)) {
      const content = String(args.Content ?? args.content ?? args.CodeContent ?? '');
      const lineCount = content === '' ? 0 : content.split(/\r?\n/).length;
      if (lineCount > 200) {
        return emitAndExit({
          decision: 'deny',
          reason: 'Ley 200L: dividir módulo nuevo antes de escribir'
        });
      }
    }
  }

  return emitAndExit({ decision: 'allow' });
}

main();
