/* admin-analisis.js - tab "Analisis TP & Refleksi" di Admin.html
   Pasang setelah script utama admin (dan setelah admin-game.js bila dipakai):
   <script src="admin-analisis.js"></script> */
(function () {
  const $a = id => document.getElementById(id);
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let A = null;

  document.querySelector(".admin-tabs").insertAdjacentHTML("beforeend",
    `<button class="admin-tab" onclick="bukaTab('analisis', this)">5. Analisis TP & Refleksi</button>`);
  const warna = { tuntas: "#d1fae5", belum: "#fee2e2", kosong: "#f1f5f9" };

  const wadah = document.createElement("div");
  wadah.id = "tab-analisis"; wadah.className = "card"; wadah.style.display = "none";
  wadah.innerHTML = `
    <h3>Analisis Ketuntasan TP per Murid & Refleksi Guru</h3>
    <p id="an-info">Memuat data...</p>
    <div class="filter-row">
      <select id="an-sem"><option value="0">Semua Semester</option><option value="1">Semester 1</option><option value="2">Semester 2</option></select>
      <select id="an-bab"><option value="0">Semua Bab</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Bab ${i + 1}</option>`).join("")}</select>
      <select id="an-urut"><option value="bab">Urut Bab</option><option value="rendah">TP terendah dulu</option></select>
      <button class="btn btn-home" id="an-muat">Muat Ulang</button>
      <button class="btn btn-outline" id="an-csv">Unduh CSV</button>
    </div>
    <div id="an-ringkas" class="grid-3" style="margin-bottom:14px;"></div>
    <h3>1. Ketuntasan per TP (kelas)</h3><div class="table-wrap" id="an-tp"></div>
    <h3 style="margin-top:18px;">2. Matriks Murid × TP</h3>
    <p style="margin-bottom:6px;"><span style="background:#d1fae5;padding:2px 8px;border-radius:5px;">tuntas</span> <span style="background:#fee2e2;padding:2px 8px;border-radius:5px;">belum tuntas</span> <span style="background:#f1f5f9;padding:2px 8px;border-radius:5px;">belum dikerjakan</span></p>
    <div class="table-wrap" id="an-matriks"></div>
    <h3 style="margin-top:18px;">3. Detail per Murid (untuk remedial)</h3>
    <div class="filter-row"><select id="an-murid"></select></div><div id="an-detail"></div>
    <h3 style="margin-top:18px;">4. Refleksi Guru</h3>
    <p>TP yang di bawah target ketuntasan klasikal ditampilkan di sini beserta dugaan penyebab dari pola nilai (hanya dugaan, perlu Anda cek di kelas). Tulis tindak lanjut Anda lalu simpan.</p>
    <div id="an-refleksi"></div>
    <button class="btn btn-success" id="an-simpan-rf">Simpan Refleksi</button>`;
  $a("tab-panduan").insertAdjacentElement("afterend", wadah);

  const _bt = bukaTab;
  bukaTab = function (nama, el) {
    _bt(nama, el);
    wadah.style.display = nama === "analisis" ? "block" : "none";
    if (nama === "analisis" && !A) muat();
  };

  async function muat() {
    $a("an-info").textContent = "Memuat data...";
    try {
      const r = await (await fetch(`${CONFIG.SCRIPT_URL}?action=get_analisis&token=${encodeURIComponent(idTokenGuru)}`)).json();
      if (!r.ok) { alert(r.error || "Gagal memuat analisis."); return; }
      A = r; $a("an-murid").innerHTML = A.siswa.map(s => `<option>${esc(s.nama)}</option>`).join("");
      gambar();
    } catch (e) { $a("an-info").textContent = "Gagal terhubung ke server."; }
  }

  const unitTampil = () => {
    const sem = +$a("an-sem").value, bab = +$a("an-bab").value;
    return A.units.filter(u => (!sem || (u.bab <= 6 ? 1 : 2) === sem) && (!bab || u.bab === bab));
  };
  const status = (u, s) => { const n = s.d[u.key] && s.d[u.key].n; return n === null || n === undefined ? "kosong" : n >= A.kkm ? "tuntas" : "belum"; };
  const rata = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

  function statUnit(u) {
    let tun = 0, bel = 0, kos = 0; const nil = [], jl = {};
    A.siswa.forEach(s => {
      const c = s.d[u.key], st = status(u, s);
      if (st === "tuntas") tun++; else if (st === "belum") bel++; else kos++;
      if (c && c.n !== null) nil.push(c.n);
      if (c) for (const j in c.j) (jl[j] = jl[j] || []).push(c.j[j]);
    });
    const jr = {}; for (const j in jl) jr[j] = rata(jl[j]);
    const total = A.siswa.length || 1;
    return { tun, bel, kos, rata: rata(nil), persen: Math.round(tun / total * 100), jr: jr, ada: nil.length > 0 };
  }

  function hipotesis(u, s) {
    const t = [], L = s.jr.LKPD, P = s.jr.Latihan, kos = s.kos / (A.siswa.length || 1);
    if (kos >= 0.25) t.push(`${Math.round(kos * 100)}% murid belum mengerjakan: periksa waktu, akses perangkat, atau petunjuk pengerjaan.`);
    if (L != null && P != null) {
      if (L - P >= 15) t.push("LKPD jauh lebih tinggi dari Latihan: murid mungkin baru paham saat dibimbing atau berkelompok dan belum mandiri. Pertimbangkan latihan bertahap.");
      else if (P - L >= 15) t.push("Latihan lebih tinggi dari LKPD: periksa kejelasan instruksi atau tingkat kesulitan LKPD.");
      else if (Math.max(L, P) < A.kkm) t.push("LKPD dan Latihan sama-sama rendah: konsep dasar mungkin perlu dijelaskan ulang dengan cara berbeda.");
    }
    if (s.jr.Game != null && s.jr.Game < A.kkm) t.push("Nilai game masih rendah: kemungkinan ada miskonsepsi, periksa jenis kesalahan yang sering muncul.");
    if (!t.length) t.push("Belum terlihat pola jelas. Cek murid yang belum tuntas satu per satu.");
    return t;
  }

  function gambar() {
    const us = unitTampil(), st = us.map(u => ({ u: u, s: statUnit(u) }));
    const perhatian = st.filter(x => x.s.ada && x.s.persen < A.target);
    const remedial = A.siswa.filter(s => us.filter(u => status(u, s) === "belum").length >= 3);
    $a("an-info").innerHTML = `KKM <b>${A.kkm}</b> • Target ketuntasan per TP <b>${A.target}%</b> • Nilai TP = rata-rata ${A.jenisTp.join(", ")} (Ulangan dinilai tersendiri). Ubah KKM dan target di tab <i>Pengaturan</i> (B7, B8); isi deskripsi TP di tab <i>Peta_TP</i>.`;
    $a("an-ringkas").innerHTML = [["Murid", A.siswa.length], ["TP di bawah target", perhatian.length], ["Murid dengan 3+ TP belum tuntas", remedial.length]]
      .map(x => `<div class="card" style="padding:12px;text-align:center;"><div style="font-size:1.6rem;font-weight:800;color:var(--primary-dark)">${x[1]}</div><div style="font-size:.85rem;color:var(--muted)">${x[0]}</div></div>`).join("");

    const urut = $a("an-urut").value === "rendah" ? st.slice().sort((a, b) => (a.s.ada ? a.s.persen : 999) - (b.s.ada ? b.s.persen : 999)) : st;
    $a("an-tp").innerHTML = `<table><thead><tr><th>Bab</th><th>TP</th><th>Rata kelas</th><th>% Tuntas</th><th>Belum tuntas</th><th>Belum dikerjakan</th><th>Status</th></tr></thead><tbody>${urut.map(x => {
      const bad = x.s.ada && x.s.persen < A.target;
      return `<tr><td>${x.u.bab}</td><td><b>${esc(x.u.kode)} (${esc(x.u.p)})</b><br><span style="font-size:.8rem;color:var(--muted)">${esc(x.u.tp || x.u.judul)}</span></td>
        <td>${x.s.rata === null ? "-" : x.s.rata.toFixed(1)}</td><td>${x.s.ada ? x.s.persen + "%" : "-"}</td><td>${x.s.bel}</td><td>${x.s.kos}</td>
        <td>${!x.s.ada ? "Belum ada data" : bad ? "🔴 Perlu perbaikan" : "🟢 Tercapai"}</td></tr>`; }).join("")}</tbody></table>`;

    $a("an-matriks").innerHTML = `<table><thead><tr><th>Murid</th>${us.map(u => `<th title="${esc(u.tp || u.judul)}">B${u.bab}-${esc(u.p)}</th>`).join("")}</tr></thead><tbody>${A.siswa.map(s =>
      `<tr><td><b>${esc(s.nama)}</b></td>${us.map(u => { const c = s.d[u.key], k = status(u, s); return `<td style="background:${warna[k]};text-align:center">${c && c.n !== null ? Math.round(c.n) : "·"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`;

    detail();

    $a("an-refleksi").innerHTML = st.filter(x => x.s.ada && (x.s.persen < A.target || A.refleksi[x.u.key])).map(x => `
      <div class="card" style="padding:14px;margin-bottom:10px;">
        <b>Bab ${x.u.bab} • ${esc(x.u.kode)} (${esc(x.u.p)})</b> — tuntas ${x.s.persen}% (target ${A.target}%)
        <ul style="margin:6px 0 8px 18px;font-size:.88rem;color:var(--muted)">${hipotesis(x.u, x.s).map(h => `<li>${esc(h)}</li>`).join("")}</ul>
        <textarea class="rf-input" data-key="${esc(x.u.key)}" rows="3" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;" placeholder="Apa yang sudah/kurang membantu di pertemuan ini? Apa yang akan saya ubah (cara menjelaskan, media, waktu, remedial)?">${esc(A.refleksi[x.u.key] || "")}</textarea>
      </div>`).join("") || `<p>Semua TP yang sudah berisi data mencapai target. 🎉</p>`;
  }

  function detail() {
    const s = A.siswa.find(x => x.nama === $a("an-murid").value); if (!s) { $a("an-detail").innerHTML = ""; return; }
    const us = unitTampil(), bel = us.filter(u => status(u, s) === "belum"), kos = us.filter(u => status(u, s) === "kosong");
    const li = (u, n) => `<li><b>Bab ${u.bab} ${esc(u.kode)} (${esc(u.p)})</b>${n != null ? ` — nilai ${Math.round(n)}` : ""}<br><span style="font-size:.82rem;color:var(--muted)">${esc(u.tp || u.judul)}</span></li>`;
    $a("an-detail").innerHTML = `<p><b>Belum tuntas (${bel.length}):</b></p><ul style="margin:0 0 8px 18px">${bel.map(u => li(u, s.d[u.key].n)).join("") || "<li>Tidak ada</li>"}</ul>
      <p><b>Belum dikerjakan (${kos.length}):</b></p><ul style="margin:0 0 8px 18px">${kos.map(u => li(u)).join("") || "<li>Tidak ada</li>"}</ul>`;
  }

  function csv() {
    const us = unitTampil(), q = v => `"${String(v).replace(/"/g, '""')}"`;
    const baris = [["Nama"].concat(us.map(u => `B${u.bab}-${u.p}`)).map(q).join(",")]
      .concat(A.siswa.map(s => [q(s.nama)].concat(us.map(u => { const n = s.d[u.key].n; return n === null ? "" : n; })).join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + baris.join("\n")], { type: "text/csv" }));
    a.download = "analisis-tp-kka-kelas6.csv"; a.click();
  }

  async function simpanRefleksi() {
    const daftar = [...document.querySelectorAll(".rf-input")].map(t => ({ key: t.dataset.key, catatan: t.value })).filter(x => x.catatan.trim() || A.refleksi[x.key]);
    if (!daftar.length) { alert("Belum ada catatan untuk disimpan."); return; }
    const btn = $a("an-simpan-rf"); btn.disabled = true;
    try {
      const r = await (await fetch(CONFIG.SCRIPT_URL, { method: "POST", body: JSON.stringify({ action: "simpan_refleksi", token: idTokenGuru, daftar: daftar }) })).json();
      if (r.ok) { daftar.forEach(x => A.refleksi[x.key] = x.catatan); alert("Refleksi tersimpan."); } else alert(r.error || "Gagal menyimpan.");
    } catch (e) { alert("Gagal terhubung ke server."); }
    finally { btn.disabled = false; }
  }

  ["an-sem", "an-bab", "an-urut"].forEach(id => $a(id).onchange = () => A && gambar());
  $a("an-murid").onchange = () => A && detail();
  $a("an-muat").onclick = muat; $a("an-csv").onclick = () => A && csv(); $a("an-simpan-rf").onclick = simpanRefleksi;
})();
