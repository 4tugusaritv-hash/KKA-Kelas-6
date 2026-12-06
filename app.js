// === PUSAT PENGATURAN PORTAL KKA KELAS 6 ===
const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxqDgIsBlaQ-g_qIPu_qIDmR9C5mns_j9f4OJecrVlukqYd0XLiR9RY0DC4jQAcgtGSeQ/exec",
  LOGO_SEKOLAH: "logo-sekolah.png",
  LOGO_KKA: "logo-kka.png",
  PEMDA: "PEMERINTAH KABUPATEN LAMPUNG BARAT",
  DINAS: "DINAS PENDIDIKAN DAN KEBUDAYAAN",
  NAMA_SEKOLAH: "SD NEGERI 4 TUGUSARI",
  KECAMATAN: "KEC. SUMBERJAYA KAB. LAMPUNG BARAT",
  ALAMAT_SEKOLAH: "Alamat: Jl. RM Soeharyo S., Tugusari, Kec. Sumberjaya, Kab. Lampung Barat, Kode Pos 34870",
  NAMA_MAPEL: "KKA Kelas 6"
};

// Render Header Resmi Sekolah & Navigasi Otomatis di Setiap Halaman
function initHalaman(opsi = {}) {
  const mode = sessionStorage.getItem("kka_mode") || "bebas";
  const nama = sessionStorage.getItem("kka_nama") || "Tamu";

  const headerHTML = `
    <header class="topbar">
      <div class="kop-sekolah">
        <img src="${CONFIG.LOGO_SEKOLAH}" alt="Logo SD Negeri 4 Tugusari" class="logo-img" onerror="this.style.display='none'">
        <div class="kop-teks">
          <div class="kop-instansi">${CONFIG.PEMDA} • ${CONFIG.DINAS}</div>
          <div class="kop-nama-sd">${CONFIG.NAMA_SEKOLAH}</div>
          <div class="kop-alamat">${CONFIG.KECAMATAN} — ${CONFIG.ALAMAT_SEKOLAH}</div>
        </div>
        <img src="${CONFIG.LOGO_KKA}" alt="Logo KKA" class="logo-img" onerror="this.style.display='none'">
      </div>

      <div class="nav-bar">
        <div class="halaman-aktif">
          <h1>${opsi.judul || CONFIG.NAMA_MAPEL}</h1>
        </div>
        <div class="nav-actions">
          ${!opsi.isIndex ? `
            <span class="badge-mode ${mode === 'bebas' ? 'bebas' : ''}">
              ${mode === 'murid' ? 'Murid: ' + nama : 'Mode Belajar Bebas'}
            </span>
          ` : ''}
          ${opsi.homeBab ? `<a href="${opsi.homeBab}" class="btn btn-bab">Home Bab</a>` : ''}
          ${!opsi.isIndex ? `<a href="index.html" class="btn btn-home">Home Utama</a>` : ''}
        </div>
      </div>
    </header>
  `;
  document.body.insertAdjacentHTML("afterbegin", headerHTML);
}

// Fungsi Kirim Nilai (LKPD, Latihan PG, Ulangan Harian)
async function simpanNilai(bab, pertemuan, jenis, skor) {
  const mode = sessionStorage.getItem("kka_mode") || "bebas";
  const nama = sessionStorage.getItem("kka_nama") || "";

  if (mode !== "murid" || !nama) {
    alert(`Skor Anda: ${skor}\n\n(Mode Belajar Bebas: Nilai hanya tampil di layar dan tidak masuk ke rekap kelas.)`);
    return;
  }

  try {
    const res = await fetch(CONFIG.SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "simpan_nilai",
        nama: nama,
        bab: bab,
        pertemuan: pertemuan,
        jenis: jenis,
        skor: skor
      })
    });
    const data = await res.json();
    if (data.ok) {
      alert(`Hebat ${nama}! Skor ${skor} (${jenis} ${bab} ${pertemuan}) berhasil disimpan ke rekap nilai guru.`);
    } else {
      alert(`Skor Anda: ${skor}.\nCatatan: ${data.error || "Nilai tidak tersimpan karena kelas sudah ditutup."}`);
    }
  } catch (err) {
    alert(`Skor Anda: ${skor}. Gagal terhubung ke database, periksa koneksi internet.`);
  }
}
