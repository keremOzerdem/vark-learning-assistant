import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './db.js';
import { requireAuth, signToken } from './auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const __dirname = dirname(fileURLToPath(import.meta.url));
const curriculumPath = join(__dirname, 'data', 'meb-curriculum.json');
const aiContentPath = join(__dirname, 'data', 'ai-content.json');

app.use(cors());
app.use(express.json());

let curriculumCache = null;
let aiContentCache = null;

const ALLOWED_SUBJECTS = new Set(['fizik', 'kimya', 'biyoloji', 'matematik']);

function normalizeSubject(text) {
  return String(text)
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

function isAllowedSubject(baslik) {
  const normalized = normalizeSubject(baslik);
  return ALLOWED_SUBJECTS.has(normalized);
}

async function loadCurriculum() {
  if (curriculumCache) return curriculumCache;
  const raw = await readFile(curriculumPath, 'utf-8');
  curriculumCache = JSON.parse(raw);
  return curriculumCache;
}

async function loadAiContent() {
  if (aiContentCache) return aiContentCache;
  try {
    const raw = await readFile(aiContentPath, 'utf-8');
    aiContentCache = JSON.parse(raw);
    return aiContentCache;
  } catch {
    aiContentCache = null;
    return null;
  }
}

async function saveAiContent(data) {
  aiContentCache = data;
  await writeFile(aiContentPath, JSON.stringify(data, null, 2), 'utf-8');
}

function getCourseIcon(baslik) {
  if (/fizik/i.test(baslik)) return '⚡';
  if (/kimya/i.test(baslik)) return '🧪';
  if (/biyoloji/i.test(baslik)) return '🧬';
  if (/matematik/i.test(baslik)) return '📐';
  if (/tarih/i.test(baslik)) return '📜';
  if (/coğrafya|cografya/i.test(baslik)) return '🌍';
  if (/ingilizce/i.test(baslik)) return '🗣️';
  if (/edebiyat/i.test(baslik)) return '📚';
  return '🎓';
}

function normalizeSubjectName(text) {
  return String(text)
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

function buildTemplateDiagram(dersBaslik) {
  const subject = normalizeSubjectName(dersBaslik);
  const templates = {
    fizik: {
      nodes: [
        { id: 'n1', label: 'Fiziksel Olgu', color: '#7c3aed', x: 15, y: 50 },
        { id: 'n2', label: 'Formül', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Deney', color: '#3b82f6', x: 42, y: 78 },
        { id: 'n4', label: 'Sonuç', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Teknoloji', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'tanımlar' },
        { from: 'n1', to: 'n3', label: 'doğrular' },
        { from: 'n2', to: 'n4', label: 'hesaplar' },
        { from: 'n3', to: 'n4', label: 'gösterir' },
        { from: 'n4', to: 'n5', label: 'kullanılır' },
      ],
    },
    biyoloji: {
      nodes: [
        { id: 'n1', label: 'Canlı Yapı', color: '#10b981', x: 15, y: 50 },
        { id: 'n2', label: 'İşlev', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Örnek', color: '#3b82f6', x: 42, y: 78 },
        { id: 'n4', label: 'Katkı', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Ekosistem', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'belirler' },
        { from: 'n1', to: 'n3', label: 'içerir' },
        { from: 'n2', to: 'n4', label: 'sağlar' },
        { from: 'n3', to: 'n4', label: 'destekler' },
        { from: 'n4', to: 'n5', label: 'etkiler' },
      ],
    },
    kimya: {
      nodes: [
        { id: 'n1', label: 'Madde', color: '#ef4444', x: 15, y: 50 },
        { id: 'n2', label: 'Özellik', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Tepkime', color: '#7c3aed', x: 42, y: 78 },
        { id: 'n4', label: 'Ürün', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Uygulama', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'taşır' },
        { from: 'n1', to: 'n3', label: 'girer' },
        { from: 'n2', to: 'n4', label: 'belirler' },
        { from: 'n3', to: 'n4', label: 'verir' },
        { from: 'n4', to: 'n5', label: 'kullanılır' },
      ],
    },
    matematik: {
      nodes: [
        { id: 'n1', label: 'Tanım', color: '#7c3aed', x: 15, y: 50 },
        { id: 'n2', label: 'Özellik', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Formül', color: '#ef4444', x: 42, y: 78 },
        { id: 'n4', label: 'Çözüm', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Problem', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'çıkarır' },
        { from: 'n1', to: 'n3', label: 'verir' },
        { from: 'n2', to: 'n4', label: 'kolaylaştırır' },
        { from: 'n3', to: 'n4', label: 'hesaplar' },
        { from: 'n4', to: 'n5', label: 'çözer' },
      ],
    },
  };
  return templates[subject] || templates.fizik;
}

function buildTemplateActivity(kazanimMetni) {
  return {
    steps: [
      { id: 1, instruction: `Kazanımı dikkatli oku: "${kazanimMetni.slice(0, 80)}…"`, type: 'observe', hint: 'Anahtar kelimelerin altını çiz.' },
      { id: 2, instruction: 'Bu kavramı kendi cümlelerinizle tanımlayın.', type: 'write', hint: 'Sözlük yerine kendi anlayışını kullan.' },
      { id: 3, instruction: 'Konuyla ilgili günlük hayattan somut bir örnek verin.', type: 'observe', hint: 'Bu kavramı nerede görüyorsun?' },
      { id: 4, instruction: 'Bu kazanımla ilgili bir örnek problem oluşturun ve çözün.', type: 'calculate', hint: 'Basit sayılarla başla, adım adım çöz.' },
      { id: 5, instruction: 'Konuyu 2 dakika içinde kendi kendinize sesli açıklayın.', type: 'practice', hint: 'Anlatamadığın kısım henüz tam öğrenilmemiş demektir.' },
    ],
  };
}

async function generateContentWithOpenAI({ ders, unite, kazanim }) {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  if (!OPENAI_API_KEY) return null;

  const schemaExample = {
    visual: {
      title: '...', description: '...', extra: '...',
      diagram: {
        nodes: [
          { id: 'n1', label: '...', color: '#7c3aed', x: 12, y: 50 },
          { id: 'n2', label: '...', color: '#3b82f6', x: 40, y: 20 },
          { id: 'n3', label: '...', color: '#3b82f6', x: 40, y: 80 },
          { id: 'n4', label: '...', color: '#10b981', x: 68, y: 50 },
          { id: 'n5', label: '...', color: '#f59e0b', x: 88, y: 50 },
        ],
        edges: [
          { from: 'n1', to: 'n2', label: '...' },
          { from: 'n1', to: 'n3', label: '...' },
          { from: 'n2', to: 'n4', label: '...' },
          { from: 'n3', to: 'n4', label: '...' },
          { from: 'n4', to: 'n5', label: '...' },
        ],
      },
    },
    auditory: { title: '...', description: '...', extra: '...' },
    kinesthetic: {
      title: '...', description: '...', extra: '...',
      activity: {
        steps: [{ id: 1, instruction: '...', type: 'observe', hint: '...' }],
      },
    },
  };

  const prompt = [
    'Turkce egitim icerigi ureten bir asistansin.',
    'Asagidaki kazanima gore 3 ogrenme stili icin icerik uret. SADECE asagidaki JSON formatinda don, baska metin ekleme:',
    JSON.stringify(schemaExample),
    'Kurallar:',
    '- title: max 6 kelime',
    '- description: 1-2 cumle, kazanim metnini icersin',
    '- extra: 1 pratik tavsiye cumlesi',
    '- diagram.nodes: 5 dugum, node label max 12 karakter, x ve y 0-100 araliginda sabit koordinatlar kullan, color gecerli hex',
    '- diagram.nodes[0].label: kazanim metninden birinci anahtar kavram',
    '- diagram icin bu kazanima ozgu, farkli kavramlari kullan',
    '- diagram.edges: dugumler arasi baglanti, kisa Turkce fiil etiketi',
    '- activity.steps: 5 adim, bu kazanima ozgu adimlar, type: observe/write/calculate/practice/compare',
    `Ders: ${ders}`,
    `Unite: ${unite}`,
    `Kazanim: ${kazanim}`,
  ].join('\n');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.5,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You generate concise Turkish educational content as strict JSON.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const payload = await response.json();
  const text = payload?.choices?.[0]?.message?.content || '{}';
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = null; }
  if (!parsed?.visual || !parsed?.auditory || !parsed?.kinesthetic) return null;
  return parsed;
}

function buildStyleContent(kazanimMetni, style) {
  const defaults = {
    visual: {
      title: 'Görsel Öğrenme Planı',
      description: 'Bu kazanım için diyagram, kavram haritası ve adım adım görsel akış önerilir.',
      extra: 'Önce ana kavramları renk kodlayın, sonra neden-sonuç bağlantılarını şemalaştırın.',
    },
    auditory: {
      title: 'İşitsel Öğrenme Planı',
      description: 'Bu kazanım için kısa anlatım metni, soru-cevap tekrarları ve sesli özet önerilir.',
      extra: 'Konuyu 3 dakikalık bölümlemeyle sesli tekrar edin ve kendi ses kaydınızı dinleyin.',
    },
    kinesthetic: {
      title: 'Dokunsal Öğrenme Planı',
      description: 'Bu kazanım için mikro uygulama, adım adım alıştırma ve geri bildirim döngüsü önerilir.',
      extra: '20 dakikalık pratik seti çözün, her 5 soruda bir hataları sınıflandırın.',
    },
  };

  const intro = `Kazanım: ${kazanimMetni}`;
  return {
    title: defaults[style].title,
    description: `${intro} ${defaults[style].description}`,
    extra: defaults[style].extra,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Ad, e-posta ve şifre gerekli' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Şifre en az 6 karakter olmalı' });
  }

  const db = await getDb();
  const existing = db.data.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (existing) {
    return res.status(409).json({ message: 'Bu e-posta zaten kayıtlı' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: randomUUID(),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  db.data.users.push(user);
  await db.write();

  const token = signToken({ userId: user.id, email: user.email, name: user.name });
  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'E-posta ve şifre gerekli' });
  }

  const db = await getDb();
  const user = db.data.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user) {
    return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
  }

  const ok = await bcrypt.compare(String(password), user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
  }

  const token = signToken({ userId: user.id, email: user.email, name: user.name });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const user = db.data.users.find((u) => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
  }
  return res.json({ id: user.id, name: user.name, email: user.email });
});

app.post('/api/vark-results', requireAuth, async (req, res) => {
  const { profile } = req.body || {};
  if (!profile || !profile.name || !profile.varkScores || !profile.dominantStyle) {
    return res.status(400).json({ message: 'Geçersiz profil verisi' });
  }

  const db = await getDb();
  const result = {
    id: randomUUID(),
    userId: req.user.userId,
    profile,
    createdAt: new Date().toISOString(),
  };

  db.data.varkResults.push(result);
  await db.write();

  return res.status(201).json({ id: result.id });
});

app.get('/api/vark-results/latest', requireAuth, async (req, res) => {
  const db = await getDb();
  const items = db.data.varkResults
    .filter((r) => r.userId === req.user.userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  if (items.length === 0) {
    return res.json({ profile: null });
  }

  return res.json({ profile: items[0].profile, createdAt: items[0].createdAt });
});

app.get('/api/curriculum', requireAuth, async (req, res) => {
  const sinifId = Number(req.query.sinifId || 7);
  const data = await loadCurriculum();
  const sinif = data.curriculum.find((s) => s.sinifId === sinifId);

  if (!sinif) {
    return res.status(404).json({ message: 'Sınıf müfredatı bulunamadı' });
  }

  const courses = sinif.dersler.filter((ders) => isAllowedSubject(ders.baslik)).map((ders) => {
    const kazanimCount = ders.uniteler.reduce((sum, u) => sum + u.kazanimlar.length, 0);
    return {
      id: String(ders.id),
      name: ders.baslik,
      subject: ders.uniteler[0]?.baslik || 'Genel Konular',
      progress: 15,
      icon: getCourseIcon(ders.baslik),
      sinifId,
      urlKod: ders.urlKod,
      uniteCount: ders.uniteler.length,
      kazanimCount: kazanimCount,
    };
  });

  return res.json({ sinifId, sinifLabel: sinif.sinifLabel, courses });
});

app.get('/api/curriculum/:urlKod', requireAuth, async (req, res) => {
  const sinifId = Number(req.query.sinifId || 7);
  const { urlKod } = req.params;
  const data = await loadCurriculum();
  const sinif = data.curriculum.find((s) => s.sinifId === sinifId);

  if (!sinif) {
    return res.status(404).json({ message: 'Sınıf müfredatı bulunamadı' });
  }

  const ders = sinif.dersler.find((d) => d.urlKod === urlKod && isAllowedSubject(d.baslik));
  if (!ders) {
    return res.status(404).json({ message: 'Ders bulunamadı' });
  }

  return res.json({
    sinifId,
    sinifLabel: sinif.sinifLabel,
    course: {
      ...ders,
      sinifId,
    },
  });
});

app.get('/api/content/:kazanimId/:style', requireAuth, async (req, res) => {
  const { kazanimId, style } = req.params;
  if (!['visual', 'auditory', 'kinesthetic'].includes(style)) {
    return res.status(400).json({ message: 'Geçersiz öğrenme stili' });
  }

  const targetId = Number(kazanimId);
  const data = await loadCurriculum();
  let matched = null;

  for (const sinif of data.curriculum) {
    for (const ders of sinif.dersler) {
      for (const unite of ders.uniteler) {
        const kazanim = unite.kazanimlar.find((k) => k.id === targetId);
        if (kazanim) {
          matched = { sinif, ders, unite, kazanim };
          break;
        }
      }
      if (matched) break;
    }
    if (matched) break;
  }

  if (!matched) {
    return res.status(404).json({ message: 'Kazanım bulunamadı' });
  }

  const aiData = await loadAiContent();
  const generatedItem = aiData?.items?.[String(targetId)] || null;
  let generatedStyle = generatedItem?.styles?.[style] || null;

  // On-demand OpenAI generation: if no cached content and API key is available
  if (!generatedItem && process.env.OPENAI_API_KEY) {
    try {
      const fresh = await generateContentWithOpenAI({
        ders: matched.ders.baslik,
        unite: matched.unite.baslik,
        kazanim: matched.kazanim.metin,
      });
      if (fresh) {
        const base = aiData || {
          generatedAt: new Date().toISOString(),
          provider: 'openai',
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          items: {},
        };
        base.items[String(targetId)] = {
          kazanimId: targetId,
          kazanim: matched.kazanim.metin,
          sinifId: matched.sinif.sinifId,
          sinifLabel: matched.sinif.sinifLabel,
          ders: matched.ders.baslik,
          unite: matched.unite.baslik,
          styles: fresh,
        };
        await saveAiContent(base);
        generatedStyle = fresh[style] || null;
      }
    } catch (err) {
      console.error('[on-demand AI] failed for kazanim', targetId, err.message);
    }
  }

  const content = generatedStyle
    ? { title: generatedStyle.title, description: generatedStyle.description, extra: generatedStyle.extra }
    : buildStyleContent(matched.kazanim.metin, style);

  const diagram = style === 'visual'
    ? (generatedStyle?.diagram || buildTemplateDiagram(matched.ders.baslik, matched.kazanim.metin))
    : undefined;

  const activity = style === 'kinesthetic'
    ? (generatedStyle?.activity || buildTemplateActivity(matched.kazanim.metin))
    : undefined;

  return res.json({
    style,
    kazanimId: targetId,
    kazanim: matched.kazanim.metin,
    ders: matched.ders.baslik,
    unite: matched.unite.baslik,
    source: generatedStyle ? 'ai-generated' : 'fallback-template',
    content,
    diagram,
    activity,
  });
});

// Serve built React frontend in production
const distPath = join(__dirname, '..', 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/.*/, (_req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
  });
}

export default app;
