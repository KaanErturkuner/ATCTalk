# 22 — İnovasyon kurulu

Amaç: ATC Talk'u nasıl güçlendirebileceğimizi araştırmak. Bu belge öneri listesidir; her madde Kaan'ın onayıyla uygulanır (CLAUDE.md: AK kararları ve kapsam değişiklikleri onay gerektirir).

## Kurul üyeleri (bakış açıları)

| Üye | Odak |
| --- | --- |
| Ses ve konuşma | Tanıma doğruluğu, aksan, gürültü, cihaz içi işleme |
| Öğrenme tasarımı | Oyunlaştırma, tekrar aralığı, hedefler, geri bildirim |
| Görsel tasarım | Telsiz ekranı, radar/pist görünümü, mobil düzen |
| Havacılık doğruluğu | Frazeoloji, kaynak uyumu, senaryo gerçekçiliği |
| Erişilebilirlik | iPad/Safari, klavye, dokunma hedefleri, yazı boyutu |
| Veri ve ilerleme | Yerel istatistik, zayıf noktalar, dışa aktarma |

## Öneriler

### Ses ve konuşma
- Gürültü ve kanal bozulması seviyeleri (düşük/orta/yüksek), kullanıcı seçer. Şu an tek sabit filtre var.
- Aksan setleri: İngiliz/Avustralya sesleri ile başla; Türkçe aksan için kendi kaydın (AK kararı gerektirir).
- Readback tanımada "rakamla yazılmış" ve "sözel" biçimlerin tamamı için sözlük genişletmesi.
- Kaynak: cihaz içi tanıma ve readback puanlaması, rakip uygulamalarda yaygın bir özellik ([Wilco](https://apps.apple.com/app/id6779737028), [Tower Drill](https://apps.apple.com/us/app/id6761797521)).

### Öğrenme tasarımı
- Günlük görev (Daily Challenge) ve seri (streak) zaten Pano'da var; bunu hedef tabanlı rozetlerle genişlet.
- Zorluk seviyesi seçici (1–10) ve seviyeye göre kilit açma.
- Yanlış yapılan kalıpları otomatik tekrar kuyruğuna al (Leitner ile birleşik).
- Kaynak: oyunlaştırmanın dikkat ve tutmayı artırdığını öne süren ama uzun vadeli kazanımı ölçmeyen çalışmalar ([Frontiers 2020](https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2020.00022/pdf)). Bu yüzden her rozet bir ölçüme bağlanmalı.

### Görsel tasarım
- Telsiz "çağrı akışı" görünümü: konuşmalar sohbet balonu gibi sırayla görünsün, aktif satır vurgulansın.
- Basit pist diyagramı: kullanıcının pist, taksi yolu ve bekleme noktasını görmesi (kaynak doğrulaması sonrası).
- Yaklaşma için basit "irtifa–mesafe" grafiği (kaynak: frazeoloji ve yaklaşma kesitleri).
- Karanlık/aydınlık tema; iPad'de yatay düzen.

### Havacılık doğruluğu
- Her yeni senaryo için kaynak kimliği (FAA JO 7110.65 bölümü) zorunlu olsun.
- Havayolu çağrı işaretleri bilinen bir liste ile sınırlı ve kurgusal numaralar kullanılsın (gerçek uçuş izlenimi vermesin).
- Kaynak: uygulama pazarında FAA/ICAO uyumu iddiaları çok; bizim farkımız kaynak izlenebilirliği olmalı ([PlaneEnglish ARSim](https://apps.apple.com/us/app/-/id1461037185)).

### Erişilebilirlik
- Yazı alanında "Dinle" ve "Önceki" düğmeleri klavyeyi kapatmadan çalışmalı (düzeltildi; iPad'de doğrulama bekliyor).
- Dokunma hedefleri en az 44 px.

### Veri ve ilerleme
- Yerel dışa aktarma zaten var; haftalık özet ekranı ve zayıf kelime listesi eklenebilir.
- Hiçbir veri sunucuya gitmez (CLAUDE.md kuralı).

## Öncelik önerisi (Kaan onayı bekleniyor)
1. Zorluk seçici ve seviye kilidi (öğrenme tasarımı).
2. Telsiz çağrı akışı görünümü (görsel).
3. Gürültü seviyesi seçimi (ses).
4. Haftalık özet ve zayıf noktalar (veri).

Kaynaklar: [Wilco](https://apps.apple.com/app/id6779737028), [Tower Drill](https://apps.apple.com/us/app/id6761797521), [ATC One](https://apps.apple.com/app/id6754663148), [PlaneEnglish ARSim](https://apps.apple.com/us/app/-/id1461037185), [Frontiers 2020](https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2020.00022/pdf), [Adacel gamification](https://adacel.com/gamification).

## İkinci tur (2026-12-19): araştırma ve yeni öneriler

Kaynaklar: rakip uygulama mağaza kayıtları ve pazarlama iddiaları (bağımsız test değil). Her öneri kendi içinde kaynağa ve ölçüme bağlanmalı.

Bu turda değişmeyen kurallar: sunucu yok, takip yok, hesap yok; ses ve tanıma tarayıcıda; her kurgusal değer eğitim amaçlı olarak işaretli.

### Yeni öneriler (öncelik sırasıyla)

1. **Sadece ses modu (gerçekçi):** Metin gizli, kullanıcı yalnızca dinleyip cevaplar. Rakip ATC Readback Trainer'da "Realistic" modu bu şekilde çalışıyor. Maliyeti düşük; mevcut kesitlerle yapılabilir.
2. **İpucu seviyeleri:** Üç kademe (yok / harf-kelime / tam cümle). Tower Drill'de ayarlanabilir ipucu var. Puanlama mevcut kuralla uyumlu kalır.
3. **Telsiz kanalı bozulmaları:** "Say again", "unable", "standby" gibi kurtarma diyalogları. Yeni senaryo türü; her cümle için kaynak kimliği zorunlu.
4. **Kalabalık frekans:** İki veya üç uçağın üst üste konuştuğu kesitler (mevcut kesitlerin birleşimi). Gerçek kanal yoğunluğu hissi verir.
5. **Sınav modu:** Süre sınırı, ipucu yok, tekrar kuyruğu kapalı; sonuç yalnızca yerel olarak gösterilir.
6. **Alfabe ve sayı alıştırması:** NATO alfabesi ve rakam okuma kısa alıştırmaları. Kısa, düşük maliyetli modül.
7. **Telaffuz geri bildirimi:** Kelime bazlı ipucu (Going Around benzeri), yalnızca cihaz içinde. Doğruluk iddiası ölçülmeden yayınlanmaz; QA'da kendi ses testimiz şart.
8. **Çevrimdışı kurulum (PWA):** Ses dosyaları önbelleğe alınır, uçuşta/çevrimdışıyken çalışır. Sunucu gerektirmez.
9. **Eğitmene yerel dışa aktarma:** Kullanıcı isterse ilerleme JSON olarak indirir ve kendisi paylaşır. Otomatik gönderim yok.

### Uygulanmayacaklar (bu proje kuralları ile çelişenler)
- Hesap, bulut senkronizasyonu veya sunucu tarafı puanlama.
- Analitik, izleyici veya reklam kimlikleri.
- Gerçek çağrı işareti veya gerçek kayıt kullanımı.

### Sonraki adım
Kaan onayıyla 1, 2, 4 ve 8 numaralı öneriler için görev kartı açılır. Diğerleri AK kararı gerektirdiğinde Kaan'a sorulur.
