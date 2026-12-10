# RIFT INTELLIGENCE

## Tujuan dan keutamaan

Aplikasi peribadi untuk draft manual Summoner’s Rift dan persediaan sebelum game. Utamakan fungsi, ketepatan, kebolehpercayaan, prestasi, kemudian rupa. Kekalkan skop fasa 1 sehingga pengguna minta fasa seterusnya.

- Gunakan React, Vite, TypeScript dan CSS ringkas. Kekalkan keluaran statik yang serasi dengan Vercel dan integrasi Tauri kemudian.
- Kekalkan kos tambahan RM0. Jangan perlukan servis AI, database berbayar, authentication atau akaun.
- Tulis UI dalam bahasa Melayu Malaysia santai. Kekalkan nama rasmi champion, skill, item, rune dan gaming terminology. Labelkan tooltip yang dipetik dalam bahasa sumber.
- Guna butang multi-select untuk sifar hingga tiga keutamaan playstyle mengikut champion. Jangan tambah slider atau keutamaan berasaskan peratus yang perlu ditetapkan pemain.

## Struktur

- src/data memegang types, loader, intelligence kurasi dan calon item. Asingkan fakta numerik daripada penilaian matchup.
- src/core memegang fungsi untuk draft, profil, pick, build, rune dan pengiraan. Sambungkan fungsi ini ke komponen dalam src/ui.
- public/riot memegang snapshot serta ikon rasmi. Kekalkan snapshot yang sepadan dengan gate formula apabila membundel roster baru.
- tests menguji engine menggunakan data sebenar dan kes sempadan. Jalankan npm test dan npm run build selepas perubahan. Semak draft, ganti pick dan persistence melalui browser untuk perubahan UI.

## Commit dan push setiap feature

Apabila satu feature siap, jalankan `npm test` dan `npm run build` serta semakan browser untuk perubahan UI. Selepas semakan lulus, commit perubahan yang berkaitan dengan feature itu sahaja. Gunakan mesej commit yang menerangkan apa yang berubah dan terus push ke GitHub projek ini. Sahkan commit sampai ke branch tujuan dan beri pengguna pautan commit.

## Peraturan data dan cadangan

1. Gunakan Data Dragon untuk patch, stat, item, rune, spells dan aset. Cari data game daripada patch yang sama untuk nisbah skill, shard atau kumpulan shop yang tiada dalam Data Dragon.
2. Rekod sumber, versi, tarikh semakan, key rekod dan had di DATA_SOURCES.md. Semak integriti dataset sebelum menggantikan cache.
3. Kekalkan gate patch pada formula, build, rune dan shard. Paparkan kekurangan data secara jelas. Jangan membawa formula lama kepada keluaran baru tanpa semakan.
4. Bezakan raw damage dan damage selepas mitigation, physical dan magic Effective HP, bonus kekal dan buff sementara. Kedua-dua item mesti berkongsi level, rank, target dan syarat proc. Bundarkan pada paparan sahaja.
5. Beri ringkasan, syarat untuk ubah pembelian, alternatif, manfaat serta kos yang boleh dibandingkan. Ambil kira mastery.
6. Semak kebolehbeli, mode, champion atau ally restriction, kumpulan item, rune tree, slot dan shard.
7. Tiada statistik rekaan. Meta memerlukan sumber yang dibenarkan, patch, populasi, rank dan saiz sampel. Terangkan bila faktor digugurkan.
8. Draft separa mesti berfungsi. Cegah duplikasi antara kedua-dua team dan ban. Kendalikan simpanan rosak atau lapuk.

## Polisi dan fasa

Kekalkan notis Riot yang kelihatan. Semak polisi rasmi semasa sebelum mengubah skop penggunaan. Kekalkan input manual dan pilihan pemain. Jangan tambah akses memory, integrasi client tanpa kebenaran, maklumat tersembunyi, tracking real-time, pembelian automatik atau input game automatik.

Sebelum pengedaran, semak pendaftaran dan audit Developer Portal. Jangan gambarkan produk sebagai diluluskan Riot. Tangguhkan deployment, installer, history, backup, replay dan reka bentuk premium hingga diminta.

