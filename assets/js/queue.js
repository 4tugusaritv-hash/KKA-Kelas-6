/**
 * queue.js
 * Menyimpan jawaban murid sementara di perangkat (localStorage),
 * mengirim ulang otomatis saat internet kembali, serta menyediakan unduhan cadangan.
 */

const KKA_QUEUE = {
  ambilSemua() {
    try {
      return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.QUEUE) || '[]');
    } catch (e) {
      return [];
    }
  },

  simpanSemua(list) {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.QUEUE, JSON.stringify(list));
  },

  buatIdUnik(prefix = 'RESP') {
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `${prefix}-${Date.now()}-${rand}`;
  },

  /**
   * Mengirim data ke server; jika gagal/offline, otomatis masuk antrean perangkat
   */
  async kirimAtauAntre(dataRespons) {
    const item = {
      id_respons: dataRespons.id_respons || this.buatIdUnik('RESP'),
      waktu_lokal: new Date().toISOString(),
      ...dataRespons
    };

    try {
      const hasil = await KKA_API.post('respons.kirim', item);
      return { terkirim: true, hasil: hasil, item: item };
    } catch (err) {
      const antrean = this.ambilSemua();
      const sudahAda = antrean.some((a) => a.id_respons === item.id_respons);
      if (!sudahAda) {
        antrean.push(item);
        this.simpanSemua(antrean);
      }
      return { terkirim: false, error: err.message, item: item };
    }
  },

  /**
   * Mencoba mengirim ulang seluruh item yang tertahan di perangkat
   */
  async prosesAntreanTertahan() {
    const antrean = this.ambilSemua();
    if (antrean.length === 0) return { terkirim: 0, sisa: 0 };

    const sisa = [];
    let berhasil = 0;

    for (const item of antrean) {
      try {
        // Jeda acak singkat (100-500ms) untuk mengurangi tabrakan serentak
        await new Promise((r) => setTimeout(r, 100 + Math.random() * 400));
        await KKA_API.post('respons.kirim', item);
        berhasil++;
      } catch (e) {
        sisa.push(item);
      }
    }

    this.simpanSemua(sisa);
    return { terkirim: berhasil, sisa: sisa.length };
  },

  /**
   * Cadangan darurat: mengunduh seluruh jawaban di perangkat menjadi file teks/JSON
   */
  unduhCadangan() {
    const data = {
      sesi: KKA_SESSION.ambil(),
      antrean: this.ambilSemua(),
      waktu_unduh: new Date().toLocaleString('id-ID')
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadangan-jawaban-kka6-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
};

// Otomatis kirim ulang ketika browser mendeteksi koneksi internet kembali aktif
window.addEventListener('online', () => {
  KKA_QUEUE.prosesAntreanTertahan();
});
