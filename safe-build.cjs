const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetBrowser = process.env.TARGET_BROWSER || 'chrome';
const DIST_DIR = path.resolve(__dirname, `dist/${targetBrowser}`);
const BUILDS_DIR = path.resolve(__dirname, `dist/.${targetBrowser}_builds`);
// Firefox 使用独立的 manifest 文件
const MANIFEST_SRC = path.resolve(
  __dirname,
  targetBrowser === 'firefox' ? 'public/manifest.firefox.json' : 'public/manifest.chrome.json'
);

/** 检查路径是否为 junction（目录联接） */
function isJunction(dirPath) {
  try {
    return fs.lstatSync(dirPath).isSymbolicLink();
  } catch {
    return false;
  }
}

/** 关闭占用 dist 目录的浏览器进程 */
function killLockingBrowser() {
  const browserProcess = targetBrowser === 'firefox' ? 'firefox.exe' : 'chrome.exe';
  try {
    execSync(`taskkill /f /im ${browserProcess}`, { stdio: 'pipe' });
    console.log(`🔓 已关闭 ${browserProcess}`);
    return true;
  } catch {
    return false;
  }
}

/** 尝试将真实目录迁移为 junction 模式，返回是否成功 */
function tryMigrateToJunction() {
  const legacyDir = path.join(BUILDS_DIR, `legacy_${Date.now()}`);

  // 尝试 rename：先直接试，失败则 kill 浏览器后重试
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      fs.renameSync(DIST_DIR, legacyDir);
      try { fs.rmSync(legacyDir, { recursive: true, force: true }); } catch {}
      return true;
    } catch (e) {
      if (e.code !== 'EPERM' && e.code !== 'EBUSY' && e.code !== 'EACCES') throw e;
      if (attempt === 0) {
        console.log('⚠️  目录被锁定，尝试关闭浏览器...');
        killLockingBrowser();
        // 等待进程退出
        const end = Date.now() + 2000;
        while (Date.now() < end) { /* busy wait */ }
      }
    }
  }

  return false;
}

try {
  fs.mkdirSync(BUILDS_DIR, { recursive: true });

  // 步骤1: 构建到 builds 子目录
  const buildId = `build_${Date.now()}`;
  const buildTarget = path.join(BUILDS_DIR, buildId);
  process.env.CUSTOM_OUT_DIR = buildTarget;
  execSync('vite build', { stdio: 'inherit' });

  // 步骤2: 复制对应浏览器的 manifest，清理 Vite 从 public/ 原样复制的多余 manifest
  fs.copyFileSync(MANIFEST_SRC, path.join(buildTarget, 'manifest.json'));
  for (const extra of ['manifest.chrome.json', 'manifest.firefox.json']) {
    const p = path.join(buildTarget, extra);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }

  // 步骤3: 原子交换（用 lstat 检测断裂 junction，existsSync 对断裂 junction 返回 false）
  const distExists = fs.existsSync(DIST_DIR) || isJunction(DIST_DIR);
  if (distExists) {
    if (isJunction(DIST_DIR)) {
      // 已是 junction — rmdir 只移除指针，不受目标目录内文件锁影响
      execSync(`cmd /c rmdir "${DIST_DIR}"`, { stdio: 'pipe' });
    } else {
      // 首次迁移：尝试 rename 旧目录
      if (!tryMigrateToJunction()) {
        // rename 失败（VS Code 等非浏览器进程锁定）— 用 robocopy 覆盖文件
        console.log('⚠️  目录仍被占用（可能是 IDE），本次使用文件覆盖模式');
        try {
          // robocopy 退出码 0-7 均为成功，execSync 会对非零抛异常，需手动处理
          execSync(
            `robocopy "${buildTarget}" "${DIST_DIR}" /MIR /R:3 /W:1 /NFL /NDL /NJH /NJS /NC /NS`,
            { stdio: 'inherit' }
          );
        } catch (robocopyErr) {
          // robocopy 退出码 >=8 才是真正的错误
          if (robocopyErr.status >= 8) {
            console.error('❌ 文件覆盖失败:', robocopyErr.message);
            process.exit(1);
          }
        }
        console.log('✅ 构建成功（文件覆盖模式）！下次构建将自动尝试迁移到 junction 模式');
        // 清理本次 build 目录（内容已复制到 dist）
        try { fs.rmSync(buildTarget, { recursive: true, force: true }); } catch {}
        return;
      }
    }
  }

  // 创建新 junction — 原子指向新构建目录
  execSync(`cmd /c mklink /J "${DIST_DIR}" "${buildTarget}"`, { stdio: 'pipe' });

  // 步骤4: 清理旧构建（保留最新），被锁定的旧目录下次再清
  for (const entry of fs.readdirSync(BUILDS_DIR)) {
    if (entry === buildId || !entry.startsWith('build_')) continue;
    try {
      fs.rmSync(path.join(BUILDS_DIR, entry), { recursive: true, force: true });
    } catch {}
  }

  console.log('✅ 构建成功！请在扩展页面点击刷新');
} catch (error) {
  console.error('⚠️ 构建失败:', error.message);
  process.exit(1);
}
