const fs = require('fs');
let css = fs.readFileSync('style.css', 'utf8');

// 1. Replace :root
const rootRegex = /:root\s*\{[\s\S]*?\}/;
const newRoot = `:root {
  --custom-primary: #000000;
  --custom-on-primary: #ffffff;
  --custom-ink: #000000;
  --custom-canvas: #ffffff;
  --custom-inverse-canvas: #000000;
  --custom-inverse-ink: #ffffff;
  --custom-on-inverse-soft: #ffffff;
  --custom-hairline: #e6e6e6;
  --custom-hairline-soft: #f1f1f1;
  --custom-surface-soft: #f7f7f5;
  --custom-block-lime: #dceeb1;
  --custom-block-lilac: #c5b0f4;
  --custom-block-cream: #f4ecd6;
  --custom-block-pink: #efd4d4;
  --custom-block-mint: #c8e6cd;
  --custom-block-coral: #f3c9b6;
  --custom-block-navy: #1f1d3d;
  --custom-accent-magenta: #ff3d8b;
  --custom-semantic-success: #1ea64a;
  --custom-overlay-scrim: #000000;

  --bg-color: var(--custom-canvas);
  --panel-bg: var(--custom-surface-soft);
  --panel-border: var(--custom-hairline);
  --primary: var(--custom-primary);
  --primary-hover: #333333;
  --primary-glow: rgba(0, 0, 0, 0.1);
  --text-main: var(--custom-ink);
  --text-muted: #666666;
  --danger: #ef4444;
  --success: #10b981;
  --success-bg: rgba(16, 185, 129, 0.1);
  --glass-bg: rgba(255, 255, 255, 0.8);
  
  --font-sans: 'Inter', sans-serif;
  --font-heading: 'Outfit', sans-serif;
}`;
css = css.replace(rootRegex, newRoot);

// 2. Replace body background
css = css.replace(/background:\s*linear-gradient\(135deg,\s*#111827,\s*#0F172A\);/g, 'background: var(--bg-color);');

// 3. Replace common rgba dark mode backgrounds with variables or light mode equivalents
css = css.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.0[35]\s*\)/g, 'var(--panel-bg)');
css = css.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.1[5]?\s*\)/g, 'rgba(0, 0, 0, 0.05)');
css = css.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0\.2\s*\)/g, 'rgba(0, 0, 0, 0.1)');
css = css.replace(/rgba\(\s*18\s*,\s*18\s*,\s*20\s*,\s*0\.[4678]\s*\)/g, 'var(--custom-surface-soft)');
css = css.replace(/rgba\(\s*9\s*,\s*9\s*,\s*11\s*,\s*0\.8\s*\)/g, 'rgba(255, 255, 255, 0.9)');
css = css.replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.5\s*\)/g, 'rgba(0, 0, 0, 0.1)');
css = css.replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.2\s*\)/g, 'rgba(0, 0, 0, 0.05)');

// 4. Update specific primary color usages
css = css.replace(/linear-gradient\(135deg,\s*var\(--primary\),\s*var\(--primary-hover\)\)/g, 'var(--primary)');
css = css.replace(/linear-gradient\(135deg,\s*var\(--primary\),\s*#0284c7\)/g, 'var(--primary)');
css = css.replace(/linear-gradient\(135deg,\s*#0ea5e9,\s*#0ea5e9\)/g, 'var(--custom-block-coral)');

// 5. Text colors hardcoded to white -> text-main
css = css.replace(/color:\s*white;/g, 'color: var(--custom-on-primary);');

// 6. Fix up some borders and shadows for light mode
css = css.replace(/border:\s*1px\s*solid\s*rgba\(255,\s*255,\s*255,\s*0\.1\)/g, 'border: 1px solid var(--panel-border)');
css = css.replace(/border:\s*1px\s*solid\s*rgba\(255,\s*255,\s*255,\s*0\.08\)/g, 'border: 1px solid var(--panel-border)');
css = css.replace(/border:\s*1px\s*solid\s*rgba\(255,\s*255,\s*255,\s*0\.05\)/g, 'border: 1px solid var(--panel-border)');
css = css.replace(/border:\s*1px\s*solid\s*rgba\(255,\s*255,\s*255,\s*0\.03\)/g, 'border: 1px solid var(--panel-border)');
css = css.replace(/border:\s*1px\s*dashed\s*rgba\(255,\s*255,\s*255,\s*0\.15\)/g, 'border: 1px dashed var(--panel-border)');
css = css.replace(/box-shadow:\s*0\s*10px\s*40px\s*rgba\(0,\s*0,\s*0,\s*0\.5\)/g, 'box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05)');

// 7. Fix buttons and specific inputs backgrounds
css = css.replace(/background:\s*rgba\(255,\s*255,\s*255,\s*0\.05\);/g, 'background: var(--panel-bg);');

// Flashcards specifically
css = css.replace(/background:\s*rgba\(18,\s*18,\s*20,\s*0\.8\);/g, 'background: var(--custom-surface-soft);');
css = css.replace(/background:\s*rgba\(14,\s*165,\s*233,\s*0\.15\);/g, 'background: var(--custom-block-lilac);');
css = css.replace(/border-color:\s*rgba\(14,\s*165,\s*233,\s*0\.8\);/g, 'border-color: var(--custom-primary);');
css = css.replace(/box-shadow:\s*0\s*15px\s*35px\s*rgba\(0,\s*0,\s*0,\s*0\.5\),\s*0\s*0\s*30px\s*rgba\(14,\s*165,\s*233,\s*0\.4\),\s*inset\s*0\s*0\s*30px\s*rgba\(14,\s*165,\s*233,\s*0\.2\);/g, 'box-shadow: 0 10px 25px rgba(0,0,0,0.1);');
css = css.replace(/border:\s*1px\s*solid\s*rgba\(14,\s*165,\s*233,\s*0\.5\);/g, 'border: 1px solid var(--custom-primary);');
css = css.replace(/box-shadow:\s*0\s*15px\s*35px\s*rgba\(0,\s*0,\s*0,\s*0\.5\),\s*0\s*0\s*20px\s*rgba\(14,\s*165,\s*233,\s*0\.2\),\s*inset\s*0\s*0\s*20px\s*rgba\(14,\s*165,\s*233,\s*0\.1\);/g, 'box-shadow: 0 10px 25px rgba(0,0,0,0.1);');

// Message bubbles
css = css.replace(/background:\s*linear-gradient\(135deg,\s*rgba\(14,\s*165,\s*233,\s*0\.05\),\s*rgba\(14,\s*165,\s*233,\s*0\.01\)\);/g, 'background: var(--custom-surface-soft);');
css = css.replace(/border:\s*1px\s*solid\s*rgba\(14,\s*165,\s*233,\s*0\.2\);/g, 'border: 1px solid var(--custom-hairline);');
css = css.replace(/box-shadow:\s*0\s*5px\s*15px\s*rgba\(0,\s*0,\s*0,\s*0\.2\),\s*inset\s*0\s*0\s*10px\s*rgba\(14,\s*165,\s*233,\s*0\.05\);/g, 'box-shadow: 0 4px 6px rgba(0,0,0,0.05);');
css = css.replace(/background:\s*linear-gradient\(135deg,\s*var\(--primary\),\s*#0284c7\);/g, 'background: var(--primary);');

// Search Bar
css = css.replace(/background:\s*rgba\(0,\s*0,\s*0,\s*0\.5\);/g, 'background: var(--custom-canvas);');

fs.writeFileSync('style.css', css);
console.log('style.css updated successfully.');
