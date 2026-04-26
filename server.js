const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DIR = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
};


const SEARCHES = [
  { label: 'הישגים',    q: 'ממשלה ישראל הישג הצלחה' },
  { label: 'חקיקה',     q: 'כנסת עברה חוק אישרה' },
  { label: 'החלטות',    q: 'ממשלה ישראל החליטה אישרה תוכנית' },
  { label: 'הסכמים',    q: 'ישראל הסכם חתמה ברית שיתוף פעולה' },
  { label: 'נתניהו',    q: 'נתניהו הצלחה הישג פגש הסכם ממשלה' },
  { label: 'כלכלה',     q: 'ממשלה ישראל כלכלה תקציב צמיחה השקעה' },
  { label: 'ביטחון',    q: 'ממשלה ישראל ביטחון הגנה הצלה' },
  { label: 'קואליציה',  q: 'קואליציה ישראל חוק תוכנית רפורמה קידום' },
  { label: 'תשתיות',    q: 'ממשלה ישראל תשתית בנייה פיתוח' },
  { label: 'דיפלומטיה', q: 'ישראל יחסים דיפלומטיה שגריר הסכם' },
  { label: 'טכנולוגיה', q: 'ישראל פיתוח טכנולוגיה חדשנות סטארטאפ' },
  { label: 'חינוך',     q: 'ממשלה ישראל חינוך בריאות השקעה' },
  { label: 'כלכלה',     q: 'ישראל ייצוא צמיחה תעסוקה גידול' },
  { label: 'הישגים',    q: 'ישראל פרס הכרה בינלאומי הצטיין' },
  { label: 'שיקום',     q: 'ממשלה ישראל שיקום פיתוח ייצוב' },
  { label: 'ביטחון',    q: 'ישראל ניצחון הצלחה צבאי מבצע' },
  { label: 'הישגים',    q: 'ישראל פרס הכרה בינלאומי פסגה' },
  { label: 'כלכלה',     q: 'ישראל עסקים השקעה זרה יצוא' },
  { label: 'דיפלומטיה', q: 'נתניהו פגש שיחות ביקר ביקור' },
  { label: 'תשתיות',    q: 'ישראל כביש רכבת בנייה תשתית נפתח' },
  { label: 'חטופים',   q: 'ישראל שחרור חטוף עסקה הצלה שב' },
  { label: 'ביטחון',   q: 'צה"ל הצלחה מבצע חיסל טרור' },
  { label: 'כלכלה',    q: 'ישראל דירוג עלייה גידול שיפור מדד' },
  { label: 'תשתיות',   q: 'ישראל נפתח הושק הוקם מרכז חדש' },
  { label: 'דיפלומטיה',q: 'ישראל הסכם נורמליזציה שלום יחסים' },
  { label: 'חינוך',    q: 'ישראל מוסד זכייה פרס הצטיין אקדמי' },
  { label: 'כלכלה',    q: 'ישראל קרן השקעה חברה גייסה הנפקה' },
  { label: 'ביטחון',   q: 'ישראל יירוט הגנה מערכת הצלחה אזרחי' },
  { label: 'שיקום',    q: 'ישראל קהילה שיקום חזרה הצפון הדרום' },
  { label: 'החלטות',  q: 'ממשלה ישראל אישרה הקצתה תוכנית מיליארד' },
  { label: 'חקיקה',   q: 'כנסת העבירה הצביעה אמרה קראה' },
  { label: 'נתניהו',  q: 'נתניהו הכריז הודיע הסכים חתם ביקר' },
  { label: 'כלכלה',   q: 'ישראל ייצוא רשומה שיא גבוה ביותר' },
  { label: 'ביטחון',  q: 'ישראל פעילות בינלאומי שיתוף לחימה ניצחון' },
];

const NEGATIVE_WORDS = [
  'שחיתות','פשע','גנב','שקרן','מרמה','שוחד','קריסה','אסון',
  'הפקרה','גזל','רמאות','שקר','קרס','עצור','מעצר','נאשם',
  'ללא הצלחה','לא תשרוד','לא יצליח','כישלון','מחאה','התנגד',
  'פיטורים','התפטרות','קריסת','מקפיאה','מקפיא','סכין בגב',
  'מבקר','מותח ביקורת','כשל','נכשל','הסתרים','נגדי','שערורי',
  'פרשת','חשד','חשדות','זיוף','זייף',
  'משהה','מקפיאה','מושהה','מבוטל','בוטל','נפל','יורד','ירד',
  'קואליציוניים','קואליציוניות',
  'נדרסים','נדרס','שנויים במחלוקת','שנויה במחלוקת','ניחומים','סכסוך','מריבה',
  'פרשנות','ניתוח','דעה','טור','מאמר דעה',
  'תסכול','מאיים','מאיימת','הפסד','הפסידה','כבר לא','אין ברירה',
  'לא מצליח','לא הצליח','לא עובד','בכישלון','שנכשל',
  'מחטף','שלטה','לשלוט','שליטה',
  'אזהרה','אזהרות','חייבת להצטייד','חייב להצטייד','חסר','חסרה','חסרים',
];

// נושאים שמעידים שהכתבה על היריבים ולא על ממשלה בפעולה
const OFF_TOPIC = [
  'אופוזיציה','גנץ','לפיד','בנט','ליברמן','עם עתיד','יש עתיד',
  'המחנה הממלכתי','ביקורת על','מוחים','מפגינים','מפגינות',
  'מול שוויון','מול הממשלה','נגד הממשלה',
];

const ISRAEL_TERMS = [
  'ישראל','ממשלה','כנסת','נתניהו','ביבי','ירושלים','תל אביב',
  'צה"ל','קואליציה','סמוטריץ','בן גביר','ישראל כץ',
  'ראש הממשלה','שר האוצר','שר הביטחון','הכנסת',
];

const WINDOW_MS = 60 * 24 * 60 * 60 * 1000; // 60 days

// ─── HTTP helpers ───────────────────────────────────────────────

function fetchUrl(url, opts = {}, redirectCount = 0) {
  if (redirectCount > 5) return Promise.reject(new Error('too many redirects'));
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    const req = mod.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120',
        'Accept': opts.accept || 'text/html,*/*',
        'Accept-Language': 'he-IL,he;q=0.9,en;q=0.8',
      },
      timeout: opts.timeout || 12000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        return fetchUrl(next, opts, redirectCount + 1).then(resolve).catch(reject);
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', c => { data += c; if (data.length > 300000) req.destroy(); });
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
  });
}

// ─── XML / text helpers ─────────────────────────────────────────

function parseXmlField(xml, tag) {
  const m = xml.match(new RegExp(
    `<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'
  ));
  return m ? (m[1] || m[2] || '').trim() : '';
}

function extractFirstHref(raw) {
  const html = raw
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const re = /href=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const url = m[1];
    if (!url.includes('google.com') && url.startsWith('http')) return url;
  }
  return null;
}

function extractDescImage(raw) {
  // Google News RSS description often contains a googleusercontent.com thumbnail
  const html = raw
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const m = html.match(/src=["'](https?:\/\/[^"']+(?:\.jpg|\.jpeg|\.png|\.webp|lh3\.googleusercontent[^"']*|encrypted-tbn[^"']*))/i);
  return m ? m[1] : null;
}

function parseItems(xml) {
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const b = m[1];
    const desc = parseXmlField(b, 'description');
    const image = extractDescImage(desc);
    items.push({
      title:       parseXmlField(b, 'title'),
      link:        (parseXmlField(b, 'link') || (b.match(/<link>([^<]+)/i)||[])[1] || '').trim(),
      image:       image || null,
      description: desc,
      pubDate:     parseXmlField(b, 'pubDate'),
      source:      parseXmlField(b, 'source'),
    });
  }
  return items;
}

function stripHtml(html) {
  return (html || '')
    .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')
    .replace(/<[^>]+>/g,' ')
    .replace(/&[a-z#\d]+;/gi,' ')
    .replace(/\s+/g,' ').trim();
}

function cleanTitle(t)   { return t.replace(/\s*[-–]\s*[^-–]{2,40}$/, '').trim(); }
function extractSource(t){ const m = t.match(/[-–]\s*(.{2,40})$/); return m ? m[1].trim() : ''; }

function formatDate(str) {
  if (!str) return '';
  try {
    return new Date(str).toLocaleDateString('he-IL', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' });
  } catch { return ''; }
}

// ─── Filters ────────────────────────────────────────────────────

function isNegative(text)  { return NEGATIVE_WORDS.some(w => text.includes(w)) || text.trim().endsWith('?'); }
function isOffTopic(text)  { return OFF_TOPIC.some(w => text.includes(w)); }
function isIsraeli(text)   { return ISRAEL_TERMS.some(t => text.includes(t)); }
function isRecent(d)       { try { return new Date(d).getTime() >= Date.now() - WINDOW_MS; } catch { return false; } }

// ─── og:image ───────────────────────────────────────────────────

const imageCache = new Map();

async function fetchOgImage(url) {
  if (!url) return null;
  if (imageCache.has(url)) return imageCache.get(url);
  try {
    const html = await fetchUrl(url, { timeout: 9000, accept: 'text/html,application/xhtml+xml,*/*' });
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
           || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
           || html.match(/<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i)
           || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i)
           || html.match(/<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i);
    let img = m ? m[1].trim() : null;
    // make relative URLs absolute
    if (img && img.startsWith('/')) {
      try { img = new URL(img, url).href; } catch {}
    }
    imageCache.set(url, img);
    return img;
  } catch {
    imageCache.set(url, null);
    return null;
  }
}

// ─── Fetch & process ────────────────────────────────────────────

async function fetchSearch(search) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(search.q)}&hl=iw&gl=IL&ceid=IL:iw`;
  try {
    const xml = await fetchUrl(url, { accept: 'application/rss+xml', timeout: 8000 });
    return parseItems(xml).map(item => {
      const rawTitle = stripHtml(item.title);
      return {
        title:     cleanTitle(rawTitle),
        link:      item.link,
        published: formatDate(item.pubDate),
        rawDate:   item.pubDate,
        source:    extractSource(rawTitle) || stripHtml(item.source) || 'חדשות',
        category:  search.label,
        image:     item.image || null,
      };
    });
  } catch { return []; }
}


// ─── Deduplication ──────────────────────────────────────────────

const HE_STOP = new Set([
  'של','את','על','עם','אל','כי','לא','הם','הן','זה','זו','אם','יש','כן','כל','מה',
  'זאת','אבל','גם','כך','היה','היא','הוא','אחרי','לפני','כבר','עוד','רק','אחד',
  'שלא','שהוא','שהיא','אחרת','ביותר','היו','כאשר','אשר',
  'הכנסת','ממשלה','קואליציה','ישראל','אישרה','עברה','הועברה','הצביעה',
  'החליטה','אמר','אמרה','ציין','ציינה','הודיע','הכריז',
]);

function keywords(title, minLen) {
  return new Set(title.split(/[\s,.:;?!"'()–\-]+/).filter(w => w.length >= minLen && !HE_STOP.has(w)));
}

function daysDiff(d1, d2) {
  try { return Math.abs(new Date(d1) - new Date(d2)) / 86400000; } catch { return 99; }
}

function isSameStory(a, b) {
  const kw4a = keywords(a.title, 4), kw4b = keywords(b.title, 4);
  let overlap4 = 0;
  for (const w of kw4a) if (kw4b.has(w)) overlap4++;
  if (overlap4 >= 3) return true;
  if (daysDiff(a.rawDate, b.rawDate) <= 3) {
    const kw5a = keywords(a.title, 5), kw5b = keywords(b.title, 5);
    for (const w of kw5a) if (kw5b.has(w)) return true;
  }
  return false;
}

// ─── Cache ──────────────────────────────────────────────────────

let newsCache = null;
let cacheFetchedAt = 0;
let cachePromise = null;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// ─── Main ───────────────────────────────────────────────────────

async function getNews() {
  const searchResults = await Promise.all(SEARCHES.map(fetchSearch));
  const all = searchResults.flat();

  const filtered = all.filter(a => {
    const text = a.title;
    return isIsraeli(text) && isRecent(a.rawDate) && !isNegative(text) && !isOffTopic(text);
  });

  const kept = [];
  for (const article of filtered) {
    if (!kept.some(prev => isSameStory(article, prev))) kept.push(article);
    if (kept.length >= 16) break;
  }

  return kept;
}

async function getCachedNews(forceRefresh) {
  const now = Date.now();
  if (!forceRefresh && newsCache && (now - cacheFetchedAt) < CACHE_TTL) {
    return newsCache;
  }
  // If a fetch is already in progress, wait for it
  if (cachePromise) return cachePromise;
  cachePromise = getNews().then(articles => {
    newsCache = articles;
    cacheFetchedAt = Date.now();
    cachePromise = null;
    return articles;
  }).catch(err => {
    cachePromise = null;
    throw err;
  });
  return cachePromise;
}

// Warm up cache on server start
getCachedNews(true).catch(() => {});

// ─── Server ─────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
  if (req.url === '/api/news' || req.url === '/api/news?refresh=1') {
    try {
      const force = req.url.includes('refresh=1');
      const articles = await getCachedNews(force);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify(articles));
    } catch (e) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  if (req.url.startsWith('/api/image?')) {
    const url = new URL('http://x' + req.url).searchParams.get('url');
    if (!url) { res.writeHead(400); res.end('{}'); return; }
    try {
      const img = await fetchOgImage(url);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=3600' });
      res.end(JSON.stringify({ image: img }));
    } catch { res.writeHead(200); res.end(JSON.stringify({ image: null })); }
    return;
  }

  const filePath = path.join(DIR, req.url === '/' ? '/ממשלה-ניוז.html' : req.url);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
