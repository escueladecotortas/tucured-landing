// Hook Stop: higiene de ventana deslizante en .agent/kanban.md
const fs = require('fs');
const path = require('path');

function emitAndExit(result) {
  process.stdout.write(JSON.stringify(result));
  process.exit(0);
}

function countDoneItems(lines) {
  let inDoneSection = false;
  let sectionItems = 0;
  let taggedDoneLines = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^#{1,6}\s+/.test(trimmed)) {
      inDoneSection = /\[DONE\]/i.test(trimmed);
      continue;
    }
    if (/^---+$/.test(trimmed)) {
      inDoneSection = false;
      continue;
    }
    if (inDoneSection && /^-\s+/.test(trimmed)) {
      sectionItems += 1;
    }
    if (/^-\s+.*\[DONE\]/i.test(trimmed)) {
      taggedDoneLines += 1;
    }
  }

  return Math.max(sectionItems, taggedDoneLines);
}

function main() {
  let payload;
  try {
    const rawInput = fs.readFileSync(0, 'utf8').trim();
    payload = rawInput ? JSON.parse(rawInput) : {};
  } catch {
    return emitAndExit({});
  }

  // Evitar bucles infinitos si el Stop hook ya forzó continuación en este turno
  if (payload.continuationActive === true) {
    return emitAndExit({});
  }

  const fallbackRoot = path.resolve(__dirname, '../..');
  const cwdKanban = payload.cwd ? path.join(payload.cwd, '.agent', 'kanban.md') : '';
  const kanbanPath = (cwdKanban && fs.existsSync(cwdKanban))
    ? cwdKanban
    : path.join(fallbackRoot, '.agent', 'kanban.md');

  if (!fs.existsSync(kanbanPath)) {
    return emitAndExit({});
  }

  try {
    const content = fs.readFileSync(kanbanPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const totalLines = lines.length;
    const doneCount = countDoneItems(lines);

    if (totalLines > 45 || doneCount > 5) {
      return emitAndExit({
        decision: 'continue',
        reason: 'Higiene Kanban: rotar ítems [DONE] excedentes de .agent/kanban.md a .agent/kanban_archive.md'
      });
    }
  } catch {
    return emitAndExit({});
  }

  return emitAndExit({});
}

main();
