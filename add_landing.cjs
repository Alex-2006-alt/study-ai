const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const landingHTML = `
  <!-- LANDING PAGE -->
  <div id="landing-page" class="landing-page">
    <nav class="landing-nav">
      <div class="brand">
        <div class="logo"><i class="ph-fill ph-brain"></i></div>
        <h1>StudyBrain<span>AI</span></h1>
      </div>
      <button class="btn-secondary" id="nav-login-btn">Log In</button>
    </nav>
    
    <header class="hero-section">
      <div class="beta-badge">
        <span class="pulse-dot"></span>
        StudyBrain AI is now in public beta
      </div>
      
      <h1 class="hero-title">
        Master your studies <br/>
        <span class="text-gradient">with Artificial Intelligence</span>
      </h1>
      
      <p class="hero-subtitle">
        Upload your notes, get instant summaries, interactive flashcards, and AI-generated quizzes to perfect your knowledge before the exam.
      </p>
      
      <div class="hero-actions">
        <button class="btn-primary" id="start-free-btn">
          Start Learning Free <i class="ph ph-arrow-right"></i>
        </button>
        <a href="#features" class="btn-secondary">View Features</a>
      </div>
    </header>
    
    <section class="demo-section">
      <div class="demo-mockup">
        <div class="mockup-header">
          <div class="mac-dots">
            <span style="background: #ef4444;"></span>
            <span style="background: #f59e0b;"></span>
            <span style="background: #22c55e;"></span>
          </div>
          <div class="url-bar">app.studybrain.ai/workspace</div>
        </div>
        <div class="mockup-body">
          <div class="mockup-sidebar">
            <div class="m-item active"></div>
            <div class="m-item"></div>
            <div class="m-item"></div>
            <div class="m-card"></div>
          </div>
          <div class="mockup-content">
            <div class="m-topbar"></div>
            <div class="m-main">
              <div class="m-card-large">
                 <div class="m-flashcard"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="features-section">
      <h2>Everything you need to succeed</h2>
      <p class="features-sub">Practice like you play with our comprehensive suite of tools.</p>
      
      <div class="features-grid">
        <div class="feature-card glass-card">
          <div class="f-icon text-primary"><i class="ph-fill ph-file-text"></i></div>
          <h3>Smart Summaries</h3>
          <p>Upload any document and our AI generates perfectly structured notes highlighting key concepts.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="f-icon" style="color: var(--warning);"><i class="ph-fill ph-cards"></i></div>
          <h3>Interactive Flashcards</h3>
          <p>Automatically generated 3D flashcards help you memorize concepts using spaced repetition.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="f-icon" style="color: var(--success);"><i class="ph-fill ph-check-square"></i></div>
          <h3>Dynamic Quizzes</h3>
          <p>Test your knowledge with adaptive multiple-choice questions based directly on your notes.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="f-icon" style="color: var(--warning);"><i class="ph-fill ph-chart-bar"></i></div>
          <h3>Detailed Analytics</h3>
          <p>Track your mastery, identify weak areas, and monitor your daily study streaks.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="f-icon" style="color: #c084fc;"><i class="ph-fill ph-tree-structure"></i></div>
          <h3>Visual Mindmaps</h3>
          <p>See how concepts connect with automatically generated topic trees and diagrams.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="f-icon" style="color: #06b6d4;"><i class="ph-fill ph-calendar"></i></div>
          <h3>Study Roadmap</h3>
          <p>Let AI plan your study schedule leading up to your exams for maximum retention.</p>
        </div>
      </div>
    </section>
  </div>
`;

// Hide app-container initially, and inject landing page
html = html.replace('<div id="app" class="app-container">', landingHTML + '\n  <div id="app" class="app-container" style="display: none;">');

fs.writeFileSync('index.html', html);

let css = fs.readFileSync('style.css', 'utf8');

const landingCSS = `
/* LANDING PAGE STYLES */
.landing-page {
  width: 100vw;
  min-height: 100vh;
  overflow-y: auto;
  background: var(--bg-color);
  color: var(--text-main);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.landing-nav {
  width: 100%;
  max-width: 1200px;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.landing-nav .brand h1 {
  font-size: 1.5rem;
}

.hero-section {
  width: 100%;
  max-width: 800px;
  padding: 6rem 2rem 4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.beta-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 2rem;
  border: 1px solid var(--panel-border);
  background: var(--panel-bg);
  font-size: 0.875rem;
  color: var(--text-muted);
  margin-bottom: 2rem;
}
.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

.hero-title {
  font-size: 3.5rem;
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin-bottom: 1.5rem;
}
.text-gradient {
  background: linear-gradient(to right, var(--primary), #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.125rem;
  color: var(--text-muted);
  max-width: 600px;
  line-height: 1.6;
  margin-bottom: 2.5rem;
}

.hero-actions {
  display: flex;
  gap: 1rem;
}
.hero-actions a {
  text-decoration: none;
}

.demo-section {
  width: 100%;
  max-width: 1000px;
  padding: 0 2rem 6rem;
}
.demo-mockup {
  width: 100%;
  height: 500px;
  background: var(--bg-color);
  border: 1px solid var(--panel-border);
  border-radius: 1.5rem;
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.mockup-header {
  height: 48px;
  background: var(--panel-bg);
  border-bottom: 1px solid var(--panel-border);
  display: flex;
  align-items: center;
  padding: 0 1rem;
  gap: 1rem;
}
.mac-dots {
  display: flex;
  gap: 0.4rem;
}
.mac-dots span {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.url-bar {
  background: var(--bg-color);
  padding: 0.25rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-muted);
  font-family: monospace;
  margin: 0 auto;
}
.mockup-body {
  flex: 1;
  display: flex;
  background: var(--bg-color);
}
.mockup-sidebar {
  width: 200px;
  background: var(--sidebar-bg);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.m-item {
  height: 32px;
  border-radius: 0.5rem;
  background: rgba(255,255,255,0.05);
}
.m-item.active {
  background: var(--sidebar-active);
}
.m-card {
  margin-top: auto;
  height: 100px;
  border-radius: 0.5rem;
  background: rgba(255,255,255,0.05);
}
.mockup-content {
  flex: 1;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.m-topbar {
  height: 48px;
  background: var(--panel-bg);
  border-radius: 0.75rem;
  border: 1px solid var(--panel-border);
  box-shadow: 0 4px 10px rgba(0,0,0,0.02);
}
.m-main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}
.m-card-large {
  width: 80%;
  height: 80%;
  background: var(--panel-bg);
  border-radius: 1rem;
  border: 1px solid var(--panel-border);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.02);
}
.m-flashcard {
  width: 70%;
  height: 60%;
  background: rgba(59, 130, 246, 0.05);
  border: 1px dashed var(--primary);
  border-radius: 1rem;
}

.features-section {
  width: 100%;
  max-width: 1200px;
  padding: 2rem 2rem 6rem;
  text-align: center;
}
.features-section h2 {
  font-size: 2.25rem;
  margin-bottom: 0.5rem;
}
.features-sub {
  color: var(--text-muted);
  margin-bottom: 3rem;
}
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  text-align: left;
}
.feature-card {
  padding: 2rem;
  background: var(--panel-bg);
}
.f-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--bg-color);
  border: 1px solid var(--panel-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}
.feature-card h3 {
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
}
.feature-card p {
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  .hero-actions {
    flex-direction: column;
  }
  .demo-mockup {
    height: 300px;
  }
  .mockup-sidebar {
    display: none;
  }
}
`;

css += '\n' + landingCSS;
fs.writeFileSync('style.css', css);

let js = fs.readFileSync('main.js', 'utf8');

const landingJS = `
// Landing Page Logic
const startBtn = document.getElementById('start-free-btn');
if (startBtn) {
  startBtn.addEventListener('click', () => {
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    
    // Show login overlay if not authenticated
    const overlay = document.getElementById('login-overlay');
    if(overlay) overlay.classList.remove('hidden');
  });
}

const navLoginBtn = document.getElementById('nav-login-btn');
if(navLoginBtn) {
  navLoginBtn.addEventListener('click', () => {
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    
    const overlay = document.getElementById('login-overlay');
    if(overlay) overlay.classList.remove('hidden');
  });
}
`;

js = js + '\n' + landingJS;
fs.writeFileSync('main.js', js);

console.log('Landing page added.');
