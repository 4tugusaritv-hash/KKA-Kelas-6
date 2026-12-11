/* game-net.js - lapisan online untuk Bab1-p2-Pojokgame.html
   Pasang SETELAH script utama game:  <script src="game-net.js"></script>
   Kunci jawaban dan penilaian ada di Game.gs (server). File ini hanya tampilan + komunikasi. */
(function () {
  /* ====== SESUAIKAN DUA BARIS INI ====== */
  const CFG = { API_URL: (typeof CONFIG !== "undefined" ? CONFIG.SCRIPT_URL : ""), GAME_ID: "b1p2" };   // id game ini; URL diambil dari app.js
  const NAMA = () => sessionStorage.getItem("kka_nama") || "";
  const MURID = () => sessionStorage.getItem("kka_mode") === "murid" && !!NAMA() && !!CFG.API_URL;   // Room Bebas = latihan offline

  const KAR = [["bota", "Bota", 0], ["rubi", "Rubi", 160], ["lumi", "Lumi", 290], ["viola", "Viola", 70], ["oren", "Oren", 185], ["pinky", "Pinky", 130]];
  const NET = { kode: "", v: 0, ruang: 1, tamat: false, kar: "bota", deg: 0, sibuk: false, timer: 0, lewat: {}, st: null };

  const MATERI = {
    1: { j: "🔑 Kunci 1: Pola", k: ["Pola adalah susunan yang berubah atau berulang mengikuti aturan.", "Ada pola tetap (+2, +2, +2), pola bertingkat (+1, +2, +3), dan pola siklus (urutan yang diulang).", "Cara menemukan aturan: hitung selisih antar suku, atau cari bagian yang berulang."], q: "Pada deret 3, 5, 8, 12, selisihnya…", o: ["selalu 2", "2, 3, 4 (bertambah 1 tiap langkah)", "berulang dalam siklus"], b: 1 },
    2: { j: "🔑 Kunci 2: Abstraksi", k: ["Abstraksi berarti memilih informasi yang penting dan mengabaikan yang tidak perlu.", "Yang penting bergantung pada tujuan: jadwal dan cuaca hari ini menentukan isi tas.", "Barang untuk hari lain atau untuk hiburan boleh ditinggal."], q: "Saat menyiapkan tas, kita memakai…", o: ["semua barang di kamar", "hanya yang sesuai jadwal dan cuaca hari ini", "barang yang paling bagus"], b: 1 },
    3: { j: "🔑 Kunci 3: Algoritma & Bagan Alur", k: ["Algoritma adalah langkah-langkah berurutan untuk menyelesaikan tugas.", "Bagan alur memakai simbol: OVAL untuk awal dan akhir, KOTAK untuk tindakan.", "Urutan harus masuk akal: bahan disiapkan dulu, hasil dibuat belakangan."], q: "Simbol OVAL dipakai untuk…", o: ["langkah proses", "awal (MULAI) dan akhir (SELESAI)", "mengaduk"], b: 1 }
  };
  const HINT = {
    1: ["Hitung selisih antar angka, dan cari bagian yang berulang pada warna dan bentuk.", "Angka bertambah bertingkat, sedangkan warna dan bentuk berulang dalam siklus."],
    2: ["Baca Papan Jadwal dengan teliti: hanya yang sesuai hari ini dan cuaca yang dibawa.", "Barang untuk besok dan barang hiburan tidak perlu masuk tas."],
    3: ["Bagan alur diawali oval MULAI dan diakhiri oval SELESAI.", "Pikirkan: apa yang harus siap dulu sebelum air panas dituang?"]
  };

  /* ====== KOMUNIKASI ====== */
  async function api(aksi, d) {
    const r = await fetch(CFG.API_URL, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action: aksi, nama: NAMA(), game: CFG.GAME_ID, kode: NET.kode }, d || {}))
    });
    return r.json();
  }

  /* ====== TAMPILAN ====== */
  const st = document.createElement("style");
  st.textContent = ".kar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.kar .pilih{outline:4px solid #facc15}#net-hud{font-weight:800;font-size:.85rem;color:#0c4a6e}.opsi{display:block;width:100%;margin:6px 0;text-align:left}#net .kartu p{margin:8px 0}";
  document.head.appendChild(st);
  const net = document.createElement("div");
  net.id = "net"; net.className = "hasil show"; $("game").appendChild(net);
  $("misi-teks").insertAdjacentHTML("afterend", "<div id='net-hud'></div>");

  function lobi(pesan) {
    net.className = "hasil show";
    const simpan = localStorage.getItem("netKode_" + NAMA());   // per murid, agar tidak tertukar di perangkat bersama
    net.innerHTML = `<div class="kartu"><h3>🔬 Pilih Karakter</h3>
      <div class="kar">${KAR.map(k => `<button type="button" class="gbtn${k[0] === NET.kar ? " pilih" : ""}" data-k="${k[0]}">${k[1]}</button>`).join("")}</div>
      <div class="tombol"><button type="button" class="gbtn green" id="n-buat">▶ ${MURID() ? "Buat Tim Baru" : "Mulai Latihan (tidak masuk nilai)"}</button>
      ${simpan && MURID() ? `<button type="button" class="gbtn" id="n-lanjut">Lanjut tim ${simpan}</button>` : ""}</div>
      ${MURID() ? `<p>atau gabung dengan kode teman:<br><input id="n-kode" maxlength="6" size="8" style="font:800 1.2rem system-ui;text-transform:uppercase"> <button type="button" class="gbtn" id="n-gabung">Gabung</button></p>` : ""}
      <p id="n-pesan" style="color:#991b1b;font-weight:700">${pesan || ""}</p></div>`;
    net.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { NET.kar = b.dataset.k; NET.deg = KAR.find(k => k[0] === NET.kar)[2]; lobi(); });
    $("n-buat").onclick = () => masuk("");
    if ($("n-lanjut")) $("n-lanjut").onclick = () => masuk(simpan);
    if ($("n-gabung")) $("n-gabung").onclick = () => masuk($("n-kode").value.trim().toUpperCase());
    if ($("n-kode")) $("n-kode").addEventListener("keydown", e => e.stopPropagation());
  }

  function materi(n) {
    const m = MATERI[n], idx = [0, 1, 2].sort(() => Math.random() - .5);
    net.className = "hasil show";
    net.innerHTML = `<div class="kartu" style="text-align:left"><h3>${m.j}</h3>${m.k.map(x => `<p>📘 ${x}</p>`).join("")}
      <p><b>Cek dulu: ${m.q}</b></p>${idx.map(i => `<button type="button" class="gbtn opsi" data-i="${i}">${m.o[i]}</button>`).join("")}
      <p id="n-pesan" style="font-weight:700;color:#991b1b"></p></div>`;
    net.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
      if (+b.dataset.i === m.b) { NET.lewat[n] = true; net.className = "hasil"; muatLevel(n); }
      else $("n-pesan").textContent = "Belum tepat. Baca kartu di atas lalu coba lagi.";
    });
  }

  function akhir(s) {
    net.className = "hasil show";
    net.innerHTML = `<div class="kartu"><div class="bintang">🔑🔑🔑</div><h3>Kalian berhasil keluar!</h3>
      <p>Nilai tim: <b style="font-size:1.6rem">${s.nilai}</b></p><p>Yang tersimpan adalah percobaan terbaikmu.</p>
      <div class="tombol"><a class="gbtn green" style="text-decoration:none;display:inline-flex;align-items:center" href="Bab1.html">Ke Dashboard Bab 1</a></div></div>`;
  }

  /* ====== MASUK, SINKRON, POLLING ====== */
  async function masuk(kode) {
    if (!MURID()) { net.className = "hasil"; return; }   // Room Bebas: game lama berjalan lokal, tanpa nilai
    try {
      const r = await api("game_masuk", { karakter: NET.kar, kode: kode });
      if (!r.ok) return lobi(r.pesan);
      NET.kode = r.status.kode; window.ONLINE = true; window.simpanNilai = function () { };
      terapkan(r.status);
      if (r.status.tamat) { akhir(r.status); return; }   // tim ini sudah tamat
      poll(); muatLevel(r.status.ruang);
    } catch (e) { lobi("Tidak bisa terhubung. Periksa sinyal lalu coba lagi."); }
  }

  function terapkan(s) {
    NET.st = s; NET.v = s.v; NET.ruang = s.ruang; localStorage.setItem("netKode_" + NAMA(), s.kode);
    const sel = s.selesai || {};
    $("net-hud").innerHTML = `Kode tim: <b>${s.kode}</b> • ${s.anggota.map(a => String(a.nama).split(" ")[0]).join(", ")} • ${[1, 2, 3].map(i => sel[i] ? "🔑" : "⬜").join(" ")}`;
    sinkron(s);
    if (sel[level] && !selesai && !anim) tamat();
    if (s.tamat && !NET.tamat) { NET.tamat = true; clearTimeout(NET.timer); setTimeout(() => akhir(s), 2500); }
  }

  function sinkron(s) {
    if (level !== s.ruang || !benda.length) return;
    const saji = cari("saji");
    s.progres.forEach(id => {
      if (level === 1) {
        const m = cari(id);
        if (m && !m.isi) { const it = benda.find(b => b.ambil && b.kode === m.butuh); m.isi = true; m.labelSlot = it.nama; it.habis = true; if (bota.pegang === it) bota.pegang = null; }
      } else {
        const it = cari(id);
        if (it && !it.habis) { it.habis = true; if (bota.pegang === it) bota.pegang = null; (level === 2 ? saji.terkumpul : saji.terpasang).push(it); }
      }
    });
    segarkan();
  }

  function poll() {
    clearTimeout(NET.timer);
    NET.timer = setTimeout(async () => {
      if (!document.hidden && !NET.tamat) {
        try {
          const r = await api("game_status", { v: NET.v });
          if (r.ok && r.status) terapkan(r.status);
          else if (r.ditutup) bicara(r.pesan, "warn");
        } catch (e) { }
      }
      if (!NET.tamat) poll();
    }, 5000);
  }

  /* ====== AKSI KE SERVER ====== */
  async function kirim(h, t) {
    NET.sibuk = true;
    try {
      const r = await api("game_aksi", { item: level === 1 ? h.kode : h.id, target: t.id });
      if (!r.ok) { bicara(r.pesan || "Gagal terhubung, coba lagi.", "warn"); return; }
      if (!r.benar) { salah(r.pesan); return; }
      pakai(h, t, "pasang", () => {
        h.habis = true;
        if (level === 1) { t.isi = true; t.labelSlot = h.nama; }
        else if (level === 2) t.terkumpul.push(h); else t.terpasang.push(h);
        catat(`${level === 3 ? "PASANG" : level === 2 ? "MASUKKAN" : "LENGKAPI"} ${h.nama}`, r.pesan);
        terapkan(r.status);
      });
    } catch (e) { bicara("Sinyal terputus. Coba lagi.", "warn"); }
    finally { NET.sibuk = false; }
  }

  /* ====== PEMBUNGKUS FUNGSI GAME LAMA (kode lama tidak diubah) ====== */
  const _in = interaksi, _ml = muatLevel, _pt = petunjuk, _gb = gambarBota;

  interaksi = function (t) {
    if (!window.ONLINE) return _in(t);
    if (anim || selesai || NET.sibuk) return;
    const h = bota.pegang;
    if (t.ambil && !h && t.no) {   // pengecoh boleh diambil; yang menilai server saat dipasang
      sorot = null; bota.pegang = t; segarkan(); bicara(`Bota mengambil "${t.nama}". Bawa ke tempat yang sesuai!`, "ok"); return;
    }
    if (h && h !== t && !t.ambil && t.id !== "jadwal_kamar" && !t.isi) { sorot = null; kirim(h, t); return; }
    _in(t);
  };

  muatLevel = function (n) {
    if (!window.ONLINE) return _ml(n);
    if (n > 3) return;
    if (n > NET.ruang) { bicara("Ruangan ini masih terkunci. Selesaikan ruangan sebelumnya dulu!", "warn"); return; }
    if (!NET.lewat[n]) { materi(n); return; }
    _ml(n); if (NET.st) sinkron(NET.st);
  };

  petunjuk = async function () {
    if (!window.ONLINE || anim || selesai) return _pt();
    try {
      const r = await api("game_petunjuk"); if (!r.ok) return;
      if (r.tingkat >= 3) return _pt();
      bicara("Petunjuk " + r.tingkat + ": " + HINT[level][r.tingkat - 1] + " (petunjuk mengurangi nilai tim sedikit)");
    } catch (e) { bicara("Sinyal terputus. Coba lagi.", "warn"); }
  };

  gambarBota = function (t) { c.filter = NET.deg ? `hue-rotate(${NET.deg}deg)` : "none"; _gb(t); c.filter = "none"; };

  lobi();
})();
