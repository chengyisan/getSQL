const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetBrowser = process.env.TARGET_BROWSER || 'chrome';
const DIST_DIR = path.resolve(__dirname, `dist/${targetBrowser}`);
const TEMP_DIR = `${DIST_DIR}_${Date.now()}`;
const OLD_DIR = `${DIST_DIR}_old`;
// Firefox 使用独立的 manifest 文件
const MANIFEST_SRC = path.resolve(
  __dirname,
  targetBrowser === 'firefox' ? 'public/manifest.firefox.json' : 'public/manifest.json'
);

const MAX_RETRIES = 10;
const RETRY_INTERVAL_MS = 1500;

// 检测文件是否被锁定
function isFileLocked(filePath) {
  try {
    const fd = fs.openSync(filePath, 'a+');
    fs.closeSync(fd);
    return false;
  } catch (e) {
    return e.code === 'EBUSY' || e.code === 'EPERM';
  }
}

// 同步等待指定毫秒
function sleep(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { /* busy wait */ }
}

// 等待所有文件解锁，超时则返回仍被锁的文件列表
function waitForUnlock(files) {
  const existing = files.filter(fs.existsSync);
  if (existing.length === 0) return [];

  for (let i = 0; i < MAX_RETRIES; i++) {
    const locked = existing.filter(isFileLocked);
    if (locked.length === 0) return [];

    const remaining = MAX_RETRIES - i - 1;
    console.log(
      `⏳ 文件被锁定，等待释放... (${i + 1}/${MAX_RETRIES}，剩余 ${remaining} 次)`
    );
    locked.forEach(f => console.log(`   ${path.basename(f)}`));
    sleep(RETRY_INTERVAL_MS);
  }

  return existing.filter(isFileLocked);
}

// 带重试的文件系统操作，处理 rename/rmSync 时的偶发锁定
function retryOperation(operation, description) {
  for (let i = 0; i < MAX_RETRIES; i++) {
    try {
      operation();
      return;
    } catch (e) {
      if (e.code !== 'EBUSY' && e.code !== 'EPERM' && e.code !== 'EACCES') {
        throw e;
      }
      if (i === MAX_RETRIES - 1) throw e;
      console.log(`⏳ ${description} 被锁定，重试中... (${i + 1}/${MAX_RETRIES})`);
      sleep(RETRY_INTERVAL_MS);
    }
  }
}

try {
  // 步骤1: 等待 Chrome 释放文件锁
  const lockCheckFiles = [
    path.join(DIST_DIR, 'manifest.json'),
    path.join(DIST_DIR, 'background', 'serviceWorker.js')
  ];

  const stillLocked = waitForUnlock(lockCheckFiles);
  if (stillLocked.length > 0) {
    console.error(`❌ 等待 ${MAX_RETRIES * RETRY_INTERVAL_MS / 1000}s 后文件仍被锁定，请手动关闭占用进程后重试`);
    stillLocked.forEach(f => console.error(`   ${f}`));
    process.exit(1);
  }

  // 步骤2: 构建到临时目录
  process.env.CUSTOM_OUT_DIR = TEMP_DIR;
  execSync('vite build', { stdio: 'inherit' });

  // 步骤3: 复制 manifest.json 到临时目录
  fs.copyFileSync(MANIFEST_SRC, path.join(TEMP_DIR, 'manifest.json'));

  // 步骤4: 原子替换 — 带重试保护
  if (fs.existsSync(DIST_DIR)) {
    if (fs.existsSync(OLD_DIR)) {
      retryOperation(
        () => fs.rmSync(OLD_DIR, { recursive: true, force: true }),
        '清理旧备份目录'
      );
    }
    retryOperation(
      () => fs.renameSync(DIST_DIR, OLD_DIR),
      '备份当前目录'
    );
  }

  fs.renameSync(TEMP_DIR, DIST_DIR);

  // 替换成功后清理旧目录（失败不影响结果）
  if (fs.existsSync(OLD_DIR)) {
    try {
      fs.rmSync(OLD_DIR, { recursive: true, force: true });
    } catch (_) {
      console.log('⚠️ 旧备份目录清理失败，不影响使用，可手动删除:', OLD_DIR);
    }
  }

  console.log('✅ 构建成功！请在扩展页面点击刷新');
} catch (error) {
  console.error('⚠️ 构建失败:', error.message);

  // 如果旧目录还在且新目录没替换成功，恢复旧版本
  if (!fs.existsSync(DIST_DIR) && fs.existsSync(OLD_DIR)) {
    fs.renameSync(OLD_DIR, DIST_DIR);
    console.error('已恢复旧版本');
  }

  // 保留临时目录供排查
  if (fs.existsSync(TEMP_DIR)) {
    console.error(`临时构建目录已保留: ${TEMP_DIR}`);
    console.error('如无需排查可手动删除');
  }

  process.exit(1);
}
