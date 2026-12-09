const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const withData = process.argv.includes('--with-data');
const bundleSrc = path.resolve(__dirname, '../../pandora-nest/dist/bundle/index.js');
const distDir = path.resolve(__dirname, '../dist');

function isValidSqlite(filePath) {
  try {
    if (!fs.existsSync(filePath) || fs.statSync(filePath).size < 1000) return false;
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    return buf.toString('utf8') === 'SQLite format 3\0';
  } catch (_) {
    return false;
  }
}

function effectiveMtimeMs(filePath) {
  try {
    let m = fs.statSync(filePath).mtimeMs;
    const wal = `${filePath}-wal`;
    const shm = `${filePath}-shm`;
    if (fs.existsSync(wal)) m = Math.max(m, fs.statSync(wal).mtimeMs);
    if (fs.existsSync(shm)) m = Math.max(m, fs.statSync(shm).mtimeMs);
    return m;
  } catch (_) {
    return 0;
  }
}

function copySqliteSafe(src, dest) {
  // Backup seguro: consolida WAL/SHM para no perder datos actuales.
  const py = process.platform === 'win32' ? 'python' : 'python3';
  const script = [
    'import sqlite3, sys',
    'src, dest = sys.argv[1], sys.argv[2]',
    'con = sqlite3.connect(src)',
    'bck = sqlite3.connect(dest)',
    'con.backup(bck)',
    'bck.close()',
    'con.close()',
  ].join('\n');
  try {
    execFileSync(py, ['-c', script, src, dest], { stdio: 'pipe' });
    return true;
  } catch (err) {
    console.warn(`[Sync Backend] Aviso: backup sqlite via python fallo (${err.message}). Se copia el archivo directo.`);
    fs.copyFileSync(src, dest);
    return false;
  }
}

const dbCandidates = [
  // Primero la BD persistente real (la que usa el backend en dev / pandora_storage).
  path.resolve(__dirname, '../../pandora-nest/pandora_storage/data/pandora.sqlite'),
  path.resolve(__dirname, '../../pandora_storage/data/pandora.sqlite'),
  // Seed/estatica al final.
  path.resolve(__dirname, '../../pandora-nest/data/pandora.sqlite'),
];

const validCandidates = dbCandidates.filter((c) => isValidSqlite(c));
let dbSrc;
if (withData) {
  // Con datos: elegir la mas reciente (considerando WAL) para incluir tablas/datos actuales.
  dbSrc = validCandidates.sort((a, b) => effectiveMtimeMs(b) - effectiveMtimeMs(a))[0];
} else {
  dbSrc = validCandidates[0];
}

if (dbSrc) {
  const wal = fs.existsSync(`${dbSrc}-wal`) ? ' (con WAL activo)' : '';
  console.log(`[Sync Backend] Base de datos SQLite seleccionada: ${dbSrc}${wal}`);
  if (withData && validCandidates.length > 1) {
    console.log('[Sync Backend] Candidatos validos (mas reciente primero):');
    validCandidates
      .slice()
      .sort((a, b) => effectiveMtimeMs(b) - effectiveMtimeMs(a))
      .forEach((c) => console.log(`  - ${new Date(effectiveMtimeMs(c)).toLocaleString()}  ${c}`));
  }
} else {
  console.warn(`[Sync Backend] AVISO: No se encontro una base de datos SQLite con formato valido.`);
}

const targets = [
  path.resolve(__dirname, '../public/nodejs'),
  path.resolve(__dirname, '../dist/nodejs'),
  path.resolve(__dirname, '../android/app/src/main/assets/public/nodejs'),
  path.resolve(__dirname, '../../pandora-nest/dist/bundle'),
  path.resolve(__dirname, '../../pandora-nest'),
];

console.log(`[Sync Backend] Sincronizando (modo: ${withData ? 'CON DATA COMPLETA Y WEB WWW' : 'LIMPIO'})...`);

targets.forEach((targetDir) => {
  if (!fs.existsSync(targetDir) && targetDir.includes('android') && !fs.existsSync(path.dirname(targetDir))) {
    return;
  }
  fs.mkdirSync(targetDir, { recursive: true });

  // 1. Copiar bundle backend
  if (fs.existsSync(bundleSrc)) {
    fs.copyFileSync(bundleSrc, path.join(targetDir, 'index.js'));
  }

  // 2. Base de datos SQLite
  const targetDb = path.join(targetDir, 'data', 'pandora.sqlite');
  const targetWal = `${targetDb}-wal`;
  const targetShm = `${targetDb}-shm`;
  if (withData && dbSrc && fs.existsSync(dbSrc)) {
    fs.mkdirSync(path.join(targetDir, 'data'), { recursive: true });
    // Limpiar WAL/SHM previos en destino para evitar mezclar estados.
    for (const f of [targetWal, targetShm]) {
      if (fs.existsSync(f)) {
        try { fs.unlinkSync(f); } catch (_) {}
      }
    }
    const ok = copySqliteSafe(dbSrc, targetDb);
    const size = fs.existsSync(targetDb) ? fs.statSync(targetDb).size : 0;
    console.log(`  -> DB ${ok ? 'respaldada' : 'copiada'} a: ${targetDb} (${size} bytes)`);
  } else if (!withData) {
    for (const f of [targetDb, targetWal, targetShm]) {
      if (fs.existsSync(f) && !dbCandidates.includes(path.resolve(f))) {
        try { fs.unlinkSync(f); } catch (_) {}
      }
    }
  }

  // 3. Frontend Web estático en www (para que otros dispositivos puedan entrar por navegador)
  // No copiar si el destino es un subdirectorio de dist (como dist/nodejs)
  if (!targetDir.startsWith(distDir) && fs.existsSync(distDir) && fs.existsSync(path.join(distDir, 'index.html'))) {
    const wwwDir = path.join(targetDir, 'www');
    fs.mkdirSync(wwwDir, { recursive: true });
    try {
      fs.cpSync(distDir, wwwDir, {
        recursive: true,
        filter: (srcPath) => {
          if (srcPath.includes('nodejs')) return false;
          if (srcPath.endsWith('.map')) return false;
          return true;
        },
      });
      console.log(`  -> Frontend web www copiado exitosamente a: ${wwwDir}`);
    } catch (err) {
      console.error(`  -> Error al copiar www a ${wwwDir}:`, err.message);
    }
  }
});

console.log('[Sync Backend] Sincronización completada.');

