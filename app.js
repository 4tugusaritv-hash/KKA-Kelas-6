// === PUSAT PENGATURAN PORTAL KKA KELAS 6 ===
const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxqDgIsBlaQ-g_qIPu_qIDmR9C5mns_j9f4OJecrVlukqYd0XLiR9RY0DC4jQAcgtGSeQ/exec",
  LOGO_SEKOLAH: "logo-sekolah.png",
  LOGO_KKA: "logo-kka.png",
  NAMA_SEKOLAH: "SD NEGERI 4 TUGUSARI",
  KECAMATAN: "KEC. SUMBERJAYA KAB. LAMPUNG BARAT",
  ALAMAT_SEKOLAH: "Alamat: Jl. RM Soeharyo S., Tugusari, Kec. Sumberjaya, Kab. Lampung Barat, Kode Pos 34870",
  NAMA_MAPEL: "Koding dan Kecerdasan Artifisial (KKA)",
  KELAS: "Kelas 6"
};

// Terapkan status Mode PID jika sebelumnya diaktifkan
if (localStorage.getItem("kka_pid_mode") === "1") {
  document.documentElement.classList.add("mode-pid");
}

function toggleModePID() {
  const aktif = document.documentElement.classList.toggle("mode-pid");
  localStorage.setItem("kka_pid_mode", aktif ? "1" : "0");
  const btn = document.getElementById("btn-toggle-pid");
  if (btn) {
    btn.classList.toggle("aktif", aktif);
    btn.textContent = aktif ? "Layar PID: ON" : "Layar PID";
  }
}

// Render Kop Sekolah, Bilah Navigasi Sticky, & Footer Otomatis
function initHalaman(opsi = {}) {
  const mode = sessionStorage.getItem("kka_mode") || "bebas";
  const nama = sessionStorage.getItem("kka_nama") || "Tamu";
  const pidAktif = document.documentElement.classList.contains("mode-pid");

  const headerHTML = `
    <header class="kop-wrapper">
      <div class="kop-sekolah">
        <img src="${CONFIG.LOGO_SEKOLAH}" alt="Logo SD Negeri 4 Tugusari" class="logo-img" onerror="this.style.display='none'">
        <div class="kop-teks">
          <div class="kop-nama-sd">${CONFIG.NAMA_SEKOLAH}</div>
          <div class="kop-alamat">${CONFIG.KECAMATAN} — ${CONFIG.ALAMAT_SEKOLAH}</div>
          <div class="kop-mapel-pill">${CONFIG.NAMA_MAPEL} • ${CONFIG.KELAS}</div>
        </div>
        <img src="${CONFIG.LOGO_KKA}" alt="Logo KKA" class="logo-img" onerror="this.style.display='none'">
      </div>
    </header>
    <nav class="nav-bar">
      <div class="nav-inner">
        <div class="halaman-aktif">
          <h1>${opsi.judul || `${CONFIG.NAMA_MAPEL} — ${CONFIG.KELAS}`}</h1>
        </div>
        <div class="nav-actions">
          ${!opsi.isIndex ? `
            <span class="badge-mode ${mode === 'bebas' ? 'bebas' : ''}">
              ${mode === 'murid' ? 'Murid: ' + nama : 'Mode Belajar Bebas'}
            </span>
          ` : ''}
          ${opsi.homeBab ? `<a href="${opsi.homeBab}" class="btn btn-bab">Home Bab</a>` : ''}
          ${!opsi.isIndex ? `<a href="index.html" class="btn btn-home">Home Utama</a>` : ''}
          <button type="button" id="btn-toggle-pid" class="btn btn-pid ${pidAktif ? 'aktif' : ''}" onclick="toggleModePID()" title="Perbesar tampilan untuk Papan Interaktif Digital">
            ${pidAktif ? 'Layar PID: ON' : 'Layar PID'}
          </button>
        </div>
      </div>
    </nav>
  `;
  document.body.insertAdjacentHTML("afterbegin", headerHTML);

  const footerHTML = `
    <footer class="site-footer">
      ${CONFIG.NAMA_SEKOLAH} • ${CONFIG.NAMA_MAPEL} (${CONFIG.KELAS})
    </footer>
  `;
  document.body.insertAdjacentHTML("beforeend", footerHTML);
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
