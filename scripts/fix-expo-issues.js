const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Create assets directory if it doesn't exist
const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
  console.log('Created assets directory');
}

// Download placeholder images
const downloadImage = (url, filename) => {
  const fullPath = path.join(assetsDir, filename);
  try {
    execSync(`curl -o "${fullPath}" ${url}`);
    console.log(`Downloaded ${filename}`);
  } catch (error) {
    console.error(`Failed to download ${filename}:`, error.message);
  }
};

// Download placeholder square images
downloadImage('https://via.placeholder.com/1024x1024/007AFF/FFFFFF?text=Resize+It', 'icon.png');
downloadImage('https://via.placeholder.com/1024x1024/007AFF/FFFFFF?text=Resize+It', 'adaptive-icon.png');
downloadImage('https://via.placeholder.com/1024x1024/FFFFFF/007AFF?text=Resize+It', 'splash.png');
downloadImage('https://via.placeholder.com/192x192/007AFF/FFFFFF?text=RI', 'favicon.png');

// Update package versions
console.log('Updating package versions...');
try {
  execSync('npx expo install @react-navigation/native@7.0.14 @react-navigation/native-stack@7.2.0', { stdio: 'inherit' });
  console.log('Updated package versions successfully');
} catch (error) {
  console.error('Failed to update packages:', error.message);
}

console.log('All fixes applied. Run "npx expo-doctor" to verify.'); 