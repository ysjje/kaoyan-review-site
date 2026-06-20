/* ========================================
   考研英语二 复习备考站 - 交互逻辑
   ======================================== */

// ── 通用工具 ──
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast show';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 2000);
}

// ── 导航高亮 ──
(function setActiveNav() {
  const links = $$('.nav-links a');
  const path = location.pathname.split('/').pop() || 'index.html';
  links.forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });
})();

// ════════════════════════════════════════
//  阅读训练模块
// ════════════════════════════════════════

// ── 计时器 ──
function initTimer(durationMin, displaySel) {
  const display = $(displaySel);
  if (!display) return;
  let remaining = durationMin * 60;
  let interval;
  function update() {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    display.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if (remaining <= 300) display.classList.add('warning');
    if (remaining <= 0) { clearInterval(interval); display.textContent = '00:00'; }
    remaining--;
  }
  update();
  interval = setInterval(update, 1000);
}

// ── 阅读答案检查 ──
function checkReadingAnswers(answerKey) {
  let score = 0;
  const total = answerKey.length;
  answerKey.forEach((correct, i) => {
    const selected = $(`input[name="q${i+1}"]:checked`);
    const block = $(`#q-block-${i+1}`);
    const exp = $(`#exp-${i+1}`);
    if (selected && parseInt(selected.value) === correct) {
      score++;
      if (block) block.style.borderColor = '#10b981';
      if (selected.parentElement) selected.parentElement.style.background = '#d1fae5';
    } else if (selected) {
      if (block) block.style.borderColor = '#ef4444';
      if (selected.parentElement) selected.parentElement.style.background = '#fee2e2';
      // highlight correct
      const correctLabel = $(`#q-block-${i+1} label:nth-child(${correct + 2})`);
      if (correctLabel) correctLabel.style.background = '#d1fae5';
    }
    if (exp) exp.classList.add('show');
  });
  const pct = Math.round((score / total) * 100);
  toast(`得分: ${score}/${total} (${pct}%) ${pct >= 80 ? '👍 很棒！' : pct >= 60 ? '继续加油' : '多加练习'}`);
}

// ── 生词本 ──
let wordBook = JSON.parse(localStorage.getItem('en2_wordbook') || '[]');
function addToWordBook(word, meaning) {
  if (wordBook.find(w => w.word === word)) {
    toast('该词已在生词本中');
    return;
  }
  wordBook.push({ word, meaning, time: Date.now() });
  localStorage.setItem('en2_wordbook', JSON.stringify(wordBook));
  toast(`已添加: ${word} → ${meaning}`);
  renderWordBook();
}
function renderWordBook() {
  const container = $('#word-book-list');
  if (!container) return;
  if (wordBook.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted)">还没有收藏生词，点击阅读文章中的高亮词汇添加吧！</p>';
    return;
  }
  container.innerHTML = wordBook.map(w =>
    `<span class="word-bubble" title="${w.meaning}">${w.word}</span>`
  ).join('');
}

// ════════════════════════════════════════
//  写作模块
// ════════════════════════════════════════

// ── Tab 切换 ──
function initTabs() {
  const tabBtns = $$('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.tabs').parentElement;
      const tabName = btn.dataset.tab;
      // deactivate all in group
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      group.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = group.querySelector(`.tab-panel[data-tab="${tabName}"]`);
      if (panel) panel.classList.add('active');
    });
  });
}

// ── 复制提示词 ──
function copyPrompt(btn) {
  const block = btn.closest('.prompt-block');
  const text = block.innerText.replace(/复制\n?/, '').trim();
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = '已复制 ✓';
    setTimeout(() => { btn.textContent = '复制'; }, 2000);
  });
}

// ── 范文切换 ──
function showSample(essayId) {
  $$('.sample-essay').forEach(el => el.style.display = 'none');
  const target = $(`#sample-${essayId}`);
  if (target) target.style.display = 'block';
  $$('.sample-btn').forEach(b => b.classList.remove('active'));
  const btn = $(`.sample-btn[data-essay="${essayId}"]`);
  if (btn) btn.classList.add('active');
}

// ════════════════════════════════════════
//  初始化入口
// ════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  renderWordBook();

  // 给所有复制按钮绑定事件
  $$('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => copyPrompt(btn));
  });

  // 阅读计时器
  const timerEl = $('#timer-display');
  if (timerEl) initTimer(70, '#timer-display');

  // 答案检查 — 逻辑已移至 reading.html 内联脚本（支持多套题切换）
  // 随机背单词
  const shuffleBtn = $('#shuffle-vocab');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', shuffleVocabCard);
  }
});

// ── 闪卡背词 ──
function shuffleVocabCard() {
  const cards = [
    { w:'substantial', m:'大量的；重大的' },
    { w:'proportion', m:'比例；部分' },
    { w:'dramatically',m:'显著地；剧烈地' },
    { w:'fluctuation', m:'波动；起伏' },
    { w:'plateau',     m:'高原；停滞期（v.达到平稳状态）' },
    { w:'outpace',     m:'超过；胜过' },
    { w:'plummet',     m:'暴跌；骤降' },
    { w:'surge',       m:'激增；汹涌 (n./v.)' },
    { w:'stagnant',    m:'停滞的；不景气的' },
    { w:'overtake',    m:'赶上；超过' },
    { w:'margin',      m:'边缘；差额；利润' },
    { w:'triple',      m:'三倍的 (v.增至三倍)' },
    { w:'decline',     m:'下降；衰退 (n./v.)' },
    { w:'soar',        m:'猛增；翱翔' },
    { w:'account for', m:'占（比例）；解释' },
    { w:'in terms of', m:'就…而言；在…方面' },
    { w:'respectively',m:'分别地；各自地' },
    { w:'witness',     m:'目睹；见证 (n.证人)' },
    { w:'contrast',    m:'对比；对照 (n./v.)' },
    { w:'category',    m:'类别；种类' },
  ];
  const idx = Math.floor(Math.random() * cards.length);
  const card = cards[idx];
  $('#vocab-word').textContent = card.w;
  $('#vocab-meaning').textContent = '';
  $('#vocab-meaning').style.display = 'none';
  $('#reveal-meaning').style.display = 'inline-block';
  $('#reveal-meaning').onclick = () => {
    $('#vocab-meaning').textContent = card.m;
    $('#vocab-meaning').style.display = 'block';
    $('#reveal-meaning').style.display = 'none';
  };
}
