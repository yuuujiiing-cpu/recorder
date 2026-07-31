// 记录 App - PWA
// State & persistence
const DEFAULTS = {
  profile: { name: '小宇', avatar: '' },
  waterTarget: 2000,
  waterIntake: 0,
  waterLastReset: new Date().toDateString(),
  todos: [
    { id: 1, text: '晨间运动30分钟', done: true },
    { id: 2, text: '阅读理财文章', done: false }
  ],
  links: [
    { id: 1, title: '指数基金定投指南', url: 'https://www.example.com/fund', category: '待读文章' },
    { id: 2, title: '2024 个人成长书单', url: 'https://www.example.com/books', category: '待读文章' },
    { id: 3, title: '猫咪护理手册', url: 'https://www.example.com/cat-care', category: '待读文章' },
    { id: 4, title: '周末超市采购清单', url: 'https://www.example.com/shop', category: '购物清单' },
    { id: 5, title: '家居收纳灵感', url: 'https://www.example.com/inspiration', category: '灵感素材' }
  ],
  careItems: [
    { id: 1, name: '称体重', frequency: '每日', note: '4.2 kg', lastDone: daysAgoISO(0) },
    { id: 2, name: '更换猫砂', frequency: '每日', note: '', lastDone: daysAgoISO(1) },
    { id: 3, name: '驱虫', frequency: '每月', note: '', lastDone: daysAgoISO(12) },
    { id: 4, name: '清洗喂食器', frequency: '每周', note: '', lastDone: daysAgoISO(3) }
  ],
  cycleItems: [
    { id: 1, name: '牙刷', spec: '软毛', quantity: '1', periodMonths: 3, lastReplaced: daysAgo(75) },
    { id: 2, name: '净水器滤芯', spec: 'PP棉 10寸', quantity: '1', periodMonths: 6, lastReplaced: daysAgo(185) },
    { id: 3, name: '枕头', spec: '48×74cm', quantity: '2', periodMonths: 12, lastReplaced: daysAgo(302) },
    { id: 4, name: '浴巾', spec: '70×140cm', quantity: '1', periodMonths: 2, lastReplaced: daysAgo(52) }
  ],
  financeRead: {}, // articleId -> dateString when marked read
  financeFavs: [], // 理财知识点收藏（与首页链接收藏夹是两套独立系统）
  settings: {
    resetTime: '00:00',
    darkMode: false,
    clipboardImport: true
  },
  groups: ['待读文章', '购物清单', '灵感素材']
};

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

// Full ISO timestamp n days ago (used by care countdown)
function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('recorder_state') || '{}');
    const state = { ...DEFAULTS, ...saved };
    // Ensure nested objects exist
    state.profile = { ...DEFAULTS.profile, ...(saved.profile || {}) };
    state.settings = { ...DEFAULTS.settings, ...(saved.settings || {}) };
    state.financeRead = saved.financeRead || {};
    state.financeFavs = saved.financeFavs || [];
    state.links = saved.links || DEFAULTS.links;
    state.groups = (saved.groups && saved.groups.length) ? saved.groups : DEFAULTS.groups;
    return state;
  } catch (e) {
    return { ...DEFAULTS };
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem('recorder_state', JSON.stringify(state));
}

function checkDailyReset() {
  const today = new Date().toDateString();
  if (state.waterLastReset !== today) {
    state.waterIntake = 0;
    state.waterLastReset = today;
    // Mark articles read yesterday as expired (next day update)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toDateString();
    Object.keys(state.financeRead).forEach(id => {
      if (state.financeRead[id] === yStr) {
        delete state.financeRead[id];
      }
    });
    saveState();
  }
}

checkDailyReset();

// Icons
const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L4 9v12h6v-7h4v7h6V9l-8-6z"/></svg>`,
  cat: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="13" r="8"/><path d="M5 9L7 3L11 8Z"/><path d="M19 9L17 3L13 8Z"/><circle cx="9" cy="13" r="1.3" fill="white"/><circle cx="15" cy="13" r="1.3" fill="white"/><path d="M12 15.5L10.5 17H13.5L12 15.5Z" fill="white"/></svg>`,
  cycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>`,
  finance: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h.01M7 14h.01M11 10h6M11 14h6"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h10v16l-5-3.5L7 20V4z"/></svg>`,
  bookmarkOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 4h10v16l-5-3.5L7 20V4z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity="0.1"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>`,
  checkFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  circle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>`,
  drop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6v1H4v-1z"/></svg>`,
  toothbrush: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M10 8h8a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-8"/></svg>`,
  filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16v4l-7 8v5l-2 1v-6L4 8z"/></svg>`,
  pillow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="7" width="14" height="10" rx="3"/></svg>`,
  towel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 8v10M12 8v10M15 8v10"/></svg>`,
  saving: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M7 10h.01M7 14h.01"/></svg>`,
  fund: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18l6-6 4 4 6-8"/><path d="M18 6h4v4"/></svg>`,
  stock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 12l3 3 7-7"/></svg>`,
  budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
  article: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h10"/></svg>`,
  article2: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v16M7 9l5-5 5 5M7 15l5 5 5-5"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
  list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11a9 9 0 0 1 15.3-5.7L21.5 8M22 13a9 9 0 0 1-15.3 5.7L2.5 16"/></svg>`,
  export: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>`,
  import: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`
};

function icon(name, cls = '') {
  return `<span class="icon ${cls}">${ICONS[name] || ''}</span>`;
}

// Router
let currentView = 'home';
let modalContent = null;
let pendingModalSubmit = null;
let favoritesGroup = null;
let batchMode = false;
const selectedLinks = new Set();
let todoBatchMode = false; // 待办批量管理模式（与收藏夹批量管理独立）
const selectedTodos = new Set(); // 选中的待办 id
let financeView = 'main'; // 'main' | 'favs' —— 理财知识页内部视图（与首页收藏夹无关）

function navigate(view) {
  if (view === 'finance') financeView = 'main';
  currentView = view;
  render();
}

function forceRefresh() {
  const btn = document.querySelector('[data-action="refresh"]');
  if (btn) btn.classList.add('refreshing');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      Promise.all(regs.map(r => r.unregister()));
      return caches.keys();
    }).then(keys => Promise.all(keys.map(k => caches.delete(k)))).then(() => {
      window.location.reload();
    }).catch(() => window.location.reload());
  } else {
    window.location.reload();
  }
}

function openModal(html, onClose) {
  modalContent = { html, onClose };
  render();
}

function closeModal() {
  if (modalContent && modalContent.onClose) modalContent.onClose();
  modalContent = null;
  render();
}

// Helpers
function formatTime() {
  const now = new Date();
  return `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
}

function formatDate() {
  const now = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  return now.toLocaleDateString('zh-CN', options);
}

function formatShortDate() {
  const now = new Date();
  return `${now.getMonth() + 1}月${now.getDate()}日`;
}

function isRead(id) {
  return !!state.financeRead[id];
}

function toggleRead(id) {
  if (state.financeRead[id]) {
    delete state.financeRead[id];
  } else {
    state.financeRead[id] = new Date().toDateString();
  }
  saveState();
  render();
}

// 理财知识点收藏：独立系统，与首页链接收藏夹（state.links）互不影响
function isFinanceFav(id) {
  return (state.financeFavs || []).includes(Number(id));
}

function toggleFinanceFav(id) {
  id = Number(id);
  if ((state.financeFavs || []).includes(id)) {
    state.financeFavs = state.financeFavs.filter(x => x !== id);
  } else {
    if (!state.financeFavs) state.financeFavs = [];
    state.financeFavs.push(id);
  }
  saveState();
  render();
}

function addWater(amount) {
  state.waterIntake = Math.min(state.waterIntake + amount, state.waterTarget * 2);
  saveState();
  render();
}

function resetWater() {
  state.waterIntake = 0;
  saveState();
  render();
}

function toggleTodo(id) {
  const todo = state.todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; saveState(); render(); }
}

function deleteTodo(id) {
  state.todos = state.todos.filter(t => t.id !== id);
  saveState();
  render();
}

function clearDoneTodos() {
  const count = state.todos.filter(t => t.done).length;
  if (count === 0) return;
  state.todos = state.todos.filter(t => !t.done);
  saveState();
  render();
}

function deleteSelectedTodos() {
  if (selectedTodos.size === 0) return;
  state.todos = state.todos.filter(t => !selectedTodos.has(t.id));
  selectedTodos.clear();
  todoBatchMode = false;
  saveState();
  render();
}

function toggleTodoSelect(id) {
  if (selectedTodos.has(id)) selectedTodos.delete(id);
  else selectedTodos.add(id);
  render();
}

function selectAllTodos() {
  if (selectedTodos.size === state.todos.length) {
    selectedTodos.clear();
  } else {
    state.todos.forEach(t => selectedTodos.add(t.id));
  }
  render();
}

function addTodo(text) {
  state.todos.push({ id: Date.now(), text, done: false });
  saveState();
  render();
}

function deleteCareItem(id) {
  state.careItems = state.careItems.filter(i => i.id !== id);
  saveState();
  render();
}

function addCareItem(item) {
  state.careItems.push({ id: Date.now(), lastDone: new Date().toISOString(), ...item });
  saveState();
  render();
}

function addLink(item) {
  state.links.unshift({ id: Date.now(), ...item });
  saveState();
  render();
}

function deleteLink(id) {
  if (!confirm('确定删除这条收藏链接？')) return;
  state.links = state.links.filter(l => l.id != id);
  saveState();
  render();
}

function openLink(id) {
  const link = state.links.find(l => l.id == id);
  if (!link) return;
  // 直接打开链接（无中间弹窗）。返回应用时由 restoreFromBackground 负责重绘，避免白屏。
  window.open(link.url, '_blank');
}

// 从外部链接/后台返回时，PWA 可能保留着已被系统丢弃的画面而显示空白。
// 监听可见性与 bfcache 恢复事件，回到应用即重绘当前页面。
function restoreFromBackground() {
  try {
    if (modalContent) { modalContent = null; pendingModalSubmit = null; }
    render();
  } catch (e) {}
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getSourceName(url) {
  const domain = getDomain(url).toLowerCase();
  if (domain.includes('douyin')) return '抖音';
  if (domain.includes('xiaohongshu') || domain.includes('xhs')) return '小红书';
  if (domain.includes('bilibili') || domain.includes('b23')) return 'Bilibili';
  if (domain.includes('weibo')) return '微博';
  if (domain.includes('zhihu')) return '知乎';
  if (domain.includes('youtube')) return 'YouTube';
  return domain || '网页链接';
}

// 从剪贴板分享文案中自动识别链接主题（抖音/小红书/B站等分享口令都带一段标题文字）
function extractShareTitle(text, url) {
  if (!text) return '';
  let s = String(text);
  // 去掉所有链接与分享口令
  s = s.replace(/https?:\/\/[^\s]+/g, ' ');
  if (url) s = s.split(url).join(' ');
  s = s.replace(/[0-9.]{2,}\s*[a-zA-Z]{0,3}:\/\s*/g, ' '); // 抖音口令 7.99 xxx:/
  s = s.replace(/^\s*[0-9.]{2,}\s+/, ' ');                 // 开头的分享口令数字
  s = s.replace(/[（(]?[0-9a-zA-Z]{8,}[）)]?\s*$/, ' ');    // 末尾的口令串
  s = s.replace(/【[^】]*】/g, ' ').replace(/\[[^\]]*\]/g, ' '); // 【xxx的作品】
  // 去掉常见引导语
  const noise = [
    /复制打开\s*(抖音|Dou音|快手|小红书|哔哩哔哩|B站)?\s*[，,。]?/g,
    /复制(此链接|该链接|这条链接|本条信息|这条信息|链接|信息)?[，,。]?/g,
    /打开\s*(抖音|Dou音|快手|小红书|哔哩哔哩|B站|APP|app)\s*(搜索)?[，,。]?/g,
    /看看\s*(他|她|TA)?的?(作品|视频|笔记)?[，,。]?/g,
    /发布了一篇小红书笔记[，,。]?/g,
    /快来看吧[！!]?/g,
    /点击链接直接打开[，,。]?/g,
    /或者复制本条(信息|链接)[，,。]?/g,
    /#\S+/g
  ];
  noise.forEach(re => { s = s.replace(re, ' '); });
  s = s.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  s = s.replace(/^[，,。.:：;；、!！?？\-—_"'“”‘’]+/, '').replace(/[，,。.:：;；、\-—_]+$/, '').trim();
  if (s.length > 30) s = s.slice(0, 30);
  return s;
}

// Clipboard copy with fallback
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('已复制链接')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('已复制链接');
  } catch (e) {
    showToast('复制失败');
  }
  document.body.removeChild(ta);
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1500);
}

function createGroup() {
  modalForm('新建分组', [
    { label: '分组名称', name: 'name', placeholder: '例如：美食探店' }
  ], '创建', r => {
    const name = (r.name || '').trim();
    if (!name) return;
    if (!state.groups.includes(name)) {
      state.groups.push(name);
      saveState();
    }
    favoritesGroup = name;
    render();
  });
}

function deleteGroup(g) {
  if (!state.groups || state.groups.length <= 1) return;
  const remaining = state.groups.filter(x => x !== g);
  if (!confirm(`确定删除分组「${g}」？该分组内的链接将移动到「${remaining[0]}」`)) return;
  state.links.forEach(l => { if ((l.category || '未分组') === g) l.category = remaining[0]; });
  state.groups = remaining;
  if (favoritesGroup === g) favoritesGroup = remaining[0];
  saveState();
  render();
}

function openImportLinkModal(prefillUrl = '') {
  let selectedCategory = (favoritesGroup && state.groups.includes(favoritesGroup)) ? favoritesGroup : (state.groups[0] || '未分组');
  let currentUrl = prefillUrl;
  let titleValue = '';

  const renderImportModal = () => {
    const domain = getDomain(currentUrl);
    const source = getSourceName(currentUrl);
    const hasUrl = !!currentUrl && /^https?:\/\//i.test(currentUrl);
    const groups = state.groups;
    openModal(`
      <div class="modal-title">导入链接</div>
      <div class="import-source">
        <div class="import-source-icon">${icon('link')}</div>
        <div class="import-source-info">
          <div class="import-source-name">${hasUrl ? '来自 ' + escapeHtml(source) : '粘贴或输入链接'}</div>
          <div class="import-source-url">${escapeHtml(domain || 'https://...')}</div>
        </div>
        <button class="import-paste" data-action="paste-link" aria-label="从剪贴板粘贴">${icon('import')}</button>
      </div>
      <div class="form-group">
        <label class="form-label">链接地址</label>
        <input class="form-input" type="text" id="import-url" value="${escapeHtml(currentUrl)}" placeholder="https://...">
      </div>
      <div class="form-group">
        <label class="form-label">链接主题</label>
        <input class="form-input" type="text" id="import-title" value="${escapeHtml(titleValue)}" placeholder="例如：理财知识分享">
      </div>
      <div class="form-group">
        <label class="form-label">选择分组</label>
        <div class="import-categories">
          ${groups.map(cat => `
            <button class="import-category ${cat === selectedCategory ? 'active' : ''}" data-select-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
          `).join('')}
          <button class="import-category new" data-action="new-group-inline">${icon('plus')} 新建</button>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-secondary" data-action="close-modal">取消</button>
        <button class="btn btn-primary" data-action="confirm-import" ${hasUrl ? '' : 'disabled'}>导入</button>
      </div>
    `, () => {});

    // Live update source info in place (no full re-render, keeps focus)
    const urlInput = document.getElementById('import-url');
    const titleInput = document.getElementById('import-title');
    const nameEl = document.querySelector('.import-source-name');
    const urlEl = document.querySelector('.import-source-url');
    const confirmBtn = document.querySelector('[data-action="confirm-import"]');

    const syncSource = () => {
      currentUrl = urlInput ? urlInput.value.trim() : currentUrl;
      const ok = !!currentUrl;
      const full = /^https?:\/\//i.test(currentUrl) ? currentUrl : 'https://' + currentUrl;
      if (nameEl) nameEl.textContent = ok ? '来自 ' + getSourceName(full) : '粘贴或输入链接';
      if (urlEl) urlEl.textContent = ok ? getDomain(full) : 'https://...';
      if (confirmBtn) confirmBtn.disabled = !ok;
      // 主题未填时，用识别到的来源作为默认主题提示
      if (titleInput && !titleInput.value.trim()) {
        titleInput.placeholder = ok ? getSourceName(full) + ' 分享内容' : '例如：理财知识分享';
      }
    };

    if (urlInput) {
      urlInput.oninput = syncSource;
      setTimeout(() => { try { urlInput.focus(); } catch (e) {} }, 50);
    }
    if (titleInput) {
      titleInput.oninput = () => { titleValue = titleInput.value; };
    }
    syncSource();

    document.querySelectorAll('[data-select-cat]').forEach(btn => {
      btn.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        selectedCategory = btn.dataset.selectCat;
        document.querySelectorAll('[data-select-cat]').forEach(b => {
          b.classList.toggle('active', b.dataset.selectCat === selectedCategory);
        });
      };
    });

    const newGroupBtn = document.querySelector('[data-action="new-group-inline"]');
    if (newGroupBtn) {
      newGroupBtn.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const name = prompt('新建分组名称：', '');
        if (name && name.trim()) {
          const g = name.trim();
          if (!state.groups.includes(g)) { state.groups.push(g); saveState(); }
          selectedCategory = g;
          renderImportModal();
        }
      };
    }

    if (confirmBtn) {
      confirmBtn.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const url = urlInput ? urlInput.value.trim() : currentUrl;
        const title = titleInput ? titleInput.value.trim() : titleValue;
        if (!url) return;
        const normalized = /^https?:\/\//i.test(url) ? url : 'https://' + url;
        modalContent = null;
        addLink({
          title: title || getSourceName(normalized),
          url: normalized,
          category: selectedCategory
        });
      };
    }
  };

  // Try reading clipboard for a URL (if auto-import is enabled)
  if (state.settings.clipboardImport !== false && navigator.clipboard && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(text => {
      const urlMatch = (text || '').match(/https?:\/\/[^\s]+/);
      if (urlMatch && !prefillUrl) {
        currentUrl = urlMatch[0];
        titleValue = extractShareTitle(text, urlMatch[0]);
      }
      renderImportModal();
    }).catch(() => renderImportModal());
  } else {
    renderImportModal();
  }
}

// ---- Care countdown helpers ----
// Parse a free-text frequency into a number of days. Returns null if unknown.
function frequencyToDays(freq) {
  if (!freq) return null;
  const s = String(freq).trim();
  const cnMap = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 半: 0.5 };
  const unitDays = { 天: 1, 日: 1, 周: 7, 星期: 7, 礼拜: 7, 月: 30, 季度: 90, 季: 90, 年: 365 };
  // 每日 / 每天 / 每周 / 每月 / 每年 / 每季度
  let m = s.match(/^每\s*(\d+|[一两二三四五六七八九十半])?\s*(天|日|星期|礼拜|周|月|季度|季|年)$/);
  if (m) {
    const numRaw = m[1];
    const num = numRaw ? (/^\d+$/.test(numRaw) ? parseInt(numRaw, 10) : cnMap[numRaw]) : 1;
    return Math.max(0.5, num * unitDays[m[2]]);
  }
  // 3天一次 / 2周一次
  m = s.match(/(\d+)\s*(天|日|星期|礼拜|周|月|季度|季|年)/);
  if (m) return Math.max(0.5, parseInt(m[1], 10) * unitDays[m[2]]);
  // 纯单位词
  m = s.match(/(天|日|星期|礼拜|周|月|季度|季|年)/);
  if (m) return unitDays[m[1]];
  return null;
}

// Returns { text, level } where level is 'ok' | 'soon' | 'due' | 'none'
function careRemaining(item) {
  const days = frequencyToDays(item.frequency);
  if (!days) return { text: '周期未设置', level: 'none' };
  if (!item.lastDone) return { text: '尚未记录', level: 'none' };
  const last = new Date(item.lastDone).getTime();
  if (isNaN(last)) return { text: '尚未记录', level: 'none' };
  const dayMs = 24 * 60 * 60 * 1000;
  const remainMs = last + days * dayMs - Date.now();
  if (remainMs <= 0) {
    const over = Math.floor(-remainMs / dayMs);
    return { text: over >= 1 ? `已逾期 ${over} 天` : '已到期', level: 'due' };
  }
  if (remainMs < dayMs) {
    const hours = Math.max(1, Math.ceil(remainMs / (60 * 60 * 1000)));
    return { text: hours >= 24 ? '剩余 1 天' : `剩余 ${hours} 小时`, level: 'soon' };
  }
  const d = Math.ceil(remainMs / dayMs);
  return { text: `剩余 ${d} 天`, level: d <= 2 ? 'soon' : 'ok' };
}

function updateCareItem(id, patch) {
  const item = state.careItems.find(i => i.id == id);
  if (!item) return;
  Object.assign(item, patch);
  saveState();
  render();
}

function editCareItem(id) {
  const item = state.careItems.find(i => i.id == id);
  if (!item) return;
  modalForm(`编辑「${item.name}」`, [
    { label: '事项名称', name: 'name', value: item.name, placeholder: '例如：梳毛' },
    { label: '频率', name: 'frequency', value: item.frequency, placeholder: '每日 / 每周 / 每月 / 每3天' },
    { label: '备注', name: 'note', value: item.note || '', placeholder: '可选' }
  ], '保存', r => {
    updateCareItem(id, {
      name: (r.name || '').trim() || item.name,
      frequency: (r.frequency || '').trim() || item.frequency,
      note: (r.note || '').trim()
    });
    showToast('已保存');
  });
}

function recordCareItem(id) {
  const item = state.careItems.find(i => i.id == id);
  if (!item) return;
  item.lastDone = new Date().toISOString();
  saveState();
  render();
  const r = careRemaining(item);
  showToast(`已记录 · ${r.level === 'none' ? '倒计时已重置' : r.text}`);
}

function deleteCycleItem(id) {
  const item = state.cycleItems.find(i => i.id == id);
  if (item && !confirm(`确定删除「${item.name}」？`)) return;
  state.cycleItems = state.cycleItems.filter(i => i.id != id);
  saveState();
  render();
}

// 数量 × 单个物品周期 = 总更换周期（月）
function cycleTotalMonths(item) {
  const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
  return (item.periodMonths || 1) * qty;
}

function addCycleItem(item) {
  state.cycleItems.push({ id: Date.now(), ...item });
  saveState();
  render();
}

function replaceCycleItem(id) {
  const item = state.cycleItems.find(i => i.id == id);
  if (item) { item.lastReplaced = new Date().toISOString().split('T')[0]; saveState(); render(); }
}

function editCycleItem(id) {
  const item = state.cycleItems.find(i => i.id == id);
  if (!item) return;
  modalForm('编辑周期', [
    { label: '单个物品周期（月）', name: 'period', type: 'number', value: item.periodMonths }
  ], '保存', r => {
    const v = parseInt(r.period, 10);
    if (!isNaN(v) && v > 0) {
      item.periodMonths = v;
      saveState();
      render();
      showToast('周期已更新');
    }
  });
}

function daysUntilReplacement(item) {
  const last = new Date(item.lastReplaced);
  const next = new Date(last);
  next.setMonth(next.getMonth() + cycleTotalMonths(item));
  const diff = Math.ceil((next - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
}

// Views
function renderHeader(title, right = '') {
  const avatar = state.profile.avatar
    ? `<img src="${state.profile.avatar}" alt="avatar">`
    : icon('user');
  return `
    <div class="top-header">
      <div class="header-left">
        <div class="avatar" data-action="upload-avatar">${avatar}</div>
        <div class="greeting">
          <span class="name" data-action="edit-name">${escapeHtml(state.profile.name)}</span>
          <span class="date">${formatDate()}</span>
        </div>
      </div>
      <div class="header-right">
        ${right}
      </div>
    </div>
  `;
}

function renderTabBar() {
  const tabs = [
    { id: 'home', label: '首页', icon: 'home' },
    { id: 'cat', label: '猫咪', icon: 'cat' },
    { id: 'cycle', label: '物品周期', icon: 'cycle' },
    { id: 'finance', label: '理财知识', icon: 'finance' }
  ];
  return `<div class="tab-bar">${tabs.map(t => `
    <div class="tab-item ${currentView === t.id ? 'active' : ''}" data-nav="${t.id}">
      ${icon(t.icon)}
      <span class="label">${t.label}</span>
    </div>
  `).join('')}</div>`;
}

function linkCategoryCounts() {
  const groups = state.groups || [];
  return groups.map(cat => ({
    name: cat,
    count: state.links.filter(l => (l.category || '未分组') === cat).length
  }));
}

function renderHome() {
  const pct = Math.min(state.waterIntake / state.waterTarget, 1);
  const circumference = 2 * Math.PI * 76;
  const offset = circumference * (1 - pct);
  const remaining = Math.max(state.waterTarget - state.waterIntake, 0);

  return `
    <div class="page" id="home-page">
      ${renderHeader('首页', `
        <button class="icon-btn" data-action="refresh">${icon('sync')}</button>
        <button class="icon-btn" data-action="settings">${icon('settings')}</button>
      `)}
      <div class="card">
        <div class="water-ring">
          <svg viewBox="0 0 180 180">
            <circle class="ring-bg" cx="90" cy="90" r="76"/>
            <circle class="ring-progress" cx="90" cy="90" r="76" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="water-info">
            <span class="label">当前摄入量</span>
            <div class="value-row"><span class="value">${state.waterIntake}</span><span class="unit">ml</span></div>
            <span class="label">${Math.round(pct * 100)}% COMPLETED</span>
          </div>
        </div>
        <div class="water-stats">
          <div class="stat"><div class="stat-label">目标摄入</div><div class="stat-value">${state.waterTarget}<span> ml</span></div></div>
          <div class="stat"><div class="stat-label">还需饮水</div><div class="stat-value">${remaining}<span> ml</span></div></div>
        </div>
        <div class="quick-add-grid">
          <button class="quick-add-btn" data-water="150">${icon('drop')} + 150ml</button>
          <button class="quick-add-btn" data-water="250">${icon('drop')} + 250ml</button>
          <button class="quick-add-btn" data-water="350">${icon('drop')} + 350ml</button>
          <button class="quick-add-btn" data-water="500">${icon('drop')} + 500ml</button>
        </div>
        <button class="reset-btn" data-action="reset-water">${icon('sync', '')} 重置今日饮水</button>
      </div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">TO DO LIST</span>
          <div style="display:flex;align-items:center;gap:6px">
            ${todoBatchMode
              ? `<button class="clear-done-btn" data-action="todo-select-all">${selectedTodos.size === state.todos.length && state.todos.length > 0 ? '取消全选' : '全选'}</button>
                 <button class="clear-done-btn" data-action="todo-batch-exit">取消</button>`
              : `<button class="clear-done-btn" data-action="todo-batch" style="display:${state.todos.length > 0 ? 'inline-flex' : 'none'}">管理</button>
                 <button class="clear-done-btn" data-action="clear-done-todos" style="display:${state.todos.some(t => t.done) ? 'inline-flex' : 'none'}">清除已完成</button>
                 <button class="add-btn" data-action="add-todo">${icon('plus')}</button>`
            }
          </div>
        </div>
        ${state.todos.length === 0 ? '<div style="padding:20px 0;text-align:center;color:var(--text-tertiary);font-size:14px">暂无待办</div>' : state.todos.slice().sort((a, b) => a.done - b.done).map(t => `
          <div class="todo-item ${todoBatchMode && selectedTodos.has(t.id) ? 'batch-selected' : ''}">
            ${todoBatchMode
              ? `<div class="todo-check ${selectedTodos.has(t.id) ? 'checked' : ''}" data-todo-select="${t.id}">${selectedTodos.has(t.id) ? icon('check') : ''}</div>`
              : `<div class="todo-check ${t.done ? 'checked' : ''}" data-todo="${t.id}">${t.done ? icon('check') : ''}</div>`
            }
            <span class="todo-text ${t.done ? 'checked' : ''}">${escapeHtml(t.text)}</span>
          </div>
        `).join('')}
        ${todoBatchMode ? `
          <div class="todo-batch-bar">
            <span style="font-size:13px;color:var(--text-secondary)">已选 ${selectedTodos.size} 项</span>
            <button class="fav-batch-btn danger" data-action="todo-batch-delete" ${selectedTodos.size ? '' : 'disabled'}>删除选中</button>
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-title-row">
          <span class="card-title">收藏夹</span>
          <button class="icon-btn small" data-action="favorites" aria-label="打开链接收藏夹">${icon('chevronRight')}</button>
        </div>
        <div class="favorites-grid">
          ${linkCategoryCounts().map(c => `
            <div class="favorite-shortcut" data-action="favorites">
              <div class="icon">${icon('bookmark')}</div>
              <div class="name">${escapeHtml(c.name)} (${c.count})</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderCat() {
  return `
    <div class="page" id="cat-page">
      ${renderHeader('猫咪', `
        <button class="icon-btn" data-action="settings">${icon('settings')}</button>
      `)}
      <div class="section-header">
        <span class="section-title">护理事项</span>
        <button class="add-text-btn" data-action="add-care">+ 添加</button>
      </div>
      <div class="care-grid">
        ${state.careItems.map(item => {
          const rem = careRemaining(item);
          return `
          <div class="care-card">
            <div class="care-header">
              <span class="care-name">${escapeHtml(item.name)}</span>
              <button class="care-delete" data-delete-care="${item.id}" aria-label="删除">×</button>
            </div>
            <div class="care-meta">${escapeHtml(item.frequency)}</div>
            <div class="care-countdown ${rem.level}">${rem.text}</div>
            <div class="care-note">${item.note ? '备注 · ' + escapeHtml(item.note) : ''}</div>
            <div class="care-footer">
              <button class="care-record" data-record-care="${item.id}">记一次 ›</button>
              <button class="care-edit" data-edit-care="${item.id}" aria-label="编辑">${icon('edit')}</button>
            </div>
          </div>
        `;}).join('')}
        <div class="care-card add-card" data-action="add-care">
          <div style="display:flex;align-items:center;gap:4px"><span>+</span> 添加事项</div>
        </div>
      </div>
    </div>
  `;
}

function renderCycle() {
  return `
    <div class="page" id="cycle-page">
      ${renderHeader('物品周期', `
        <button class="icon-btn" data-action="settings">${icon('settings')}</button>
      `)}
      <div class="card">
        <div class="card-title-row">
          <span class="card-title">物品周期追踪</span>
          <button class="add-btn" data-action="add-cycle">${icon('plus')}</button>
        </div>
        ${state.cycleItems.map(item => {
          const days = daysUntilReplacement(item);
          const overdue = days < 0;
          return `
            <div class="cycle-card">
              <div class="cycle-info">
                <div class="cycle-name">${escapeHtml(item.name)}</div>
                ${item.spec || item.quantity ? `<div class="cycle-spec">${[item.spec ? '规格 · ' + escapeHtml(item.spec) : '', item.quantity ? '数量 · ' + escapeHtml(String(item.quantity)) : ''].filter(Boolean).join('　')}</div>` : ''}
                <button class="cycle-period" data-edit-cycle="${item.id}">单个周期：${item.periodMonths}个月 ${icon('edit')}</button>
              </div>
              <div class="cycle-status">
                <div class="cycle-days ${overdue ? 'overdue' : ''}">${overdue ? '已到期' : days + '天'}</div>
                <div class="cycle-hint">${overdue ? '请更换' : '后更换'}</div>
              </div>
              <button class="cycle-delete" data-delete-cycle="${item.id}" aria-label="删除">×</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

const FINANCE_DATA = {
  articles: [
    { id: 1, title: '记账的三个原则', desc: '记全每笔收支、做好分类、定期复盘。坚持一个月就能看清钱去哪儿了，找到可优化的消费盲区，让花销花得明白。', meta: '约50字', icon: 'article' },
    { id: 2, title: '指数基金定投', desc: '每月固定日投固定金额，不择时、不停止。用最简单的策略平摊成本，分享市场长期增长，适合没时间盯盘的人。', meta: '约50字', icon: 'article2' },
    { id: 3, title: '紧急备用金', desc: '先存够3到6个月生活费，放货币基金或活期。不追求高收益，只为应对失业生病等突发状况，让你心里有底。', meta: '约50字', icon: 'clock' },
    { id: 4, title: '复利思维', desc: '越早开始理财，时间带来的回报越惊人。哪怕每月只投几百元，坚持二三十年，复利也能帮你攒成一笔可观资产。', meta: '约50字', icon: 'fund' },
    { id: 5, title: '防冲动消费', desc: '下单前先等24小时，问自己真的需要吗。多数冲动经一夜冷静后会消失，省下的钱转成投资本金，长期更划算。', meta: '约50字', icon: 'stock' },
    { id: 6, title: '资产配置入门', desc: '把资金分散到存款、基金、保险等不同类别，不把鸡蛋放一个篮子，降低单一风险，用组合平滑整体波动。', meta: '约50字', icon: 'saving' },
    { id: 7, title: '认识通货膨胀', desc: '钱放着会贬值，物价逐年上涨。理财不只是多赚钱，更是让资产跑赢通胀速度，保住购买力才是第一步。', meta: '约50字', icon: 'budget' },
    { id: 8, title: '保险怎么买', desc: '先保大人再保孩子，优先重疾与意外险，避免返本型。杠杆和保额比收益重要，别本末倒置花冤枉钱。', meta: '约50字', icon: 'list' },
    { id: 9, title: '信用卡正确用法', desc: '善用免息期周转现金流，按时全额还款避利息。不分期不套现不逾期，让它成为工具而非负担。', meta: '约50字', icon: 'article2' },
    { id: 10, title: '看懂收益率', desc: '年化、七日年化、复利别混用。高收益常伴高风险，先看风险等级再谈回报，别被漂亮数字冲昏头脑。', meta: '约50字', icon: 'fund' },
    { id: 11, title: '攒钱小技巧', desc: '工资到账先转固定比例到储蓄账户，设自动定投，剩下的再花。攒钱像还债一样优先，积少成多最踏实。', meta: '约50字', icon: 'saving' },
    { id: 12, title: '退休养老规划', desc: '趁年轻定投养老目标基金或年金险，时间越长复利越香。给未来的自己留一份保障，越早准备越轻松。', meta: '约50字', icon: 'clock' },
    { id: 13, title: '50-30-20预算法', desc: '收入50%用于必需开支，30%用于改善生活，20%强制储蓄投资。按比例分配，花钱有计划存钱不痛苦。', meta: '约50字', icon: 'budget' },
    { id: 14, title: '基金定投止盈法', desc: '设目标收益率如20%，达到后赎回或部分赎回，不让利润回吐。定投不止盈等于白忙，落袋为安才靠谱。', meta: '约50字', icon: 'fund' },
    { id: 15, title: '记账APP用起来', desc: '下载记账APP，每笔支出随手记。一周看一次分类报表，找到花钱最多的类别，下月有针对性地控制。', meta: '约50字', icon: 'article' },
    { id: 16, title: '减少订阅服务', desc: '列出所有视频会员音乐会员等订阅，取消三个月没用过的。每月省下几十到几百元，一年就是大几千。', meta: '约50字', icon: 'list' },
    { id: 17, title: '工资到账先存钱', desc: '别等花完再存。工资一到账立刻转固定金额到单独储蓄账户，眼不见心不烦，强制储蓄比靠意志力管用。', meta: '约50字', icon: 'saving' },
    { id: 18, title: '比价习惯养成', desc: '买大件前至少比三家，用比价插件看历史价格。别被促销噱头迷惑，等真正低价时再入手能省不少。', meta: '约50字', icon: 'article2' },
    { id: 19, title: '债务雪球还款法', desc: '多笔债务先集中还金额最小的，还清一笔获得成就感再攻下一笔。心理正反馈比纯算利率更有效。', meta: '约50字', icon: 'stock' },
    { id: 20, title: '每年财务体检', desc: '年底盘点收支储蓄投资收益保险覆盖。检查目标完成度，调整来年计划，理财是持续优化的过程。', meta: '约50字', icon: 'clock' }
  ]
};

function renderFinance() {
  if (financeView === 'favs') return renderFinanceFavs();
  return `
    <div class="page" id="finance-page">
      ${renderHeader('理财知识', `
        <button class="icon-btn" data-action="finance-favs" aria-label="我的收藏">
          ${icon('bookmark')}
        </button>
        <button class="icon-btn" data-action="refresh">${icon('sync')}</button>
        <button class="icon-btn" data-action="settings">${icon('settings')}</button>
      `)}

      <div class="article-section-header">
        <span class="article-section-title">理财知识点</span>
        <span class="article-hint">共20个知识点 · 已读打勾</span>
      </div>

      ${FINANCE_DATA.articles.map(a => `
        <div class="article-card ${isRead(a.id) ? 'read' : ''}">
          <div class="article-icon">${icon(a.icon)}</div>
          <div class="article-info">
            <div class="article-title">${a.title}</div>
            <div class="article-desc">${a.desc}</div>
            <div class="article-meta">${a.meta}</div>
          </div>
          <div class="article-actions">
            <button class="icon-btn small" data-finance-fav="${a.id}" aria-label="收藏" style="color:${isFinanceFav(a.id) ? 'var(--favorite)' : 'var(--text-tertiary)'};background:transparent">
              ${isFinanceFav(a.id) ? icon('bookmark') : icon('bookmarkOutline')}
            </button>
            <button class="icon-btn small" data-read="${a.id}" aria-label="标记已读" style="color:${isRead(a.id) ? 'var(--accent)' : 'var(--text-tertiary)'};background:transparent">
              ${isRead(a.id) ? icon('checkFilled') : icon('circle')}
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// 理财知识点收藏视图：独立页面，与首页「收藏夹」（链接收藏）完全隔离
function renderFinanceFavs() {
  const ids = state.financeFavs || [];
  const items = FINANCE_DATA.articles.filter(a => ids.includes(a.id));
  return `
    <div class="page" id="finance-page">
      ${renderHeader('我的收藏', `
        <button class="icon-btn" data-action="finance-back" aria-label="返回">${icon('arrowLeft')}</button>
      `)}
      ${items.length ? `
        <div class="fav-points">
          ${items.map(a => `
            <div class="article-card">
              <div class="article-icon">${icon(a.icon)}</div>
              <div class="article-info">
                <div class="article-title">${a.title}</div>
                <div class="article-desc">${a.desc}</div>
                <div class="article-meta">${a.meta}</div>
              </div>
              <div class="article-actions">
                <button class="icon-btn small fav-remove" data-finance-unfav="${a.id}" aria-label="取消收藏">×</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `<div class="empty-state">还没有收藏的理财知识点<br>在「理财知识」中点击书签即可收藏</div>`}
    </div>
  `;
}

function renderFavorites() {
  const groups = state.groups || [];
  if (!favoritesGroup || !groups.includes(favoritesGroup)) {
    favoritesGroup = groups[0] || '未分组';
  }
  const links = state.links.filter(l => (l.category || '未分组') === favoritesGroup);

  const groupTabs = groups.map(g => `
    <div class="fav-group-tab ${g === favoritesGroup ? 'active' : ''}" data-select-group="${escapeHtml(g)}">
      <span>${escapeHtml(g)}</span>
      ${groups.length > 1 ? `<span class="fav-group-del" data-delete-group="${escapeHtml(g)}" aria-label="删除分组">×</span>` : ''}
    </div>
  `).join('');

  const grid = links.length ? `
    <div class="fav-grid">
      ${links.map(l => `
        <div class="fav-card ${batchMode && selectedLinks.has(l.id) ? 'selected' : ''}" ${batchMode ? `data-select-link="${l.id}"` : `data-open-link="${l.id}"`}>
          <div class="fav-source">${escapeHtml(getSourceName(l.url))}</div>
          <div class="fav-title">${escapeHtml(l.title)}</div>
          <div class="fav-url">${escapeHtml(getDomain(l.url))}</div>
          ${batchMode
            ? `<div class="fav-check ${selectedLinks.has(l.id) ? 'on' : ''}">${selectedLinks.has(l.id) ? icon('check') : ''}</div>`
            : `<button class="fav-copy" data-copy-link="${l.id}" aria-label="复制链接">${icon('link')}</button>
               <button class="fav-delete" data-delete-link="${l.id}" aria-label="删除链接">×</button>`}
        </div>
      `).join('')}
    </div>
  ` : `<div class="empty-state">该分组暂无链接<br>点击「导入链接」添加</div>`;

  return `
    <div class="page ${batchMode ? 'batch-open' : ''}" id="favorites-page">
      <div class="page-header-with-back">
        <button class="icon-btn" data-action="back">${icon('arrowLeft')}</button>
        <span class="title">链接收藏</span>
        <div style="width:38px"></div>
      </div>

      <div class="fav-group-tabs">
        ${groupTabs}
        <button class="fav-group-add" data-action="new-group" aria-label="新建分组">+</button>
      </div>

      <div class="fav-toolbar">
        <button class="fav-tool-btn primary" data-action="import-link">${icon('import')} 导入链接</button>
        <button class="fav-tool-btn" data-action="batch-manage">${icon('list')} ${batchMode ? '完成' : '批量管理'}</button>
      </div>

      ${grid}

      ${batchMode ? `
        <div class="fav-batch-bar">
          <button class="fav-batch-btn" data-action="batch-move">移动到分组</button>
          <button class="fav-batch-btn danger" data-action="batch-delete" ${selectedLinks.size ? '' : 'disabled'}>删除${selectedLinks.size ? '(' + selectedLinks.size + ')' : ''}</button>
          <button class="fav-batch-btn" data-action="cancel-batch">取消</button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSettings() {
  return `
    <div class="page" id="settings-page">
      <div class="top-header compact">
        <div class="header-left">
          <button class="icon-btn" data-action="back">${icon('arrowLeft')}</button>
        </div>
        <span style="font-size:18px;font-weight:600">设置</span>
        <div style="width:36px"></div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">记录</div>
        <div class="settings-list">
          <div class="settings-item" data-action="edit-water-target">
            <span class="label">饮水目标</span>
            <span class="value">${state.waterTarget} ml</span>
          </div>
          <div class="settings-item" data-action="edit-reset-time">
            <span class="label">每日重置时间</span>
            <span class="value">${state.settings.resetTime}</span>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">外观</div>
        <div class="settings-list">
          <div class="settings-item">
            <span class="label">深浅色模式</span>
            <div class="toggle ${state.settings.darkMode ? 'on' : ''}" data-toggle="darkMode"></div>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">数据与隐私</div>
        <div class="settings-list">
          <div class="settings-item">
            <span class="label">剪贴板自动导入</span>
            <div class="toggle ${state.settings.clipboardImport ? 'on' : ''}" data-toggle="clipboardImport"></div>
          </div>
          <div class="settings-item" data-action="export-data">
            <span class="label">数据管理</span>
            <span class="value">导出 / 导入 / 清空</span>
          </div>
        </div>
      </div>

    </div>
  `;
}

function renderModal() {
  if (!modalContent) return '';
  return `<div class="modal-overlay"><div class="modal" data-stop>${modalContent.html}</div></div>`;
}

function render() {
  const app = document.getElementById('app');
  const page = app.querySelector('.page');
  const scrollTop = page ? page.scrollTop : 0;
  let viewHtml = '';
  switch (currentView) {
    case 'home': viewHtml = renderHome(); break;
    case 'cat': viewHtml = renderCat(); break;
    case 'cycle': viewHtml = renderCycle(); break;
    case 'finance': viewHtml = renderFinance(); break;
    case 'favorites': viewHtml = renderFavorites(); break;
    case 'settings': viewHtml = renderSettings(); break;
  }
  app.innerHTML = viewHtml + renderTabBar() + renderModal();
  const newPage = app.querySelector('.page');
  if (newPage) newPage.scrollTop = scrollTop;
  bindEvents();
  applyTheme();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.settings.darkMode ? 'dark' : 'light');
  document.documentElement.style.colorScheme = state.settings.darkMode ? 'dark' : 'light';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Modals
function submitModalForm() {
  const cb = pendingModalSubmit;
  if (!cb) { closeModal(); return; }
  const result = {};
  document.querySelectorAll('.modal [data-field]').forEach(input => {
    result[input.dataset.field] = String(input.value || '').trim();
  });
  pendingModalSubmit = null;
  modalContent = null;
  render();
  cb(result);
}

function modalForm(title, fields, submitText, onSubmit) {
  pendingModalSubmit = onSubmit;
  openModal(`
    <div class="modal-title">${title}</div>
    ${fields.map(f => `
      <div class="form-group">
        <label class="form-label">${f.label}</label>
        <input class="form-input" type="${f.type || 'text'}" data-field="${f.name}" value="${escapeHtml(f.value === undefined || f.value === null ? '' : f.value)}" placeholder="${escapeHtml(f.placeholder || '')}"${f.type === 'number' ? ' inputmode="numeric"' : ''}>
      </div>
    `).join('')}
    <div class="form-actions">
      <button class="btn btn-secondary" data-action="close-modal">取消</button>
      <button class="btn btn-primary" data-action="modal-submit">${submitText}</button>
    </div>
  `, () => { pendingModalSubmit = null; });

  const inputs = document.querySelectorAll('.modal [data-field]');
  inputs.forEach(input => {
    input.onkeydown = ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); submitModalForm(); }
    };
  });
  if (inputs[0] && inputs[0].type === 'text') {
    setTimeout(() => { try { inputs[0].focus(); } catch (e) {} }, 50);
  }
}

function showDataManager() {
  openModal(`
    <div class="modal-title">数据管理</div>
    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">所有数据保存在本机。建议定期导出备份，换设备时可通过文件导入恢复。</p>
    <div class="form-actions">
      <button class="btn btn-secondary" data-action="close-modal">关闭</button>
      <button class="btn btn-primary" data-action="export-data-btn">${icon('export')} 导出</button>
    </div>
    <div class="form-group" style="margin-top:12px">
      <label class="form-label">导入备份文件</label>
      <input type="file" class="form-input" id="import-file" accept=".json">
    </div>
    <button class="btn btn-danger" style="width:100%;margin-top:12px" data-action="clear-data">${icon('trash')} 清空所有数据</button>
  `, () => {});
}

// Event binding
function bindEvents() {
  const app = document.getElementById('app');
  app.onclick = e => {
    // Modal overlay background click — only when tapping the backdrop itself
    if (e.target.classList && e.target.classList.contains('modal-overlay')) {
      closeModal();
      return;
    }

    const target = e.target.closest('[data-action], [data-nav], [data-water], [data-todo], [data-todo-select], [data-favorite], [data-delete-care], [data-record-care], [data-edit-care], [data-edit-cycle], [data-delete-cycle], [data-read], [data-finance-fav], [data-finance-unfav], [data-toggle], [data-delete-link], [data-open-link], [data-select-group], [data-delete-group], [data-copy-link], [data-select-link]');
    const action = target ? target.dataset.action : null;

    if (action === 'modal-submit') {
      e.preventDefault();
      submitModalForm();
      return;
    }

    if (!target) return;

    // Clicks inside the modal must never trigger page-level handlers
    if (e.target.closest('.modal') && !target.closest('.modal')) return;

    if (action === 'settings') navigate('settings');
    if (action === 'back') navigate('home');
    if (action === 'favorites') navigate('favorites');
    if (action === 'finance-favs') { financeView = 'favs'; render(); return; }
    if (action === 'finance-back') { financeView = 'main'; render(); return; }
    if (action === 'refresh') forceRefresh();
    const favorite = target.dataset.favorite;
    if (favorite) navigate('favorites');

    const openLinkId = target.dataset.openLink;
    if (openLinkId) openLink(openLinkId);

    const deleteLinkId = target.dataset.deleteLink;
    if (deleteLinkId) { e.stopPropagation(); deleteLink(deleteLinkId); return; }

    if (action === 'import-link') {
      // 不预传 URL，交给弹窗内部统一读取剪贴板，这样链接主题也能一并自动识别
      openImportLinkModal();
    }
    if (action === 'new-group') {
      createGroup();
    }
    if (action === 'paste-link') {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(text => {
          const m = (text || '').match(/https?:\/\/[^\s]+/);
          const url = m ? m[0] : (text || '').trim();
          const inp = document.getElementById('import-url');
          if (inp) { inp.value = url; inp.dispatchEvent(new Event('input')); }
          const titleInp = document.getElementById('import-title');
          const autoTitle = extractShareTitle(text, m ? m[0] : '');
          if (titleInp && !titleInp.value.trim() && autoTitle) {
            titleInp.value = autoTitle;
            titleInp.dispatchEvent(new Event('input'));
          }
        }).catch(() => showToast('无法读取剪贴板'));
      } else {
        showToast('当前环境不支持粘贴');
      }
    }
    const selGroup = target.dataset.selectGroup;
    if (selGroup) { favoritesGroup = selGroup; selectedLinks.clear(); render(); }
    const delGroup = target.dataset.deleteGroup;
    if (delGroup) { deleteGroup(delGroup); }
    const copyId = target.dataset.copyLink;
    if (copyId) { const cl = state.links.find(x => x.id == copyId); if (cl) copyText(cl.url); }
    const selLinkId = target.dataset.selectLink;
    if (selLinkId) {
      const lid = Number(selLinkId);
      if (selectedLinks.has(lid)) selectedLinks.delete(lid); else selectedLinks.add(lid);
      render();
    }
    if (action === 'batch-manage') {
      batchMode = !batchMode;
      if (!batchMode) selectedLinks.clear();
      render();
    }
    if (action === 'batch-move') {
      if (selectedLinks.size === 0) { showToast('请先选择链接'); return; }
      const groups = (state.groups || []).filter(g => g !== favoritesGroup);
      const list = groups.length ? groups.map(g => `<button class="import-category" data-move-target="${escapeHtml(g)}">${escapeHtml(g)}</button>`).join('') : '<div class="empty-state">暂无可移动的分组</div>';
      openModal(`<div class="modal-title">移动到分组</div><div class="import-categories">${list}</div><div class="form-actions"><button class="btn btn-secondary" data-action="close-modal">取消</button></div>`, () => {});
      document.querySelectorAll('[data-move-target]').forEach(btn => {
        btn.onclick = ev => {
          ev.preventDefault();
          ev.stopPropagation();
          const tgt = btn.dataset.moveTarget;
          state.links.forEach(l => { if (selectedLinks.has(l.id)) l.category = tgt; });
          saveState();
          selectedLinks.clear();
          batchMode = false;
          modalContent = null;
          render();
        };
      });
    }
    if (action === 'batch-delete') {
      if (selectedLinks.size === 0) return;
      if (!confirm(`确定删除选中的 ${selectedLinks.size} 条链接？`)) return;
      state.links = state.links.filter(l => !selectedLinks.has(l.id));
      saveState();
      selectedLinks.clear();
      batchMode = false;
      render();
    }
    if (action === 'cancel-batch') { batchMode = false; selectedLinks.clear(); render(); }
    if (action === 'close-modal') closeModal();
    if (action === 'reset-water') resetWater();
    if (action === 'clear-done-todos') clearDoneTodos();
    if (action === 'todo-batch') { todoBatchMode = true; selectedTodos.clear(); render(); }
    if (action === 'todo-batch-exit') { todoBatchMode = false; selectedTodos.clear(); render(); }
    if (action === 'todo-batch-delete') {
      if (selectedTodos.size === 0) return;
      if (!confirm(`确定删除选中的 ${selectedTodos.size} 条待办？`)) return;
      deleteSelectedTodos();
    }
    if (action === 'todo-select-all') selectAllTodos();
    if (action === 'add-todo') {
      modalForm('添加待办', [{ label: '待办内容', name: 'text', placeholder: '例如：阅读理财文章' }], '添加', r => { if (r.text) addTodo(r.text); });
    }
    if (action === 'add-care') {
      modalForm('添加护理事项', [
        { label: '事项名称', name: 'name', placeholder: '例如：梳毛' },
        { label: '频率', name: 'frequency', placeholder: '每日 / 每周 / 每月 / 每3天' },
        { label: '备注（可选）', name: 'note', placeholder: '' }
      ], '添加', r => {
        if (r.name && r.frequency) addCareItem({ name: r.name, frequency: r.frequency, note: r.note });
      });
    }
    if (action === 'add-cycle') {
      modalForm('添加物品', [
        { label: '物品名称', name: 'name', placeholder: '例如：毛巾' },
        { label: '规格（可选）', name: 'spec', placeholder: '例如：70×140cm / 500ml' },
        { label: '数量（可选）', name: 'quantity', type: 'number', placeholder: '例如：2' },
        { label: '单个物品周期（月）', name: 'period', type: 'number', placeholder: '例如：2（单个可用2个月）' }
      ], '添加', r => {
        if (r.name && r.period) addCycleItem({ name: r.name, spec: (r.spec || '').trim(), quantity: (r.quantity || '').trim(), periodMonths: parseInt(r.period) || 1, lastReplaced: new Date().toISOString().split('T')[0] });
      });
    }
    if (target.dataset.editCycle) {
      editCycleItem(target.dataset.editCycle);
    }
    if (target.dataset.deleteCycle) {
      deleteCycleItem(target.dataset.deleteCycle);
    }
    if (action === 'edit-water-target') {
      modalForm('饮水目标', [{ label: '目标水量（ml）', name: 'target', type: 'number', value: state.waterTarget }], '保存', r => {
        const v = parseInt(r.target, 10);
        state.waterTarget = (!isNaN(v) && v > 0) ? v : 2000;
        saveState();
        render();
      });
    }
    if (action === 'edit-reset-time') {
      modalForm('每日重置时间', [{ label: '时间', name: 'time', type: 'time', value: state.settings.resetTime || '00:00' }], '保存', r => {
        state.settings.resetTime = r.time || '00:00';
        saveState();
        render();
      });
    }
    if (action === 'export-data') {
      showDataManager();
    }
    if (action === 'edit-name') {
      const name = prompt('请输入新的昵称：', state.profile.name);
      if (name && name.trim()) {
        state.profile.name = name.trim();
        saveState();
        render();
      }
    }
    if (action === 'upload-avatar') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          state.profile.avatar = ev.target.result;
          saveState();
          render();
        };
        reader.readAsDataURL(file);
      };
      input.click();
    }
    if (action === 'export-data-btn') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recorder-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    if (action === 'clear-data') {
      if (confirm('确定要清空所有数据吗？此操作不可恢复。')) {
        localStorage.removeItem('recorder_state');
        state = loadState();
        closeModal();
        render();
      }
    }

    if (target.dataset.nav) navigate(target.dataset.nav);
    if (target.dataset.water) addWater(parseInt(target.dataset.water));
    if (target.dataset.todo) toggleTodo(parseInt(target.dataset.todo));
    if (target.dataset.todoSelect) toggleTodoSelect(parseInt(target.dataset.todoSelect));
    if (target.dataset.favorite) alert(`打开：${target.dataset.favorite}`);
    if (target.dataset.deleteCare) deleteCareItem(parseInt(target.dataset.deleteCare));
    if (target.dataset.recordCare) recordCareItem(parseInt(target.dataset.recordCare));
    if (target.dataset.editCare) editCareItem(parseInt(target.dataset.editCare));
    if (target.dataset.read) toggleRead(target.dataset.read);
    if (target.dataset.financeFav) toggleFinanceFav(target.dataset.financeFav);
    if (target.dataset.financeUnfav) toggleFinanceFav(target.dataset.financeUnfav);
    if (target.dataset.toggle) {
      state.settings[target.dataset.toggle] = !state.settings[target.dataset.toggle];
      saveState();
      render();
    }
  };

  // File import
  const fileInput = document.getElementById('import-file');
  if (fileInput) {
    fileInput.onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result);
          state = { ...DEFAULTS, ...data };
          saveState();
          alert('导入成功');
          closeModal();
          render();
        } catch (err) {
          alert('文件格式错误');
        }
      };
      reader.readAsText(file);
    };
  }
}

// Modal overlay click is handled in app.onclick

// Service worker registration
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(console.error);
}

// 回到应用时重绘，修复从外部链接返回后出现空白页的问题
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') restoreFromBackground();
});
window.addEventListener('pageshow', () => restoreFromBackground());
window.addEventListener('focus', () => restoreFromBackground());

// Init
render();
