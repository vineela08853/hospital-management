/* MediBot script.js
   - Controls navigation, mobile sidebar, theme toggle
   - Carousel, daily tip rotation
   - Simple form handlers that show placeholder AI responses
   - PDF export for generated tips (using jsPDF)
*/

/* ===== Configuration & State ===== */
const CONFIG = {
  CAROUSEL_INTERVAL: 4000,
  TIP_CHANGE_INTERVAL: 25000,
  DAILY_TIPS: [
    "Stay hydrated — drink 6-8 glasses of water daily.",
    "Take short breaks from screens every hour to reduce eye strain.",
    "Aim for 7-9 hours of uninterrupted sleep each night.",
    "Include at least one serving of vegetables at every meal.",
    "Take a brisk 20–30 minute walk to improve circulation.",
    "Practice deep breathing for 5 minutes to reduce stress.",
    "Maintain good posture while working to prevent back pain.",
    "Wash your hands frequently to reduce infection risk.",
    "Stretch for 5 minutes in the morning to improve flexibility.",
    "Limit processed sugar and choose whole foods when possible."
  ]
};

const AppState = {
  currentTheme: localStorage.getItem('mediTheme') || 'light',
  sidebarOpen: false,
  carouselIndex: 0,
  carouselTimer: null,
  tipTimer: null,
  tipsGenerated: false
};

/* ===== Utilities ===== */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function sanitize(text){
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

function showLoading(message="MediBot is thinking..."){
  const overlay = $('#loading-overlay');
  overlay.querySelector('p').textContent = message;
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden','false');
}

function hideLoading(){
  const overlay = $('#loading-overlay');
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden','true');
}

/* ===== Theme Handling ===== */
function applyTheme(){
  document.documentElement.setAttribute('data-theme', AppState.currentTheme === 'dark' ? 'dark' : 'light');
  const icon = $('#theme-toggle i');
  if(icon){
    icon.className = AppState.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
  localStorage.setItem('mediTheme', AppState.currentTheme);
}

function toggleTheme(){
  AppState.currentTheme = AppState.currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme();
}

/* ===== Sidebar (mobile) ===== */
function toggleSidebar(){
  AppState.sidebarOpen = !AppState.sidebarOpen;
  const sidebar = $('#sidebar');
  if(AppState.sidebarOpen){
    sidebar.classList.add('open');
  } else {
    sidebar.classList.remove('open');
  }
}

/* ===== Navigation & Section Switching ===== */
function showSection(sectionId){
  $$('.content-section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(sectionId);
  if(target) target.classList.add('active');

  // update nav buttons
  $$('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === sectionId);
    if(btn.dataset.section === sectionId) btn.setAttribute('aria-current','page'); else btn.removeAttribute('aria-current');
  });

  // close sidebar on mobile
  if(window.innerWidth <= 768) toggleSidebarClose();
}

function toggleSidebarClose(){
  AppState.sidebarOpen = false;
  $('#sidebar').classList.remove('open');
}

/* ===== Carousel ===== */
function startCarousel(){
  const slides = $$('.carousel-slide');
  if(slides.length <= 1) return;
  AppState.carouselIndex = 0;
  slides.forEach((s,i) => s.classList.toggle('active', i === 0));

  AppState.carouselTimer = setInterval(() => {
    slides[AppState.carouselIndex].classList.remove('active');
    AppState.carouselIndex = (AppState.carouselIndex + 1) % slides.length;
    slides[AppState.carouselIndex].classList.add('active');
  }, CONFIG.CAROUSEL_INTERVAL);
}

/* ===== Daily Tip Rotation ===== */
function startDailyTipRotation(){
  const el = document.getElementById('daily-tip');
  if(!el) return;
  function update(){
    el.textContent = CONFIG.DAILY_TIPS[Math.floor(Math.random() * CONFIG.DAILY_TIPS.length)];
  }
  update();
  AppState.tipTimer = setInterval(update, CONFIG.TIP_CHANGE_INTERVAL);
}

/* ===== Simple content processing (placeholder AI) ===== */
async function fakeAiResponse(prompt, delay=900){
  // just a simulated response — replace with actual API calls when available
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(`Placeholder AI response for: "${sanitize(prompt)}".\n\nSuggested steps:\n1. Assess the situation.\n2. Provide first aid if trained.\n3. Call emergency services if life-threatening.`);
    }, delay);
  });
}

/* ===== Form Handlers ===== */
async function handleEmergencyForm(e){
  e.preventDefault();
  const input = $('#emergency-input');
  const query = input.value.trim();
  if(!query) return;
  const results = $('#emergency-results');
  showInlineLoading(results, 'Getting emergency guidance...');
  try{
    const text = await fakeAiResponse(`Emergency guidance for: ${query}`, 900);
    results.innerHTML = processTextToHtml(text);
    // append emergency disclaimer
    results.innerHTML += `<div class="disclaimer"><p><i class="fas fa-exclamation-triangle"></i> <strong>Emergency Disclaimer:</strong> This is educational content. In a real emergency call local emergency services immediately.</p></div>`;
  } catch(err){
    results.innerHTML = `<div class="error-message"><p>Error: ${sanitize(err.message)}</p></div>`;
  } finally {
    input.value = '';
  }
}

async function handleMedicineForm(e){
  e.preventDefault();
  const input = $('#medicine-input');
  const query = input.value.trim();
  if(!query) return;
  const results = $('#medicine-results');
  showInlineLoading(results, 'Analyzing medication...');
  try{
    const text = await fakeAiResponse(`Medicine info for: ${query}`, 900);
    results.innerHTML = processTextToHtml(text);
    results.innerHTML += `<div class="disclaimer"><p><i class="fas fa-pills"></i> <strong>Medication Disclaimer:</strong> For personalized medical advice consult a licensed professional.</p></div>`;
  } catch(err){
    results.innerHTML = `<div class="error-message"><p>Error: ${sanitize(err.message)}</p></div>`;
  } finally {
    input.value='';
  }
}

async function handleRemediesForm(e){
  e.preventDefault();
  const input = $('#remedies-input');
  const query = input.value.trim();
  if(!query) return;
  const results = $('#remedies-results');
  showInlineLoading(results, 'Searching natural remedies...');
  try{
    const text = await fakeAiResponse(`Natural remedies for: ${query}`, 900);
    results.innerHTML = processTextToHtml(text);
    results.innerHTML += `<div class="disclaimer"><p><i class="fas fa-leaf"></i> <strong>Natural Remedies Disclaimer:</strong> Natural remedies may interact with medications. Consult your healthcare provider before trying new remedies.</p></div>`;
  } catch(err){
    results.innerHTML = `<div class="error-message"><p>Error: ${sanitize(err.message)}</p></div>`;
  } finally {
    input.value='';
  }
}

async function handleDietForm(e){
  e.preventDefault();
  const input = $('#diet-input');
  const query = input.value.trim();
  if(!query) return;
  const results = $('#diet-results');
  showInlineLoading(results, 'Creating diet plan...');
  try{
    const text = await fakeAiResponse(`Diet plan for: ${query}`, 900);
    results.innerHTML = processTextToHtml(text);
    results.innerHTML += `<div class="disclaimer"><p><i class="fas fa-utensils"></i> <strong>Nutrition Disclaimer:</strong> Dietary advice is general. Consult a registered dietitian for personalized plans.</p></div>`;
  } catch(err){
    results.innerHTML = `<div class="error-message"><p>Error: ${sanitize(err.message)}</p></div>`;
  } finally {
    input.value='';
  }
}

/* ===== Helper: show inline loading in a container ===== */
function showInlineLoading(container, message='Loading...'){
  if(!container) return;
  container.innerHTML = `<div class="loading-inline"><i class="fas fa-spinner fa-spin"></i> <span>${message}</span></div>`;
}

/* ===== Simple processor to convert text to structured HTML ===== */
function processTextToHtml(text){
  const cleaned = text.replace(/\r/g,'').trim();
  const parts = cleaned.split('\n\n').filter(p => p.trim());
  let html = `<div class="result-content">`;
  parts.forEach((part, idx) => {
    // list lines starting with numbers -> list
    const lines = part.split('\n').map(l => l.trim()).filter(Boolean);
    if(lines.every(l => /^\d+\./.test(l))){
      html += '<ul>';
      lines.forEach(li => html += `<li>${sanitize(li.replace(/^\d+\.\s*/,''))}</li>`);
      html += '</ul>';
    } else if(lines.length === 1 && lines[0].length < 100 && idx === 0){
      html += `<h3><i class="fas fa-info-circle"></i> ${sanitize(lines[0])}</h3>`;
    } else {
      html += '<p>' + sanitize(part) + '</p>';
    }
  });
  html += '</div>';
  return html;
}

/* ===== Tips Generation & PDF ===== */
async function generateHealthTips(){
  const btn = $('#generate-tips');
  const downloadBtn = $('#download-tips');
  const container = $('#health-tips-results');
  if(!btn || !container) return;
  btn.disabled = true;
  showInlineLoading(container, 'Generating tips...');
  try{
    // simulate generating 5 categories of tips
    const categories = ['Nutrition','Exercise','Sleep','Stress','Wellness'];
    const responses = await Promise.all(categories.map(cat => fakeAiResponse(`Generate 3 tips for ${cat}`, 500)));
    container.innerHTML = '';
    responses.forEach((resp, idx) => {
      const cat = categories[idx];
      const div = document.createElement('div');
      div.className = `tip-category ${cat.toLowerCase()}`;
      const tips = resp.split('\n').filter(l => l && (l.match(/^\d+\./) || l.startsWith('-'))).map(l => l.replace(/^\d+\.\s*/,'').replace(/^-+/,'').trim()).slice(0,3);
      const listHtml = tips.length ? `<ul>${tips.map(t => `<li>${sanitize(t)}</li>`).join('')}</ul>` : `<p>${sanitize(resp)}</p>`;
      div.innerHTML = `<div class="tip-category-header"><h3>${sanitize(cat)} Tips</h3></div><div class="tip-category-content">${listHtml}</div>`;
      container.appendChild(div);
    });
    downloadBtn.disabled = false;
    AppState.tipsGenerated = true;
  } catch(err){
    container.innerHTML = `<div class="error-message"><p>Error generating tips: ${sanitize(err.message)}</p></div>`;
  } finally {
    btn.disabled = false;
  }
}

function downloadHealthTips(){
  if(typeof window.jspdf === 'undefined' && typeof window.jsPDF === 'undefined'){
    alert('PDF library not available.');
    return;
  }
  // support both naming conventions
  const jsPDFCtor = window.jspdf?.jsPDF || window.jsPDF;
  if(!jsPDFCtor){
    alert('PDF library not available.');
    return;
  }
  const doc = new jsPDFCtor({ unit:'mm', format:'a4' });
  const container = $('#health-tips-results');
  if(!container) return alert('No tips generated. Please generate tips first.');

  doc.setFont('helvetica','bold');
  doc.setFontSize(18);
  doc.text('MediBot Health Tips', 14, 22);
  doc.setFont('helvetica','normal');
  doc.setFontSize(11);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

  let y = 40;
  const categories = $$('.tip-category');
  categories.forEach(cat => {
    const title = cat.querySelector('.tip-category-header h3')?.textContent || 'Category';
    const items = Array.from(cat.querySelectorAll('li')).map(li => li.textContent.trim());
    doc.setFont('helvetica','bold');
    doc.setFontSize(13);
    if(y > 270) { doc.addPage(); y = 20; }
    doc.text(title, 14, y); y += 8;
    doc.setFont('helvetica','normal');
    doc.setFontSize(11);
    items.forEach((it, idx) => {
      const lines = doc.splitTextToSize(`${idx+1}. ${it}`, 180);
      lines.forEach(line => { if(y > 275) { doc.addPage(); y = 20; } doc.text(line, 18, y); y += 6; });
      y += 3;
    });
    y += 6;
  });

  // footer
  const pages = doc.internal.getNumberOfPages();
  for(let i=1;i<=pages;i++){
    doc.setPage(i);
    doc.setFontSize(9);
    doc.text('MediBot provides information for educational purposes only. Consult healthcare professionals.', 14, 290);
    doc.text(`Page ${i} of ${pages}`, 190, 290, { align:'right' });
  }

  doc.save('medibot-health-tips.pdf');
}

/* ===== News loader (mock) ===== */
async function loadNews(){
  const container = $('#news-results');
  if(!container) return;
  showInlineLoading(container, 'Loading latest health news...');
  try{
    // mock articles
    await new Promise(r=>setTimeout(r,500));
    const articles = Array.from({length:6}).map((_,i)=>({
      title:`Health News Article ${i+1}`,
      description:`Sample description for news item ${i+1}. Replace with real API results when available.`,
      image:`https://picsum.photos/600/300?random=${i+10}`,
      source:{name:'HealthNews'},
      publishedAt: new Date().toISOString(),
      url:'#'
    }));
    container.innerHTML = articles.map(a => `
      <article class="news-card">
        <div class="news-image"><img src="${a.image}" alt="${sanitize(a.title)}"></div>
        <div class="news-content">
          <h3 class="news-title">${sanitize(a.title)}</h3>
          <p class="news-description">${sanitize(a.description)}</p>
          <div class="news-meta"><span class="news-source">${sanitize(a.source.name)}</span> <span class="news-date">${new Date(a.publishedAt).toLocaleDateString()}</span></div>
          <a class="btn btn-primary" href="${a.url}" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> Read</a>
        </div>
      </article>
    `).join('');
  } catch(err){
    container.innerHTML = `<div class="error-message"><p>Error loading news: ${sanitize(err.message)}</p></div>`;
  }
}

/* ===== Event Wiring ===== */
function initEventListeners(){
  // nav buttons
  $$('.nav-btn').forEach(btn => btn.addEventListener('click', () => {
    const sec = btn.dataset.section;
    if(sec) showSection(sec);
  }));

  // feature-card navigation
  $$('.feature-card').forEach(card => {
    card.addEventListener('click', () => {
      const sec = card.dataset.section;
      if(sec) showSection(sec);
    });
    // keyboard accessible
    card.addEventListener('keydown', (ev) => {
      if(ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); card.click(); }
    });
  });

  // hero quick buttons
  $$('.hero-buttons .btn').forEach(btn => btn.addEventListener('click', () => {
    const sec = btn.dataset.section;
    if(sec) showSection(sec);
  }));

  // mobile toggle
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  if(mobileToggle) mobileToggle.addEventListener('click', toggleSidebar);

  // theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if(themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // forms
  const ef = document.getElementById('emergency-form'); if(ef) ef.addEventListener('submit', handleEmergencyForm);
  const mf = document.getElementById('medicine-form'); if(mf) mf.addEventListener('submit', handleMedicineForm);
  const rf = document.getElementById('remedies-form'); if(rf) rf.addEventListener('submit', handleRemediesForm);
  const df = document.getElementById('diet-form'); if(df) df.addEventListener('submit', handleDietForm);

  // generate tips
  const genBtn = document.getElementById('generate-tips'); if(genBtn) genBtn.addEventListener('click', generateHealthTips);
  const dlBtn = document.getElementById('download-tips'); if(dlBtn) dlBtn.addEventListener('click', downloadHealthTips);

  // news filters
  $$('.filter-btn').forEach(btn => btn.addEventListener('click', (e) => {
    $$('.filter-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    // filtering mock: no server-side filter here
  }));

  // close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if(window.innerWidth <= 768 && AppState.sidebarOpen){
      const sidebar = $('#sidebar');
      const toggle = $('#mobile-menu-toggle');
      if(!sidebar.contains(e.target) && !toggle.contains(e.target)) toggleSidebarClose();
    }
  });

  // keyboard shortcut to toggle theme (T)
  document.addEventListener('keydown', (e) => { if(e.key.toLowerCase() === 't') toggleTheme(); });
}

/* ===== Initialization ===== */
document.addEventListener('DOMContentLoaded', () => {
  // initial theme
  applyTheme();
  // start carousel
  startCarousel();
  // start daily tip rotation
  startDailyTipRotation();
  // attach events
  initEventListeners();
  // load mock news
  loadNews();
});
