/* admin-game.js - menambah tab "4. Kontrol Game" ke Admin.html
   Pasang SETELAH script utama admin:  <script src="admin-game.js"></script>  (sebelum </body>) */
(function () {
  const $g = id => document.getElementById(id);

  document.querySelector(".admin-tabs").insertAdjacentHTML("beforeend",
    `<button class="admin-tab" onclick="bukaTab('game', this)">4. Kontrol Game</button>`);

  $g("tab-panduan").insertAdjacentHTML("afterend", `
    <div id="tab-game" class="card" style="display:none;">
      <h3>Kontrol Game (Pemain Online)</h3>
      <p>Atur siapa yang boleh bermain dan seberapa banyak pemain bersamaan, supaya server tidak penuh atau error.</p>
      <p>Pemain aktif sekarang: <strong id="g-aktif">-</strong></p>
      <div class="table-wrap" style="padding:14px;">
        <div class="filter-row" style="align-items:center;">
          <label><input type="checkbox" id="g-buka"> <strong>Game dibuka</strong></label>
        </div>
        <div class="filter-row" style="align-items:center;">
          <label>Maks. pemain aktif bersamaan <input type="number" id="g-maks" min="1" max="100" class="input-nilai"></label>
          <label>Anggota per tim
            <select id="g-tim"><option>1</option><option>2</option><option>3</option></select></label>
          <label>Ruangan terbuka
            <select id="g-ruang"><option>1</option><option>2</option><option>3</option></select></label>
        </div>
        <div class="filter-row" style="align-items:center;">
          <label>Jam buka <input type="time" id="g-mulai"></label>
          <label>sampai <input type="time" id="g-selesai"></label>
        </div>
        <div class="filter-row" style="align-items:center;">
          <label>Game yang aktif (id, pisahkan koma) <input type="text" id="g-game" placeholder="b1p2" style="min-width:220px;"></label>
        </div>
        <button class="btn btn-success" id="g-simpan">Simpan Pengaturan Game</button>
        <button class="btn btn-home" id="g-muat">Muat Ulang</button>
      </div>
      <p style="margin-top:12px;font-size:.85rem;">Saran: mulai dari 10 pemain, naikkan bertahap bila lancar. Tombol darurat: hilangkan centang "Game dibuka" lalu simpan.</p>
    </div>`);

  const _bt = bukaTab;
  bukaTab = function (nama, el) {
    _bt(nama, el);
    $g("tab-game").style.display = nama === "game" ? "block" : "none";
    if (nama === "game") muatKontrolGame();
  };

  async function muatKontrolGame() {
    try {
      const res = await fetch(`${CONFIG.SCRIPT_URL}?action=game_kontrol_get&token=${encodeURIComponent(idTokenGuru)}`);
      const d = await res.json();
      if (!d.ok) { alert(d.error || "Gagal memuat pengaturan game."); return; }
      const k = d.kontrol;
      $g("g-buka").checked = k.buka === "ya";
      $g("g-maks").value = k.maksAktif; $g("g-tim").value = k.ukuranTim; $g("g-ruang").value = k.ruangBuka;
      $g("g-mulai").value = k.mulai; $g("g-selesai").value = k.selesai; $g("g-game").value = k.game;
      $g("g-aktif").textContent = d.aktif;
    } catch (e) { alert("Gagal terhubung ke server."); }
  }

  async function simpanKontrolGame() {
    const btn = $g("g-simpan"); btn.disabled = true; btn.textContent = "Menyimpan...";
    try {
      const res = await fetch(CONFIG.SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "game_kontrol_simpan", token: idTokenGuru,
          nilai: {
            buka: $g("g-buka").checked ? "ya" : "tidak", maksAktif: $g("g-maks").value, ukuranTim: $g("g-tim").value,
            ruangBuka: $g("g-ruang").value, mulai: $g("g-mulai").value, selesai: $g("g-selesai").value,
            game: $g("g-game").value.replace(/\s+/g, "")
          }
        })
      });
      const d = await res.json();
      alert(d.ok ? "Pengaturan game tersimpan." : (d.error || "Gagal menyimpan."));
    } catch (e) { alert("Gagal terhubung ke server."); }
    finally { btn.disabled = false; btn.textContent = "Simpan Pengaturan Game"; }
  }

  $g("g-simpan").onclick = simpanKontrolGame;
  $g("g-muat").onclick = muatKontrolGame;
})();
