/**
 * api.js
 * Pembungkus permintaan HTTP ke Google Apps Script menggunakan Content-Type: text/plain
 * agar tidak memicu preflight CORS di browser.
 */

const KKA_API = {
  async post(action, payload = {}, token = '') {
    const body = JSON.stringify({
      action: action,
      payload: payload,
      token: token || localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GURU_TOKEN) || ''
    });

    const response = await fetch(APP_CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: body
    });

    if (!response.ok) {
      throw new Error(`Gagal menghubungi server (HTTP ${response.status}).`);
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || 'Terjadi kesalahan pada server.');
    }

    return result.data;
  },

  async cekKoneksi() {
    const res = await fetch(APP_CONFIG.API_URL);
    return res.json();
  }
};
