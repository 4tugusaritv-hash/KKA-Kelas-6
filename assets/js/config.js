/**
 * config.js
 * Pengaturan terpusat untuk menghubungkan GitHub Pages ke Google Apps Script.
 */

const APP_CONFIG = {
  // URL Web App Google Apps Script Anda
  API_URL: 'https://script.google.com/macros/s/AKfycbw7bGtSt47dKLZ08mdD4SzsSu7QMMSe9VTpJL9krBV2aveJ5-G75_YSg-cRqetNx0Q/exec',

  // Isi dengan OAuth Client ID dari Google Cloud Console untuk Login Guru
  GOOGLE_CLIENT_ID: 'ISI_CLIENT_ID_GOOGLE_ANDA.apps.googleusercontent.com',

  // Kunci penyimpanan lokal (localStorage) di browser perangkat
  STORAGE_KEYS: {
    SESSION: 'kka6_session_aktif',
    QUEUE: 'kka6_antrean_kirim',
    DRAFT_PREFIX: 'kka6_draft_',
    STARS: 'kka6_bintang_sesi',
    GURU_TOKEN: 'kka6_guru_token'
  }
};js/config.js
