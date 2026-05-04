/**
 * AI Icerik Uretimi
 *
 * MEB kazanımlarından style-bazlı icerikler uretir ve
 * server/data/ai-content.json dosyasına kaydeder.
 *
 * Kullanım:
 *   node scripts/generate-content.js
 *   node scripts/generate-content.js --limit=40
 *
 * Env:
 *   OPENAI_API_KEY=...
 *   OPENAI_MODEL=gpt-4o-mini
 *   AI_DAILY_LIMIT=120
 *   AI_MONTHLY_USD_LIMIT=10
 *   AI_ESTIMATED_COST_PER_ITEM_USD=0.003
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const curriculumPath = join(__dirname, '..', 'server', 'data', 'meb-curriculum.json');
const outputDir = join(__dirname, '..', 'server', 'data');
const outputPath = join(outputDir, 'ai-content.json');

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const API_KEY = process.env.OPENAI_API_KEY || '';
const LIMIT = Number((process.argv.find((a) => a.startsWith('--limit=')) || '').split('=')[1] || '0');
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || '120');
const MONTHLY_USD_LIMIT = Number(process.env.AI_MONTHLY_USD_LIMIT || '10');
const ESTIMATED_COST_PER_ITEM_USD = Number(process.env.AI_ESTIMATED_COST_PER_ITEM_USD || '0.003');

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
  return ALLOWED_SUBJECTS.has(normalizeSubject(baslik));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function toMonthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function templateDiagram(ders) {
  const subject = normalizeSubject(ders);
  const templates = {
    fizik: {
      nodes: [
        { id: 'n1', label: 'Fiziksel Olgu', color: '#7c3aed', x: 15, y: 50 },
        { id: 'n2', label: 'Formul', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Deney', color: '#3b82f6', x: 42, y: 78 },
        { id: 'n4', label: 'Sonuc', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Teknoloji', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'tanimlar' },
        { from: 'n1', to: 'n3', label: 'dogrular' },
        { from: 'n2', to: 'n4', label: 'hesaplar' },
        { from: 'n3', to: 'n4', label: 'gosterir' },
        { from: 'n4', to: 'n5', label: 'kullanilir' },
      ],
    },
    biyoloji: {
      nodes: [
        { id: 'n1', label: 'Canli Yapi', color: '#10b981', x: 15, y: 50 },
        { id: 'n2', label: 'Islev', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Ornek', color: '#3b82f6', x: 42, y: 78 },
        { id: 'n4', label: 'Katki', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Ekosistem', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'belirler' },
        { from: 'n1', to: 'n3', label: 'icerir' },
        { from: 'n2', to: 'n4', label: 'saglar' },
        { from: 'n3', to: 'n4', label: 'destekler' },
        { from: 'n4', to: 'n5', label: 'etkiler' },
      ],
    },
    kimya: {
      nodes: [
        { id: 'n1', label: 'Madde', color: '#ef4444', x: 15, y: 50 },
        { id: 'n2', label: 'Ozellik', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Tepkime', color: '#7c3aed', x: 42, y: 78 },
        { id: 'n4', label: 'Urun', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Uygulama', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'tasir' },
        { from: 'n1', to: 'n3', label: 'girer' },
        { from: 'n2', to: 'n4', label: 'belirler' },
        { from: 'n3', to: 'n4', label: 'verir' },
        { from: 'n4', to: 'n5', label: 'kullanilir' },
      ],
    },
    matematik: {
      nodes: [
        { id: 'n1', label: 'Tanim', color: '#7c3aed', x: 15, y: 50 },
        { id: 'n2', label: 'Ozellik', color: '#3b82f6', x: 42, y: 22 },
        { id: 'n3', label: 'Formul', color: '#ef4444', x: 42, y: 78 },
        { id: 'n4', label: 'Cozum', color: '#10b981', x: 68, y: 50 },
        { id: 'n5', label: 'Problem', color: '#f59e0b', x: 88, y: 50 },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'cikarir' },
        { from: 'n1', to: 'n3', label: 'verir' },
        { from: 'n2', to: 'n4', label: 'kolaylastirir' },
        { from: 'n3', to: 'n4', label: 'hesaplar' },
        { from: 'n4', to: 'n5', label: 'cozer' },
      ],
    },
  };
  return templates[subject] || templates.fizik;
}

function templateActivity(kazanimText) {
  return {
    steps: [
      { id: 1, instruction: `Kazanimi dikkatli oku: "${kazanimText.slice(0, 80)}..."`, type: 'observe', hint: 'Anahtar kelimelerin altini ciz.' },
      { id: 2, instruction: 'Bu kavrami kendi cumlelerin ile tanimlayin.', type: 'write', hint: 'Sozluk yerine kendi anlayisini kullan.' },
      { id: 3, instruction: 'Konuyla ilgili gunluk hayattan somut bir ornek verin.', type: 'observe', hint: 'Bu kavrami nerede goruyorsun?' },
      { id: 4, instruction: 'Bu kazanimla ilgili bir ornek problem olusturun ve cozun.', type: 'calculate', hint: 'Basit sayilarla basla, adim adim coz.' },
      { id: 5, instruction: 'Konuyu 2 dakika icinde kendi kendinize sesli aciklayin.', type: 'practice', hint: 'Anlatamadigin kisim henuz tam ogrenil-memis demektir.' },
    ],
  };
}

function templateContent(kazanimText, ders) {
  return {
    visual: {
      title: 'Gorsel Ogrenme Plani',
      description: `Kazanim: ${kazanimText} Bu kazanimi kavram haritasi, tablo ve diagramlarla adim adim calis.`,
      extra: 'Ana kavramlari renk kodu ile grupla ve neden-sonuc oklariyla iliski kur.',
      diagram: templateDiagram(ders),
    },
    auditory: {
      title: 'Isitsel Ogrenme Plani',
      description: `Kazanim: ${kazanimText} Bu kazanimi kisa sesli ozet, soru-cevap ve tekrar kaydi ile pekistir.`,
      extra: 'Konuyu 2-3 dakikalik sesli bloklara bol, her blok sonunda kendi cumlenle ozetle.',
    },
    kinesthetic: {
      title: 'Dokunsal Ogrenme Plani',
      description: `Kazanim: ${kazanimText} Bu kazanimi mini uygulamalar, alistirma setleri ve geri bildirim dongusu ile ogren.`,
      extra: '15-20 dakikalik pratik seti coz, hata tiplerini siniflandirip tekrar et.',
      activity: templateActivity(kazanimText),
    },
  };
}

async function generateWithOpenAI(context) {
  const schemaExample = {
    visual: {
      title: '...', description: '...', extra: '...',
      diagram: {
        nodes: [{ id: 'n1', label: '...', color: '#7c3aed', x: 15, y: 50 }, { id: 'n2', label: '...', color: '#3b82f6', x: 50, y: 25 }],
        edges: [{ from: 'n1', to: 'n2', label: '...' }],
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
    '- diagram.nodes: 4-6 dugum, x ve y 0-100 araliginda koordinat, color gecerli hex renk',
    '- diagram.edges: dugumler arasi baglanti, her baglantida farkli Turkce etiket',
    '- activity.steps: 4-5 adim, type enum: observe/write/calculate/practice/compare',
    `Ders: ${context.ders}`,
    `Unite: ${context.unite}`,
    `Kazanim: ${context.kazanim}`,
  ].join('\n');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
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
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }

  if (!parsed?.visual || !parsed?.auditory || !parsed?.kinesthetic) {
    throw new Error('Model yaniti beklenen JSON formatinda degil');
  }

  return parsed;
}

function loadExistingOutput() {
  if (!existsSync(outputPath)) {
    return {
      generatedAt: null,
      provider: API_KEY ? 'openai' : 'template',
      model: API_KEY ? MODEL : 'template-v1',
      totalKazanim: 0,
      stats: {
        byDate: {},
        byMonth: {},
      },
      items: {},
    };
  }

  try {
    const raw = readFileSync(outputPath, 'utf-8');
    const json = JSON.parse(raw);
    if (!json.items || typeof json.items !== 'object') {
      return {
        generatedAt: null,
        provider: API_KEY ? 'openai' : 'template',
        model: API_KEY ? MODEL : 'template-v1',
        totalKazanim: 0,
        stats: {
          byDate: {},
          byMonth: {},
        },
        items: {},
      };
    }
    if (!json.stats || typeof json.stats !== 'object') {
      json.stats = { byDate: {}, byMonth: {} };
    }
    if (!json.stats.byDate || typeof json.stats.byDate !== 'object') {
      json.stats.byDate = {};
    }
    if (!json.stats.byMonth || typeof json.stats.byMonth !== 'object') {
      json.stats.byMonth = {};
    }
    return json;
  } catch {
    return {
      generatedAt: null,
      provider: API_KEY ? 'openai' : 'template',
      model: API_KEY ? MODEL : 'template-v1',
      totalKazanim: 0,
      stats: {
        byDate: {},
        byMonth: {},
      },
      items: {},
    };
  }
}

async function main() {
  const curriculumRaw = readFileSync(curriculumPath, 'utf-8');
  const curriculum = JSON.parse(curriculumRaw);

  const existing = loadExistingOutput();
  const items = existing.items || {};
  const stats = existing.stats || { byDate: {}, byMonth: {} };

  const targets = [];
  for (const sinif of curriculum.curriculum || []) {
    for (const ders of sinif.dersler || []) {
      if (!isAllowedSubject(ders.baslik)) continue;
      for (const unite of ders.uniteler || []) {
        for (const kazanim of unite.kazanimlar || []) {
          targets.push({
            sinifId: sinif.sinifId,
            sinifLabel: sinif.sinifLabel,
            ders: ders.baslik,
            unite: unite.baslik,
            kazanimId: kazanim.id,
            kazanim: kazanim.metin,
          });
        }
      }
    }
  }

  const pending = targets.filter((t) => !items[String(t.kazanimId)]);

  const todayKey = toDateKey();
  const monthKey = toMonthKey();
  const todayGenerated = Number(stats.byDate?.[todayKey]?.generated || 0);
  const monthGenerated = Number(stats.byMonth?.[monthKey]?.generated || 0);
  const monthEstimatedUsd = Number(stats.byMonth?.[monthKey]?.estimatedUsd || 0);

  const dailyRemaining = Math.max(0, DAILY_LIMIT - todayGenerated);
  const monthlyBudgetRemaining = Math.max(0, MONTHLY_USD_LIMIT - monthEstimatedUsd);
  const monthlyCountRemaining = Math.max(
    0,
    Math.floor(monthlyBudgetRemaining / Math.max(ESTIMATED_COST_PER_ITEM_USD, 0.000001))
  );

  let runList = pending;
  if (LIMIT > 0) runList = runList.slice(0, LIMIT);
  if (API_KEY) {
    runList = runList.slice(0, Math.min(dailyRemaining, monthlyCountRemaining));
  }

  console.log(`Toplam hedef kazanım: ${targets.length}`);
  console.log(`Onceden uretilmis: ${targets.length - pending.length}`);
  console.log(`Kalan kazanım: ${pending.length}`);
  console.log(`Bu calismada uretilecek: ${runList.length}`);
  console.log(`Saglayici: ${API_KEY ? 'OpenAI' : 'Template fallback'} (${API_KEY ? MODEL : 'template-v1'})`);
  if (API_KEY) {
    console.log(`Gunluk limit: ${DAILY_LIMIT} | Bugun uretilmis: ${todayGenerated} | Kalan: ${dailyRemaining}`);
    console.log(
      `Aylik butce (USD): ${MONTHLY_USD_LIMIT} | Tahmini harcama: ${round4(monthEstimatedUsd)} | Kalan: ${round4(monthlyBudgetRemaining)}`
    );
    console.log(`Tahmini birim maliyet (USD/ogretim): ${ESTIMATED_COST_PER_ITEM_USD}`);
    if (runList.length === 0 && pending.length > 0) {
      console.log('Uretim kotaya takildi: gunluk limit veya aylik butce dolu.');
    }
  }

  let successCount = 0;
  let errorCount = 0;
  for (let i = 0; i < runList.length; i += 1) {
    const t = runList[i];
    process.stdout.write(`[${i + 1}/${runList.length}] ${t.ders} | ${t.unite} | ${t.kazanimId}... `);

    let styles;
    try {
      if (API_KEY) {
        styles = await generateWithOpenAI(t);
      } else {
        styles = templateContent(t.kazanim, t.ders);
      }

      items[String(t.kazanimId)] = {
        kazanimId: t.kazanimId,
        kazanim: t.kazanim,
        sinifId: t.sinifId,
        sinifLabel: t.sinifLabel,
        ders: t.ders,
        unite: t.unite,
        styles,
      };
      successCount += 1;
      console.log('OK');
    } catch (err) {
      errorCount += 1;
      console.log(`HATA: ${err.message}`);
    }

    if (API_KEY) {
      // Rate limit riskini azaltmak icin kisa bekleme.
      await sleep(250);
    }
  }

  if (!stats.byDate[todayKey]) {
    stats.byDate[todayKey] = { generated: 0, estimatedUsd: 0 };
  }
  if (!stats.byMonth[monthKey]) {
    stats.byMonth[monthKey] = { generated: 0, estimatedUsd: 0 };
  }

  const runEstimatedUsd = round4(successCount * ESTIMATED_COST_PER_ITEM_USD);
  stats.byDate[todayKey].generated += successCount;
  stats.byDate[todayKey].estimatedUsd = round4(
    Number(stats.byDate[todayKey].estimatedUsd || 0) + runEstimatedUsd
  );
  stats.byMonth[monthKey].generated += successCount;
  stats.byMonth[monthKey].estimatedUsd = round4(
    Number(stats.byMonth[monthKey].estimatedUsd || 0) + runEstimatedUsd
  );

  mkdirSync(outputDir, { recursive: true });
  const output = {
    generatedAt: new Date().toISOString(),
    provider: API_KEY ? 'openai' : 'template',
    model: API_KEY ? MODEL : 'template-v1',
    subjectFilter: Array.from(ALLOWED_SUBJECTS),
    totalKazanim: Object.keys(items).length,
    stats,
    items,
  };

  writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`Basarili: ${successCount} | Hatali: ${errorCount}`);
  if (API_KEY) {
    console.log(`Bu calisma tahmini maliyet (USD): ${runEstimatedUsd}`);
    console.log(
      `Ay toplam tahmini maliyet (USD): ${round4(output.stats.byMonth[monthKey].estimatedUsd || 0)}`
    );
  }
  console.log(`\nKaydedildi: ${outputPath}`);
  console.log(`Toplam kayitli kazanım: ${output.totalKazanim}`);
}

main().catch((err) => {
  console.error('Icerik uretim hatasi:', err);
  process.exit(1);
});
