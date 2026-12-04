# Kapadokya Kurabiyesi — V4
Fournil'in yayınlanan bölüm akışından esinlenen bağımsız HTML/CSS/JS uygulaması. Orijinal Framer kaynak projesi veya piksel düzeyinde kopyası değildir. Şablonun kendisi tek kullanımlık ücretli lisans ile satılmaktadır: https://www.framer.com/marketplace/templates/fournil/ . Orijinal Framer proje ve animasyonlarıyla birebir çalışma için lisanslı proje gerekir.

## Çalıştırma
`python3 -m http.server 8080` komutunu bu klasörde çalıştırın; http://localhost:8080/ (EN), http://localhost:8080/tr/ (TR). Statik hosting veya DirectAdmin public_html dizinine de yüklenebilir. Derleme, npm ve veritabanı gerektirmez.

## İçerik ve sınırlar
- Kullanıcının arşivindeki data/, icerik.md, paketleme görselleri ve QR yönlendirme dosyaları esas alındı.
- Dört ambalaj tasarımı, bir ürün. Ambalaj görselleri tasarım görselleştirmesidir; ürün fotoğrafları örnektir (photo-sources.json). Yayın öncesi görsellerin kullanım haklarını ve ürün etiketini teyit edin.
- Fiyat, üyelik, tescil ve tarihsel kesin köken iddiası eklenmedi. V4’te yalnızca açıkça etiketlenmiş dört kurgusal demo satış noktası eklendi. İletişim formu yalnızca önizleme yapar; göndermez.
- A ve B numuneleri nihai etiket değildir. Artwork manifest kaynakları orijinal arşivdeki BELGELER dizinine işaret eder; ağır baskı dosyaları yeni yayına dahil edilmedi.
- İngilizce varsayılan, Türkçe /tr/. Mevcut sayfa adları ve QR hikâye hedefi korunmuştur.
- Montserrat (OFL) yereldir; mevcut sayfalar Fraunces ve Inter için Google Fonts kullanır. Harita altlığı OpenStreetMap üzerinden yüklenir.

## Kontroller
19 HTML dosyası ve yerel bağlantılar statik olarak kontrol edildi. JavaScript sözdizimi kontrolü başarılı. Chromium yerel HTTP ve dosya URL erişimini ortam politikası nedeniyle engelledi; gerçek responsive/animasyon/etkileşim testleri tamamlanmadı.

## V3 — Motion update

- Local `assets/motion.css` and `assets/motion.js`, no CDN or Framer runtime.
- Staggered hero typography, image masks and scroll parallax.
- Desktop pinned journey with four scroll-controlled stages and clickable keyboard-accessible tabs.
- Scroll-linked horizontal packaging showcase; touch scrolling and arrows on small screens.
- Pointer-following collection preview, section reveals, footer reveal and page progress.
- Reduced-motion preference preserves the static content and original tab controls.
- Browser checks used local HTML/CSS/JS and embedded image bytes in Chromium (direct localhost navigation was blocked by the environment); live Fournil animation timing and pixel-level matching have not been verified.

## MP4 giriş alanı

- Başlık arka katmanda, kurabiye başlığın merkezinde ön katmandadır. `assets/intro-cutout.js`, video karelerinde kenarlara bağlı beyaz zemini canvas üzerinden ayırır; kurabiyenin içindeki beyaz pudra şekeri ve videonun parçacıkları korunur. Kaydırmalı video kontrolü değişmez.

- Her iki ana sayfada `assets/video/kurabiye-giris.mp4` kullanılır. Bu dosya orijinal `kurabiye-giris.mp4` dosyasının 1080p H.264, hızlı başlangıç için optimize edilmiş sürümüdür.
- Tek ve bölünmemiş video yüzeyi kullanılır. Kırılma ve dökülen parçacıklar tamamen MP4 içeriğidir; CSS ile kesme, yapay parça veya çapraz döndürme eklenmez.
- Video kendiliğinden oynamaz. Yalnızca sayfa kaydırıldığında video zamanı değişir. Yukarı kaydırma videoyu geri sarar. Videonun tamamı gösterildikten sonra slogan açılır.
- Fare hareketi yalnızca başlangıçtaki kurabiyeye hafif perspektif eğimi verir. Video zamanını değiştirmez. Kaydırma başladığında eğim sıfırlanır, kırılma karşıdan izlenir.
- Hareketi azalt tercihi açıkken ilk kare gösterilir ve fare eğimi kapatılır. Dokunmatik cihazlarda fare eğimi uygulanmaz.
- İngilizce marka başlığı masaüstünde kurabiyenin üzerinde tek satır, mobilde iki satırdır. Türkçe sayfada yerelleştirilmiş başlık korunur.
- `img/products/cookie-intro-poster.jpg`, videonun ilk karesidir; yükleme sırasında, video açılamadığında ve JavaScript kapalıyken görünür.
- Kontrol: `node --test tests/intro.test.cjs`. On test; kaydırmanın doğrudan video karelerine eşlenmesini, fare hareketinin video zamanını değiştirmemesini, dokunmayı, hareketi azalt tercihini ve yapay bölmenin kaldırılmasını doğrular. Videonun 1,5, 3 ve 4,8 saniyelerindeki gerçek kırılma ve parçacık kareleri ayrıca incelendi. Tarayıcı bağlantısı bulunmadığından canlı sayfa görsel kontrolü tamamlanamadı.

## V4 — Gösterişli giriş, hero ve demo satış noktaları

- Kaydırmayla kırılan tek video korunur. Girişte marka yazısı büyütüldü; sonundaki keşfet düğmesi ziyaretçiyi tam genişlikteki manzara ve ürün hero alanına taşır.
- Eski görsel yaklaşım geri getirildi: dört sekmeli lezzet yolculuğu, yatay hareketli kutu vitrini, büyük hediye görseli ve büyük marka altbilgisi. Ana sayfadaki hikâye sekmeleri normal akışta, koleksiyon masaüstünde kaydırmaya bağlı çalışır.
- `assets/home.css` bu deneyimin Türkçe/İngilizce ve mobil düzenlerini tanımlar. Ana sayfalarda mevcut `motion.js` yeniden kullanılır; gerçek kırılmayı yalnızca `intro.js` ve MP4 kareleri kontrol eder.
- Ana sayfalarda ve `project-03.html` / `tr/project-03.html` sayfalarında aynı satış noktası bileşeni bulunur: arama, bölge ve kategori filtreleri, harita işaretçileri, kart seçimi ve yol tarifi.
- Göreme Lezzet Durağı, Uçhisar Taş Konak, Ürgüp Hatıra Evi ve Avanos Sanat & Tat kurgusal demo kayıtlarıdır. Konum ve saatler örnektir; arayüzde Demo etiketiyle belirtilir.
- Tek veri kaynağı `data/network.json` içindeki `locations` listesidir. Kimlik, bölge, kategori, koordinat, yayın durumu, sıralama ve iki dilde metin alanları bulunur. Sayfalar HTTP üzerinden her açıldığında güncel JSON’u okur. Bu kaynağı ileride bir admin API’sine bağlamak için bileşenin `data-source` değeri kullanılabilir; bu aşamada admin paneli veya veritabanı oluşturulmadı.
- JavaScript kapalıyken statik mekân kartları ve yol tarifi bağlantıları görünür. Dosyadan açılan veya çevrimdışı önizlemede gömülü demo kayıtları kullanılır. Harita altlığı internet ister.
- Leaflet 1.9.4 dosyaları ve BSD lisansı `assets/vendor/leaflet/` altında yereldir. Harita OpenStreetMap döşemelerini atıf bağlantılarıyla yükler. Referans: https://leafletjs.com/reference-1.9.4.html .
- Kontrol: `node --test tests/*.test.cjs`. Giriş etkileşimi ve satış noktası veri/filtre kontrolleri birlikte çalışır. HTML dosyaları, bağlantı hedefleri ve yerel kaynaklar kontrol edildi; yerel HTTP üzerinden ana sayfa, harita, JSON ve video kaynakları 200 döndürdü. Canlı tarayıcı bağlantısı olmadığı için görsel responsive kontrol tamamlanamadı.

## GitHub Pages yayını

- Depo: https://github.com/yavuzhanis/kapadokya-kurabiyesi
- İngilizce: https://yavuzhanis.github.io/kapadokya-kurabiyesi/
- Türkçe: https://yavuzhanis.github.io/kapadokya-kurabiyesi/tr/
- `main` dalına gönderilen değişiklikler `.github/workflows/deploy-pages.yml` ile test edilir ve GitHub Pages’e dağıtılır.
- `python3 scripts/build_site.py` yalnızca gerekli site dosyalarını `_site/` altına toplar; tüm yerel bağlantıları ve bölüm hedeflerini doğrular. Kaynak notları, testler ve orijinal 4K video web yayınına eklenmez; sitede optimize edilmiş H.264 video kullanılır.
- Satış noktaları hâlen açıkça işaretlenmiş demo kayıtlardır; iletişim formu önizleme modundadır. Mazzard dosyası sağlanana kadar başlık mevcut yedek sans-serif fontla gösterilir.
