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


## Inventori, shield dan rune dalam perbandingan

Semakan 11 Disember 2026. Untuk enam profil terperinci, simulasi slot n bermula dengan item siap pada slot 1 hingga n−1 mengikut turutan yang dipaparkan, termasuk alternatif yang pemain pilih. Starter dan komponen tidak ditambah. Baseline menggunakan shard, rune dan syarat proc yang sama seperti kedua-dua pembelian. Perbandingan dua rune page pula mengekalkan inventori, pembelian, level, target dan keadaan yang sama. Kos yang dipaparkan ialah kos pembelian pada slot semasa.

- Stat item diambil daripada blok stats snapshot 16.23.1. Key 3065 menggandakan shield masuk dengan faktor 1.25. Sett W menggunakan jumlah Grit yang sama untuk pengiraan damage dan shield asas. Hanya shield kemudian menerima penguat shield. Item 2501 menggunakan jumlah bonus HP ketika dinilai, termasuk HP item dan shard. Item 3089 menggunakan jumlah AP. Proc 3094, 3100 dan 3153 boleh datang daripada slot yang sudah dibeli. [Item Riot 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json)
- Rujukan untuk stat shard ialah perkstyles dan perks 16.23 yang disenaraikan di atas. Adaptive Force menggunakan 1 AP atau 0.6 AD bagi setiap mata mengikut bonus AP/AD setup. Pecahan HP mengikut level ialah 10 setiap level. [Data rune 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/runesReforged.json) · [Adaptive force](https://wiki.leagueoflegends.com/en-us/Adaptive_force)
- Rekod Perks/Styles dalam eksport 16.23 memberikan nilai asas, maksimum, koefisien dan pengubah ranged. Key 8112, 8128, 8229, 8230, 8010, 8021, 8005 dan 8008 ialah keystone yang dimodelkan. Fleet menggunakan stat progression untuk base heal. Comet menggunakan jarak minimum dan Dark Harvest menggunakan 0 soul. Simulasi stack penuh mengandaikan pemain sempat mengaktifkan rune. Damage proc dipaparkan berasingan daripada damage skill. Amp Press the Attack dikenakan pada physical/magic damage susulan. [Fail game perk 16.23](https://raw.communitydragon.org/16.23/game/perks.cdtb.bin.json) · [Press the Attack](https://wiki.leagueoflegends.com/en-us/Press_the_Attack)
- Minor rune yang dimodelkan termasuk stat level Transcendence, Gathering Storm ikut minit, Absolute Focus ikut HP, Legend: Alacrity ikut stack, Overgrowth (8451) ikut bilangan unit, Celerity dan Revitalize. Overgrowth beri 3 HP setiap 8 unit dan menambah 3.5% jumlah HP mulai 120 unit. Untuk shield sendiri, Revitalize menggunakan 5% shield power dan pengganda tooltip HP rendah mengikut input HP sendiri. Interaksi bug atau pembundaran dalam client, cooldown refund selepas takedown, regen sepanjang fight, heal/shield sebenar daripada ally dan semua pasif lain belum disimulasikan. Angka dibandingkan pada andaian yang dipaparkan. [Revitalize](https://wiki.leagueoflegends.com/en-us/Revitalize)


## Phase 1.5 purchase decisions and champion duties

Reviewed 12 December 2026. The 173 champion IDs in `src/data/championJobs.ts` reference the bundled Q/W/E/R and passive records. The spell descriptions match across both bundled releases. Each kit has an execution cue, a conditional item and an editorial job. Individual item and role judgments use the active shop, lane pair, visible teams and prior purchases. Weights express priorities, with no win rates or player statistics. A solo frontline claim requires four known teammates.

Shop records are keyed by item ID in `src/data/kitBuilds.ts`, `itemDecisions.ts` and `items.ts`. The two bundled item exports differ on 6662 and its non-Rift variant. Iceborn Gauntlet reads 15 Ability Haste from 16.23.1 and 20 from 16.24.1. Comparisons use each patch’s own prices and printed stats. The eligibility checks cover Rift shop flags and conflicting purchases including Spellblade, Lifeline, Tear upgrades, penetration, cleave, Immolate and boots. Listed stats exclude procs, stacks, transforms, stat caps and rune effects. Only the six audited skill simulations use champion damage formulas, locked to 16.23.1.

[Champion records 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/champion.json) · [Champion records 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json) · [Riot’s Zaahen ability overview](https://www.leagueoflegends.com/en-gb/champions/zaahen/)

## Kit-based item routes

Reviewed 11 December 2026 on the bundled 16.23.1 and 16.24.1 Summoner’s Rift shops. Champion IDs and route assignments live in `src/data/kitBuilds.ts`. Purchase order is editorial guidance based on the kit, role and visible draft. Prices, names, restrictions and item effects come from the selected snapshot. No match sample or win-rate claim is involved. Ezreal uses records 3070, 3078 and 3004 for the Tear, Spellblade and Manamune route. [Riot shop 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Riot shop 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/item.json) · [Mystic Shot on-hit interaction](https://wiki.leagueoflegends.com/en-us/Ezreal)

Blind picks (12 December 2026). The ordered role lists in `src/data/blindPicks.ts` use the bundled 16.23.1 and 16.24.1 champion spell records above. Early safety, flexibility and usefulness from behind are editorial judgments. If bans leave fewer than three featured picks, the existing kit traits supply backup options. The first actual pick ends this ranking.

Fighter defenses (12 December 2026). Both bundled Rift item datasets supply the names, prices, stats and tooltips for 6665, 3143, 2502, 2504, 4401, 3075, 3742 and 3065. The draft estimates likely damage and fight duration from visible champions. It cannot observe enemy purchases or confirm crit. Extra priority for holding the front requires four known teammates. The 16.23.1 skill simulator shows Jak’Sho’s 30% increase to bonus armor and MR after five seconds of champion combat separately from permanent stats. The calculation includes the item itself and previous inventory resistances. [Riot item data 16.23.1](https://ddragon.leagueoflegends.com/cdn/16.23.1/data/en_US/item.json) · [Riot item data 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/item.json)

Spirit Visage (12 December 2026). Bundled Data Dragon 16.23.1 and 16.24.1, item 3065 and champion spells including LuxPrismaticWave, EyeOfTheStorm, KarmaSolKimShield / KarmaMantra, SorakaW, SonaW and TaricQ. Automatic recommendations require two credible magic threats plus recurring healing or shielding from the kit or team. These are conservative editorial conditions. A possible shield, actual spell uptime, targeting and item purchases are not assumed. Manual comparisons still model the received shield modifier on the reviewed patch.

Ban previews (12 December 2026). Bundled Data Dragon 16.23.1 and 16.24.1 champion IDs, tags, stats.attackrange, spells and passives, including Sett E/W, Vayne Q/W/E, Quinn E and Jax E. The ordered interactions in src/data/banMatchups.ts are editorial matchup risks, with separate role-based fallbacks using the local lanes and kit tags. No live statistics, ban frequency or rank-specific matchup estimates. The manual board excludes existing picks and bans.
