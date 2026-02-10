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

module.exports = {
  packagerConfig: {
    name: 'HaroonGoldSmith',
    executableName: 'HaroonGoldSmith',
    icon: './assets/icon',
    asar: {
      unpack: '**/node_modules/better-sqlite3/**/*'
    }
  },
  hooks: {
    packageAfterPrune: async (forgeConfig, buildPath, electronVersion, platform, arch) => {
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

        // If cross-compiling for Windows, use the prebuilt binary
        if (platform === 'win32' && process.platform !== 'win32') {
          console.log('Cross-compiling for Windows - using prebuild binary...');
          const prebuildSrc = path.join(projectRoot, 'prebuilds', 'win32-x64', 'build', 'Release', 'better_sqlite3.node');
          const prebuildDest = path.join(betterSqliteDest, 'build', 'Release', 'better_sqlite3.node');
          
          if (fs.existsSync(prebuildSrc)) {
            // Ensure the destination directory exists
            fs.mkdirSync(path.dirname(prebuildDest), { recursive: true });
            fs.copyFileSync(prebuildSrc, prebuildDest);
            console.log('Copied Windows prebuild binary');
          } else {
            console.error('Windows prebuild not found at:', prebuildSrc);
          }
        }
      } else {
        console.log('better-sqlite3 not found in source project!');
      }
    }
  },
  plugins: [
    {
      name: '@electron-forge/plugin-vite',
      config: {
        build: [
          {
            entry: 'main.js',
            config: 'vite.main.config.mjs'
          }
        ],
        renderer: [
          {
            config: 'vite.config.mjs',
            name: 'main_window'
          }
        ]
      }
    }
  ],
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'HaroonGoldSmith',
        authors: 'Haroon Gold Smith',
        description: 'Professional Ledger App for Haroon Gold Smith'
      }
    },
    {
      name: '@electron-forge/maker-zip'
    }
  ]
};
