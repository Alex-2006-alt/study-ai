const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace dark transparent backgrounds
html = html.replace(/rgba\(\s*15\s*,\s*23\s*,\s*42\s*,\s*0\.6\s*\)/g, 'var(--panel-bg)');
html = html.replace(/rgba\(\s*18\s*,\s*18\s*,\s*20\s*,\s*0\.[34]\s*\)/g, 'var(--panel-bg)');
html = html.replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.[23]\s*\)/g, 'var(--panel-bg)');
html = html.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.05\s*\)/g, 'rgba(0,0,0,0.05)');
html = html.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.1\s*\)/g, 'rgba(0,0,0,0.1)');
html = html.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.08\s*\)/g, 'rgba(0,0,0,0.05)');
html = html.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.02\s*\)/g, 'rgba(0,0,0,0.02)');
html = html.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.03\s*\)/g, 'var(--panel-bg)');

// White text
html = html.replace(/color:\s*white;/g, 'color: var(--text-main);');
html = html.replace(/color:\s*#fff;/g, 'color: var(--text-main);');

fs.writeFileSync('index.html', html);
console.log('index.html updated successfully.');
