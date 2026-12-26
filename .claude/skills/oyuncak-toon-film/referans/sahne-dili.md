# Sahne dili: kurgu, kamera, yazım

Kurgu ve hareket sayıları filmin tamamından (1709 plan), ölçek/açı/geçiş dağılımı Astra'nın plan plan raporundan gelir (kapsam için `olcumler.json` → `astra.plan`).

## 1. Kurgu ritmi

| Plan süresi | Pay |
|---|---|
| < 0,4 sn | %2 |
| 0,4–0,7 | %12 |
| 0,7–1,0 | %19 |
| 1,0–1,5 | %34 |
| 1,5–2,0 | %20 |
| 2–3 | %12 |
| 3+ | %1 |

Medyan 1,2 sn. Ölçeğe göre medyan: ayrıntı ve göz planı ~0,9 · genel ~1,05 · boy ~1,15 · yakın/göğüs ~1,35–1,4.

- **Geçiş: %98 düz kesme**, %1 çarpma karesi. Zincirleme yok, silme yok.
- Kesme **harekette** yapılır: jest bir planda başlar, öbür ölçekte biter.
- Yüksek ses vuruşları kesmeye denk getirilmez; **planın içinde** patlar (referansta kesmeye rastlama oranı şanstan düşük).
- Aksiyon ayrı fiillere bölünür: hazırlık → ayak → bilek → temas → itiş → sonuç → tepki. Her plan tek fiil.
- Hızlanma kalıbı: 1,0 · 1,0 · 1,0 · 0,6 · 0,4 · 0,4 · 0,4 · **çarpma 0,13–0,27** · 0,5 · 0,5 · 0,5 · **2,3 (kahraman tutuşu)**.
- Konuşmada tekiller 1–2,6 sn; araya 0,5 sn'lik el, şapka, bot, tencere ayrıntısı girer.

## 2. Ölçek, açı, kamera

| Ölçek | Pay | | Açı | Pay |
|---|---|---|---|---|
| Göğüs | %20 | | Göz hizası | %59 |
| Genel | %18 | | Alt açı | %19 |
| Yakın | %17 | | Üst açı | %11 |
| Diz/boy | %15 | | Omuz üstü | %8 |
| Bel | %15 | | Yer hizası | %2 |
| Ayrıntı | %10 | | Tepe | %1 |
| Çok genel | %3 | | Özne gözü | %0,5 |
| Göz planı | %2 | | Eğik | ~0 |

- Kamera duruyor hissi verir ama ölçümde planların **%63'ü ileri iter** (medyan ~%2,3/sn), %6 geri çekilir. `push: .02–.05` varsayılan; `0` bırakma.
- Pan, tilt, orbit ve el kamerası toplam ~%2. Hareketi kesmeyle ver.
- Sarsıntı yalnız temas anında: ~0,3 sn'de söner.
- **Yükseklik = güç.** Güçlü olan alttan ve göğe karşı, zayıf olan üstten.
- **Omuz bağı.** Ters açıda öndekinin yuvarlak kafası kadrajın kenarında, bazen üçte biri kadar kalır.
- Koridor, sokak, salon: tek kaçışlı merkez perspektif; derinlik ışıkla biter.
- 180° çizgisini koru: A hep solda, B hep sağda.
- Objektif ölçek hissi: yakın plan 24–30° fov, genel 34–38°, abartılı alt açı 45–55°.

## 3. Hazır sahne kalıpları

**A. Donma ve vuruş (imza sahne)**
1. Gündelik hareket (1 sn) → tehdit alt açıdan (1 sn)
2. Göz planı: renk çekilir, yalnız iris renkli, derin uğultu (1 sn, neredeyse kıpırtısız)
3. S/B geniş: tek özne renkli (1 sn) → karşıdakinin gözü (0,6)
4. Ayak, yumruk ayrıntıları (0,4 + 0,4), yükselen ses
5. **Ses kesilir** → çarpma karesi: 2 kare siyah zemin, 2 kare beyaz zemin
6. Renk patlayarak döner: flaş, halka, toz, geniş plan (0,5–1)
7. Yıkımın yarıçapı her planda büyür (0,5 × 3)
8. Kahraman alttan, sessiz tutuş (2,3)
9. Komik küçülme: gündelik bir cümle

**B. Kuru espri**
Büyük söz → konuşanın değişmeyen yüzü tutulur → fiziksel kanıta 0,6 sn'lik ayrıntı kesmesi → karşıdakinin boş bakışı (`blank`), iki göz kırpma, tek ter damlası, müzik yok.

**C. Sofra**
Buhar tüten kâse ayrıntısı → pencere ışığında yüz → el jesti → kalabalık masa. Uzun nefesler, gitar/pizzicato. Vaat, itiraf ve barışma burada olur.

**D. Tanıma / ağlama**
Sırtı dönük figür → elindeki tanıdık nesne → göz büyür → müzik incelir → tek kelime neredeyse sessizlikte → piyano girer → karşılıklı çok kısa tekiller → sarılma genişte.

**E. Aynı şaka iki kez**
Aynı iki plan aynı kadrajla tekrar eder; ikincide tek ayrıntı değişir.

**F. Zaman sıkıştırma**
Aynı evin üç farklı köşesinden 0,9'ar sn; her birinde gündüz geceye döner.

**G. Kalabalık tepkisi**
Üstten kalabalık (toplu poz) → üç ayrı kişinin 0,5 sn'lik tekili, her biri tek duygu.

**H. Kapanış**
Doruk (gece/soğuk) → ışıkla çözülme, gün açılır → herkes sırayla selamlanır → sofra → el çorbayı koyar (3–4 sn tutuş) → **kanca**: bambaşka soğuk bir mekânda 5–6 sn'lik tek yavaş itiş, uyuyan figür, kapalı göz çok yakın, gözler açılır ve ışıldar, kes.

## 4. Yazım teknikleri

- **Gündelik iş, orantısız sonuç.** Kahraman ekmek götürüyordur; yol boyunca dünya yıkılır, ekmeği soğumasın ister.
- **Büyük eyleme küçük nezaket.** Devasa hamleden önce "Müsaadenle."
- **Koşan şaka.** Birinin inatla sürdürdüğü küçük yalan ("Ben damdan hiç düşmedim") filmin sonunda duygusal ödeme olur.
- **Nesneyle duygu.** Şapka, çekiç, bohça, kâse: önce tanıtılır, el değiştirir, dorukta geri döner.
- **Tehdit gündelik kelimeyle anlatılır** (kira, akşam yemeği, soğuk).
- **Tek kelimelik cevap.** Uzun soru, kısa cevap. Cevap geciktirilir.
- **Üçlü ilerleme.** Aynı kelime üç planda: fark etme, hazırlık, vuruş.
- **Kötüye kendi benzetmesi geri çevrilir.**
- Açıklama yapma; geçmişi bir cümlenin yan anlamından sezdir.

## 5. Süre kestirimi

30 sn film ≈ 22–28 plan, 6–9 kısa replik. 60 sn ≈ 45–55 plan. İlk 1,5 sn mekân, 3. saniyeye kadar sorun söylenmiş olmalı.
