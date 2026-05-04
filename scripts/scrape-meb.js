/**
 * MEB Müfredat Scraper
 * ogmmateryal.eba.gov.tr sitesinden tüm sınıf/ders/ünite/kazanım
 * verilerini çekip server/data/meb-curriculum.json dosyasına kaydeder.
 */

import { load } from 'cheerio';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = 'https://ogmmateryal.eba.gov.tr';
const OUT_DIR = join(__dirname, '..', 'server', 'data');
const OUT_FILE = join(OUT_DIR, 'meb-curriculum.json');

// Bilinen sınıf ID'leri (soru-bankasi-kazanim sayfasından alındı)
const SINIF_IDS = [
  { id: 6, label: '9. Sınıf' },
  { id: 7, label: '10. Sınıf' },
  { id: 8, label: '11. Sınıf' },
  { id: 9, label: '12. Sınıf' },
];

async function fetchHtml(url) {
  const resp = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120',
      Accept: 'text/html,application/xhtml+xml',
    },
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
  return resp.text();
}

async function fetchJson(url) {
  const resp = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Accept: 'application/json',
    },
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
  return resp.json();
}

/** Sınıfa ait ders listesini API'den çek */
async function getDersler(sinifId) {
  const data = await fetchJson(`${BASE_URL}/api/soru-ders-listele/${sinifId}`);
  return data.filter((d) => d.goster !== false);
}

/** Bir ders sayfasındaki ünite+kazanım listesini parse et */
async function parseDersPage(urlKod, sinifId, dersId) {
  const url = `${BASE_URL}/soru-bankasi-kazanim/${urlKod}?s=${sinifId}&d=${dersId}&u=0&k=0`;
  const html = await fetchHtml(url);
  const $ = load(html);

  const uniteler = [];

  $('[id^="cbUnite-"]').each((_, el) => {
    const uniteId = el.attribs.id.replace('cbUnite-', '');
    const baslik = $(el).closest('label').text().trim();
    const li = $(el).closest('li.units-Select-item');

    const kazanimlar = [];
    li.find('[id^="cbKazanim-"]').each((_, kEl) => {
      const kazId = kEl.attribs.id.replace('cbKazanim-', '');
      const metin = $(kEl).closest('label').text().trim();
      if (metin) kazanimlar.push({ id: parseInt(kazId), metin });
    });

    if (baslik) uniteler.push({ id: parseInt(uniteId), baslik, kazanimlar });
  });

  return uniteler;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const curriculum = [];
  let totalKazanim = 0;

  for (const sinif of SINIF_IDS) {
    console.log(`\n=== ${sinif.label} (sinifId=${sinif.id}) ===`);

    let dersler;
    try {
      dersler = await getDersler(sinif.id);
    } catch (e) {
      console.error(`  Ders listesi alınamadı: ${e.message}`);
      continue;
    }

    const sinifData = { sinifId: sinif.id, sinifLabel: sinif.label, dersler: [] };

    for (const ders of dersler) {
      process.stdout.write(`  ${ders.baslik}... `);
      try {
        const uniteler = await parseDersPage(ders.urlKod, sinif.id, ders.id);
        const kCount = uniteler.reduce((s, u) => s + u.kazanimlar.length, 0);
        totalKazanim += kCount;
        console.log(`${uniteler.length} ünite, ${kCount} kazanım`);

        sinifData.dersler.push({
          id: ders.id,
          baslik: ders.baslik,
          kod: ders.kod,
          urlKod: ders.urlKod,
          ikon: ders.ikon,
          uniteler,
        });
      } catch (e) {
        console.error(`HATA: ${e.message}`);
      }

      // Sunucuyu yormamak için bekle
      await sleep(400);
    }

    curriculum.push(sinifData);
  }

  const output = {
    fetchedAt: new Date().toISOString(),
    totalKazanim,
    curriculum,
  };

  writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`\nKaydedildi: ${OUT_FILE}`);
  console.log(`Toplam kazanım: ${totalKazanim}`);
}

main().catch((e) => {
  console.error('Scraper hatası:', e);
  process.exit(1);
});
