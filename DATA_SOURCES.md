# Rekod sumber

| Dataset | Versi | Semakan, waktu Malaysia | Kegunaan |
|---|---|---|---|
| Snapshot formula | Data Dragon 16.23.1 dan fail game 16.23 | 8 Disember 2026 | Draft, shop, rune, shard, spells dan pengiraan |
| Snapshot roster | Data Dragon 16.24.1 | 9 Disember 2026 | 173 champion, abilities, 863 rekod item mentah, lima rune tree, summoner spells dan aset |
| Eksport mekanik terbaru ketika semakan | CommunityDragon 16.23.8418428 | 9 Disember 2026 | Eksport bernombor 16.24 belum tersedia |

Stat dan spell Data Dragon bagi enam champion utama sama dalam dua snapshot. Data Dragon tidak menjamin nisbah skill atau pasif item yang sama. Simulator terperinci kekal pada 16.23.1. Patch live regional belum disahkan.

## Data rasmi Riot

- Versi CDN dikesan daripada senarai rasmi. [Senarai versi](https://ddragon.leagueoflegends.com/api/versions.json)
- Nama, ID, tag, growth, cooldown, deskripsi spell dan passive datang daripada indeks dan fail setiap champion. [Indeks 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json) · [Rekod TF](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/champion/TwistedFate.json)
- Nama, harga total, map flags, tags, penerangan dan stat shop datang daripada data item. Haste atau penetration yang tiada dalam objek stats dibaca daripada blok stats rasmi. Rekod mentah mode lain ditapis semasa membuat cadangan. [Item 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json)
- Rune dipadankan dengan key dan slot semasa. Nama paparan datang daripada dataset. Contohnya key PhaseRush memaparkan Stormraider’s Surge pada patch ini. Summoner spells ditapis pada mode CLASSIC. [Rune](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/runesReforged.json) · [Spells](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/summoner.json)
- Potret menggunakan sprite rasmi dan koordinat x, y, w, h. Rune menggunakan icon path rasmi. Kedua-dua snapshot mempunyai aset lokal. [Panduan Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon)

## Semakan mekanik 16.23

CommunityDragon menyediakan eksport komuniti daripada fail game Riot. Semakan menggunakan data asas Summoner’s Rift. DataValues dibandingkan dengan mSpellCalculations bila ada. Override mode lain dan nilai yang tidak jelas dikecualikan. [Metadata keluaran](https://raw.communitydragon.org/16.23/content-metadata.json)

| Champion | Rekod dan penggunaan |
|---|---|
| Twisted Fate | WildCards, PickACard, CardmasterStack dan character root. Q dengan bonus AD dan AP, tiga warna kad dengan crit chance, E proc keempat, mana Blue Card dan tempoh stun asas. [Fail TF](https://raw.communitydragon.org/16.23/game/data/characters/twistedfate/twistedfate.bin.json) |
| Sett | SettQ dan SettW. Q menggunakan HP target dan total AD. W simpan sehingga separuh HP sebagai Grit dan guna Grit terisi untuk shield serta damage. Tengah dan tepi W dimodelkan berasingan. [Fail Sett](https://raw.communitydragon.org/16.23/game/data/characters/sett/sett.bin.json) |
| Viktor | ViktorQ, ViktorE, ViktorR. Missile, empowered Q, bahagian shield daripada AP, laser, aftershock bersyarat, hit awal dan satu tick R. [Fail Viktor](https://raw.communitydragon.org/16.23/game/data/characters/viktor/viktor.bin.json) |
| Jhin | JhinPassive, JhinQ, JhinR. Breakpoint AD, conversion crit/AS, bonus MS, missing HP, reload dan multiplier peluru. [Fail Jhin](https://raw.communitydragon.org/16.23/game/data/characters/jhin/jhin.bin.json) · [Modifier crit dalam nota Riot](https://www.leagueoflegends.com/en-us/news/game-updates/patch-26-1-notes/) |
| Miss Fortune | MissFortuneRicochetShot, MissFortuneViciousStrikes, MissFortuneBulletTime. Q pertama, bounce crit, AS W, satu wave R dan semua wave apabila channel penuh kena satu target. [Fail MF](https://raw.communitydragon.org/16.23/game/data/characters/missfortune/missfortune.bin.json) |
| Xayah | XayahE. Base damage, bonus AD, crit chance dan bonus crit damage serta pengurangan untuk feather berikutnya. Satu hingga lima feather. [Fail Xayah](https://raw.communitydragon.org/16.23/game/data/characters/xayah/xayah.bin.json) |

Data Dragon 16.23.1 melaporkan attackdamageperlevel sifar untuk enam champion ini. Simulator guna damagePerLevelModifiable dan attackSpeedRatioModifiable daripada character root pada patch yang sama.

Had kumpulan item dibandingkan dengan mItemGroups dan mMaxGroupOwnable pada ID yang digunakan. Contohnya LastWhisper, VoidPen, Boots, CleaveItems dan Spellblade. Lich Bane menggunakan 75% base AD + 45% AP untuk satu proc. Rapid Firecannon menggunakan proc 40 magic dan had range tambahan 150. Blade of The Ruined King menggunakan HP semasa target. [Fail item game](https://raw.communitydragon.org/16.23/game/items.cdtb.bin.json)

Shard ikut baris kStatMod dalam perkstyles. Nilai dipadankan dengan rekod perk. [Slot shard](https://raw.communitydragon.org/16.23/plugins/rcp-be-lol-game-data/global/default/v1/perkstyles.json) · [Nilai perk](https://raw.communitydragon.org/16.23/plugins/rcp-be-lol-game-data/global/default/v1/perks.json)

## Formula dan anggaran

Untuk pool Mid dan ADC, urutan item serta rune menimbang trade lane dan tugas 5v5 mengikut kit pada snapshot 16.23.1. Bot lane mengambil kira kedua-dua support yang telah dipilih. Keutamaan ketika dua fasa menyokong pilihan berlainan ialah penilaian kurasi. Dark Harvest (8128) menggunakan ambang HP dan contoh proc daripada tooltip patch. [Data rune Riot](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/runesReforged.json) · [Item Riot](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Interaksi Double Up](https://wiki.leagueoflegends.com/en-us/Template:Data_Miss_Fortune/Double_Up)

Semakan Sett untuk teamfight pada 9 Disember 2026 menggunakan item 3111, 3047, 3153 dan 6631 serta tooltip champion 16.23.1. Penilaian membezakan stun dan root seperti Leona Q/E/R dan Viego W daripada displacement K'Sante atau Yone. Cadangan BotRK mengambil kira peluang auto pada sasaran ber-HP tinggi. Pembelian sebenar musuh dan kekerapan teamfight perlu dinilai semasa game. [Data Dragon 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Tenacity](https://wiki.leagueoflegends.com/en-us/Tenacity)

Perbandingan Sett disemak pada 9 Disember 2026 untuk snapshot 16.23.1. Item 2501 menggunakan 2.5% bonus HP untuk Tyranny, termasuk HP Bloodmail sendiri. Simulator menguji dua keadaan Retribution, iaitu HP penuh dan bonus maksimum 10% jumlah AD. Item 3742 dibandingkan melalui HP, armor dan Movement Speed kekal. Momentum Shipwrecker bergantung pada pergerakan semasa game. Jumlah HP sebelum pembelian mengikut item siap dalam urutan draft dan mengecualikan starter serta rune. [Tooltip item Riot](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Perubahan Retribution oleh Riot](https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-22-notes/)

Semakan cadangan draft pada 9 Disember 2026 menggunakan snapshot 16.23.1. Alasan Spirit Visage dan Sterak's Gage merujuk tooltip item 3065 dan 3053. Kesan Revitalize merujuk rune 8453. Pilihan untuk mempercepat pembelian atau menukar rune mengikut pick ialah penilaian matchup. [Item Data Dragon](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Rune Data Dragon](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/runesReforged.json)

- Growth ikut lengkung level League. Cooldown menggunakan base cooldown × 100 / (100 + haste). [Champion statistics](https://wiki.leagueoflegends.com/en-us/Champion_statistics)
- Penetration peratus diikuti penetration flat. Effective HP berasingan bagi fizikal dan magic. Resistance negatif boleh dimasukkan selepas pengurangan. Sumber shred tidak disimulasikan secara automatik. [Armor penetration](https://wiki.leagueoflegends.com/en-us/Armor_Penetration)
- Movement speed kekal membezakan flat daripada peratus sebelum soft cap. Bonus sementara dipaparkan untuk efek yang dimodelkan. [Movement speed](https://wiki.leagueoflegends.com/en-us/Movement_speed)
- Nilai gold separa guna harga komponen satu stat pada snapshot yang sama. Pasif dan stat tanpa komponen rujukan dikecualikan.
- Role, damage profile, cohorts, archetype, nota matchup, purchase order dan weights ialah kurasi projek. Tiada statistik win rate, pick rate atau counter win rate disertakan.
- Semakan polisi meliputi notis undang-undang, pendaftaran dan audit, integriti game dan pilihan pemain. [Polisi umum](https://developer.riotgames.com/policies/general) · [Polisi LoL](https://developer.riotgames.com/docs/lol)

## Cadangan champion untuk autofill

Disemak pada 10 Disember 2026. Calon ikut senarai `lanes` dan kewujudan champion dalam snapshot Data Dragon yang dipilih. Penilaian guna ciri kit kurasi `cohorts` dalam `src/data/intelligence.ts` (rujukan kit 16.23.1), pick manual dan mastery yang pemain isi. `autofillStarters` menyimpan satu pelan permulaan bagi setiap role sebagai pemutus seri. Skor dalaman menyusun calon ikut padanan yang dikesan. Data win rate, kadar pick mengikut rank dan tahap kesukaran mekanikal tidak digunakan.

## Tugas teamfight dan item situasi

Semakan 10 Disember 2026 menggunakan ciri kit dalam `cohorts`, calon belian sedia ada dan tooltip `items` snapshot Data Dragon 16.23.1. Untuk pelan terperinci, keputusan teamfight menyumbang kepada ranking item bersama matchup lane, playstyle dan peraturan shop. Kekurangan DPS kawan hanya digunakan selepas empat pick kawan diketahui. Label DPS ialah anggaran berasaskan kit.

Bagi profil asas yang disemak, item situasi support menggunakan key 3190 atau 3109, ADC physical crit menggunakan 3036 dan mid poke menggunakan 6653. Cadangan terhad kepada role, keadaan draft, kebolehbeli di Summoner’s Rift dan patch yang disahkan.

Ranking Suggestion pick pada 10 Disember 2026 mendahulukan padanan draft (counter musuh dan synergy kawan). Skor draft sekurang-kurangnya 20 mata masuk Sangat sesuai, skor negatif masuk Kurang sesuai dan selebihnya Sesuai. Ambang ini ialah aturan kurasi untuk menyusun pilihan, bukan kadar menang. Mastery dan playstyle membezakan calon dengan skor draft yang sama. Mod Autofill menyertakan semua calon role yang tersedia walaupun di luar pool pemain.
