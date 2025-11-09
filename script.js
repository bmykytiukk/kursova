// Element refs
const textInput = document.getElementById('textInput');
const queryInput = document.getElementById('query');
const searchBtn = document.getElementById('searchBtn');
const resultsDiv = document.getElementById('results');
const loadSample = document.getElementById('loadSample');
const clearText = document.getElementById('clearText');
const wordCountEl = document.getElementById('wordCount');
const charCountEl = document.getElementById('charCount');
const sentenceCountEl = document.getElementById('sentenceCount');
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// --- Utilities
function splitSentences(text){
  // Грубе, але надійне розбиття на речення (зберігає кінцеві знаки)
  // Розділення також працює для тексту без кінцевих розділових знаків.
  const re = /[^.!?]+[.!?]*/g;
  const matches = text.match(re);
  return matches ? matches.map(s => s.trim()) : [];
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Stats
function updateStats(){
  const text = textInput.value.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = text.length;
  const sentences = splitSentences(text).filter(Boolean).length;
  wordCountEl.textContent = words;
  charCountEl.textContent = chars;
  sentenceCountEl.textContent = sentences;
}

// --- Search logic
function searchText(){
  const text = textInput.value;
  const query = queryInput.value.trim();
  resultsDiv.innerHTML = '';

  if(!text){
    resultsDiv.innerHTML = '<p class="muted">Вставте текст у поле "Вхідний текст".</p>';
    return;
  }
  if(!query){
    resultsDiv.innerHTML = '<p class="muted">Введіть пошуковий фрагмент.</p>';
    return;
  }

  const sentences = splitSentences(text);
  const qEsc = escapeRegExp(query);
  const regex = new RegExp(qEsc, 'gi');
  const found = [];

  for(const s of sentences){
    if(regex.test(s)){
      // підсвічуємо всі входження
      const highlighted = s.replace(new RegExp(qEsc, 'gi'), m => `<span class="match">${m}</span>`);
      found.push(highlighted);
    }
  }

  if(found.length === 0){
    resultsDiv.innerHTML = '<p class="muted">❌ Збігів не знайдено.</p>';
    return;
  }

  // Вставляємо результати по рядках з анімацією
  const header = document.createElement('h4');
  header.textContent = `🔎 Знайдені речення (${found.length}):`;
  resultsDiv.appendChild(header);

  found.forEach((html, idx) => {
    const p = document.createElement('p');
    p.className = 'result-paragraph';
    p.innerHTML = html;
    // Створюємо невеликий stagger для приємного ефекту
    p.style.animationDelay = `${idx * 80}ms`;
    resultsDiv.appendChild(p);
  });

  // Прокрутити до результатів (на мобільних може бути корисно)
  resultsDiv.scrollIntoView({behavior:'smooth', block:'start'});
}

// --- Theme handling (localStorage)
function applySavedTheme(){
  const t = localStorage.getItem('tf_theme');
  if(t === 'light'){
    body.classList.add('light');
    themeToggle.textContent = '🌙';
    themeToggle.setAttribute('aria-pressed','true');
  } else {
    body.classList.remove('light');
    themeToggle.textContent = '☀️';
    themeToggle.setAttribute('aria-pressed','false');
  }
}

themeToggle.addEventListener('click', () => {
  const isLight = body.classList.toggle('light');
  if(isLight){
    localStorage.setItem('tf_theme','light');
    themeToggle.textContent = '🌙';
    themeToggle.setAttribute('aria-pressed','true');
  } else {
    localStorage.setItem('tf_theme','dark');
    themeToggle.textContent = '☀️';
    themeToggle.setAttribute('aria-pressed','false');
  }
});

// --- Sample text
const sampleText = `Для нас вона в світі єдина, одна,
як очі її ніжно-карі. Вона у зірках, і у вербах вона,
і в кожному серця ударі. Людина читає і пише, всі ми
любимо гарний текст. Це приклад для перевірки пошуку.`;

// --- Button handlers
loadSample.addEventListener('click', () => {
  textInput.value = sampleText;
  updateStats();
  // Optionally auto-perform a search sample — не виконуємо автоматично.
});

clearText.addEventListener('click', () => {
  textInput.value = '';
  queryInput.value = '';
  resultsDiv.innerHTML = 'Готово до пошуку';
  updateStats();
});

// search button + enter keyboard
searchBtn.addEventListener('click', searchText);
queryInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){ e.preventDefault(); searchText(); }
});
textInput.addEventListener('keydown', (e) => {
  // Ctrl+Enter => виконати пошук (зручно для довгих текстів)
  if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){ e.preventDefault(); searchText(); }
});

// update stats on input
textInput.addEventListener('input', updateStats);

// init
document.addEventListener('DOMContentLoaded', () => {
  applySavedTheme();
  updateStats();
});
