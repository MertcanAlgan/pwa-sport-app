# Fıtık Dostu Program (PWA)

32 haftalık, haftada 3 gün full body programı için kişisel takip uygulaması.
Vite + React + TypeScript, sunucu yok: veriler telefonun tarayıcısında (localStorage) durur.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme (telefondan aynı Wi-Fi ile http://<bilgisayar-ip>:5173)
npm test           # ilerleme / deload / beslenme mantığı testleri
npm run build      # dist/ klasörünü üretir
```

## Telefona kurma (PWA)

PWA'nın "Ana ekrana ekle" ile kurulabilmesi için HTTPS gerekir. En kolayı:

```bash
npm run build
npx vercel --prod      # veya Netlify / Cloudflare Pages'e dist/ klasörünü yükle
```

Sonra telefonda adresi aç:
- iPhone: Safari → Paylaş → **Ana Ekrana Ekle**
- Android: Chrome → ⋮ → **Uygulamayı yükle**

Bir kere açıldıktan sonra çevrimdışı da çalışır.

## Railway'e yayınlama (özel domain gerekmez)

1. Repoyu GitHub'a yükle, Railway'de **New Project → Deploy from GitHub repo** ile bağla.
2. Railway `npm run build` ile derler, `npm start` ile (`serve dist`) yayınlar. Ek ayar gerekmez.
3. Servis → **Settings → Networking → Generate Domain** ile `*.up.railway.app` adresini al (HTTPS gelir).
4. Telefonda adresi aç → Ana Ekrana Ekle.

Veriler adrese bağlı olduğundan adres değişirse önce Ayarlar'dan yedek indir.

## Nasıl çalışır

- **Bugün:** Haftayı başlangıç tarihinden hesaplar. Her hareket için kg otomatik gelir, set tekrarlarını girersin.
  Tüm setlerde üst tekrara ulaşırsan (yeşil) sonraki yükleme haftasında kg artar; ortalama alt sınırın altındaysa %5 düşer.
  Her 4. hafta deload (kg ≈ %70, 2 set). kg'ın üstüne dokunarak elle değiştirebilirsin (↺ ile otomatiğe dönersin).
- **İlerleme:** Haftalık tartı, hedef çizgisi ve ana hareketlerin kg grafiği.
- **Beslenme:** Kalori ve makrolar (kilo verme / bakım), öğün dağılımı, cheat meal.
- **Ayarlar:** Başlangıç tarihi, kilolar, başlangıç ağırlıkları, artış ve adım değerleri, yedek indir/yükle.

## Veri

Tarayıcı verisi silinirse kayıtlar gider. Ayarlar → **Yedek indir** ile düzenli JSON yedeği al.

## Yapı

```
src/data/program.ts      hareketler ve program verisi
src/lib/progression.ts   ağırlık ilerleme kuralları (Excel formüllerinin portu)
src/lib/nutrition.ts     kalori ve makro hesabı
src/store.tsx            durum + localStorage
src/screens/             Today, Progress, Nutrition, Settings
scripts/make_icons.py    PWA ikonlarını üretir (npm run icons)
```
