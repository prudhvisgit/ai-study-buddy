const $ = id => document.getElementById(id);
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function toggleNav() {
  const menu = $('nav-links');
  const btn  = $('hamburger');
  menu.classList.toggle('open');
  btn.classList.toggle('open');
}

document.addEventListener('click', e => {
  const menu = $('nav-links');
  const btn  = $('hamburger');
  if (menu && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
    menu.classList.remove('open');
    btn.classList.remove('open');
  }
});

window.addEventListener('scroll', () => {
  const nb = $('navbar');
  if (nb) nb.classList.toggle('scrolled', window.scrollY > 10);
});

function switchTab(tab) {
  const isLogin = tab === 'login';
  $('form-login') .classList.toggle('hidden', !isLogin);
  $('form-signup').classList.toggle('hidden', isLogin);
  $('tab-login') .classList.toggle('active', isLogin);
  $('tab-signup').classList.toggle('active', !isLogin);
}

function togglePass(id, btn) {
  const inp = $(id);
  if (!inp) return;
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

function doLogin(e) {
  e.preventDefault();
  const btn = e.submitter;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in…';
  btn.disabled = true;
  setTimeout(() => {
    sessionStorage.setItem('sb_user', JSON.stringify({ name: 'Alex', email: $('login-email').value }));
    window.location.href = 'dashboard.html';
  }, 1200);
}

function doSignup(e) {
  e.preventDefault();
  const btn = e.submitter;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating…';
  btn.disabled = true;
  setTimeout(() => {
    sessionStorage.setItem('sb_user', JSON.stringify({ name: 'Alex', email: '' }));
    window.location.href = 'dashboard.html';
  }, 1400);
}

const signupPass = $('signup-pass');
if (signupPass) {
  signupPass.addEventListener('input', () => {
    const val = signupPass.value;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const fill  = $('ps-fill');
    const label = $('ps-label');
    if (!fill) return;

    const levels = [
      { pct: '0%',   color: '#e5e7eb', text: 'Enter a password' },
      { pct: '25%',  color: '#ef4444', text: 'Weak' },
      { pct: '50%',  color: '#f97316', text: 'Fair' },
      { pct: '75%',  color: '#eab308', text: 'Good' },
      { pct: '100%', color: '#22c55e', text: 'Strong 💪' },
    ];
    const l = levels[score];
    fill.style.width = l.pct;
    fill.style.background = l.color;
    label.textContent = l.text;
    label.style.color = l.color;
  });
}

const SESSION_KEY = 'sb_sessions';

function getSessions() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || '[]');
}
function saveSessions(arr) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(arr));
}

function seedDemoData() {
  if (getSessions().length) return;
  const demo = [
    { id:1, subject:'Physics',          topic:"Newton's Laws of Motion",   difficulty:'Intermediate', score:88, date:'2026-03-05', strengths:['Clear structure','Good examples'], gaps:['Missing 3rd law detail'] },
    { id:2, subject:'Mathematics',      topic:'Differentiation',            difficulty:'Advanced',     score:74, date:'2026-03-04', strengths:['Solid basics'],         gaps:['Chain rule application'] },
    { id:3, subject:'Computer Science', topic:'Binary Search Trees',        difficulty:'Intermediate', score:95, date:'2026-03-03', strengths:['Complete','Great analogy'], gaps:[] },
    { id:4, subject:'Biology',          topic:'Photosynthesis',             difficulty:'Beginner',     score:62, date:'2026-03-01', strengths:['Good intro'],           gaps:['Light vs dark reactions','Calvin cycle'] },
    { id:5, subject:'Chemistry',        topic:'Le Chatelier\'s Principle',  difficulty:'Advanced',     score:81, date:'2026-02-28', strengths:['Accurate definition'],  gaps:['Concentration examples'] },
  ];
  saveSessions(demo);
}

function renderProgress() {
  const list = $('progress-list');
  if (!list) return;
  seedDemoData();

  const sessions = getSessions().slice().reverse().slice(0, 8);
  list.innerHTML = sessions.map((s, i) => {
    const cls = s.score >= 85 ? 'excellent' : s.score >= 70 ? 'good' : 'fair';
    const icon = { Physics:'atom', Mathematics:'square-root-variable', 'Computer Science':'laptop-code', Biology:'leaf', Chemistry:'flask', History:'landmark', Economics:'chart-line', Literature:'book-open', Psychology:'brain', Other:'lightbulb' };
    const ico = icon[s.subject] || 'book';
    return `
    <div class="pl-item" style="animation-delay:${i * .06}s">
      <div class="pl-icon"><i class="fas fa-${ico}"></i></div>
      <div class="pl-info">
        <div class="pl-title">${s.topic}</div>
        <div class="pl-sub"><i class="fas fa-book"></i> ${s.subject} &nbsp;·&nbsp; <i class="fas fa-signal"></i> ${s.difficulty} &nbsp;·&nbsp; <i class="fas fa-calendar"></i> ${s.date}</div>
      </div>
      <div class="pl-score">
        <span class="score-badge ${cls}">${s.score}/100</span>
        <div class="pl-progress-bar"><div class="pl-progress-fill" style="width:${s.score}%"></div></div>
      </div>
    </div>`;
  }).join('');

  const all = getSessions();
  const avg = all.length ? Math.round(all.reduce((a,b) => a+b.score, 0) / all.length) : 0;
  const sId = $('stat-sessions'); if (sId) sId.textContent = all.length;
  const sScore = $('stat-score'); if (sScore) sScore.textContent = avg + '%';
}

function startSession(e) {
  e.preventDefault();
  const subject    = $('subject').value;
  const topic      = $('topic').value.trim();
  const difficulty = $('difficulty').value;

  sessionStorage.setItem('sb_session', JSON.stringify({ subject, topic, difficulty }));
  window.location.href = 'session.html';
}

if (document.querySelector('.greeting-banner')) {
  const user = JSON.parse(sessionStorage.getItem('sb_user') || '{"name":"Alex"}');
  const nameEl = $('user-name');
  if (nameEl) nameEl.textContent = user.name || 'Alex';

  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const banner = document.querySelector('.greeting-text h1');
  if (banner) banner.innerHTML = `${greet}, <span id="user-name">${user.name || 'Alex'}</span>! 👋`;

  const yr = $('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  renderProgress();
}

let currentPhase = 'chat';
let sessionData  = {};
let questionIdx  = 0;
let sessionTimer = null;
let timerSecs    = 0;
let explanation  = '';

const AI_QUESTIONS = {
  default: [
    "Can you explain what {topic} is in simple terms — like you're explaining it to a 12-year-old?",
    "What's the most important concept behind {topic}? Why does it matter?",
    "Can you give me a real-world example of {topic} in action?",
    "What happens when {topic} is applied incorrectly or misunderstood?",
    "How does {topic} connect to other concepts you've learned?",
  ],
  Physics: [
    "What exactly is {topic} and why did scientists need to define it?",
    "Can you give me a real-world example that demonstrates {topic}?",
    "What would happen in a world where {topic} didn't exist?",
    "How do you mathematically describe {topic}? Walk me through it.",
    "Are there any exceptions or special cases for {topic}?",
  ],
  Mathematics: [
    "How would you define {topic} without using any formulas first?",
    "Why is {topic} useful — where do we actually use it?",
    "Can you walk me through solving a simple problem using {topic}?",
    "What are the most common mistakes students make with {topic}?",
    "How does {topic} relate to other areas of mathematics?",
  ],
  'Computer Science': [
    "Can you explain {topic} as if you're telling me how a computer actually thinks about it?",
    "What problem does {topic} solve? Why was it invented?",
    "What's the time and space complexity of {topic}, and why?",
    "Can you trace through a simple example step-by-step?",
    "Where might {topic} fail or be the wrong choice?",
  ],
  Biology: [
    "What is {topic} and what living system does it appear in?",
    "Why is {topic} essential for life?",
    "Can you explain {topic} step-by-step as a process?",
    "What happens when {topic} goes wrong in an organism?",
    "How does {topic} connect to evolution or survival?",
  ],
};

function getQuestions(subject, topic) {
  const bank = AI_QUESTIONS[subject] || AI_QUESTIONS.default;
  return bank.map(q => q.replace(/{topic}/g, topic));
}

function appendMsg(type, text, delay = 0) {
  const msgs = $('chat-messages');
  if (!msgs) return;

  const initials = type === 'ai' ? '🤖' : (sessionData.userName || 'AS');
  const bubble = document.createElement('div');
  bubble.className = `msg ${type}`;
  bubble.style.animationDelay = delay + 'ms';
  bubble.innerHTML = `
    <div class="msg-avatar">${initials}</div>
    <div>
      <div class="msg-bubble">${text}</div>
      <div class="msg-time">${now()}</div>
    </div>`;
  msgs.appendChild(bubble);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = $('chat-messages');
  const el = document.createElement('div');
  el.className = 'msg ai';
  el.id = 'typing-indicator';
  el.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="msg-bubble">
      <div class="typing-dots"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
    </div>`;
  msgs.appendChild(el);
  msgs.scrollTop = msgs.scrollHeight;
}

function removeTyping() {
  const t = $('typing-indicator');
  if (t) t.remove();
}

function askNextQuestion() {
  const questions = getQuestions(sessionData.subject, sessionData.topic);
  if (questionIdx >= questions.length) return;

  showTyping();
  setTimeout(() => {
    removeTyping();
    appendMsg('ai', questions[questionIdx]);
    questionIdx++;
    updateProgress();
  }, 1200);
}

function sendChatMessage() {
  const input = $('chat-input');
  const text  = input.value.trim();
  if (!text) return;

  appendMsg('user', text);
  input.value = '';

  const followUps = [
    "Interesting! Can you elaborate a bit more on that?",
    "Good point! Can you think of another example?",
    "Nice explanation! What about edge cases — are there any exceptions?",
    "Great! Now tell me — how would you explain this to someone who has never heard of it?",
    "I see. How does this connect to what you already know about this subject?",
  ];

  showTyping();
  setTimeout(() => {
    removeTyping();
    if (questionIdx < getQuestions(sessionData.subject, sessionData.topic).length) {
      askNextQuestion();
    } else {
      appendMsg('ai', followUps[Math.floor(Math.random() * followUps.length)]);
    }
  }, 1400);
}

function clearChatInput() {
  const i = $('chat-input');
  if (i) i.value = '';
}

document.addEventListener('keydown', e => {
  const inp = $('chat-input');
  if (inp && document.activeElement === inp && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendChatMessage();
  }
});

const PHASES = ['chat', 'explain', 'whiteboard', 'feedback'];
const PROGRESS = { chat:15, explain:40, whiteboard:70, feedback:100 };
const STEP_LABELS = { chat:'Step 1 of 4', explain:'Step 2 of 4', whiteboard:'Step 3 of 4', feedback:'Step 4 of 4' };

function switchToPhase(phase) {
  document.querySelectorAll('.session-phase').forEach(el => el.classList.add('hidden'));
  const target = $(`phase-${phase}`);
  if (target) target.classList.remove('hidden');
  currentPhase = phase;

  PHASES.forEach((p, i) => {
    const el = $(`ps-${i+1}`);
    if (!el) return;
    el.classList.remove('active','done');
    if (p === phase)                     el.classList.add('active');
    else if (PHASES.indexOf(p) < PHASES.indexOf(phase)) el.classList.add('done');
  });

  const bar = $('session-progress-bar');
  if (bar) bar.style.width = PROGRESS[phase] + '%';
  const spSteps = $('sp-steps');
  if (spSteps) spSteps.textContent = STEP_LABELS[phase];
}

function updateProgress() {
  const q  = getQuestions(sessionData.subject, sessionData.topic);
  const pct = Math.min(15 + Math.round((questionIdx / q.length) * 25), 38);
  const bar = $('session-progress-bar');
  if (bar) bar.style.width = pct + '%';
}

function proceedToExplain() {
  const explainTopic = $('explain-topic');
  if (explainTopic) explainTopic.textContent = sessionData.topic;
  switchToPhase('explain');
}

function proceedToWhiteboard() {
  const area = $('explain-area');
  explanation = area ? area.innerText.trim() : '';
  switchToPhase('whiteboard');
  if (window.initWhiteboard) initWhiteboard();
}

function proceedToFeedback() {
  switchToPhase('feedback');
  generateFeedback();
}

function endSession() {
  if (confirm('End this study session?')) window.location.href = 'dashboard.html';
}

function retrySession() {
  window.location.reload();
}

function goToDashboard() { window.location.href = 'dashboard.html'; }

const explainArea = $('explain-area');
if (explainArea) {
  explainArea.addEventListener('input', () => {
    const text  = explainArea.innerText;
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    const chars = text.length;
    const wc = $('word-count'); if (wc) wc.textContent = words;
    const cc = $('char-count'); if (cc) cc.textContent = Math.min(chars, 2000);
  });
}

function formatText(cmd) {
  document.execCommand(cmd, false, null);
  const area = $('explain-area');
  if (area) area.focus();
}

function scoreExplanation(text) {
  const wordCount = text.trim().split(/\s+/).length;
  let clarity     = Math.min(100, 40 + wordCount * 1.2);
  let completeness= Math.min(100, 30 + wordCount * 1.4);
  let accuracy    = Math.random() * 25 + 65;
  let examples    = text.toLowerCase().includes('example') || text.toLowerCase().includes('like') || text.toLowerCase().includes('such as') ? 85 : 55;

  clarity      = Math.round(Math.min(100, clarity));
  completeness = Math.round(Math.min(100, completeness));
  accuracy     = Math.round(accuracy);
  examples     = Math.round(examples);

  const overall = Math.round((clarity * .3 + completeness * .3 + accuracy * .25 + examples * .15));
  return { clarity, completeness, accuracy, examples, overall };
}

function getGrade(score) {
  if (score >= 90) return { label: '🏆 Excellent!', color: '#16a34a' };
  if (score >= 80) return { label: '⭐ Great Job!', color: '#2563eb' };
  if (score >= 70) return { label: '👍 Good Work',  color: '#7c3aed' };
  if (score >= 60) return { label: '📚 Keep Going', color: '#f97316' };
  return               { label: '💡 Needs Work',  color: '#dc2626' };
}

const FEEDBACK_TEMPLATES = {
  excellent: {
    overall: "Outstanding explanation! You've demonstrated a deep understanding of the topic with clear language, solid structure, and excellent use of examples. Your explanation could genuinely help others understand this concept.",
    clarity: "Your explanation flows naturally and is very easy to follow. You broke down complex ideas into digestible parts.",
    completeness: "You covered the topic thoroughly without missing key aspects.",
    suggestions: "To take this even further, try connecting this concept to adjacent topics or real-world applications in more depth.",
  },
  great: {
    overall: "Great explanation! You showed strong understanding with clear reasoning. There are a few areas where you could add more depth, but overall this is a solid performance.",
    clarity: "Your explanation was mostly clear. Some sentences could be simplified further.",
    completeness: "Most key concepts were addressed. A bit more detail on specific sub-topics would strengthen this.",
    suggestions: "Add more real-world examples and try explaining edge cases or exceptions to the rule.",
  },
  good: {
    overall: "Good effort! You have a foundational understanding of the topic, but there are some gaps in your explanation that would confuse a new learner. Keep practicing!",
    clarity: "Your explanation had some unclear sections. Try to use simpler language and avoid jumping between ideas.",
    completeness: "Several important concepts were either missing or only briefly mentioned.",
    suggestions: "Re-study the topic focusing on the parts you skipped, then try explaining again. Use the Feynman approach: if you can't explain it simply, you haven't understood it yet.",
  },
  needs_work: {
    overall: "It looks like you're still getting familiar with this topic. That's perfectly okay — this is how learning works! The AI noticed that some core concepts were missing or inaccurate.",
    clarity: "The explanation was difficult to follow in some parts. Try starting with a clear one-sentence definition.",
    completeness: "Key concepts were missing. Make sure to cover the fundamentals before the details.",
    suggestions: "Review the core concepts of this topic, write a brief summary, and try again. Focus on: what it is, why it matters, and how it works.",
  },
};

function getFeedbackTemplate(score) {
  if (score >= 90) return FEEDBACK_TEMPLATES.excellent;
  if (score >= 80) return FEEDBACK_TEMPLATES.great;
  if (score >= 70) return FEEDBACK_TEMPLATES.good;
  return FEEDBACK_TEMPLATES.needs_work;
}

const STRENGTHS_POOL = [
  'Clear structure', 'Good examples', 'Simple language', 'Logical flow',
  'Accurate terminology', 'Real-world connections', 'Well-paced explanation', 'Strong opening',
];
const GAPS_POOL = [
  'More examples needed', 'Define key terms', 'Cover exceptions', 'Deeper elaboration',
  'Add visual aids', 'Explain the "why"', 'Historical context missing', 'Too much jargon',
];

function generateFeedback() {
  const scores = scoreExplanation(explanation || 'no explanation');
  const grade  = getGrade(scores.overall);
  const tmpl   = getFeedbackTemplate(scores.overall);

  setTimeout(() => {
    const path = $('sc-path');
    if (path) {
      const offset = 314 - (314 * scores.overall / 100);
      path.style.strokeDashoffset = offset;
    }
    const valEl = $('sc-value');
    if (valEl) {
      let v = 0;
      const step = setInterval(() => {
        v = Math.min(v + 2, scores.overall);
        valEl.textContent = v;
        if (v >= scores.overall) clearInterval(step);
      }, 20);
    }
    const gradeEl = $('score-grade');
    if (gradeEl) { gradeEl.textContent = grade.label; gradeEl.style.background = grade.color + '20'; gradeEl.style.color = grade.color; }
  }, 300);

  const metricsEl = $('score-metrics');
  if (metricsEl) {
    const metrics = [
      { label: 'Clarity',      val: scores.clarity,      color: '#3b82f6' },
      { label: 'Completeness', val: scores.completeness,  color: '#22c55e' },
      { label: 'Accuracy',     val: scores.accuracy,      color: '#a855f7' },
      { label: 'Examples',     val: scores.examples,      color: '#f97316' },
    ];
    metricsEl.innerHTML = metrics.map(m => `
      <div class="sm-item">
        <div class="sm-label"><span>${m.label}</span><span>${m.val}%</span></div>
        <div class="sm-bar"><div class="sm-fill" style="width:0%;background:${m.color}" data-target="${m.val}"></div></div>
      </div>`).join('');
    setTimeout(() => {
      document.querySelectorAll('.sm-fill').forEach(el => {
        el.style.width = el.dataset.target + '%';
      });
    }, 500);
  }

  const fbContent = $('feedback-content');
  if (fbContent) {
    fbContent.innerHTML = `
      <div class="feedback-section"><h4>Overall Assessment</h4><p>${tmpl.overall}</p></div>
      <div class="feedback-section"><h4>Clarity</h4><p>${tmpl.clarity}</p></div>
      <div class="feedback-section"><h4>Completeness</h4><p>${tmpl.completeness}</p></div>
      <div class="feedback-section"><h4>💡 Suggestions</h4><p>${tmpl.suggestions}</p></div>`;
  }

  const numStrengths = scores.overall >= 80 ? 4 : scores.overall >= 65 ? 3 : 2;
  const numGaps      = scores.overall >= 80 ? 2 : scores.overall >= 65 ? 3 : 4;
  const strengths  = STRENGTHS_POOL.sort(() => .5 - Math.random()).slice(0, numStrengths);
  const gaps       = GAPS_POOL.sort(() => .5 - Math.random()).slice(0, numGaps);

  const sl = $('strengths-list');
  const il = $('improvements-list');
  if (sl) sl.innerHTML    = strengths.map(s => `<span class="tag green">${s}</span>`).join('');
  if (il) il.innerHTML    = gaps.map(g => `<span class="tag orange">${g}</span>`).join('');

  // Save session
  const sessions = getSessions();
  sessions.push({
    id: Date.now(),
    subject:    sessionData.subject,
    topic:      sessionData.topic,
    difficulty: sessionData.difficulty,
    score:      scores.overall,
    date:       new Date().toISOString().split('T')[0],
    strengths,
    gaps,
  });
  saveSessions(sessions);
}

function startTimer() {
  sessionTimer = setInterval(() => {
    timerSecs++;
    const m = String(Math.floor(timerSecs / 60)).padStart(2, '0');
    const s = String(timerSecs % 60).padStart(2, '0');
    const el = $('sh-timer');
    if (el) el.textContent = `${m}:${s}`;
  }, 1000);
}

if ($('phase-chat')) {
  sessionData = JSON.parse(sessionStorage.getItem('sb_session') || '{}');
  sessionData.userName = JSON.parse(sessionStorage.getItem('sb_user') || '{}').name || 'AS';

  const shSubject    = $('sh-subject');    if (shSubject)    shSubject.textContent    = sessionData.subject    || 'General';
  const shTopic      = $('sh-topic');      if (shTopic)      shTopic.textContent      = sessionData.topic      || 'Topic';
  const shDifficulty = $('sh-difficulty'); if (shDifficulty) shDifficulty.textContent = sessionData.difficulty || 'Intermediate';

  setTimeout(() => {
    appendMsg('ai', `👋 Hey there! I'm your AI Study Buddy. Today we're going to explore <strong>${sessionData.topic || 'your topic'}</strong> together using the Feynman Technique.<br><br>I'll ask you questions — you explain! Ready? Let's go! 🚀`);
    setTimeout(askNextQuestion, 1800);
  }, 500);

  startTimer();
}

const footerYr = $('footer-year');
if (footerYr) footerYr.textContent = new Date().getFullYear();
