# RIFT INTELLIGENCE

Bilik draft peribadi untuk ranked preparation League of Legends. Masukkan pick sendiri, bandingkan komposisi dan tengok bagaimana item mengubah skill champion kau.

## Buka di Windows

1. Klik dua kali **Launch RIFT.cmd** dalam folder projek. Browser buka [bilik draft lokal](http://127.0.0.1:5173/).
2. Untuk PC baru, pasang Node.js 22.18+ dengan npm. Launcher pasang dependency pada kali pertama. Internet diperlukan untuk pemasangan itu. [Muat turun Node.js](https://nodejs.org/en/download)
3. Biarkan terminal launcher terbuka sepanjang sesi. Tekan **Ctrl+C** dalam terminal untuk berhenti. Klik launcher yang sama untuk buka semula. Kalau server RIFT dah berjalan, launcher guna URL yang sama.

Server terikat pada loopback. Kalau aplikasi lain sedang guna port 5173, launcher akan tunjuk ralat. LocalStorage ikut browser dan origin. Gunakan alamat serta port yang sama untuk sambung profil.

## Cuba satu draft

1. Kekalkan role **Mid**. Cari **TF** dan klik **Twisted Fate**. Klik slot Mid musuh, cari **Zed** dan pilih ikon dia.
2. Buka **Matchup** untuk tengok risiko kalau Gold Card dah terpakai masa Zed masuk. Buka **Build & rune** untuk semak pilihan pertahanan.
3. Klik satu item dalam urutan pembelian. Pilih alternatif dan buka **Banding stat & kiraan skill**. Tukar MR target atau haste asal. Kedua-dua item diuji pada andaian yang sama.
4. Buka **Champion pool** untuk ubah mastery. Klik slot berisi untuk ganti pick, atau tekan **Swap posisi** dan pilih slot tujuan. Bintang pada potret simpan favorit.

## Patch dan offline

**16.23.1** ialah dataset asal untuk simulasi dengan formula dan pilihan shop yang dah disemak. **16.24.1** mengandungi roster dan data statik lebih baru. Tukar di **Data & sumber → Dataset simulasi**. Kedua-dua snapshot ada 173 champion dan aset lokal. Selepas dependency dipasang, kedua-duanya boleh digunakan tanpa internet.

Semakan Data Dragon berjalan di belakang. Keluaran baru disimpan dalam IndexedDB selepas semua bahagiannya lulus semakan. Sambungan gagal menghasilkan amaran. Ikon keluaran yang lebih baru daripada snapshot tempatan bergantung pada CDN atau cache HTTP browser. Versi live serantau belum disahkan.

## Fungsi

- Draft 5 lawan 5, ban, alias, role filter pilihan, favorit, pilihan terbaru, ganti, buang dan swap.
- Dua belas kategori berwajaran, archetype, damage profile, ancaman, synergy dan pelan untuk kedua-dua team.
- Pick advisor ikut role dalam pool, mastery, lane lawan, kawan dan playstyle. Faktor tanpa data dikeluarkan daripada pengiraan.
- Untuk enam profil terperinci, tab **Build & rune** terus pilih urutan beli, rune dan summoner spells bila champion kau dipilih. Sebab pilihan mengambil kira lane, ancaman musuh dan bantuan kawan. Cadangan berubah apabila pick bertukar, termasuk semasa draft belum penuh.
- Sehingga tiga keutamaan playstyle bagi setiap champion. TF bermula dengan Damage, Movement Speed dan Health.
- LocalStorage simpan draft, pool, mastery, pilihan terbaru dan keutamaan. Browser yang menyekat storage masih boleh guna sesi semasa.

## Development

Jalankan dari folder projek dengan Node.js 22.18+ dan npm.

| Tujuan | Arahan |
|---|---|
| Pasang dependency daripada lockfile | `npm ci` |
| Buka server lokal | `npm run dev` |
| Jalankan ujian tanpa internet | `npm test` |
| Semak TypeScript dan hasilkan keluaran statik dalam dist | `npm run build` |
| Cuba hasil build lokal | `npm run preview` |

React dan React DOM ialah dependency runtime. Vite, TypeScript dan definisi jenis React digunakan untuk development. Skrip penyelenggaraan snapshot menggunakan Python 3 dan curl. Pengguna aplikasi hanya perlukan Node.js dan browser.

## Had dan pematuhan

Skor draft ialah heuristik kurasi. Angka damage memerlukan syarat yang dinyatakan pada paparan. Ujian item membandingkan satu pembelian daripada baseline stat yang sama. Senarai pengiraan, batas model dan keputusan ujian ada dalam [status projek](PROJECT_STATUS.md). Asal data dan had pengesahan ada dalam [rekod sumber](DATA_SOURCES.md).

Projek ini untuk simulasi manual, pendidikan dan theorycrafting. Profil kekal dalam browser. Tiada akaun, API key, panggilan model AI atau caj runtime. Notis undang-undang Riot ada pada setiap halaman.

Riot menetapkan pendaftaran dan audit produk melalui Developer Portal. Projek ini dibina dan diuji secara lokal. Pendaftaran, audit dan pengedaran awam masih belum dibuat. Semak polisi dan rekod perubahan produk sebelum menyediakan akses kepada pemain lain. [Polisi umum Riot](https://developer.riotgames.com/policies/general) · [Polisi League of Legends](https://developer.riotgames.com/docs/lol)

