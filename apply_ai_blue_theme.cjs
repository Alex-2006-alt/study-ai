const fs = require('fs');

// --- 1. UPDATE style.css ---
let css = fs.readFileSync('style.css', 'utf8');

// Replace :root
const rootRegex = /:root\s*\{[\s\S]*?\}/;
const newRoot = `:root {
  --bg-color: #F5F7FB;
  --panel-bg: #FFFFFF;
  --panel-border: #E5E7EB;
  --primary: #3B82F6;
  --primary-hover: #1D4ED8;
  --primary-glow: rgba(59, 130, 246, 0.3);
  --text-main: #111827;
  --text-muted: #6B7280;
  --success: #22C55E;
  --warning: #F59E0B;
  --danger: #EF4444;
  --sidebar-bg: #111827;
  --sidebar-active: #2563EB;
  --sidebar-text: #FFFFFF;
  
  --font-sans: 'Inter', sans-serif;
  --font-heading: 'Outfit', sans-serif;
}`;
css = css.replace(rootRegex, newRoot);

// Update sidebar
css = css.replace(/\.sidebar\s*\{[\s\S]*?\}/, `.sidebar {
  width: 280px;
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  border-right: none;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  z-index: 10;
  overflow-y: auto;
}`);

// Update right sidebar
css = css.replace(/\.right-sidebar\s*\{[\s\S]*?\}/, `.right-sidebar {
  width: 320px;
  background: linear-gradient(180deg, #ffffff, #f3f4f6) !important;
  border-left: 1px solid #E5E7EB !important;
  color: var(--text-main);
}`);

// Update nav-item
css = css.replace(/\.nav-item\s*\{[\s\S]*?\}/, `.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #9CA3AF; /* lighter gray for dark sidebar */
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.2s;
  font-weight: 500;
}`);
css = css.replace(/\.nav-item:hover\s*\{[\s\S]*?\}/, `.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}`);
css = css.replace(/\.nav-item\.active\s*\{[\s\S]*?\}/, `.nav-item.active {
  background: var(--sidebar-active);
  color: white;
  border-left: none;
}`);

// Update btn-primary
css = css.replace(/\.btn-primary\s*\{[\s\S]*?\}/, `.btn-primary {
  background: var(--primary);
  color: white;
  padding: 12px;
  border-radius: 12px;
  font-weight: 500;
  box-shadow: 0 4px 15px var(--primary-glow);
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}`);
css = css.replace(/\.btn-primary:hover\s*\{[\s\S]*?\}/, `.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px var(--primary-glow);
}`);

// Update glass-card (Dashboard cards)
css = css.replace(/\.glass-card\s*\{[\s\S]*?\}/g, `.glass-card {
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  border-radius: 20px;
  padding: 1.5rem;
}`);

// Fix sidebar headings and other text that might be hardcoded
css = css.replace(/\.sidebar-section h2\s*\{[\s\S]*?\}/, `.sidebar-section h2 {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #9CA3AF;
  margin-bottom: 0.75rem;
}`);

css = css.replace(/\.brand h1 span\s*\{[\s\S]*?\}/, `.brand h1 span {
  color: var(--primary);
}`);

css = css.replace(/\.upload-card\s*\{[\s\S]*?\}/, `.upload-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed rgba(255, 255, 255, 0.2);
  border-radius: 1rem;
  padding: 1.5rem 1rem;
  text-align: center;
  transition: all 0.3s;
  cursor: pointer;
}`);

fs.writeFileSync('style.css', css);


// --- 2. UPDATE index.html ---
let html = fs.readFileSync('index.html', 'utf8');

// Dashboard Icon colors
// Streak: Orange
html = html.replace(/color:\s*#f97316;/g, 'color: var(--warning);');
html = html.replace(/background:\s*rgba\(249,\s*115,\s*22,\s*0\.1\);/g, 'background: rgba(245, 158, 11, 0.1);');

// Study Time: Blue
// Originally: <div class="stat-icon" style="... color: #06b6d4; ..."><i class="ph-fill ph-clock"></i></div>
html = html.replace(/color:\s*#06b6d4;/g, 'color: var(--primary);');
html = html.replace(/background:\s*rgba\(6,\s*182,\s*212,\s*0\.1\);/g, 'background: rgba(59, 130, 246, 0.1);');

// Accuracy: Green
html = html.replace(/color:\s*#22c55e;/g, 'color: var(--success);');
html = html.replace(/background:\s*rgba\(34,\s*197,\s*94,\s*0\.1\);/g, 'background: rgba(34, 197, 94, 0.1);');

// Right Sidebar background override in inline styles
html = html.replace(/background:\s*rgba\(15,\s*23,\s*42,\s*0\.6\);/g, ''); // Handled by CSS class now
html = html.replace(/border-left:\s*1px\s*solid\s*rgba\(14,\s*165,\s*233,\s*0\.2\);/g, '');
html = html.replace(/backdrop-filter:\s*blur\(24px\);/g, '');

// Glowing AI icon in Right Panel
// Find: class="logo-sm" style="width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, var(--primary), #bae6fd); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; box-shadow: 0 0 15px var(--primary-glow);"
html = html.replace(/box-shadow:\s*0\s*0\s*15px\s*var\(--primary-glow\);/g, 'box-shadow: 0 0 20px rgba(59,130,246,0.3);');

// Clean up some dark mode inline styles left in the sidebar
html = html.replace(/color:\s*var\(--text-muted\);/g, 'color: #9CA3AF;'); // Inside dark sidebar, text-muted is too dark, make it lighter

fs.writeFileSync('index.html', html);

console.log('Theme applied successfully.');
