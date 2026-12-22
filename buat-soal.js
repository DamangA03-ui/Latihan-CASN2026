// Membuat 5 draf soal baru memakai GitHub Models (gratis, dibatasi kuota).
const fs = require('fs');
const AUTO = process.env.AUTO_PUBLISH === 'true';
const hari = new Date().toISOString().slice(0, 10);
const MODEL = process.env.MODEL || 'openai/gpt-4.1';
const FOKUS = {
  TWK: 'Nasionalisme, Integritas, Bela Negara, Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), Bahasa Indonesia termasuk memahami bacaan',
  TIU: 'Verbal (silogisme, penalaran induktif, analitis), Numerik (berhitung, deret angka, perbandingan kuantitatif, soal cerita), Figural berbasis simbol teks (serial, analogi, matriks)',
  TKP: 'Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Adaptasi terhadap Perkembangan TIK, Profesionalisme, Anti Radikalisme'
};
const sub = ['TWK', 'TIU', 'TKP'][Math.floor(Date.now() / 864e5) % 3];

const prompt = `Buat 5 soal latihan SKD CPNS subtes ${sub} yang ORISINAL (bukan salinan soal resmi), sesuai kisi-kisi umum SKD. Topik: ${FOKUS[sub]}. Campur tingkat Mudah, Sedang, Sulit.
Balas HANYA berupa JSON array tanpa teks lain. Setiap elemen berbentuk:
{"s":"${sub}","t":"<topik>","l":"Mudah|Sedang|Sulit","q":"<soal>","o":["<opsi 1>","<opsi 2>","<opsi 3>","<opsi 4>","<opsi 5>"],"a":<indeks jawaban benar 0-4>,"e":"<alasan singkat>","c":"<cara mengerjakan langkah demi langkah>"}
Khusus TKP, ganti "a" dengan "p": [lima angka skor 1-5 untuk tiap opsi, minimal satu opsi bernilai 5].
Syarat: bahasa Indonesia baku, tepat 5 opsi, hanya satu jawaban benar (TWK dan TIU), fakta harus akurat, dan hitungan harus Anda cek ulang sebelum menjawab.`;

function valid(x) {
  const ok = x && x.s === sub && ['Mudah', 'Sedang', 'Sulit'].includes(x.l) &&
    typeof x.q === 'string' && Array.isArray(x.o) && x.o.length === 5 &&
    typeof x.e === 'string' && typeof x.c === 'string' && typeof x.t === 'string';
  if (!ok) return false;
  if (sub === 'TKP') return Array.isArray(x.p) && x.p.length === 5 && x.p.every(v => Number.isInteger(v) && v >= 1 && v <= 5) && x.p.includes(5);
  return Number.isInteger(x.a) && x.a >= 0 && x.a <= 4;
}

(async () => {
  const r = await fetch('https://models.github.ai/inference/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ model: MODEL, temperature: 0.7, messages: [{ role: 'user', content: prompt }] })
  });
  if (!r.ok) { console.error(r.status, await r.text()); process.exit(1); }
  const data = await r.json();
  const txt = data.choices[0].message.content.replace(/```json|```/g, '').trim();
  const baru = JSON.parse(txt).filter(valid).map(x => ({ ...x, tgl: hari, ai: true }));
  if (!baru.length) { console.error('Tidak ada soal valid.'); process.exit(1); }
  const file = AUTO ? 'soal.json' : 'draf-soal.json';
  const lama = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, '[\n' + lama.concat(baru).map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(`${baru.length} soal ${sub} ditambahkan ke ${file}`);
})();
