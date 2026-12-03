/**
 * session.js
 * Mengelola sesi identitas murid (Kelas + Kelompok/Panggilan)
 * serta tombol "Selesai" untuk membersihkan perangkat bersama (Chromebook).
 */

const KKA_SESSION = {
  ambil() {
    try {
      return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.SESSION) || 'null');
    } catch (e) {
      return null;
    }
  },

  simpan(dataSesi) {
    // dataSesi: { peran: 'murid'|'bebas', kelas, kelompok, panggilan, anggota: [] }
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.SESSION, JSON.stringify(dataSesi));
  },

  /**
   * Menghapus seluruh identitas, draf jawaban sementara, dan bintang dari Chromebook
   * agar siap dipakai oleh kelompok atau kelas berikutnya.
   */
  selesaiDanBersihkan() {
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.SESSION);
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.STARS);

    // Hapus semua draf isian sementara
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith(APP_CONFIG.STORAGE_KEYS.DRAFT_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  }
};
