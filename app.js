'use strict';
/* COACH v1.6 — client app */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

const T = {
  ar: {
    tagline: 'رفيقك الذكي للتغذية والصحة', login: 'تسجيل الدخول', register: 'حساب جديد',
    username: 'اسم المستخدم', password: 'كلمة السر', enter: 'دخول', yourName: 'اسمك',
    usernameHint: 'حروف إنجليزية وأرقام، من ٣ لـ ٢٠ حرف.', createAccount: 'إنشاء الحساب',
    home: 'الرئيسية', log: 'السجل', assistant: 'كوتش', settings: 'الإعدادات',
    kcal: 'سعرة', remaining: 'الباقي', burned: 'النشاط', captureFood: 'صوّر الأكل',
    addManually: 'إضافة يدوية', addManuallySub: 'ابحث عن الأكل', askCoach: 'اسأل كوتش', askCoachSub: 'معلومات غذائية',
    water: 'المياه', todayMeals: 'وجبات النهاردة', captureTitle: 'صوّر الأكل',
    capHint: 'صوّر الطبق أو ارفع صورة من المعرض', takePhoto: 'التقاط صورة', fromGallery: 'من المعرض',
    photoHint: 'صورة واضحة من فوق بتدي أدق نتيجة. الصور مش بتتنشر ولا بتتشارك.', analyze: 'تحليل الصورة',
    resultsTitle: 'نتيجة التحليل', ingredients: 'المكونات — عدّل الكميات', addIngredient: 'إضافة مكوّن',
    mealType: 'نوع الوجبة', breakfast: 'فطار', lunch: 'غداء', dinner: 'عشاء', snack: 'سناك',
    date: 'التاريخ', saveToLog: 'حفظ في السجل',
    language: 'اللغة', theme: 'المظهر', account: 'الحساب', visionStatus: 'حالة تحليل الصور',
    todayUsage: 'استخدام النهاردة', logout: 'تسجيل الخروج', send: 'إرسال',
    disclaimer: 'المعلومات تقديرية ومش بديل عن استشارة طبيب أو أخصائي تغذية.',
    protein: 'بروتين', carbs: 'كارب', fat: 'دهون', fiber: 'ألياف', sugar: 'سكريات', sodium: 'صوديوم',
    micros: 'فيتامينات ومعادن (تقديري)', noMeals: 'مفيش وجبات مسجلة', add: 'إضافة', save: 'حفظ',
    cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', name: 'الاسم', sex: 'النوع', male: 'ذكر', female: 'أنثى',
    age: 'السن', height: 'الطول (سم)', weight: 'الوزن (كجم)', activity: 'النشاط', low: 'قليل', light: 'خفيف', medium: 'متوسط', high: 'عالي',
    goalKcal: 'هدف السعرات', searchFood: 'ابحث عن أكلة',
    noResults: 'مفيش نتائج', estimate: 'تقدير الذكاء الاصطناعي', fromDb: 'قاعدة البيانات',
    analysisFailed: 'مقدرتش أحلل الصورة، جرّب صورة أوضح.', quotaDaily: 'التحليل المجاني خلص النهاردة. جرّب تاني بعد ١٢ بالليل.',
    noVisionKey: 'تحليل الصور مش متظبط لسه (مفتاح المزود ناقص).', badLogin: 'اسم المستخدم أو كلمة السر غلط.',
    usernameTaken: 'اسم المستخدم محجوز، جرّب اسم تاني.', weakPassword: 'كلمة السر لازم ٦ حروف على الأقل.',
    badUsername: 'اسم المستخدم لازم حروف إنجليزية وأرقام من ٣ لـ ٢٠.', serverError: 'حصل خطأ، جرّب تاني.',
    saved: 'اتحفظ في السجل', deleted: 'اتحذف', removed: 'اتشال', needPhoto: 'اختار صورة الأول',
    today: 'النهاردة', yesterday: 'امبارح', total: 'الإجمالي', addWater: 'كوباية مياه',
    goals: 'أهدافك اليومية', calorieGoal: 'هدف السعرات', waterGoal: 'هدف المياه', cupUnit: 'كوب',
    calorieHint: 'السعرات اللي بتحاول توصلها في اليوم.', waterHint: 'الكوب = ٢٥٠ مل تقريبًا.',
    bodyData: 'بياناتك (اختياري — للمقترح)', suggest: 'احسبلي مقترح', goalSaved: 'الأهداف اتحفظت',
    calcMissing: 'اكتب السن والطول والوزن الأول عشان أحسب المقترح.', suggested: 'المقترح', setGoals: 'الأهداف',
    assistantIntro: 'أهلاً! أنا كوتش. اسألني عن أي حاجة في التغذية — سعرات، بدائل، وجبات صحية.',
    limitReached: 'وصلت لحد الرسايل النهاردة، جرّب تاني بعد شوية.', visionReady: 'جاهز', visionMissing: 'ناقص مفتاح',
    noItems: 'ضيف مكوّن واحد على الأقل', nothingYet: 'لسه مفيش بيانات', of: 'من', kcalShort: 'سعرة',
    scanBarcode: 'مسح باركود منتج', barcodeTitle: 'باركود المنتج', barcodeHint: 'اكتب رقم الباركود اللي تحت العلبة، أو صوّر الباركود.',
    barcodePlaceholder: 'مثال: 3017620422003', lookup: 'بحث', product: 'منتج', branded: 'منتجات مسجلة',
    productNotFound: 'المنتج مش موجود في قاعدة البيانات، جرّب بحث بالاسم.', badBarcode: 'رقم الباركود مش صحيح.',
    offUnavailable: 'خدمة المنتجات مش متاحة دلوقتي، جرّب تاني.', noFoodFound: 'مش لاقي أكل في الصورة، جرّب صورة تانية.',
    scanNow: 'صوّر الباركود', provider: 'مزوّد التحليل', dbFoods: 'قاعدة البيانات المحلية', storage: 'قاعدة البيانات',
    no_food_found: 'مش لاقي أكل في الصورة، جرّب صورة تانية.', product_not_found: 'المنتج مش موجود في قاعدة البيانات، جرّب بحث بالاسم.',
    bad_barcode: 'رقم الباركود مش صحيح.', off_unavailable: 'خدمة المنتجات مش متاحة دلوقتي، جرّب تاني.',
    image_too_big: 'الصورة كبيرة أوي، جرّب صورة أصغر.', bad_image: 'الصورة مش مقروءة، جرّب تاني.',
  },
  en: {
    tagline: 'Your smart nutrition companion', login: 'Sign in', register: 'Sign up',
    username: 'Username', password: 'Password', enter: 'Sign in', yourName: 'Your name',
    usernameHint: 'Letters and numbers, 3–20 characters.', createAccount: 'Create account',
    home: 'Home', log: 'Log', assistant: 'COACH', settings: 'Settings',
    kcal: 'kcal', remaining: 'Left', burned: 'Activity', captureFood: 'Snap your food',
    addManually: 'Add manually', addManuallySub: 'Search foods', askCoach: 'Ask COACH', askCoachSub: 'Nutrition info',
    water: 'Water', todayMeals: "Today's meals", captureTitle: 'Capture food',
    capHint: 'Take a photo of the plate or pick one from the gallery', takePhoto: 'Take photo', fromGallery: 'Gallery',
    photoHint: 'A clear top-down photo works best. Photos are never published or shared.', analyze: 'Analyze photo',
    resultsTitle: 'Analysis', ingredients: 'Ingredients — adjust amounts', addIngredient: 'Add ingredient',
    mealType: 'Meal', breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack',
    date: 'Date', saveToLog: 'Save to log',
    language: 'Language', theme: 'Theme', account: 'Account', visionStatus: 'Photo analysis',
    todayUsage: 'Usage today', logout: 'Sign out', send: 'Send',
    disclaimer: 'Values are estimates, not a substitute for medical or dietitian advice.',
    protein: 'Protein', carbs: 'Carbs', fat: 'Fat', fiber: 'Fiber', sugar: 'Sugar', sodium: 'Sodium',
    micros: 'Vitamins & minerals (estimate)', noMeals: 'No meals logged yet', add: 'Add', save: 'Save',
    cancel: 'Cancel', delete: 'Delete', edit: 'Edit', name: 'Name', sex: 'Sex', male: 'Male', female: 'Female',
    age: 'Age', height: 'Height (cm)', weight: 'Weight (kg)', activity: 'Activity', low: 'Low', light: 'Light', medium: 'Medium', high: 'High',
    goalKcal: 'Calorie goal', searchFood: 'Search food',
    noResults: 'No results', estimate: 'AI estimate', fromDb: 'Food database',
    analysisFailed: 'Could not read the photo, try a clearer one.', quotaDaily: 'Daily free analyses used up. Try again after midnight.',
    noVisionKey: 'Photo analysis is not configured yet (provider key missing).', badLogin: 'Wrong username or password.',
    usernameTaken: 'That username is taken, try another.', weakPassword: 'Password must be at least 6 characters.',
    badUsername: 'Username must be 3–20 letters and numbers.', serverError: 'Something went wrong, try again.',
    saved: 'Saved to log', deleted: 'Deleted', removed: 'Removed', needPhoto: 'Pick a photo first',
    today: 'Today', yesterday: 'Yesterday', total: 'Total', addWater: 'Glass of water',
    goals: 'Your daily goals', calorieGoal: 'Calorie goal', waterGoal: 'Water goal', cupUnit: 'cups',
    calorieHint: 'The calories you aim for each day.', waterHint: 'One cup ≈ 250 ml.',
    bodyData: 'Your details (optional — for the suggestion)', suggest: 'Suggest a target', goalSaved: 'Goals saved',
    calcMissing: 'Enter age, height and weight first so I can work out a suggestion.', suggested: 'Suggested', setGoals: 'Goals',
    assistantIntro: "Hi! I'm COACH. Ask me anything about nutrition — calories, swaps, healthy meals.",
    limitReached: 'Daily message limit reached, try later.', visionReady: 'Ready', visionMissing: 'Key missing',
    noItems: 'Add at least one ingredient', nothingYet: 'No data yet', of: 'of', kcalShort: 'kcal',
    scanBarcode: 'Scan a product barcode', barcodeTitle: 'Product barcode', barcodeHint: 'Type the number under the barcode, or photograph the barcode.',
    barcodePlaceholder: 'e.g. 3017620422003', lookup: 'Look up', product: 'Product', branded: 'Branded products',
    productNotFound: 'Product not found in the database, try a name search.', badBarcode: 'That barcode looks wrong.',
    offUnavailable: 'Product service is unavailable right now, try again.', noFoodFound: 'No food found in that photo, try another.',
    scanNow: 'Photograph the barcode', provider: 'Analysis provider', dbFoods: 'Local food database', storage: 'Database',
    no_food_found: 'No food found in that photo, try another.', product_not_found: 'Product not found, try a name search.',
    bad_barcode: 'That barcode looks wrong.', off_unavailable: 'Product service unavailable, try again.',
    image_too_big: 'Image too large, try a smaller one.', bad_image: 'That image could not be read, try again.',
  },
};

const S = {
  token: localStorage.getItem('coach.token') || '',
  lang: localStorage.getItem('coach.lang') || 'ar',
  theme: localStorage.getItem('coach.theme') || 'light',
  me: null, profile: null, goals: {}, version: '',
  date: '', dayData: null, logDate: '', res: null, chat: [],
};
const t = (k) => (T[S.lang] && T[S.lang][k]) || T.ar[k] || k;
const locale = () => (S.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');
const fmt = (n) => new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
const fmt1 = (n) => new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(Number(n) || 0);
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

function applyChrome() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('data-theme', S.theme);
  $$('[data-i18n]').forEach((n) => { const k = n.getAttribute('data-i18n'); if (T[S.lang][k]) n.textContent = T[S.lang][k]; });
  const lt = $('#lang-toggle'); if (lt) lt.textContent = S.lang === 'ar' ? 'English' : 'العربية';
  const mt = $('#set-lang'); if (mt) mt.textContent = S.lang === 'ar' ? 'العربية' : 'English';
  const th = $('#set-theme'); if (th) th.textContent = S.theme === 'dark' ? (S.lang === 'ar' ? 'داكن' : 'Dark') : (S.lang === 'ar' ? 'فاتح' : 'Light');
  document.title = 'COACH — ' + t('tagline');
}

function toast(msg) {
  const n = $('#toast'); n.textContent = msg; n.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { n.hidden = true; }, 2400);
}

async function api(path, opts = {}) {
  const res = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers: Object.assign({ 'Content-Type': 'application/json' }, S.token ? { Authorization: 'Bearer ' + S.token } : {}),
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (res.status === 401 && !path.startsWith('/auth')) { signOut(); throw new Error('unauthorized'); }
  if (!res.ok) { const err = new Error(data.error || 'server_error'); err.code = data.error; err.status = res.status; throw err; }
  return data;
}
const errText = (e) => t(e && e.code && T[S.lang][e.code] ? e.code : 'serverError');

/* ------------------------------------------------------------------ auth */
function showAuth() { $('#auth').hidden = false; $('#app').hidden = true; }
function signOut() {
  S.token = ''; localStorage.removeItem('coach.token'); S.me = null; showAuth();
}
async function doAuth(kind) {
  const isReg = kind === 'register';
  const errBox = $(isReg ? '#re-err' : '#li-err');
  errBox.hidden = true;
  const body = isReg
    ? { name: $('#re-name').value.trim(), username: $('#re-user').value.trim().toLowerCase(), password: $('#re-pass').value }
    : { username: $('#li-user').value.trim().toLowerCase(), password: $('#li-pass').value };
  try {
    const out = await api('/auth/' + kind, { method: 'POST', body });
    S.token = out.token; localStorage.setItem('coach.token', out.token);
    await boot(true);
  } catch (e) {
    errBox.textContent = errText(e); errBox.hidden = false;
  }
}

/* ------------------------------------------------------------------ home */
function activeProfile() { return S.profile; }
function profileGoals() { return S.goals && S.goals.kcal ? S.goals : { kcal: 2000, protein: 125, carbs: 225, fat: 67, water: 8 }; }

async function loadDay() {
  const p = activeProfile(); if (!p) return;
  S.date = todayStr();
  S.dayData = await api('/day?date=' + S.date);
  renderHome();
}

function renderHome() {
  const p = activeProfile(); if (!p) return;
  const g = S.dayData ? S.dayData.goals : profileGoals();
  const tot = (S.dayData && S.dayData.totals) || { kcal: 0, p: 0, c: 0, f: 0, fib: 0, sug: 0, na: 0, k: 0, ca: 0, fe: 0 };
  const eaten = Math.round(tot.kcal || 0);
  $('#avatar').textContent = (p.name || '؟').trim().charAt(0);
  $('#hello').textContent = (S.lang === 'ar' ? 'أهلاً ' : 'Hi ') + p.name;
  $('#date-line').textContent = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  $('#kcal-eaten').textContent = fmt(eaten);
  $('#kcal-goal').textContent = '/ ' + fmt(g.kcal);
  const ring = $('#ring-fg');
  const frac = Math.max(0, Math.min(1, eaten / (g.kcal || 1)));
  ring.style.strokeDashoffset = String(327 * (1 - frac));
  ring.style.stroke = eaten > g.kcal ? '#E4892B' : 'var(--green-2)';
  $('#mini-remaining').innerHTML = '<span>' + t('remaining') + '</span><b>' + fmt(Math.max(0, g.kcal - eaten)) + '</b>';
  $('#activity-kcal').textContent = '0';

  const rows = [['p', 'protein', tot.p, g.protein], ['c', 'carbs', tot.c, g.carbs], ['f', 'fat', tot.f, g.fat]];
  $('#macro-bars').innerHTML = rows.map(([cls, label, val, goal]) => {
    const pct = Math.min(100, (Number(val) || 0) / (goal || 1) * 100);
    return '<div class="macro"><div class="macro-top"><span>' + t(label) + '</span><b dir="ltr">' + fmt(val) + ' / ' + fmt(goal) + ' g</b></div><div class="bar ' + cls + '"><i style="width:' + pct.toFixed(0) + '%"></i></div></div>';
  }).join('');

  const water = (S.dayData && S.dayData.water) || 0;
  $('#water-count').textContent = water + ' / ' + (g.water || 8);
  $('#water-dots').innerHTML = Array.from({ length: g.water || 8 }, (_, i) =>
    '<button class="wdot ' + (i < water ? 'on' : '') + '" data-water="' + (i + 1) + '">' + (i < water ? '💧' : (i + 1)) + '</button>').join('');

  const meals = (S.dayData && S.dayData.meals) || [];
  const box = $('#home-meals');
  box.innerHTML = meals.length ? '' : '<div class="empty">' + t('noMeals') + '</div>';
  meals.slice().reverse().forEach((m) => box.appendChild(mealRow(m)));

  const micros = [['fib', 'fiber', 'g'], ['sug', 'sugar', 'g'], ['na', 'sodium', 'mg'], ['ca', 'calcium', 'mg'], ['fe', 'iron', 'mg'], ['k', 'potassium', 'mg']];
  const names = { fib: t('fiber'), sug: t('sugar'), na: S.lang === 'ar' ? 'صوديوم' : 'Sodium', ca: S.lang === 'ar' ? 'كالسيوم' : 'Calcium', fe: S.lang === 'ar' ? 'حديد' : 'Iron', k: S.lang === 'ar' ? 'بوتاسيوم' : 'Potassium' };
  $('#micros').innerHTML = '<b style="font-size:13px">' + t('micros') + '</b><div class="macro-grid">' +
    micros.map(([k, , unit]) => '<div class="macro-cell"><b>' + fmt1(tot[k]) + '</b><small>' + names[k] + ' ' + unit + '</small></div>').join('') + '</div>';
}

function mealLabel(type) { return t(type) || type; }
function sourceLabel(src) { return src === 'ai' ? t('estimate') : src === 'off' ? t('product') : t('fromDb'); }
function sourceClass(src) { return src === 'ai' ? ' ai' : src === 'off' ? ' off' : ''; }
function mealRow(m) {
  const row = el('div', 'row');
  const names = (m.items || []).map((i) => i.name).slice(0, 3).join(' + ');
  row.innerHTML = '<div class="grow"><div class="title">' + (m.dishName || mealLabel(m.mealType)) + '</div>' +
    '<div class="sub">' + mealLabel(m.mealType) + ' • ' + (names || '') + '</div></div>' +
    '<div class="kcal">' + fmt(m.totals.kcal) + '</div>';
  row.addEventListener('click', () => openMeal(m));
  return row;
}

function openMeal(m) {
  const body = $('#sheet-body');
  $('#sheet-title').textContent = m.dishName || mealLabel(m.mealType);
  body.innerHTML = '<div class="total-kcal"><b>' + fmt(m.totals.kcal) + '</b><span class="muted">' + t('kcal') + '</span></div>' +
    '<div class="macro-grid"><div class="macro-cell"><b>' + fmt(m.totals.p) + '</b><small>' + t('protein') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(m.totals.c) + '</b><small>' + t('carbs') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(m.totals.f) + '</b><small>' + t('fat') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(m.totals.fib) + '</b><small>' + t('fiber') + '</small></div></div>' +
    (m.items || []).map((i) => '<div class="row"><div class="grow"><div class="title">' + i.name + '</div><div class="sub">' + fmt(i.grams) + ' g • ' + fmt(i.totals.kcal) + ' ' + t('kcalShort') + '</div></div><span class="pill' + (i.source === 'ai' ? ' ai' : '') + '">' + (i.source === 'ai' ? t('estimate') : t('fromDb')) + '</span></div>').join('') +
    '<button class="btn ghost" id="meal-del">' + t('delete') + '</button>';
  $('#meal-del').addEventListener('click', async () => {
    try {
      await api('/meals/' + m.id, { method: 'DELETE' });
      closeSheet(); toast(t('deleted'));
      await loadDay(); if (!$('#tab-log').hidden) await loadLog();
    } catch (e) { toast(errText(e)); }
  });
  openSheet();
}

/* ------------------------------------------------------------- navigation */
function showTab(name) {
  $$('.tab').forEach((s) => { s.hidden = s.id !== 'tab-' + name; });
  $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  $('#app').hidden = false; $('#auth').hidden = true; $('#capture').hidden = true; $('#results').hidden = true;
  if (name === 'home') loadDay().catch(() => {});
  if (name === 'log') loadLog().catch(() => {});
  if (name === 'settings') renderSettings();
  if (name === 'assistant') renderChat();
  window.scrollTo(0, 0);
}

/* ------------------------------------------------------------------- log */
async function loadLog() {
  const p = activeProfile(); if (!p) return;
  if (!S.logDate) S.logDate = todayStr();
  const data = await api('/day?date=' + S.logDate);
  const g = data.goals;
  $('#log-date').value = S.logDate;
  $('#log-summary').innerHTML = '<div class="total-kcal"><b>' + fmt(data.totals.kcal) + '</b><span class="muted">/ ' + fmt(g.kcal) + ' ' + t('kcal') + '</span></div>' +
    '<div class="macro-grid"><div class="macro-cell"><b>' + fmt(data.totals.p) + '</b><small>' + t('protein') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(data.totals.c) + '</b><small>' + t('carbs') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(data.totals.f) + '</b><small>' + t('fat') + '</small></div>' +
    '<div class="macro-cell"><b>' + data.meals.length + '</b><small>' + t('todayMeals') + '</small></div></div>';
  const box = $('#log-meals');
  box.innerHTML = data.meals.length ? '' : '<div class="empty">' + t('noMeals') + '</div>';
  const order = ['breakfast', 'lunch', 'dinner', 'snack'];
  order.forEach((type) => {
    const group = data.meals.filter((m) => m.mealType === type);
    if (!group.length) return;
    box.appendChild(el('h3', 'sec-title', mealLabel(type)));
    group.forEach((m) => box.appendChild(mealRow(m)));
  });
}

/* ---------------------------------------------------------------- goals */
/* One account, one profile. The user sets their own daily calorie and water
   targets; the body details are only there to suggest a starting point. */
const ACT = { low: 1.2, light: 1.375, medium: 1.55, high: 1.725 };

function openGoalsSheet() {
  const p = S.profile || {};
  const g = profileGoals();
  $('#sheet-title').textContent = t('goals');
  $('#sheet-body').innerHTML =
    '<label class="field"><span>' + t('calorieGoal') + '</span><input id="gl-kcal" type="number" inputmode="numeric" min="500" max="6000" step="10" value="' + (p.goalKcal || g.kcal || '') + '" /></label>' +
    '<p class="hint">' + t('calorieHint') + '</p>' +
    '<label class="field"><span>' + t('waterGoal') + ' — ' + t('cupUnit') + '</span><input id="gl-water" type="number" inputmode="numeric" min="1" max="20" value="' + (p.goalWater || g.water || 8) + '" /></label>' +
    '<p class="hint">' + t('waterHint') + '</p>' +
    '<button class="btn primary" id="gl-save">' + t('save') + '</button>' +
    '<h3 class="sec-title">' + t('bodyData') + '</h3>' +
    '<div class="row-2"><label class="field"><span>' + t('sex') + '</span><select id="gl-sex" class="select"><option value="male"' + (p.sex === 'female' ? '' : ' selected') + '>' + t('male') + '</option><option value="female"' + (p.sex === 'female' ? ' selected' : '') + '>' + t('female') + '</option></select></label>' +
    '<label class="field"><span>' + t('age') + '</span><input id="gl-age" type="number" inputmode="numeric" value="' + (p.age || '') + '" /></label></div>' +
    '<div class="row-2"><label class="field"><span>' + t('height') + '</span><input id="gl-height" type="number" inputmode="numeric" value="' + (p.heightCm || '') + '" /></label>' +
    '<label class="field"><span>' + t('weight') + '</span><input id="gl-weight" type="number" inputmode="numeric" value="' + (p.weightKg || '') + '" /></label></div>' +
    '<label class="field"><span>' + t('activity') + '</span><select id="gl-activity" class="select">' +
    ['low', 'light', 'medium', 'high'].map((a) => '<option value="' + a + '"' + ((p.activity || 'light') === a ? ' selected' : '') + '>' + t(a) + '</option>').join('') + '</select></label>' +
    '<button class="btn ghost" id="gl-suggest">' + t('suggest') + '</button>';
  $('#gl-suggest').addEventListener('click', () => {
    const age = Number($('#gl-age').value), h = Number($('#gl-height').value), w = Number($('#gl-weight').value);
    if (!age || !h || !w) return toast(t('calcMissing'));
    const bmr = 10 * w + 6.25 * h - 5 * age + ($('#gl-sex').value === 'female' ? -161 : 5);
    const kcal = Math.round(bmr * (ACT[$('#gl-activity').value] || 1.375) / 10) * 10;
    $('#gl-kcal').value = kcal;
    $('#gl-water').value = Math.min(16, Math.max(6, Math.round(w * 35 / 250)));
    const sh = $('.sheet'); if (sh) sh.scrollTop = 0;
    toast(t('suggested') + ': ' + fmt(kcal) + ' ' + t('kcal'));
  });
  $('#gl-save').addEventListener('click', async () => {
    const body = {
      sex: $('#gl-sex').value, activity: $('#gl-activity').value,
      age: $('#gl-age').value || null, heightCm: $('#gl-height').value || null, weightKg: $('#gl-weight').value || null,
      goalKcal: $('#gl-kcal').value || null, goalWater: $('#gl-water').value || null,
    };
    try {
      const out = await api('/profile', { method: 'PATCH', body });
      S.profile = out.profile; S.goals = out.goals;
      closeSheet(); await loadDay(); toast(t('goalSaved'));
    } catch (e) { toast(errText(e)); }
  });
  openSheet();
}

/* -------------------------------------------------------------- settings */
function renderSettings() {
  const p = activeProfile();
  const g = profileGoals();
  $('#set-user').textContent = S.me.username + (p ? ' • ' + p.name : '');
  const kcalBtn = $('#set-kcal'), waterBtn = $('#set-water');
  if (kcalBtn) kcalBtn.textContent = fmt(g.kcal) + ' ' + t('kcal');
  if (waterBtn) waterBtn.textContent = (g.water || 8) + ' ' + t('cupUnit');
  $('#set-vision').textContent = S.visionReady ? t('visionReady') : t('visionMissing');
  api('/version').then((v) => {
    const st = v.storage === 'postgres' ? (S.lang === 'ar' ? 'Neon (سحابي)' : 'Neon (cloud)') : (S.lang === 'ar' ? 'محلي' : 'local');
    const el2 = $('#set-storage'); if (el2) el2.textContent = st + ' • ' + (v.vision || '—');
  }).catch(() => {});
  $('#about-ver').textContent = S.version || 'v1.6';
  $('#ver-badge').textContent = S.version || 'v1.6';
  api('/quota').then((q) => {
    const parts = (q.providers || []).map((p) => p.name + ' ' + p.used + '/' + p.cap);
    $('#set-quota').textContent = (q.used + ' / ' + q.limit) + (parts.length ? ' (' + parts.join('، ') + ')' : '');
  }).catch(() => {});
}

/* ---------------------------------------------------------------- sheets */
function openSheet() { $('#sheet').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; }

/* ------------------------------------------------------------- assistant */
function renderChat() {
  const box = $('#chat');
  if (!S.chat.length) S.chat.push({ role: 'model', content: t('assistantIntro'), intro: true });
  box.innerHTML = '';
  S.chat.forEach((m) => box.appendChild(el('div', 'msg ' + (m.role === 'user' ? 'user' : 'bot'), escapeHtml(m.content))));
  window.scrollTo(0, document.body.scrollHeight);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function sendChat() {
  const input = $('#chat-text');
  const text = input.value.trim(); if (!text) return;
  input.value = '';
  S.chat.push({ role: 'user', content: text });
  renderChat();
  const typing = el('div', 'msg bot typing', '…'); $('#chat').appendChild(typing);
  try {
    const out = await api('/assistant', { method: 'POST', body: { messages: S.chat.filter((m) => !m.intro).map((m) => ({ role: m.role, content: m.content })), lang: S.lang } });
    typing.remove();
    S.chat.push({ role: 'model', content: out.reply || '—' });
  } catch (e) {
    typing.remove();
    S.chat.push({ role: 'model', content: e.code === 'quota_daily' ? t('limitReached') : errText(e) });
  }
  renderChat();
}

/* --------------------------------------------------------------- capture */
let pendingImage = '';
function openCapture() {
  pendingImage = '';
  $('#cap-img').hidden = true; $('#cap-empty').hidden = false;
  $('#cap-img').src = ''; $('#btn-analyze').disabled = true;
  $('#capture').hidden = false; $('#app').hidden = true; $('#results').hidden = true;
  api('/quota').then((q) => {
    $('#cap-quota').textContent = q.limit ? t('todayUsage') + ': ' + q.used + ' / ' + q.limit : '';
  }).catch(() => {});
}
function closeCapture() { $('#capture').hidden = true; showTab('home'); }

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1024;
        let { width, height } = img;
        if (Math.max(width, height) > max) { const k = max / Math.max(width, height); width = Math.round(width * k); height = Math.round(height * k); }
        const cv = document.createElement('canvas'); cv.width = width; cv.height = height;
        cv.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(cv.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function onPickFile(ev) {
  const file = ev.target.files && ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  try {
    pendingImage = await compressImage(file);
    $('#cap-img').src = pendingImage; $('#cap-img').hidden = false; $('#cap-empty').hidden = true;
    $('#btn-analyze').disabled = false;
  } catch (e) { toast(t('serverError')); }
}

async function runAnalysis() {
  if (!pendingImage) return toast(t('needPhoto'));
  const btn = $('#btn-analyze');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> ' + t('analyze');
  try {
    const out = await api('/analyze', { method: 'POST', body: { image: pendingImage } });
    S.res = { dish: out.dish, items: out.items, mealType: guessMealType(), date: todayStr() };
    $('#capture').hidden = true;
    renderResults();
    $('#results').hidden = false;
  } catch (e) {
    toast(e.code && T[S.lang][e.code] ? T[S.lang][e.code] : t('analysisFailed'));
  } finally {
    btn.disabled = false; btn.textContent = t('analyze');
  }
}

function guessMealType() {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}

/* --------------------------------------------------------------- results */
function itemTotals(it) {
  const out = {}; const g = Number(it.grams) || 0;
  Object.keys(it.per100 || {}).forEach((k) => { out[k] = Math.round(((Number(it.per100[k]) || 0) * g / 100) * 10) / 10; });
  return out;
}
function resTotals() {
  const keys = ['kcal', 'p', 'c', 'f', 'fib', 'sug', 'na', 'k', 'ca', 'fe'];
  const tot = {}; keys.forEach((k) => { tot[k] = 0; });
  (S.res.items || []).forEach((it) => { const tt = itemTotals(it); keys.forEach((k) => { tot[k] += Number(tt[k]) || 0; }); });
  keys.forEach((k) => { tot[k] = Math.round(tot[k] * 10) / 10; });
  return tot;
}

function renderResults() {
  const r = S.res; if (!r) return;
  $('#res-dish').setAttribute('dir', 'auto');
  $('#res-dish').textContent = (S.lang === 'ar' ? r.dish.ar : r.dish.en) || (r.dish.ar || r.dish.en) || '—';
  const conf = Math.round((r.dish.confidence || 0) * 100);
  $('#res-sub').textContent = conf ? (S.lang === 'ar' ? 'دقة التقدير ' : 'Confidence ') + conf + '%' : '';
  const tot = resTotals();
  $('#res-totals').innerHTML = '<div class="total-kcal"><b>' + fmt(tot.kcal) + '</b><span class="muted">' + t('kcal') + '</span></div>' +
    '<div class="macro-grid"><div class="macro-cell"><b>' + fmt(tot.p) + '</b><small>' + t('protein') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(tot.c) + '</b><small>' + t('carbs') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(tot.f) + '</b><small>' + t('fat') + '</small></div>' +
    '<div class="macro-cell"><b>' + fmt(tot.fib) + '</b><small>' + t('fiber') + '</small></div></div>';

  const box = $('#res-items'); box.innerHTML = '';
  r.items.forEach((it, idx) => {
    const row = el('div', 'item-row');
    const tt = itemTotals(it);
    row.innerHTML = '<div class="item-top"><div class="grow"><div class="title">' + (S.lang === 'ar' ? it.name : it.nameEn) + '</div>' +
      '<div class="sub">' + fmt(tt.kcal) + ' ' + t('kcalShort') + ' • ' + fmt(tt.p) + 'g ' + t('protein') + '</div></div>' +
      '<span class="pill' + sourceClass(it.source) + '">' + sourceLabel(it.source) + '</span>' +
      '<button class="del" data-rm="' + idx + '">✕</button></div>' +
      '<div class="item-grams"><input class="grams-input" type="number" inputmode="numeric" min="1" max="3000" value="' + it.grams + '" data-g="' + idx + '" /><span class="muted">g</span>' +
      '<input type="range" min="10" max="600" step="5" value="' + Math.min(600, it.grams) + '" data-r="' + idx + '" /></div>';
    box.appendChild(row);
  });
  $$('#res-items [data-g]').forEach((inp) => inp.addEventListener('input', () => {
    const i = Number(inp.dataset.g); const v = Math.max(1, Math.min(3000, Number(inp.value) || 1));
    S.res.items[i].grams = v; renderResults();
  }));
  $$('#res-items [data-r]').forEach((inp) => inp.addEventListener('input', () => {
    const i = Number(inp.dataset.r); S.res.items[i].grams = Number(inp.value) || 10; renderResults();
  }));
  $$('#res-items [data-rm]').forEach((b) => b.addEventListener('click', () => {
    S.res.items.splice(Number(b.dataset.rm), 1); renderResults();
  }));
  const mt = $('#res-mealtype'), dt = $('#res-date');
  mt.value = r.mealType;
  dt.value = r.date;
  mt.onchange = () => { if (S.res) S.res.mealType = mt.value; };
  dt.onchange = () => { if (S.res) S.res.date = dt.value; };
}

async function saveMeal() {
  const r = S.res; if (!r || !r.items.length) return toast(t('noItems'));
  const btn = $('#res-save'); btn.disabled = true;
  try {
    await api('/meals', {
      method: 'POST',
      body: {
        profileId: S.profile ? S.profile.id : null, date: $('#res-date').value || todayStr(), mealType: $('#res-mealtype').value,
        dishName: (S.lang === 'ar' ? r.dish.ar : r.dish.en) || '',
        items: r.items.map((it) => ({ foodId: it.foodId, name: it.name, nameEn: it.nameEn, grams: it.grams, per100: it.per100 })),
      },
    });
    toast(t('saved'));
    S.res = null;
    $('#results').hidden = true;
    showTab('home');
  } catch (e) { toast(errText(e)); }
  btn.disabled = false;
}

/* ----------------------------------------------------------- food search */
function openFoodSearch(onPick) {
  $('#sheet-title').textContent = t('searchFood');
  $('#sheet-body').innerHTML = '<input id="fs-q" placeholder="' + t('searchFood') + '…" style="padding:12px 14px;border:1.5px solid var(--line);border-radius:13px;background:var(--bg)" />' +
    '<div id="fs-list" class="list" style="margin-top:10px"></div>';
  const list = $('#fs-list');
  const render = (foods) => {
    list.innerHTML = foods.length ? '' : '<div class="empty">' + t('noResults') + '</div>';
    foods.forEach((f) => {
      const b = el('button', 'row');
      b.innerHTML = '<div class="grow" style="text-align:start"><div class="title" dir="auto">' + (S.lang === 'ar' ? f.ar : f.en) + '</div>' +
        '<div class="sub">' + fmt(f.per100.kcal) + ' ' + t('kcalShort') + ' / 100g</div></div><span class="pill">' + t('add') + '</span>';
      b.addEventListener('click', () => { closeSheet(); onPick(f); });
      list.appendChild(b);
    });
  };
  const load = async (q) => {
    try {
      const out = await api('/foods?q=' + encodeURIComponent(q || '') + '&limit=25');
      render(out.foods || []);
      if (out.products && out.products.length) {
        list.appendChild(el('h3', 'sec-title', t('branded')));
        out.products.forEach((f) => {
          const b = el('button', 'row');
          b.innerHTML = '<div class="grow" style="text-align:start"><div class="title" dir="auto">' + escapeHtml(f.ar || f.en) + '</div>' +
            '<div class="sub" dir="auto">' + (f.brand ? escapeHtml(f.brand) + ' • ' : '') + fmt(f.per100.kcal) + ' ' + t('kcalShort') + ' / 100g</div></div><span class="pill off">' + t('product') + '</span>';
          b.addEventListener('click', () => { closeSheet(); addProductToResults(f); });
          list.appendChild(b);
        });
      }
    } catch (e) { render([]); }
  };
  let timer;
  $('#fs-q').addEventListener('input', (e) => { clearTimeout(timer); timer = setTimeout(() => load(e.target.value), 220); });
  load('');
  openSheet();
}

function openBarcodeSheet() {
  $('#sheet-title').textContent = t('barcodeTitle');
  $('#sheet-body').innerHTML =
    '<p class="hint">' + t('barcodeHint') + '</p>' +
    '<input id="bc-code" inputmode="numeric" placeholder="' + t('barcodePlaceholder') + '" style="padding:12px 14px;border:1.5px solid var(--line);border-radius:13px;background:var(--bg);direction:ltr" />' +
    '<button class="btn primary" id="bc-go">' + t('lookup') + '</button>' +
    ('BarcodeDetector' in window ? '<label class="btn ghost" for="bc-photo">' + t('scanNow') + '<input id="bc-photo" type="file" accept="image/*" capture="environment" hidden /></label>' : '');
  $('#bc-go').addEventListener('click', () => lookupBarcode($('#bc-code').value));
  const ph = $('#bc-photo');
  if (ph) ph.addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      const img = new Image(); img.src = dataUrl;
      await new Promise((r) => { img.onload = r; img.onerror = r; });
      const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      const codes = await det.detect(img);
      if (codes && codes.length) { $('#bc-code').value = codes[0].rawValue; lookupBarcode(codes[0].rawValue); }
      else toast(t('productNotFound'));
    } catch (e) { toast(t('offUnavailable')); }
  });
  openSheet();
}

async function lookupBarcode(code) {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length < 8) return toast(t('badBarcode'));
  const btn = $('#bc-go'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>'; }
  try {
    const out = await api('/barcode/' + clean);
    closeSheet();
    addProductToResults(out.item);
  } catch (e) {
    toast(e.code && T[S.lang][e.code] ? T[S.lang][e.code] : t('productNotFound'));
  }
  if (btn) { btn.disabled = false; btn.textContent = t('lookup'); }
}

function addProductToResults(f) {
  const grams = 100;
  const item = {
    foodId: null, barcode: f.barcode || null, name: f.ar || f.en, nameEn: f.en || f.ar,
    grams, source: 'off', confidence: 1, per100: f.per100, totals: itemTotals({ per100: f.per100, grams }),
  };
  if (!S.res) S.res = { dish: { ar: f.ar, en: f.en, confidence: 0 }, items: [], mealType: guessMealType(), date: todayStr() };
  S.res.items.push(item);
  $('#capture').hidden = true;
  renderResults();
  $('#results').hidden = false;
}

function addFoodToResults(f) {
  const item = {
    foodId: f.id, name: f.ar, nameEn: f.en, grams: 100, source: 'db', confidence: 1,
    per100: f.per100, totals: itemTotals({ per100: f.per100, grams: 100 }),
  };
  if (!S.res) S.res = { dish: { ar: '', en: '', confidence: 0 }, items: [], mealType: guessMealType(), date: todayStr() };
  S.res.items.push(item);
  $('#capture').hidden = true;
  renderResults();
  $('#results').hidden = false;
}

/* ------------------------------------------------------------------ boot */
async function refreshMe() {
  const me = await api('/me');
  S.me = me.user; S.profile = me.profile || null; S.goals = me.goals || {};
  S.version = me.version; S.visionReady = me.visionReady;
  $('#ver-badge').textContent = S.version || 'v1.6';
  $('#about-ver').textContent = S.version || 'v1.6';
}

async function boot(alreadyAuthed) {
  applyChrome();
  if (!S.token) { showAuth(); return; }
  try {
    await refreshMe();
    showTab('home');
  } catch (e) {
    if (!alreadyAuthed) { showAuth(); return; }
    toast(errText(e));
  }
}

/* --------------------------------------------------------------- wiring */
document.addEventListener('DOMContentLoaded', () => {
  applyChrome();
  $$('[data-authtab]').forEach((b) => b.addEventListener('click', () => {
    const kind = b.dataset.authtab;
    $$('[data-authtab]').forEach((x) => x.classList.toggle('active', x === b));
    $('#form-login').hidden = kind !== 'login';
    $('#form-register').hidden = kind !== 'register';
  }));
  $('#form-login').addEventListener('submit', (e) => { e.preventDefault(); doAuth('login'); });
  $('#form-register').addEventListener('submit', (e) => { e.preventDefault(); doAuth('register'); });
  $('#lang-toggle').addEventListener('click', () => {
    S.lang = S.lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('coach.lang', S.lang);
    applyChrome(); S.chat = []; if (!$('#tab-home').hidden) renderHome(); if (!$('#tab-settings').hidden) renderSettings(); renderChat();
  });
  $$('.tab-btn').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  $('#theme-toggle').addEventListener('click', () => {
    S.theme = S.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('coach.theme', S.theme);
    applyChrome(); if (S.dayData) renderHome();
  });
  $('#set-lang').addEventListener('click', () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('coach.lang', S.lang); applyChrome(); renderSettings(); });
  $('#set-theme').addEventListener('click', () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('coach.theme', S.theme); applyChrome(); renderSettings(); });
  $('#btn-logout').addEventListener('click', async () => { try { await api('/auth/logout', { method: 'POST' }); } catch (e) {} signOut(); });
  ['#li-user', '#re-user'].forEach((sel) => {
    const inp = $(sel);
    if (!inp) return;
    const lower = () => {
      const v = inp.value; const low = v.toLowerCase();
      if (v === low) return;
      const pos = inp.selectionStart;
      inp.value = low;
      try { inp.setSelectionRange(pos, pos); } catch (e) {}
    };
    inp.addEventListener('input', lower);
    inp.addEventListener('blur', lower);
  });
  ['#set-kcal', '#set-water', '#water-goal-edit'].forEach((sel) => {
    const b = $(sel); if (b) b.addEventListener('click', openGoalsSheet);
  });
  $('#btn-capture').addEventListener('click', openCapture);
  $('#cap-close').addEventListener('click', closeCapture);
  $('#file-camera').addEventListener('change', onPickFile);
  $('#file-gallery').addEventListener('change', onPickFile);
  $('#btn-analyze').addEventListener('click', runAnalysis);
  $('#btn-barcode').addEventListener('click', openBarcodeSheet);
  $('#res-back').addEventListener('click', () => { $('#results').hidden = true; openCapture(); });
  $('#res-save').addEventListener('click', saveMeal);
  $('#res-add-item').addEventListener('click', () => openFoodSearch(addFoodToResults));
  $('#btn-manual').addEventListener('click', () => openFoodSearch(addFoodToResults));
  $('#btn-assistant-short').addEventListener('click', () => showTab('assistant'));
  $('#chat-send').addEventListener('click', sendChat);
  $('#chat-text').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
  $('#log-date').addEventListener('change', (e) => { S.logDate = e.target.value; loadLog(); });
  $('#log-prev').addEventListener('click', () => shiftLog(-1));
  $('#log-next').addEventListener('click', () => shiftLog(1));
  $('#water-dots').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-water]'); if (!b) return;
    try { await api('/water', { method: 'POST', body: { profileId: S.profile ? S.profile.id : null, date: S.date, cups: Number(b.dataset.water) } }); await loadDay(); } catch (err) { toast(errText(err)); }
  });
  $('#sheet').addEventListener('click', (e) => { if (e.target.dataset.close) closeSheet(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  boot();
});

function shiftLog(delta) {
  const d = new Date((S.logDate || todayStr()) + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  S.logDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  loadLog();
}

/* splash intro: hide when the 3s video ends, with a hard timeout as backup */
(function () {
  const intro = document.getElementById('intro');
  const v = document.getElementById('intro-video');
  if (!intro) return;
  let done = false;
  const hide = () => {
    if (done) return; done = true;
    intro.classList.add('hide');
    setTimeout(() => { try { intro.remove(); } catch (e) {} }, 420);
  };
  if (v) {
    v.addEventListener('ended', hide);
    v.addEventListener('error', hide);
    const p = v.play(); if (p && p.catch) p.catch(hide);
  }
  setTimeout(hide, 3400);
})();
