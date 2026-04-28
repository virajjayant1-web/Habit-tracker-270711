// Shared utilities for the habit‑tracker site
// -------------------------------------------------
// Helper to safely parse JSON from localStorage
function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch (_) { return fallback; }
}

function saveJSON(key, obj) {
  localStorage.setItem(key, JSON.stringify(obj));
}

// -------------------- Habit handling --------------------
if (document.getElementById('habit-form')) {
  const form = document.getElementById('habit-form');
  const listDiv = document.getElementById('habit-list');
  const gridDiv = document.getElementById('weekly‑grid');

  // Load existing habits
  let habits = loadJSON('habits', []);
  renderHabits();
  renderWeeklyGrid();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const current = document.getElementById('current').value.trim();
    const newer = document.getElementById('new').value.trim();
    if (!current || !newer) return;
    const habit = {
      id: Date.now().toString(),
      current,
      newer,
      created: new Date().toISOString()
    };
    habits.push(habit);
    saveJSON('habits', habits);
    form.reset();
    renderHabits();
    renderWeeklyGrid();
  });

  function renderHabits() {
    listDiv.innerHTML = '';
    habits.forEach(h => {
      const div = document.createElement('div');
      div.className = 'glass habit-card';
      div.style.marginTop = '10px';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'glass-checkbox';
      checkbox.dataset.id = h.id;
      checkbox.checked = loadJSON(`habit-${h.id}-checked`, false);
      checkbox.addEventListener('change', ev => {
        saveJSON(`habit-${h.id}-checked`, ev.target.checked);
      });
      const label = document.createElement('label');
      label.textContent = `After ${h.current}, I will ${h.newer}`;
      label.style.marginLeft = '8px';
      div.appendChild(checkbox);
      div.appendChild(label);
      listDiv.appendChild(div);
    });
  }

  // -------------------- Weekly grid --------------------
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  function renderWeeklyGrid() {
    // header row: empty + days
    gridDiv.innerHTML = '';
    const header = document.createElement('div');
    header.textContent = '';
    gridDiv.appendChild(header);
    days.forEach(d => {
      const h = document.createElement('div');
      h.textContent = d;
      h.style.fontWeight = 'bold';
      gridDiv.appendChild(h);
    });
    // each habit row
    habits.forEach(h => {
      const habitCell = document.createElement('div');
      habitCell.textContent = `After ${h.current}`;
      habitCell.style.fontSize = '0.9rem';
      gridDiv.appendChild(habitCell);
      days.forEach(d => {
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'glass-checkbox';
        const key = `weekly-${h.id}-${d}`;
        cb.checked = loadJSON(key, false);
        cb.addEventListener('change', ev => {
          saveJSON(key, ev.target.checked);
        });
        const cell = document.createElement('div');
        cell.appendChild(cb);
        gridDiv.appendChild(cell);
      });
    });
  }
}

// -------------------- Notes handling --------------------
if (document.getElementById('notes')) {
  const textarea = document.getElementById('notes');
  const savedAt = document.getElementById('saved-at');
  const clearBtn = document.getElementById('clear-notes');

  // Load saved notes
  textarea.value = loadJSON('user-notes', '');
  const ts = localStorage.getItem('notes-ts');
  if (ts) savedAt.textContent = `Last saved: ${new Date(ts).toLocaleString()}`;

  textarea.addEventListener('input', () => {
    saveJSON('user-notes', textarea.value);
    const now = Date.now();
    localStorage.setItem('notes-ts', now);
    savedAt.textContent = `Last saved: ${new Date(now).toLocaleString()}`;
  });

  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    saveJSON('user-notes', '');
    localStorage.removeItem('notes-ts');
    savedAt.textContent = '';
  });
}

// -------------------- Daily reminder (Notification) --------------------
function scheduleDailyReminder() {
  if (!('Notification' in window)) return;
  Notification.requestPermission().then(p => {
    if (p !== 'granted') return;
    // For demo we schedule a reminder after 60 seconds
    const show = () => {
      const quotes = loadJSON('quotes', []);
      const quote = quotes.length ? quotes[Math.floor(Math.random()*quotes.length)] : '';
      const notif = new Notification('Daily Motivation', {
        body: quote || 'Stay focused!'
      });
    };
    setTimeout(show, 60000); // 1 minute demo; replace with 24h in production
  });
}

// Load quotes (will be injected by quotes.js)
if (typeof window.quotesArray !== 'undefined') {
  saveJSON('quotes', window.quotesArray);
}

scheduleDailyReminder();
