// Main JS Logic for AI Study Assistant

const API_BASE_URL = '/api';

const cache = {};
let activeNoteName = "Operating System Notes";
let activeNoteId = "default_os";

function escapeHTML(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Helper with retry logic (only retries on 429 or network/5xx errors)
async function callAPI(url, options = {}, retries = 1) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      if ((response.status === 429 || response.status >= 500) && retries > 0) {
        console.log(`API ${response.status}. Retrying...`);
        await new Promise(r => setTimeout(r, 2000));
        return callAPI(url, options, retries - 1);
      }
      const err = new Error(`API Error: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  } catch (err) {
    if ((!err.status || err.status === 429 || err.status >= 500) && retries > 0) {
      console.log("Network/server error occurred. Retrying...");
      await new Promise(r => setTimeout(r, 2000));
      return callAPI(url, options, retries - 1);
    }
    throw err;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
  initNav();
  initTabs();
  initLogin();
  initChat();
  initUpload();
  initSummary();
  initQuiz();
  initFlashcards();
  initAnalytics();
  initPlanner();
  initMindmap();
  
  window.loadUserNotes = loadUserNotes;
  loadUserNotes();
});

// --- Left Navigation Logic ---
function initNav() {
  const navItems = document.querySelectorAll('.nav-item');
  const mainPanels = document.querySelectorAll('.view-section');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      // Remove active from all nav items
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      // Hide all main panels
      mainPanels.forEach(p => p.classList.add('hidden'));

      // Show target panel
      const targetId = `view-${item.dataset.target}`;
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.remove('hidden');
      }
    });
  });
}

// --- Tabs Logic (Workspace) ---
function initTabs() {
  const tabBtns = document.querySelectorAll('.ws-tab');
  const panels = document.querySelectorAll('.ws-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      tabBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.add('hidden'));
      panels.forEach(p => p.classList.remove('active'));

      // Add active to clicked
      btn.classList.add('active');
      const targetId = `ws-${btn.dataset.panel}`;
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.remove('hidden');
        targetPanel.classList.add('active');
      }
    });
  });
}

// --- Chat Logic ---
function initChat() {
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const chatMessages = document.getElementById('chatMessages');
  const suggestionChips = document.querySelectorAll('.chip');
  const chatWelcome = document.querySelector('.chat-welcome');

  function addMessage(text, isUser = true, isError = false) {
    if (chatWelcome) chatWelcome.style.display = 'none';

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user' : 'ai'} ${isError ? 'error' : ''}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isUser ? 'S' : '<i class="ph-fill ph-brain"></i>';

    const content = document.createElement('div');
    content.className = 'message-content';

    if (!isUser && text === 'typing') {
      content.innerHTML = `
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      `;
      msgDiv.id = 'typingIndicator';
    } else {
      // Render markdown roughly (bold and line breaks)
      let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      formattedText = formattedText.replace(/\n/g, '<br>');
      content.innerHTML = `<p>${formattedText}</p>`;
    }

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);
    chatMessages.appendChild(msgDiv);

    // Scroll to bottom
    const chatContainer = document.getElementById('chatContainer');
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  let chatTimeout;
  let isGeneratingChat = false;

  const personalityChips = document.querySelectorAll('.personality-chip');
  personalityChips.forEach(chip => {
    chip.addEventListener('click', () => {
      personalityChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  async function handleSend(text) {
    if (!text.trim() || isGeneratingChat) return;
    
    // User message
    addMessage(text, true);
    chatInput.value = '';

    clearTimeout(chatTimeout);
    chatTimeout = setTimeout(async () => {
      isGeneratingChat = true;
      // Show typing
      addMessage('typing', false);
      
      try {
        const activeChip = document.querySelector('.personality-chip.active');
        const mode = activeChip ? activeChip.dataset.mode : 'standard';
        
        const cacheKey = 'chat_' + mode + '_' + text.toLowerCase();
        let data;
        if (cache[cacheKey]) {
          data = cache[cacheKey];
          await new Promise(r => setTimeout(r, 500));
        } else {
          data = await callAPI(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, mode, docId: activeNoteId })
          });
          if (data.reply) cache[cacheKey] = data;
        }
        
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();

        if (data.reply) {
          addMessage(data.reply, false);
        } else {
          addMessage("Sorry, I encountered an error answering your question.", false, true);
        }
      } catch (error) {
        console.error(error);
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
        addMessage("Error connecting to server. Please ensure backend is running and API key is set.", false, true);
      } finally {
        isGeneratingChat = false;
      }
    }, 800);
  }

  sendBtn.addEventListener('click', () => handleSend(chatInput.value));
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend(chatInput.value);
  });

  suggestionChips.forEach(chip => {
    chip.addEventListener('click', () => handleSend(chip.textContent));
  });
}

// --- Upload Logic ---
function initUpload() {
  const fileInput = document.getElementById('fileInput');
  const uploadCard = document.getElementById('uploadCard');
  const uploadSteps = document.querySelector('.upload-steps');

  fileInput.addEventListener('change', async (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Update UI to show uploading state
      uploadCard.querySelector('h3').textContent = `Uploading ${file.name}...`;
      uploadCard.querySelector('p').textContent = 'Processing document';
      uploadSteps.classList.remove('hidden');
      
      const formData = new FormData();
      formData.append('file', file);
      const userStr = localStorage.getItem('currentUser');
      if (userStr) {
        const user = JSON.parse(userStr);
        formData.append('userId', user.id);
      }
      
      try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        
        if (data.success) {
          uploadSteps.children[0].innerHTML = '<i class="ph-fill ph-check-circle"></i> Extracted content';
          uploadSteps.children[0].classList.replace('text-primary', 'text-success');
          
          setTimeout(() => {
            uploadSteps.children[1].innerHTML = '<i class="ph-fill ph-check-circle"></i> Summary generated';
            uploadSteps.children[1].classList.replace('text-muted', 'text-success');
          }, 1000);
          
          setTimeout(() => {
            uploadSteps.children[2].innerHTML = '<i class="ph-fill ph-check-circle"></i> Quiz created';
            uploadSteps.children[2].classList.replace('text-muted', 'text-success');
            
            // Navigate to Learn view
            document.querySelector('.nav-item[data-target="learn"]').click();
            document.getElementById('learn-title').textContent = file.name;
            activeNoteName = file.name;
            
            // Clear global cache for the new document
            for (let key in cache) delete cache[key];
            
            // Automatically trigger summary tab click and generation
            document.querySelector('.ws-tab[data-panel="summary"]').click();
            if (window.generateSummaryDirect) {
              window.generateSummaryDirect();
            }
            
            // Reset upload card after navigating away
            setTimeout(() => {
              uploadCard.querySelector('h3').textContent = 'Upload New Note';
              uploadCard.querySelector('p').textContent = 'Drag & Drop or Browse';
              uploadSteps.classList.add('hidden');
            }, 1000);
          }, 2000);
          
          // Refresh Notes list
          if (window.loadUserNotes) window.loadUserNotes();
          
          if(window.updateAnalytics) window.updateAnalytics('topic_uploaded', file.name);
        }
      } catch (error) {
        console.error(error);
        uploadCard.querySelector('h3').textContent = 'Upload Failed';
        uploadCard.querySelector('h3').style.color = 'var(--danger)';
      }
    }
  });
}

// --- Summary Logic ---
function initSummary() {
  const regenerateBtn = document.getElementById('generate-summary-btn');
  const summaryList = document.getElementById('summaryList');
  const explainBtn = document.getElementById('btn-explain-simpler');

  let isGeneratingSummary = false;
  let isEli5 = false;

  async function generateSummary(force = false) {
    if (isGeneratingSummary) return;
    isGeneratingSummary = true;
    summaryList.innerHTML = `
      <div class="summary-bullet glass-card" style="padding: 1.5rem; border-radius: 1rem;">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text short"></div>
      </div>
      <div class="summary-bullet glass-card" style="padding: 1.5rem; border-radius: 1rem; margin-top: 1rem;">
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text short"></div>
      </div>
    `;
    try {
      const cacheKey = 'summary_' + isEli5;
      if (force) delete cache[cacheKey];
      
      let data;
      if (cache[cacheKey]) {
        data = cache[cacheKey];
        await new Promise(r => setTimeout(r, 500));
      } else {
        data = await callAPI(`${API_BASE_URL}/summary?eli5=${isEli5}&docId=${encodeURIComponent(activeNoteId)}`);
        if (data.summary) cache[cacheKey] = data;
      }
      
      if (data.summary) {
        summaryList.innerHTML = '';
        data.summary.forEach(item => {
          const div = document.createElement('div');
          div.className = 'summary-bullet glass-card';
          div.style.padding = '1.5rem';
          div.style.borderRadius = '1rem';
          div.style.display = 'flex';
          div.style.gap = '1rem';
          div.style.alignItems = 'flex-start';
          div.innerHTML = `
            <i class="ph-fill ph-check-circle text-primary" style="font-size: 1.5rem; margin-top: 0.1rem;"></i>
            <p style="line-height: 1.6; font-size: 1.05rem;">${item}</p>
          `;
          summaryList.appendChild(div);
        });
      }
    } catch (error) {
      summaryList.innerHTML = '<div class="summary-bullet glass-card" style="padding: 1.5rem; border-radius: 1rem; color: #fca5a5;">Error generating summary. Please try again.</div>';
    } finally {
      isGeneratingSummary = false;
    }
  }

  window.generateSummaryDirect = generateSummary;

  if (regenerateBtn) regenerateBtn.addEventListener('click', () => generateSummary(true));
  
  if (explainBtn) {
    explainBtn.addEventListener('click', () => {
      isEli5 = !isEli5;
      explainBtn.innerHTML = isEli5 ? '<i class="ph ph-magic-wand"></i> Back to Professional' : '<i class="ph ph-magic-wand"></i> Explain Simpler';
      generateSummary(true);
    });
  }
}

// --- Quiz Logic ---
function initQuiz() {
  const nextBtn = document.getElementById('quiz-next');
  const quizCard = document.querySelector('.quiz-card-large');
  const quizContainer = document.getElementById('quiz-options-container');
  const explanationBox = document.getElementById('quiz-feedback');
  
  let currentDifficulty = 'medium';
  const diffBtns = document.querySelectorAll('.diff-btn');
  diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diffBtns.forEach(b => {
        b.classList.remove('active');
        b.style.background = 'transparent';
        b.style.color = 'var(--text-muted)';
      });
      btn.classList.add('active');
      currentDifficulty = btn.dataset.diff;
      
      if (currentDifficulty === 'easy') {
        btn.style.background = 'rgba(34, 197, 94, 0.15)';
        btn.style.color = '#86efac';
      } else if (currentDifficulty === 'medium') {
        btn.style.background = 'rgba(245, 158, 11, 0.15)';
        btn.style.color = '#fcd34d';
      } else {
        btn.style.background = 'rgba(239, 68, 68, 0.15)';
        btn.style.color = '#fca5a5';
      }
      
      generateQuiz();
    });
  });

  let isGeneratingQuiz = false;
  async function generateQuiz() {
    if (isGeneratingQuiz) return;
    isGeneratingQuiz = true;
    quizCard.querySelector('.quiz-q').innerHTML = 'Creating personalized adaptive quiz... <i class="ph ph-spinner ph-spin"></i>';
    quizContainer.innerHTML = `
      <div class="skeleton" style="height: 3.5rem; border-radius: 0.75rem; margin-bottom: 0.5rem;"></div>
      <div class="skeleton" style="height: 3.5rem; border-radius: 0.75rem; margin-bottom: 0.5rem;"></div>
      <div class="skeleton" style="height: 3.5rem; border-radius: 0.75rem; margin-bottom: 0.5rem;"></div>
      <div class="skeleton" style="height: 3.5rem; border-radius: 0.75rem; margin-bottom: 0.5rem;"></div>
    `;
    explanationBox.classList.add('hidden');
    
    try {
      const data = await callAPI(`${API_BASE_URL}/quiz?difficulty=${currentDifficulty}&docId=${encodeURIComponent(activeNoteId)}`);
      
      if (data.question) {
        quizCard.querySelector('.quiz-q').textContent = data.question;
        
        let optionsHtml = '';
        data.options.forEach((opt, index) => {
          optionsHtml += `<button class="quiz-opt" style="padding: 1.25rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 1rem; text-align: left; font-size: 1.05rem; cursor: pointer; transition: all 0.3s; color: var(--text-main);" data-index="${index}">${opt}</button>`;
        });
        
        quizContainer.innerHTML = optionsHtml;
        
        // Attach event listeners to new options
        const options = quizContainer.querySelectorAll('.quiz-opt');
        
        options.forEach(opt => {
          opt.addEventListener('click', () => {
            if (quizContainer.querySelector('.correct')) return;
            
            const selectedIndex = parseInt(opt.dataset.index);
            if (selectedIndex === data.correctOptionIndex) {
              opt.style.background = 'rgba(34, 197, 94, 0.2)';
              opt.style.borderColor = '#22c55e';
              opt.classList.add('correct');
              explanationBox.innerHTML = `<p style="font-size: 1.05rem; line-height: 1.5; color: #86efac;"><strong>Correct!</strong> ${data.explanation}</p>`;
              if(window.updateAnalytics) window.updateAnalytics('quiz_passed', activeNoteName);
            } else {
              opt.style.background = 'rgba(239, 68, 68, 0.2)';
              opt.style.borderColor = '#ef4444';
              opt.classList.add('wrong');
              
              options[data.correctOptionIndex].style.background = 'rgba(34, 197, 94, 0.2)';
              options[data.correctOptionIndex].style.borderColor = '#22c55e';
              options[data.correctOptionIndex].classList.add('correct');
              
              explanationBox.innerHTML = `<p style="font-size: 1.05rem; line-height: 1.5; color: #fca5a5;"><strong>Incorrect.</strong> ${data.explanation}</p>`;
              if(window.updateAnalytics) window.updateAnalytics('quiz_failed', activeNoteName);
            }
            explanationBox.classList.remove('hidden');
          });
        });
      }
    } catch (error) {
      quizCard.querySelector('.quiz-q').innerHTML = '<span style="color: var(--danger)">Error generating quiz. Please try again.</span>';
    } finally {
      isGeneratingQuiz = false;
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', generateQuiz);
  }
}

// --- Flashcard Logic ---
function initFlashcards() {
  const startRevBtn = document.getElementById('fc-generate');
  const mainFlashcard = document.getElementById('main-flashcard');
  const controls = document.getElementById('fc-counter');
  const prevBtn = document.getElementById('fc-prev');
  const nextBtn = document.getElementById('fc-next');
  
  let currentCards = [];
  let currentIndex = 0;
  let isGeneratingCards = false;

  async function generateFlashcards(force = false) {
    if (isGeneratingCards) return;
    isGeneratingCards = true;
    if(startRevBtn) startRevBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
    
    try {
      const cacheKey = 'flashcards';
      if (force) delete cache[cacheKey];
      
      let data;
      if (cache[cacheKey]) {
        data = cache[cacheKey];
        await new Promise(r => setTimeout(r, 500));
      } else {
        data = await callAPI(`${API_BASE_URL}/flashcards?docId=${encodeURIComponent(activeNoteId)}`);
        if (data.flashcards && data.flashcards.length > 0) cache[cacheKey] = data;
      }
      
      if (data.flashcards && data.flashcards.length > 0) {
        currentCards = data.flashcards;
        currentIndex = 0;
        renderCard();
      }
      if(startRevBtn) {
        startRevBtn.innerHTML = '<i class="ph ph-arrows-clockwise"></i> Regenerate Cards';
        startRevBtn.style.color = '';
      }
    } catch (error) {
      console.error(error);
      if(startRevBtn) {
        startRevBtn.innerHTML = '<i class="ph ph-play"></i> Retry Generation';
        startRevBtn.style.color = '#fca5a5';
      }
    } finally {
      isGeneratingCards = false;
    }
  }

  function renderCard() {
    if (currentCards.length === 0 || !mainFlashcard) return;
    const card = currentCards[currentIndex];
    
    // Ensure card is not flipped when showing new one
    mainFlashcard.classList.remove('flipped');
    
    mainFlashcard.querySelector('.question').textContent = card.question;
    mainFlashcard.querySelector('.answer').textContent = card.answer;
    
    if(controls) controls.textContent = `${currentIndex + 1} / ${currentCards.length}`;
  }

  if (startRevBtn) {
    startRevBtn.addEventListener('click', () => {
      const force = currentCards.length > 0;
      generateFlashcards(force);
    });
  }
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentCards.length > 0) {
        currentIndex = (currentIndex - 1 + currentCards.length) % currentCards.length;
        renderCard();
      }
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentCards.length > 0) {
        currentIndex = (currentIndex + 1) % currentCards.length;
        renderCard();
      }
    });
  }

  // Hook analytics to click
  if(mainFlashcard) {
    mainFlashcard.addEventListener('click', () => {
      mainFlashcard.classList.toggle('flipped');
      if(mainFlashcard.classList.contains('flipped')) {
        if(window.updateAnalytics) window.updateAnalytics('card_reviewed');
      }
    });
  }
}

// --- Analytics Logic ---
function initAnalytics() {
  const defaultAnalytics = {
    studyTimeSeconds: 0,
    cardsReviewed: 0,
    quizzesPassed: 0,
    quizzesAttempted: 0,
    streak: 1,
    topicsStudied: 0,
    activityData: [40, 60, 30, 80, 50, 95, 70],
    topicMastery: {
      "Operating System Notes": { "passed": 0, "attempted": 0 }
    }
  };

  let analyticsData = JSON.parse(localStorage.getItem('studyAnalytics')) || defaultAnalytics;
  
  // Patch old analytics missing new fields
  if(analyticsData.streak === undefined) analyticsData.streak = 1;
  if(analyticsData.topicsStudied === undefined) analyticsData.topicsStudied = 0;
  if(!analyticsData.topicMastery) analyticsData.topicMastery = {};

  async function loadUserAnalytics() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        const data = await callAPI(`${API_BASE_URL}/analytics?userId=${user.id}`);
        if (data) {
          analyticsData = data;
          if (!analyticsData.topicMastery) analyticsData.topicMastery = {};
          renderAnalytics();
        }
      } catch (err) {
        console.error("Failed to load user analytics:", err);
      }
    }
  }

  async function saveAnalytics() {
    localStorage.setItem('studyAnalytics', JSON.stringify(analyticsData));
    renderAnalytics();

    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        await fetch(`${API_BASE_URL}/analytics`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, analyticsData })
        });
      } catch (err) {
        console.error("Failed to save user analytics to backend:", err);
      }
    }
  }

  function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  function renderAnalytics() {
    // Calculate Accuracy
    const accuracy = analyticsData.quizzesAttempted > 0 
      ? Math.round((analyticsData.quizzesPassed / analyticsData.quizzesAttempted) * 100) 
      : 0;

    // Update Overall Accuracy
    const accuracyValEl = document.getElementById('overall-accuracy-value');
    const accuracyCircleEl = document.getElementById('overall-accuracy-circle');
    const sidebarAccuracyEl = document.getElementById('sidebar-quiz-accuracy');

    if (accuracyValEl) accuracyValEl.textContent = `${accuracy}%`;
    if (sidebarAccuracyEl) sidebarAccuracyEl.textContent = `${accuracy}%`;
    if (accuracyCircleEl) {
      const radius = accuracyCircleEl.r.baseVal.value;
      const circumference = radius * 2 * Math.PI;
      const offset = circumference - (accuracy / 100) * circumference;
      accuracyCircleEl.style.strokeDasharray = `${circumference} ${circumference}`;
      accuracyCircleEl.style.strokeDashoffset = offset;
    }

    // Update Stats
    const studyTimeEl = document.getElementById('dash-study-time');
    const accuracyEl = document.getElementById('dash-accuracy');
    const streakEl = document.getElementById('dash-streak');
    const topicsEl = document.getElementById('dash-topics');
    const sidebarStreakEl = document.getElementById('sidebar-streak');

    const formattedTime = formatTime(analyticsData.studyTimeSeconds);
    if (studyTimeEl) studyTimeEl.textContent = formattedTime;
    if (accuracyEl) accuracyEl.textContent = `${accuracy}%`;
    if (streakEl) streakEl.textContent = `${analyticsData.streak} days`;
    if (topicsEl) topicsEl.textContent = analyticsData.topicsStudied;
    if (sidebarStreakEl) sidebarStreakEl.textContent = analyticsData.streak;

    // Render Graph
    const graphContainer = document.getElementById('activity-graph-container');
    if (graphContainer) {
      graphContainer.innerHTML = '';
      analyticsData.activityData.forEach(val => {
        const bar = document.createElement('div');
        bar.className = 'chart-bar skeleton-bar';
        bar.style.height = `${val}%`;
        if (val >= 90) {
          bar.style.background = 'var(--primary)';
          bar.style.boxShadow = '0 0 20px var(--primary-glow)';
        }
        graphContainer.appendChild(bar);
      });
    }

    // Render Topic Mastery Breakdown dynamically
    const topicContainer = document.getElementById('topic-mastery-container');
    if (topicContainer) {
      topicContainer.innerHTML = '';
      
      const topics = Object.keys(analyticsData.topicMastery);
      if (topics.length === 0) {
        topicContainer.innerHTML = '<p class="text-muted" style="font-size: 0.85rem; text-align: center; padding: 1rem 0;">No topic study history yet.</p>';
      } else {
        topics.forEach(topic => {
          const stats = analyticsData.topicMastery[topic];
          const passed = stats.passed || 0;
          const attempted = stats.attempted || 0;
          const percentage = attempted > 0 ? Math.round((passed / attempted) * 100) : 0;
          
          let color1 = '#ef4444';
          let color2 = '#f87171';
          if (percentage >= 80) {
            color1 = '#22c55e';
            color2 = '#10b981';
          } else if (percentage >= 50) {
            color1 = '#f59e0b';
            color2 = '#fbbf24';
          }
          
          const topicDiv = document.createElement('div');
          topicDiv.innerHTML = `
            <div style="display: flex; justify-content: space-between; font-size: 0.875rem; margin-bottom: 0.5rem;">
              <span>${topic}</span><span>${percentage}%</span>
            </div>
            <div style="height: 8px; background: rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden;">
              <div style="height: 100%; width: ${percentage}%; background: linear-gradient(90deg, ${color1}, ${color2}); transition: width 0.5s;"></div>
            </div>
          `;
          topicContainer.appendChild(topicDiv);
        });
      }
    }
  }

  window.loadUserAnalytics = loadUserAnalytics;

  window.updateAnalytics = function(action, topicName) {
    if (action === 'card_reviewed') {
      analyticsData.cardsReviewed += 1;
    } else if (action === 'quiz_passed' || action === 'quiz_failed') {
      const isPassed = action === 'quiz_passed';
      if (isPassed) {
        analyticsData.quizzesPassed += 1;
      }
      analyticsData.quizzesAttempted += 1;
      
      if (topicName) {
        if (!analyticsData.topicMastery) analyticsData.topicMastery = {};
        if (!analyticsData.topicMastery[topicName]) {
          analyticsData.topicMastery[topicName] = { passed: 0, attempted: 0 };
        }
        analyticsData.topicMastery[topicName].attempted += 1;
        if (isPassed) {
          analyticsData.topicMastery[topicName].passed += 1;
        }
      }
    } else if (action === 'topic_uploaded') {
      analyticsData.topicsStudied += 1;
      if (topicName) {
        if (!analyticsData.topicMastery) analyticsData.topicMastery = {};
        if (!analyticsData.topicMastery[topicName]) {
          analyticsData.topicMastery[topicName] = { passed: 0, attempted: 0 };
        }
      }
    }
    
    if (Math.random() > 0.5) {
      analyticsData.activityData.shift();
      analyticsData.activityData.push(Math.floor(Math.random() * 80) + 20);
    }

    saveAnalytics();
  };

  // Study Time Tracker
  setInterval(() => {
    analyticsData.studyTimeSeconds += 60; // add 1 minute every minute
    saveAnalytics();
  }, 60000);

  // Initial load
  loadUserAnalytics();
  renderAnalytics();
}

// --- Login Logic ---
function initLogin() {
  const loginOverlay = document.getElementById('login-overlay');
  const loginForm = document.getElementById('login-form');
  const loginNameInput = document.getElementById('login-name');
  const sidebarName = document.getElementById('sidebar-name');
  const sidebarAvatar = document.getElementById('sidebar-avatar');
  const logoutBtn = document.getElementById('logout-btn');

  function updateUserInfo(name) {
    if (sidebarName) sidebarName.textContent = name;
    if (sidebarAvatar) sidebarAvatar.textContent = name.charAt(0).toUpperCase();
  }

  function checkAuth() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      const user = JSON.parse(userStr);
      updateUserInfo(user.name);
      loginOverlay.classList.add('hidden');
      if (window.loadUserAnalytics) window.loadUserAnalytics();
      if (window.loadUserNotes) window.loadUserNotes();
    } else {
      loginOverlay.classList.remove('hidden');
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = loginNameInput.value.trim();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value.trim();
      
      if (email && password) {
        const btn = loginForm.querySelector('button');
        const oldText = btn.innerHTML;
        btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Connecting to DB...';
        btn.disabled = true;

        try {
          const data = await callAPI(`${API_BASE_URL}/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
          });

          if (data.success && data.user) {
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            updateUserInfo(data.user.name);
            loginOverlay.classList.add('hidden');
            if (window.loadUserAnalytics) window.loadUserAnalytics();
            if (window.loadUserNotes) window.loadUserNotes();
          } else {
            alert(data.error || 'Failed to connect to database.');
          }
        } catch (error) {
          console.error(error);
          alert('Error connecting to backend database. Ensure server is running.');
        } finally {
          btn.innerHTML = oldText;
          btn.disabled = false;
        }
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('currentUser');
      loginForm.reset();
      loginOverlay.classList.remove('hidden');
      if (window.loadUserAnalytics) window.loadUserAnalytics();
      if (window.loadUserNotes) window.loadUserNotes();
    });
  }

  // Initial check
  checkAuth();
}

// --- Planner Logic ---
function initPlanner() {
  const generateBtn = document.getElementById('generate-planner-btn');
  const plannerContent = document.getElementById('planner-content');
  
  let isGeneratingPlanner = false;
  
  async function generatePlanner(force = false) {
    if (isGeneratingPlanner) return;
    isGeneratingPlanner = true;
    
    if (plannerContent) {
      plannerContent.innerHTML = `
        <div class="glass-card" style="padding: 2rem; border-radius: 1rem;">
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-text"></div>
          <div class="skeleton skeleton-text"></div>
        </div>
        <div class="glass-card" style="padding: 2rem; border-radius: 1rem; margin-top: 1rem;">
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-text"></div>
          <div class="skeleton skeleton-text short"></div>
        </div>
      `;
    }
    if (generateBtn) generateBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
    
    try {
      const cacheKey = 'planner';
      if (force) delete cache[cacheKey];
      
      let data;
      if (cache[cacheKey]) {
        data = cache[cacheKey];
        await new Promise(r => setTimeout(r, 500));
      } else {
        data = await callAPI(`${API_BASE_URL}/planner?docId=${encodeURIComponent(activeNoteId)}`);
        if (data && data.goal) cache[cacheKey] = data;
      }
      
      if (data && data.goal && plannerContent) {
        let topicsHtml = (data.priorityTopics || []).map(t => `<span class="badge" style="background: rgba(14, 165, 233, 0.2); color: var(--primary); padding: 0.25rem 0.75rem; border-radius: 1rem; margin-right: 0.5rem; display: inline-block; margin-bottom: 0.5rem;">${t}</span>`).join('');
        
        let scheduleHtml = (data.schedule || []).map(s => `
          <div style="background: rgba(255,255,255,0.03); padding: 1rem; border-radius: 0.75rem; border-left: 3px solid var(--primary); margin-bottom: 0.75rem;">
            <h4 style="font-size: 1rem; color: #bae6fd; margin-bottom: 0.25rem;">${s.day}</h4>
            <p style="font-weight: 500; font-size: 0.95rem; margin-bottom: 0.25rem;">${s.task}</p>
            <p style="font-size: 0.85rem; color: var(--text-muted);"><i class="ph ph-target"></i> ${s.focus}</p>
          </div>
        `).join('');
        
        plannerContent.innerHTML = `
          <div class="glass-card" style="padding: 1.5rem; border-radius: 1rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i class="ph-fill ph-flag-checkered text-primary"></i> Objective</h3>
            <p style="color: var(--text-muted); line-height: 1.5; font-size: 0.95rem;">${data.goal}</p>
          </div>
          <div class="glass-card" style="padding: 1.5rem; border-radius: 1rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1.1rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;"><i class="ph-fill ph-star text-primary"></i> Priority Topics</h3>
            <div>${topicsHtml}</div>
          </div>
          <div class="glass-card" style="padding: 1.5rem; border-radius: 1rem;">
            <h3 style="font-size: 1.1rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;"><i class="ph-fill ph-calendar text-primary"></i> Revision Schedule</h3>
            ${scheduleHtml}
          </div>
        `;
        if (generateBtn) generateBtn.innerHTML = '<i class="ph ph-arrows-clockwise"></i> Regenerate Plan';
        if(window.updateAnalytics) window.updateAnalytics('planner_generated');
      }
    } catch (error) {
      if (plannerContent) plannerContent.innerHTML = '<div class="glass-card" style="padding: 1.5rem; border-radius: 1rem; color: #fca5a5;">Error generating plan. Please try again.</div>';
      if (generateBtn) generateBtn.innerHTML = '<i class="ph ph-magic-wand"></i> Generate Plan';
    } finally {
      isGeneratingPlanner = false;
    }
  }

  if (generateBtn) {
    generateBtn.addEventListener('click', () => {
      const force = generateBtn.textContent.includes('Regenerate');
      generatePlanner(force);
    });
  }
}


// --- Mindmap Logic ---
function initMindmap() {
  const generateBtn = document.getElementById('generate-mindmap-btn');
  const mindmapContent = document.getElementById('mindmap-content');
  
  let isGeneratingMindmap = false;
  
  async function generateMindmap(force = false) {
    if (isGeneratingMindmap) return;
    isGeneratingMindmap = true;
    
    if (generateBtn) generateBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
    
    try {
      const cacheKey = 'mindmap';
      if (force) delete cache[cacheKey];
      
      let data;
      if (cache[cacheKey]) {
        data = cache[cacheKey];
        await new Promise(r => setTimeout(r, 500));
      } else {
        data = await callAPI(`${API_BASE_URL}/mindmap?docId=${encodeURIComponent(activeNoteId)}`);
        if (data && data.coreConcept) cache[cacheKey] = data;
      }
      
      if (data && data.coreConcept && mindmapContent) {
        let branchesHtml = (data.branches || []).map(b => `
          <div style="background: rgba(255,255,255,0.03); padding: 1rem; border-radius: 0.75rem; border-left: 3px solid var(--primary); margin-bottom: 0.75rem; text-align: left; height: 100%;">
            <h4 style="font-size: 1.05rem; color: #bae6fd; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i class="ph-fill ph-git-commit"></i> ${b.concept}</h4>
            <ul style="padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem; margin: 0;">
              ${b.details.map(d => `<li style="margin-bottom: 0.25rem;">${d}</li>`).join('')}
            </ul>
          </div>
        `).join('');
        
        mindmapContent.innerHTML = `
          <div style="text-align: center; margin-bottom: 2rem;">
            <div style="display: inline-block; padding: 1rem 2rem; background: rgba(14, 165, 233, 0.2); border: 2px solid var(--primary); border-radius: 1rem; font-size: 1.25rem; font-weight: bold; color: white; box-shadow: 0 0 15px var(--primary-glow);">
              ${data.coreConcept}
            </div>
            <div style="width: 2px; height: 2rem; background: var(--primary); margin: 0 auto; opacity: 0.5;"></div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
            ${branchesHtml}
          </div>
          <button id="regenerate-mindmap-btn" class="btn-secondary mt-6" style="margin: 0 auto;"><i class="ph ph-arrows-clockwise"></i> Regenerate Mindmap</button>
        `;
        
        document.getElementById('regenerate-mindmap-btn').addEventListener('click', () => generateMindmap(true));
        if(window.updateAnalytics) window.updateAnalytics('mindmap_generated');
      }
    } catch (error) {
      if (mindmapContent) mindmapContent.innerHTML = '<div style="color: #fca5a5; margin-bottom: 1rem;">Error generating mindmap. Please try again.</div><button id="generate-mindmap-btn" class="btn-secondary mt-6" style="margin: 0 auto;"><i class="ph ph-magic-wand"></i> Try Again</button>';
      const newBtn = document.getElementById('generate-mindmap-btn');
      if (newBtn) newBtn.addEventListener('click', () => generateMindmap(true));
    } finally {
      isGeneratingMindmap = false;
    }
  }

  if (generateBtn) generateBtn.addEventListener('click', () => generateMindmap(false));
}


// Landing Page Logic
function openWorkspaceFromLanding() {
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.classList.remove('hidden');
}

['start-free-btn', 'nav-login-btn', 'nav-start-btn', 'footer-start-btn', 'mobile-login-btn', 'mobile-start-btn', 'how-start-btn'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', openWorkspaceFromLanding);
});

(function initLandingEnhancements() {
  const landing = document.getElementById('landing-page');
  if (!landing) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.documentElement.classList.add('js');
  }

  // 1. Sticky header blur & shrink on scroll
  const nav = document.getElementById('landing-nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 2. Mobile hamburger menu
  const hamburger = document.getElementById('lp-hamburger');
  const mobileMenu = document.getElementById('lp-mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = !mobileMenu.hasAttribute('hidden');
      if (isOpen) {
        mobileMenu.setAttribute('hidden', '');
        hamburger.setAttribute('aria-expanded', 'false');
      } else {
        mobileMenu.removeAttribute('hidden');
        hamburger.setAttribute('aria-expanded', 'true');
      }
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.setAttribute('hidden', '');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. 3D Flashcard flip on click
  const flashcard = document.getElementById('lp-flashcard');
  if (flashcard) {
    flashcard.addEventListener('click', () => {
      flashcard.classList.toggle('is-flipped');
    });
  }

  // 4. Subtle 3D mouse-follow tilt on mockup
  const mockup = document.getElementById('lp-demo-mockup');
  if (mockup && !prefersReduced) {
    mockup.addEventListener('mousemove', e => {
      const rect = mockup.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      mockup.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
    });
    mockup.addEventListener('mouseleave', () => {
      mockup.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  // 5. Scroll reveal for cards, demo bullets, and counters
  const revealEls = landing.querySelectorAll('.lp-reveal, .demo-section');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // 6. Number counter animation (runs once when visible)
  const counters = landing.querySelectorAll('.lp-counter');
  const animateCounter = el => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (prefersReduced) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 900;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const cObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cObserver.observe(c));
  } else {
    counters.forEach(animateCounter);
  }

  // 7. How It Works — 3-Box Frontend <-> Backend Live Pipeline
  const bts = document.getElementById('bts-pipeline');
  if (bts) {
    const cards = Array.from(document.querySelectorAll('#how-cards-row .how-step-card'));
    const stages = Array.from(bts.querySelectorAll('.lp-stage-list li'));
    const outputs = Array.from(bts.querySelectorAll('.lp-study-outputs span'));
    const progFill = document.getElementById('bts-progress-fill');
    const replayBtn = document.getElementById('bts-replay-btn');
    const pauseBtn = document.getElementById('bts-pause-btn');

    let step = 0, timer = null, paused = false, inView = false;
    const totalSteps = 8; // 0: upload, 1-4: 4 backend stages, 5-7: study outputs pop in

    const syncUI = idx => {
      bts.classList.add('is-running');
      const cardIdx = idx === 0 ? 0 : idx <= 4 ? 1 : 2;
      bts.classList.toggle('is-step-0', cardIdx === 0);
      bts.classList.toggle('is-step-2', cardIdx === 2);
      cards.forEach((c, i) => c.classList.toggle('is-active', i === cardIdx));
      stages.forEach((li, i) => li.classList.toggle('is-done', idx >= i + 1));
      outputs.forEach((sp, i) => sp.classList.toggle('is-done', idx >= 5 && (idx > 5 || i < 2)));
      if (idx >= 6) outputs.forEach((sp, i) => sp.classList.toggle('is-done', idx >= 7 || i < 4));
      if (progFill) progFill.style.width = `${Math.round(((idx + 1) / totalSteps) * 100)}%`;
    };

    const showFinalHow = () => {
      bts.classList.remove('is-running');
      cards.forEach(c => c.classList.add('is-active'));
      stages.forEach(li => li.classList.add('is-done'));
      outputs.forEach(sp => sp.classList.add('is-done'));
      if (progFill) progFill.style.width = '100%';
    };

    const tick = () => {
      if (paused || !inView || document.hidden) return;
      syncUI(step);
      const delay = step === totalSteps - 1 ? 2600 : 850;
      step = (step + 1) % totalSteps;
      timer = setTimeout(tick, delay);
    };

    const start = (reset = false) => {
      clearTimeout(timer);
      if (prefersReduced) { showFinalHow(); return; }
      if (reset) step = 0;
      tick();
    };

    replayBtn?.addEventListener('click', () => {
      paused = false;
      if (pauseBtn) pauseBtn.innerHTML = '<i class="ph ph-pause" aria-hidden="true"></i> Pause';
      start(true);
    });

    pauseBtn?.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.innerHTML = paused ? '<i class="ph ph-play" aria-hidden="true"></i> Resume' : '<i class="ph ph-pause" aria-hidden="true"></i> Pause';
      if (paused) clearTimeout(timer); else start(false);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(timer);
      else if (!paused && inView) start(false);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        if (inView && !paused) start(false); else clearTimeout(timer);
      }, { threshold: 0.25 }).observe(bts);
    } else {
      inView = true; start(true);
    }
  }

  // 8. Before / After Hero Demo Loop
  const baWrap = document.getElementById('lp-demo-mockup');
  if (baWrap) {
    const hls = Array.from(baWrap.querySelectorAll('.lp-hl'));
    const outs = Array.from(baWrap.querySelectorAll('.lp-out-card'));
    const baStatus = document.getElementById('ba-status-line');
    const baPause = document.getElementById('ba-pause-btn');
    const baReplay = document.getElementById('ba-replay-btn');
    let baStep = 0, baTimer = null, baPaused = false, baInView = false;

    const applyBaStep = step => {
      baWrap.classList.add('is-animating');
      hls.forEach((el, i) => el.classList.toggle('is-lit', step >= i + 1));
      outs.forEach((el, i) => el.classList.toggle('is-lit', step >= i + 4));
      if (baStatus) {
        const count = Math.min(step, 3);
        const list = count === 0 ? 'scanning…' : Array.from({ length: count }, (_, idx) => idx + 1).join(', ');
        baStatus.innerHTML = `<i class="ph-fill ph-sparkle" aria-hidden="true"></i><span>Key concepts found: <strong>${list}</strong></span>`;
      }
    };

    const showFinalBa = () => {
      baWrap.classList.remove('is-animating');
      hls.forEach(el => el.classList.add('is-lit'));
      outs.forEach(el => el.classList.add('is-lit'));
    };

    const baTick = () => {
      if (baPaused || !baInView || document.hidden || prefersReduced) return;
      applyBaStep(baStep);
      const isEnd = baStep >= 6;
      const delay = isEnd ? 3000 : 750;
      baStep = isEnd ? 0 : baStep + 1;
      baTimer = setTimeout(baTick, delay);
    };

    if (prefersReduced) {
      showFinalBa();
    } else {
      baPause?.addEventListener('click', () => {
        baPaused = !baPaused;
        baPause.innerHTML = baPaused ? '<i class="ph ph-play" aria-hidden="true"></i> Resume' : '<i class="ph ph-pause" aria-hidden="true"></i> Pause';
        if (baPaused) clearTimeout(baTimer); else baTick();
      });
      baReplay?.addEventListener('click', () => {
        baPaused = false;
        if (baPause) baPause.innerHTML = '<i class="ph ph-pause" aria-hidden="true"></i> Pause';
        clearTimeout(baTimer);
        baStep = 0;
        baTick();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) clearTimeout(baTimer);
        else if (!baPaused && baInView) baTick();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          baInView = entries[0].isIntersecting;
          if (baInView && !baPaused) baTick(); else clearTimeout(baTimer);
        }, { threshold: 0.25 }).observe(baWrap);
      } else {
        baInView = true; baTick();
      }
    }
  }

  // 9. Speed Comparison Live Timers
  const speedSection = document.getElementById('speed-comparison');
  if (speedSection && !prefersReduced) {
    const manualTimerEl = document.getElementById('speed-timer-manual');
    const aiTimerEl = document.getElementById('speed-timer-ai');
    const aiCard = speedSection.querySelector('.lp-speed-ai');
    const manualFill = speedSection.querySelector('.lp-fill-slow');
    let sec = 0, sInterval = null, sInView = false, sHover = false;

    const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const tickSpeed = () => {
      if (!sInView || sHover || document.hidden) return;
      sec += 1;
      if (manualTimerEl) manualTimerEl.textContent = fmt(sec);
      if (manualFill) manualFill.style.transform = `scaleX(${Math.min(0.12 + sec * 0.008, 0.72)})`;
      if (sec <= 3) {
        if (aiTimerEl) aiTimerEl.textContent = fmt(sec);
      }
      if (sec === 3 && aiCard) aiCard.classList.add('is-done');
    };

    const startSpeed = () => {
      if (sInterval) return;
      sInterval = setInterval(tickSpeed, 1000);
    };
    const stopSpeed = () => {
      clearInterval(sInterval);
      sInterval = null;
    };

    speedSection.addEventListener('mouseenter', () => { sHover = true; });
    speedSection.addEventListener('mouseleave', () => { sHover = false; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopSpeed();
      else if (sInView) startSpeed();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        sInView = entries[0].isIntersecting;
        if (sInView) startSpeed(); else stopSpeed();
      }, { threshold: 0.25 }).observe(speedSection);
    }
  }

  // 10. Features Interactive Tabs (auto-advance every 5s, keyboard accessible)
  const tabFc = document.getElementById('lp-tab-fc');
  if (tabFc) tabFc.addEventListener('click', () => tabFc.classList.toggle('is-flipped'));
  const featuresSection = document.getElementById('features');
  if (featuresSection) {
    const tabs = Array.from(featuresSection.querySelectorAll('[role="tab"]'));
    const panels = Array.from(featuresSection.querySelectorAll('[role="tabpanel"]'));
    let activeIdx = 0, ftTimer = null, ftInView = false, ftPaused = false;

    const activateTab = idx => {
      activeIdx = (idx + tabs.length) % tabs.length;
      tabs.forEach((t, i) => {
        const on = i === activeIdx;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach((p, i) => p.classList.toggle('is-active', i === activeIdx));
    };

    const startFt = () => {
      clearInterval(ftTimer);
      if (prefersReduced || ftPaused || !ftInView || document.hidden) return;
      ftTimer = setInterval(() => activateTab(activeIdx + 1), 5000);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => { activateTab(i); startFt(); });
      tab.addEventListener('keydown', e => {
        if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
          e.preventDefault(); activateTab(i + 1); tabs[activeIdx].focus(); startFt();
        } else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault(); activateTab(i - 1); tabs[activeIdx].focus(); startFt();
        } else if (e.key === 'Home') {
          e.preventDefault(); activateTab(0); tabs[0].focus(); startFt();
        } else if (e.key === 'End') {
          e.preventDefault(); activateTab(tabs.length - 1); tabs[tabs.length - 1].focus(); startFt();
        }
      });
    });

    featuresSection.addEventListener('mouseenter', () => { ftPaused = true; clearInterval(ftTimer); });
    featuresSection.addEventListener('mouseleave', () => { ftPaused = false; startFt(); });
    featuresSection.addEventListener('focusin', () => { ftPaused = true; clearInterval(ftTimer); });
    featuresSection.addEventListener('focusout', () => { ftPaused = false; startFt(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInterval(ftTimer); else startFt();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        ftInView = entries[0].isIntersecting;
        if (ftInView) startFt(); else clearInterval(ftTimer);
      }, { threshold: 0.25 }).observe(featuresSection);
    }
  }

  // 11. Interactive "Make it yours" Widget
  const customize = document.getElementById('customize');
  if (customize) {
    const preview = document.getElementById('lp-customize-preview');
    const sumPill = document.getElementById('prev-sum-pill');
    const sumText = document.getElementById('prev-sum-text');
    const quizPill = document.getElementById('prev-quiz-pill');
    const quizText = document.getElementById('prev-quiz-text');
    const cardPill = document.getElementById('prev-card-pill');
    const cardText = document.getElementById('prev-card-text');

    const copy = {
      summary: {
        short: ['Short', 'Virtual memory uses paging and a TLB to map logical pages to physical frames without loading entire programs into RAM.'],
        detailed: ['Detailed', 'Virtual memory decouples logical addresses from physical RAM by splitting programs into fixed-size pages mapped to physical frames via the Page Table. The TLB caches recent translations, while missing pages trigger a page fault handler.']
      },
      quiz: {
        easy: ['Easy', '<strong>Q:</strong> What does TLB stand for? &rarr; <em>Translation Lookaside Buffer.</em>'],
        medium: ['Medium', '<strong>Q:</strong> What happens when a requested page is absent from the Page Table? &rarr; <em>The OS raises a page fault trap to load it from disk.</em>'],
        hard: ['Hard', '<strong>Q:</strong> Why does thrashing collapse CPU utilization? &rarr; <em>Processes spend more time paging than executing, causing the scheduler to add more processes.</em>']
      },
      card: {
        qa: ['Q&amp;A', '<strong>Q:</strong> What happens when a requested page is not in RAM? &rarr; <strong>A:</strong> A page fault occurs.'],
        blank: ['Fill in the blank', 'When a requested page is not in RAM, the OS triggers a <strong>_______</strong>. &rarr; <em>page fault</em>']
      }
    };

    customize.querySelectorAll('.lp-seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ctrl = btn.dataset.ctrl;
        const val = btn.dataset.val;
        btn.parentElement.querySelectorAll('.lp-seg-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        if (ctrl === 'summary' && sumPill && sumText) {
          sumPill.textContent = copy.summary[val][0];
          sumText.textContent = copy.summary[val][1];
        } else if (ctrl === 'quiz' && quizPill && quizText) {
          quizPill.textContent = copy.quiz[val][0];
          quizText.innerHTML = copy.quiz[val][1];
        } else if (ctrl === 'card' && cardPill && cardText) {
          cardPill.innerHTML = copy.card[val][0];
          cardText.innerHTML = copy.card[val][1];
        }
        if (preview && !prefersReduced) {
          preview.classList.remove('is-updating');
          void preview.offsetWidth;
          preview.classList.add('is-updating');
        }
      });
    });
  }
})();

// --- Documents Helper Logic ---
async function loadUserNotes() {
  const userStr = localStorage.getItem('currentUser');
  let userId = 'anonymous';
  if (userStr) {
    const user = JSON.parse(userStr);
    userId = user.id;
  }
  
  try {
    const data = await callAPI(`${API_BASE_URL}/notes?userId=${userId}`);
    renderNotesGrid(data);
  } catch (err) {
    console.error("Failed to load user notes:", err);
  }
}

function renderNotesGrid(notes) {
  const notesGrid = document.getElementById('notesGrid');
  if (!notesGrid) return;
  
  notesGrid.innerHTML = '';
  
  if (!notes || notes.length === 0) {
    notesGrid.innerHTML = `
      <div class="empty-state text-center" style="grid-column: 1 / -1; padding: 4rem 0;">
        <i class="ph ph-files text-muted" style="font-size: 4rem; color: var(--primary)"></i>
        <h3 class="mt-4" style="font-size: 1.5rem;">No notes yet</h3>
        <p class="text-muted mt-2">Upload a document to get started.</p>
      </div>
    `;
    return;
  }
  
  notes.forEach(note => {
    const noteCard = document.createElement('div');
    noteCard.className = 'glass-card p-4 note-library-card';
    noteCard.style.padding = '1.5rem';
    noteCard.style.cursor = 'pointer';
    noteCard.style.transition = 'all 0.3s';
    noteCard.dataset.id = note.id;
    noteCard.dataset.name = note.name;
    
    noteCard.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
        <div class="note-icon" style="font-size: 2rem; color: var(--primary);"><i class="ph-fill ph-file-pdf"></i></div>
        ${note.id !== 'default_os' ? `
          <button class="delete-note-btn text-muted" style="padding: 0.25rem; font-size: 1rem;" data-id="${note.id}">
            <i class="ph ph-trash" style="color: var(--danger)"></i>
          </button>
        ` : ''}
      </div>
      <div class="note-info">
        <h4 style="margin-bottom: 0.5rem; word-break: break-all;">${note.name}</h4>
        <p class="text-muted" style="font-size: 0.8rem;">${new Date(note.createdAt).toLocaleDateString()}</p>
      </div>
    `;
    
    noteCard.addEventListener('click', (e) => {
      if (e.target.closest('.delete-note-btn')) return;
      selectNote(note.id, note.name);
    });
    
    const deleteBtn = noteCard.querySelector('.delete-note-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm(`Are you sure you want to delete ${note.name}?`)) {
          try {
            const res = await callAPI(`${API_BASE_URL}/notes/${note.id}`, { method: 'DELETE' });
            if (res.success) {
              loadUserNotes();
              if (activeNoteName === note.name) {
                activeNoteName = "Operating System Notes";
                document.getElementById('learn-title').textContent = activeNoteName;
                for (let key in cache) delete cache[key];
              }
            }
          } catch (err) {
            console.error("Failed to delete note:", err);
            alert("Error deleting note.");
          }
        }
      });
    }
    
    notesGrid.appendChild(noteCard);
  });
}

async function selectNote(id, name) {
  try {
    const res = await callAPI(`${API_BASE_URL}/notes/${id}/select`, { method: 'POST' });
    if (res.success) {
      activeNoteId = id;
      activeNoteName = name;
      document.getElementById('learn-title').textContent = name;
      
      document.querySelector('.nav-item[data-target="learn"]').click();
      
      for (let key in cache) delete cache[key];
      
      document.querySelector('.ws-tab[data-panel="summary"]').click();
      
      if (window.generateSummaryDirect) {
        window.generateSummaryDirect();
      }
    }
  } catch (err) {
    console.error("Failed to select note:", err);
  }
}
