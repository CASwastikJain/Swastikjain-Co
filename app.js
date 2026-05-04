/* ═══════════════════════════════════════════════════
   Swastik Jain & Co. v3 — Shared App Logic
   Firebase Firestore Backend (config preserved)
   ═══════════════════════════════════════════════════ */

'use strict';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import {
  getFirestore, collection, getDocs, doc,
  setDoc, deleteDoc, getDoc
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";
import {
  getStorage, ref, uploadBytes, getDownloadURL, deleteObject
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAF9UoInEijb1bshvtvwNW1HX32xKNqI2k",
  authDomain: "website-6bcb7.firebaseapp.com",
  projectId: "website-6bcb7",
  storageBucket: "website-6bcb7.firebasestorage.app",
  messagingSenderId: "896028257600",
  appId: "1:896028257600:web:0ae43b78b9b136a032dea5",
  measurementId: "G-0ZK3YP8GTL"
};

const app    = initializeApp(firebaseConfig);
const db     = getFirestore(app);
const storage = getStorage(app);

// ── Nav ──────────────────────────────────────────
(function initNav() {
  const nav    = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  window.addEventListener('scroll', () => nav && nav.classList.toggle('scrolled', window.scrollY > 20));
  if (toggle) toggle.addEventListener('click', () => links.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => links && links.classList.remove('open')));
})();

// ── Utilities ────────────────────────────────────
window.formatDate = function(s) {
  if (!s) return '';
  return new Date(s).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' });
};

window.showToast = function(msg, type='success') {
  const old = document.getElementById('sjc-toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.id = 'sjc-toast';
  t.style.cssText = `position:fixed;bottom:6rem;right:2rem;z-index:9999;padding:.9rem 1.4rem;border-radius:6px;font-family:var(--sans);font-size:.84rem;font-weight:600;box-shadow:var(--sh-md);animation:fadeUp .3s ease;background:${type==='error'?'var(--danger)':'var(--violet)'};color:#fff`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
};

// ── ARTICLES ─────────────────────────────────────
window.getArticlesDB = async function() {
  try {
    const snap = await getDocs(collection(db, "articles"));
    const arts = [];
    snap.forEach(d => arts.push(d.data()));
    return arts.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch(e) { console.error(e); return []; }
};

window.saveArticleDB = async function(data) {
  try { await setDoc(doc(db,"articles",data.id), data); }
  catch(e) { console.error(e); throw e; }
};

window.deleteArticleDB = async function(id) {
  try { await deleteDoc(doc(db,"articles",id)); }
  catch(e) { console.error(e); throw e; }
};

// ── ABOUT DATA ───────────────────────────────────
window.getAboutDB = async function() {
  try {
    const d = await getDoc(doc(db,"site","about"));
    return d.exists() ? d.data() : null;
  } catch(e) { console.error(e); return null; }
};

window.saveAboutDB = async function(data) {
  try { await setDoc(doc(db,"site","about"), data); }
  catch(e) { console.error(e); throw e; }
};

// ── PROFILE PHOTO (Firebase Storage) ─────────────
window.uploadProfilePhoto = async function(file) {
  const storageRef = ref(storage, 'profile/photo.jpg');
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};

window.getProfilePhotoURL = async function() {
  try {
    const storageRef = ref(storage, 'profile/photo.jpg');
    return await getDownloadURL(storageRef);
  } catch { return null; }
};

// ── ARTICLE RENDERING ────────────────────────────
function articleCardHTML(art) {
  return `<div class="article-card">
    <div class="article-card-cat">${art.category}</div>
    <h3>${art.title}</h3>
    <p>${art.summary}</p>
    <div class="article-card-meta">
      <span>${window.formatDate(art.date)}</span>
      <span>${art.author}</span>
    </div>
    <a href="article.html?id=${art.id}" class="article-card-link">Read Article →</a>
  </div>`;
}

window.renderHomeArticles = async function() {
  const c = document.getElementById('homeArticles');
  if (!c) return;
  const all = await window.getArticlesDB();
  const pub = all.filter(a => a.status !== 'draft').slice(0,3);
  c.innerHTML = pub.length ? pub.map(articleCardHTML).join('') : '<div class="article-placeholder">No articles published yet.</div>';
};

window.renderAllArticles = async function() {
  const c  = document.getElementById('allArticles');
  const fc = document.getElementById('articlesFilter');
  const na = document.getElementById('noArticles');
  if (!c) return;
  c.innerHTML = '<div class="article-placeholder">Loading…</div>';
  const all = await window.getArticlesDB();
  const pub = all.filter(a => a.status !== 'draft');
  if (!pub.length) { c.innerHTML=''; if(na) na.style.display='block'; return; }
  const cats = ['all',...new Set(pub.map(a=>a.category))];
  if (fc) {
    fc.innerHTML = cats.map(cat => `<button class="filter-btn ${cat==='all'?'active':''}" data-cat="${cat}">${cat==='all'?'All':cat}</button>`).join('');
    fc.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
      fc.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const cat=btn.dataset.cat;
      window.renderArticleCards(c, cat==='all'?pub:pub.filter(a=>a.category===cat));
    }));
  }
  window.renderArticleCards(c, pub);
};

window.renderArticleCards = function(c, arts) {
  c.innerHTML = arts.length ? arts.map(articleCardHTML).join('') : '<div class="article-placeholder" style="grid-column:1/-1">No articles in this category.</div>';
};

window.renderSingleArticle = async function() {
  const c = document.getElementById('articleContent');
  if (!c) return;
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { c.innerHTML = window.notFoundHTML(); return; }
  const all = await window.getArticlesDB();
  const art = all.find(a=>a.id===id);
  if (!art) { c.innerHTML = window.notFoundHTML(); return; }
  const dt = document.getElementById('docTitle');
  if (dt) dt.textContent = `${art.title} | Swastik Jain & Co.`;
  c.innerHTML = `
    <div class="article-page-header">
      <div class="container" style="max-width:780px">
        <span class="article-cat-badge">${art.category}</span>
        <h1 class="article-page-title">${art.title}</h1>
        <div class="article-page-meta">${window.formatDate(art.date)} · ${art.author}</div>
      </div>
    </div>
    <div class="article-body-wrap">
      <div class="article-body-inner">
        <div class="article-back"><a href="articles.html">← Back to Articles</a></div>
        <div>${art.body}</div>
        <div class="article-disclaimer"><strong>Disclaimer:</strong> This article is for general informational purposes only and does not constitute professional advice. Please seek formal consultation before taking any action.</div>
        <div style="margin-top:3rem;padding-top:2rem;border-top:1px solid var(--border);display:flex;gap:1rem;flex-wrap:wrap">
          <a href="articles.html" class="btn btn-outline" style="font-size:.76rem">← All Articles</a>
          <a href="contact.html" class="btn btn-primary" style="font-size:.76rem">Book a Consultation</a>
        </div>
      </div>
    </div>`;
};

window.notFoundHTML = function() {
  return `<div style="text-align:center;padding:10rem 2rem;color:var(--text-muted)"><p style="font-size:3rem;margin-bottom:1rem">◻</p><h2 style="font-family:var(--serif);font-size:2rem;margin-bottom:.5rem;color:var(--navy)">Article Not Found</h2><p>The article you are looking for is not available.</p><a href="articles.html" class="btn btn-outline" style="margin-top:2rem;display:inline-block">All Articles</a></div>`;
};

// ── LOAD ABOUT on public pages ────────────────────
window.loadPublicAbout = async function() {
  const data = await window.getAboutDB();
  if (!data) return;
  // Firm name
  document.querySelectorAll('[data-about="firm-name"]').forEach(el => { if(data.firmName) el.textContent = data.firmName; });
  // CA Name
  document.querySelectorAll('[data-about="ca-name"]').forEach(el => { if(data.caName) el.textContent = data.caName; });
  // Tagline
  document.querySelectorAll('[data-about="tagline"]').forEach(el => { if(data.tagline) el.textContent = data.tagline; });
  // Bio paragraphs
  const bioEl = document.getElementById('about-bio');
  if (bioEl && data.bio) bioEl.innerHTML = data.bio;
  // Profile photo
  const photoURL = await window.getProfilePhotoURL();
  document.querySelectorAll('[data-about="photo"]').forEach(el => {
    if (photoURL) {
      el.src = photoURL;
      el.style.display = 'block';
      const ph = el.nextElementSibling;
      if (ph && ph.classList.contains('profile-placeholder')) ph.style.display='none';
    }
  });
};

// ── SERVICE MODAL DATA ────────────────────────────
window.SERVICE_DATA = {
  'income-tax': {
    cat: 'Direct Taxation',
    title: 'Income Tax Compliance & Advisory',
    body: `<p>Whether you're a salaried individual, freelancer, business owner, or company — navigating income tax can be confusing and time-consuming. We handle the entire process for you, from computation to filing, so you never miss a deadline or pay more than required.</p>
<h3>Who is this for?</h3>
<p>Individuals, HUFs, firms, LLPs, private and public companies, and any entity liable to income tax under the Income Tax Act, 1961.</p>
<h3>What we handle</h3>
<ul>
<li>Income Tax Return (ITR) preparation and filing — all categories</li>
<li>Advance Tax computation and challan assistance</li>
<li>TDS/TCS compliance — deduction, payment, Forms 24Q, 26Q, 27Q, 27EQ</li>
<li>Form 15CA/15CB certification for foreign remittances</li>
<li>Representation in scrutiny assessments and notices</li>
<li>Tax planning within permissible statutory provisions</li>
</ul>`
  },
  'gst': {
    cat: 'Indirect Taxation',
    title: 'GST Compliance & Advisory',
    body: `<p>GST rules change frequently and non-compliance can attract heavy penalties. We manage your entire GST lifecycle — registration to returns to reconciliation — so your business stays compliant and cash flow stays healthy.</p>
<h3>Who is this for?</h3>
<p>Any business or professional with GST registration obligations, including traders, manufacturers, service providers, and e-commerce operators.</p>
<h3>What we handle</h3>
<ul>
<li>GST registration and amendment of registration details</li>
<li>Monthly/quarterly return filing — GSTR-1, GSTR-3B, GSTR-9/9C</li>
<li>Input Tax Credit (ITC) reconciliation and GSTR-2B analysis</li>
<li>Place of supply determination and tax rate advisory</li>
<li>GST audit and annual return assistance</li>
<li>Representation before GST officers in assessments and appeals</li>
</ul>`
  },
  'audit': {
    cat: 'Assurance',
    title: 'Audit & Assurance Services',
    body: `<p>An audit is not just a statutory requirement — it's a health check for your business. Our audit process is thorough, document-led, and completed on schedule so your books are always bank-ready and investor-ready.</p>
<h3>What we handle</h3>
<ul>
<li>Statutory Audit under the Companies Act, 2013</li>
<li>Tax Audit under Section 44AB (Forms 3CA/3CB + 3CD)</li>
<li>Internal Audit for process and control review</li>
<li>GST Audit and reconciliation</li>
<li>Audit of Co-operative Societies and Trusts</li>
</ul>`
  },
  'accounting': {
    cat: 'Accounting',
    title: 'Accounting & Bookkeeping',
    body: `<p>Messy books lead to wrong decisions, missed deductions, and audit trouble. We maintain your accounts accurately and on time — giving you real visibility into your business finances.</p>
<h3>What we handle</h3>
<ul>
<li>Day-to-day bookkeeping and ledger maintenance</li>
<li>Preparation of Balance Sheet, P&L, and Cash Flow statements</li>
<li>Bank reconciliation statements</li>
<li>Payroll accounting and salary processing support</li>
<li>MIS reports and management accounts</li>
<li>Accounting software setup — Tally, Zoho Books, QuickBooks</li>
</ul>`
  },
  'registration': {
    cat: 'Regulatory',
    title: 'Business Registration & Regulatory Support',
    body: `<p>Starting a business involves a maze of registrations and filings. We simplify the entire setup process — so you can focus on your business from Day 1.</p>
<h3>What we handle</h3>
<ul>
<li>Private Limited Company and OPC incorporation</li>
<li>LLP formation and registration</li>
<li>Partnership firm deed drafting and registration</li>
<li>PAN, TAN, and GST registration</li>
<li>MSME / Udyam registration</li>
<li>Shops & Establishment, Professional Tax, IEC registration</li>
<li>ROC annual compliance — AOC-4, MGT-7, Director KYC</li>
</ul>`
  },
  'vcfo': {
    cat: 'Advisory',
    title: 'Virtual CFO Services',
    body: `<p>Most small businesses can't afford a full-time CFO, but still need sharp financial leadership. Our Virtual CFO service gives you senior financial oversight — budgets, forecasts, investor reports, working capital — at a fraction of the cost.</p>
<h3>What we handle</h3>
<ul>
<li>Financial planning, budgeting, and cash flow management</li>
<li>Monthly MIS reporting and financial performance review</li>
<li>Working capital assessment and management</li>
<li>Investor-ready financial statements and pitch support</li>
<li>Regulatory compliance calendar and oversight</li>
<li>Liaison with banks, financial institutions, and auditors</li>
</ul>`
  },
  'business-finance': {
    cat: 'Finance',
    title: 'Business Finance',
    body: `<p>Getting a loan or credit facility requires the right documentation. We prepare everything banks need to see — so your application is strong, complete, and processed faster.</p>
<h3>What we handle</h3>
<ul>
<li>Project report and CMA data preparation for bank loan applications</li>
<li>Working capital finance documentation</li>
<li>Term loan application and bank/NBFC liaison</li>
<li>CIBIL / credit score advisory</li>
<li>MUDRA and government scheme applications</li>
<li>Debt restructuring advisory and financial projections</li>
</ul>`
  },
  'litigation': {
    cat: 'Litigation',
    title: 'Core Litigation – Indirect & Direct Taxes',
    body: `<p>Receiving a tax notice or SCN can be alarming. We handle the entire response and representation process — ensuring your position is professionally presented at every stage.</p>
<h3>Direct Tax Litigation</h3>
<ul>
<li>Representation in scrutiny assessments (Sections 143(3), 148)</li>
<li>Appeals before CIT(A) / NFAC</li>
<li>Penalty and compounding proceedings</li>
<li>Advance Ruling applications</li>
</ul>
<h3>Indirect Tax (GST) Litigation</h3>
<ul>
<li>Reply to Show Cause Notices (SCNs)</li>
<li>Representation in GST audits, inspections, and searches</li>
<li>Appeals before Appellate Authority and GSTAT</li>
<li>Pre-GST legacy matters — Service Tax, Excise, VAT</li>
</ul>`
  },
  'advisory': {
    cat: 'Advisory',
    title: 'Financial & Compliance Advisory',
    body: `<p>Before you sign a contract, structure a deal, or enter a new market — get the compliance picture right. We advise on regulatory requirements, transaction structuring, and documentation so nothing catches you off-guard later.</p>
<h3>What we handle</h3>
<ul>
<li>Transaction structuring from a tax and regulatory perspective</li>
<li>Regulatory compliance review and health-check</li>
<li>Documentation support for statutory filings</li>
<li>Liaison with regulatory authorities</li>
</ul>`
  }
};

window.openModal = function(key) {
  const d = window.SERVICE_DATA[key];
  if (!d) return;
  document.getElementById('modalCat').textContent   = d.cat;
  document.getElementById('modalTitle').textContent  = d.title;
  document.getElementById('modalBody').innerHTML     = d.body;
  const overlay = document.getElementById('serviceModal');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
};
window.closeModal = function() {
  const overlay = document.getElementById('serviceModal');
  if (overlay) { overlay.classList.remove('open'); document.body.style.overflow=''; }
};
document.addEventListener('keydown', e => { if(e.key==='Escape') window.closeModal(); });
