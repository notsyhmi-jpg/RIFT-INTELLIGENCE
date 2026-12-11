# Status Phase 1

**11 Disember 2026. Phase 1 siap untuk kegunaan lokal.** Draft manual hingga perbandingan build dan rune telah diuji dalam browser. Dua snapshot disertakan untuk membolehkan simulasi terperinci pada patch yang diaudit dan pemilihan roster terkini secara offline.

## Yang dah berfungsi

- Semua 173 champion dalam 16.23.1 dan 16.24.1 boleh dipilih. Dua team, 10 slot, ban, ganti, buang, swap, auto-advance, alias, role, favorit dan pilihan terbaru tersedia.
- Draft separa menghasilkan profil komposisi dan nota matchup. Dua belas kategori mengikut weight dalam brief, dengan interaksi frontline/DPS, dive/peel dan AoE. Verdict menunggu sekurang-kurangnya dua profil setiap team.
- Pool dan mastery boleh diedit mengikut role. Suggestion pick menyusun calon role termasuk champion luar pool kepada tiga tahap. Matchup dan synergy didahulukan. Mastery dan playstyle membezakan calon yang seri. Ban dan pick yang sudah diambil ditapis.
- Untuk enam champion utama pada 16.23.1, build advisor menyediakan urutan belian, pilihan alternatif, boots, sekatan kumpulan, rune page, shard, spells dan tugas teamfight yang berubah ikut draft. Support menyimpan ruang untuk quest item.
- TF bermula dengan Damage, Movement Speed dan Health. Setiap champion boleh simpan sifar hingga tiga pilihan. Pilihan mempengaruhi evaluasi, keystone, shard dan spells mengikut kit.
- Data statik lengkap disimpan sebagai satu release di IndexedDB selepas sync berjaya. Profil dan pilihan dataset menggunakan LocalStorage. Snapshot dan imej yang dibekalkan boleh digunakan semasa internet terputus.

## Liputan numerik pada 16.23.1

| Champion | Boleh diuji | Belum lengkap |
|---|---|---|
| Twisted Fate | Q, semua warna W, E proc, cooldown W, ketahanan, MS, Spellblade dan Energized bersyarat | Pendapatan passive dan DPS build AD penuh |
| Sett | Bonus Q ikut HP target, had Grit, Grit terisi, shield awal dan tengah/tepi W | Regen passive mengikut masa, timing tumbukan kanan dan collision R |
| Viktor | Q dan empowered auto, komponen AP pada shield, E sebelum/selepas evolve, R awal dan tick | Shield mutlak untuk semua level dan pergerakan storm |
| Jhin | Conversion AD, crit dan AS, MS crit sementara, bonus missing HP, peluru keempat, Q dan satu peluru R | DPS beberapa magazine termasuk sela reload |
| Miss Fortune | Q/bounce, W Attack Speed, satu wave dan channel penuh R, jangkaan auto 4 saat | Rotation Love Tap berbilang target dan channel terputus |
| Xayah | Damage satu hingga lima feather termasuk crit dan falloff, cooldown E dan jangkaan auto 4 saat | Laluan feather relatif kepada target, peluang kena dan feather melebihi lima |

Formula umum meliputi growth, HP, peratus peningkatan, haste, physical/magic mitigation, penetration peratus kemudian flat, effective HP, current/max/missing HP, crit expectation dan MS soft caps. Pecahan proc menggunakan andaian jelas. Ujian auto 4 saat guna satu target, hit pertama pada saat sifar, tanpa ability atau tambahan on-hit.

## Liputan asas dan had

Semua 173 champion dalam snapshot ada sekurang-kurangnya satu role kurasi dan damage profile. Label ini masih kasar untuk champion yang boleh tukar build. Sebelas champion tambahan ada contoh starter dan keystone apabila role sesuai. Selain enam profil terperinci, page rune penuh dan simulator kit belum dibina.

Nilai item membandingkan stat asas dan proc yang disenaraikan. Ia belum menyelesaikan optimisasi inventori global, semua interaksi pasif, timing recall, debuff bertindih atau campuran damage sebenar. Sesetengah slot akhir mungkin hanya tinggal satu calon selepas penapisan. Setiap slot mewarisi item siap sebelumnya, stat shard dan kesan rune yang dimodelkan. Pembelian alternatif disimpan untuk draft yang sama. Dua rune page boleh diuji dengan pembelian dan keadaan fight yang sama. Had khusus disenaraikan dalam rekod sumber.

Mekanik 16.24 belum diaudit untuk kalkulator ini. Draft asas boleh guna roster 16.24.1. Semua pengiraan kit dan build terperinci menggunakan snapshot lengkap 16.23.1. Sumber meta dengan patch, rank, populasi dan sampel belum diintegrasi. Draft score belum ditentukur dengan data keputusan game.

## Pengujian dan isu

Pada 11 Disember 2026, **98 ujian automatik lulus, 0 gagal, 0 dilangkau**. TypeScript dan production build Vite lulus. Ujian Edge menggunakan profil sementara dan aliran biasa dari draft penuh, Suggestion pick, ganti pick, perbandingan slot keempat dan dua rune page hingga tukar item awal dan refresh. Draft serta pembelian kekal selepas refresh.

Ujian automatik meliputi draft separa/penuh, alias, duplikasi, ban, ganti dan swap, lapan matchup diminta, mastery, playstyle, setiap kit, integriti rune dan item, permintaan Riot berjaya/gagal, cache, versi bercampur dan pemulihan profil. Ujian rangkaian guna respons terkawal supaya suite boleh diulang secara offline.

Browser diuji pada localhost untuk TF lawan Zed, ban Nocturne, pemilihan item, jadual sebelum/selepas, swap merentas posisi, refresh yang mengekalkan draft dan reset. Tiada bug penghalang dikenal pasti dalam aliran ini. Pelancaran awam serta ujian gameplay dalam client tidak dilakukan.

## Backlog selepas Phase 1

1. Semak fail game 16.24 bila tersedia. Bandingkan setiap formula, kumpulan item dan shard sebelum mengalihkan gate dan fixture.
2. Untuk Phase 2, tambah fixture matchup dengan pakar champion dan uji sensitiviti weights. Utamakan DPS reload Jhin, shield Viktor dan interaksi pasif mengikut penggunaan.
3. Nilai data meta hanya jika sumber membenarkan penggunaan tersebut serta menyediakan patch, populasi dan saiz sampel.

Lihat [rekod sumber](DATA_SOURCES.md) dan [panduan buka aplikasi](README.md).
