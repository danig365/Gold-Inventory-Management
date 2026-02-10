const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Recursively copy directory
function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

module.exports = async (forgeConfig, buildPath, electronVersion, platform, arch) => {
  console.log('Running packageAfterPrune hook...');
  console.log(`Build path: ${buildPath}`);
  console.log(`Electron version: ${electronVersion}`);
  console.log(`Platform: ${platform}, Arch: ${arch}`);

  const nodeModulesPath = path.join(buildPath, 'node_modules');
  
  // Create node_modules if it doesn't exist
  if (!fs.existsSync(nodeModulesPath)) {
    fs.mkdirSync(nodeModulesPath, { recursive: true });
  }

  // Copy better-sqlite3 from source project
  const projectRoot = path.resolve(__dirname);
  const betterSqliteSrc = path.join(projectRoot, 'node_modules', 'better-sqlite3');
  const betterSqliteDest = path.join(nodeModulesPath, 'better-sqlite3');

  if (fs.existsSync(betterSqliteSrc)) {
    console.log('Copying better-sqlite3 to build...');
    copyDirRecursive(betterSqliteSrc, betterSqliteDest);
    console.log('Copied better-sqlite3');
    
    // Also copy bindings dependency
    const bindingsSrc = path.join(projectRoot, 'node_modules', 'bindings');
    const bindingsDest = path.join(nodeModulesPath, 'bindings');
    if (fs.existsSync(bindingsSrc)) {
      copyDirRecursive(bindingsSrc, bindingsDest);
      console.log('Copied bindings');
    }
    
    // Copy file-uri-to-path dependency
    const fileUriSrc = path.join(projectRoot, 'node_modules', 'file-uri-to-path');
    const fileUriDest = path.join(nodeModulesPath, 'file-uri-to-path');
    if (fs.existsSync(fileUriSrc)) {
      copyDirRecursive(fileUriSrc, fileUriDest);
      console.log('Copied file-uri-to-path');
    }

    // Rebuild for target platform if needed
    if (platform === 'win32') {
      console.log('Rebuilding better-sqlite3 for Windows...');
      try {
        execSync(
          `npx @electron/rebuild -f -w better-sqlite3 --version ${electronVersion} --arch ${arch} --platform ${platform}`,
          {
            cwd: buildPath,
            stdio: 'inherit',
            env: {
              ...process.env,
              npm_config_runtime: 'electron',
              npm_config_target: electronVersion,
              npm_config_disturl: 'https://electronjs.org/headers',
              npm_config_build_from_source: 'true'
            }
          }
        );
        console.log('Native modules rebuilt successfully!');
      } catch (error) {
        console.error('Error rebuilding native modules:', error.message);
      }
    }
  } else {
    console.log('better-sqlite3 not found in source project!');
  }
};
