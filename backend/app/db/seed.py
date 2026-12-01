from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Content
from app.services.adaptive import compute_atesman_readability

INITIAL_CONTENTS = [
    # --- TURKISH (TR) · TIER 1 ---
    {
        "slug": "attention-muscle-01",
        "step_level": 1,
        "difficulty_tier": 1,
        "lang": "tr",
        "title": "Bir Cümle",
        "subtitle": "Kognitif eşik kalibrasyonu",
        "body": "Dikkat bir kas gibidir: her gün ölçülü biçimde çalıştırıldığında güçlenir, sürekli bölündüğünde ise yorgun düşer.",
        "question": "Metne göre dikkat temel olarak neye benzetiliyor?",
        "options_json": [
            "Bir ışığa",
            "Düzenli çalıştırıldığında güçlenen bir kasa",
            "Sabit duran bir nesneye",
        ],
        "correct_index": 1,
        "source_citation": "Posner & Rothbart, Attention Networks & Cognitive Control",
    },
    {
        "slug": "switching-cost-02",
        "step_level": 2,
        "difficulty_tier": 1,
        "lang": "tr",
        "title": "Bir Paragraf",
        "subtitle": "Kesintisiz tekil dikkat",
        "body": (
            "Aynı anda birden fazla işle uğraştığımızı sandığımızda beynimiz aslında işler arasında hızla gidip gelir. "
            "Her geçişte 'dikkat kalıntısı' adı verilen bilişsel bir tortu geride kalır ve odaklanma derinliğimiz kademeli olarak aşınır. "
            "Tek bir satırda sükûnetle kalabilmek, zihni gürültüden arındırmanın ve gün sonunda daha az yorulmanın en temel eşiğidir."
        ),
        "question": "Metne göre görevler arasında gidip gelmek hangi sonuca yol açar?",
        "options_json": [
            "İşlerin toplamda daha hızlı bitmesine",
            "Geride dikkat kalıntısı bırakarak odak derinliğini aşındırmasına",
            "Hafızanın aynı anda iki konuyu eşit güçte saklamasına",
        ],
        "correct_index": 1,
        "source_citation": "Leroy, S. (2009). Why is it so hard to do my work? Organizational Behavior and Human Decision Processes.",
    },
    {
        "slug": "ebru-patience-03",
        "step_level": 3,
        "difficulty_tier": 1,
        "lang": "tr",
        "title": "Bir Sayfa",
        "subtitle": "Sayfa bütünlüğü ve sabır",
        "body": (
            "Ebru, suyun yüzeyinde icra edilen sabır temelli bir kâğıt süsleme sanatıdır. Sanatçı önce geniş bir teknenin içindeki suyu "
            "kitre adı verilen doğal zamkla yoğunlaştırır; bu yoğunluk toprak boyalarının dibe batmadan yüzeyde asılı kalmasını sağlar.\n\n"
            "Boyaların su yüzeyinde dengeli biçimde açılabilmesi için her renge ölçülü miktarda öd eklenir. At kılından yapılmış fırçalarla "
            "serpilen ilk damlalar geniş halkalar kurar; ardından gelen damlalar öncekileri iterek kendi alanını açar.\n\n"
            "İnce bir biz ya da tarak yardımıyla boyalar çekilir, kıvrılır ve desen belirir. Kâğıt su yüzeyine acele etmeden yatırılır ve "
            "yavaşça kaldırıldığında o anın izi kâğıda geçer. Acele edildiğinde halkalar birbirine karışır; bu yüzden ebru, uygulayanın "
            "zihnini yavaşlatan bir dikkat pratiğidir."
        ),
        "question": "Metne göre boyanın su yüzeyinde açılıp yayılmasına ne yardımcı olur?",
        "options_json": ["Kitre zamkı", "Ölçülü miktarda eklenen öd", "Tarak dişleri"],
        "correct_index": 1,
        "source_citation": "Geleneksel Ebru Zanaati · Bilişsel Yavaşlama Okuması",
    },
    {
        "slug": "finishing-habit-04",
        "step_level": 4,
        "difficulty_tier": 1,
        "lang": "tr",
        "title": "Uzun Metin",
        "subtitle": "Sürekli akış ve kapatma disiplini",
        "body": (
            "Masaüstünde 'bitirilecekler' adlı bir klasör vardı. İçinde yarım kalmış dokuz proje duruyordu. Kerem klasörü her açtığında "
            "zihninde aynı anda dokuz kapı birden açılıyor, birini seçmek yerine hepsinin ağırlığını taşıyordu. Psikolojide yarım bırakılan "
            "işlerin çalışma belleğini meşgul etmeye devam etmesi 'Zeigarnik etkisi' olarak bilinir.\n\n"
            "Bir akşam eski bir hocası ona basit bir ilke hatırlattı: 'Sırt çantana dokuz taş koyup aynı anda yürümeye çalışıyorsun. "
            "Birini al, masaya koy, tamamla ve çantadan çıkar.'\n\n"
            "Ertesi sabah Kerem bütün listeye bakmadı. En küçük işi seçti: kırk satırlık bir yardımcı araç. Bir saat içinde çalışır hâle "
            "getirdi, küçük bir açıklama yazdı ve bir arkadaşına gönderdi. Arkadaşının 'temiz olmuş' yanıtı ona beklediğinden fazla "
            "zihinsel ferahlık verdi.\n\n"
            "Ertesi gün ikinci küçük işi, üçüncü gün ise daha kapsamlı bir modülü bitirdi. Her tamamlanan görev bir sonrakinin "
            "başlangıç sürtünmesini düşürüyordu. Bir ay sonra klasörün adını 'bitenler' olarak değiştirdi; hâlâ yapılacak işler vardı "
            "ama artık sırası belliydi ve belirgin bir sıra, zihinsel sisin en güvenilir ilacıydı."
        ),
        "question": "Metinde yarım bırakılan işlerin çalışma belleğini meşgul etmesi hangi kavramla adlandırılıyor?",
        "options_json": ["Bilişsel akıcılık", "Zeigarnik etkisi", "Von Restorff etkisi"],
        "correct_index": 1,
        "source_citation": "Zeigarnik, B. (1927) & Masicampo & Baumeister (2011), JPSP.",
    },
    # --- TURKISH (TR) · TIER 2 (ADAPTIVE PROGRESSION) ---
    {
        "slug": "cognitive-fluency-01-t2",
        "step_level": 1,
        "difficulty_tier": 2,
        "lang": "tr",
        "title": "Bir Cümle",
        "subtitle": "Bilişsel akıcılık kalibrasyonu · Seviye 2",
        "body": "Bilişsel akıcılık arttığında zihin biçimi çözmeye değil, doğrudan anlamı derinleştirmeye enerji ayırır.",
        "question": "Bilişsel akıcılık arttığında zihin enerjisini nereye yönlendirir?",
        "options_json": [
            "Görsel süslemeleri incelemeye",
            "Doğrudan anlamı derinleştirmeye",
            "Aynı anda birden fazla bildirimi izlemeye",
        ],
        "correct_index": 1,
        "source_citation": "Reber, Schwarz & Winkielman (2004), Processing Fluency",
    },
    {
        "slug": "working-memory-02-t2",
        "step_level": 2,
        "difficulty_tier": 2,
        "lang": "tr",
        "title": "Bir Paragraf",
        "subtitle": "Çalışma belleği sınırları · Seviye 2",
        "body": (
            "İnsan çalışma belleği aynı anda yalnızca sınırlı sayıda bağımsız bilgi öbeğini aktif biçimde tutabilir. "
            "Karmaşık bir ekran, açılır pencereler ve eşzamanlı bildirimler bu dar kapasiteyi hızla doldurarak okunan cümlelerin "
            "uzun süreli belleğe aktarılmasını zorlaştırır. Sadeleştirilmiş bir okuma alanı, çalışma belleğini koruyarak kavrama derinliğini artırır."
        ),
        "question": "Metne göre karmaşık ekranlar ve eşzamanlı bildirimler neyi zorlaştırır?",
        "options_json": [
            "Okunan cümlelerin uzun süreli belleğe aktarılmasını",
            "Ekran parlaklığının ayarlanmasını",
            "Metnin yazı tipinin seçilmesini",
        ],
        "correct_index": 0,
        "source_citation": "Cowan, N. (2001). The magical number 4 in short-term memory. BBS.",
    },
    # --- ENGLISH (EN) · TIER 1 ---
    {
        "slug": "attention-muscle-01",
        "step_level": 1,
        "difficulty_tier": 1,
        "lang": "en",
        "title": "One Sentence",
        "subtitle": "Cognitive threshold calibration",
        "body": "Attention behaves like a muscle: it strengthens under calm daily practice and fatigues when fractured by constant switching.",
        "question": "According to the sentence, what is attention compared to?",
        "options_json": [
            "A beam of light",
            "A muscle strengthened by calm daily practice",
            "A fixed container",
        ],
        "correct_index": 1,
        "source_citation": "Posner & Rothbart, Attention Networks & Cognitive Control",
    },
    {
        "slug": "switching-cost-02",
        "step_level": 2,
        "difficulty_tier": 1,
        "lang": "en",
        "title": "One Paragraph",
        "subtitle": "Unbroken single-tasking",
        "body": (
            "When we believe we are multitasking, the brain is actually toggling rapidly between tasks. "
            "Each switch leaves behind 'attention residue'—a cognitive trace of the prior task that quietly erodes focus depth. "
            "Staying calmly with one paragraph is the simplest threshold for clearing mental noise and finishing the day with less fatigue."
        ),
        "question": "What does rapid task-switching leave behind according to the passage?",
        "options_json": [
            "Faster long-term completion",
            "Attention residue that erodes focus depth",
            "Equal memory retention for both tasks",
        ],
        "correct_index": 1,
        "source_citation": "Leroy, S. (2009). Why is it so hard to do my work? OBHDP.",
    },
    {
        "slug": "ebru-patience-03",
        "step_level": 3,
        "difficulty_tier": 1,
        "lang": "en",
        "title": "One Page",
        "subtitle": "Page integrity and patience",
        "body": (
            "Ebru is a traditional paper marbling art practiced on the surface of water. The artisan first thickens the water bath "
            "with natural tragacanth gum so mineral pigments float without sinking.\n\n"
            "A measured drop of ox-gall is mixed into each pigment, allowing colors to open evenly across the surface tension. "
            "Sprinkled from horsehair brushes, the first colors spread wide while subsequent drops gently compress them into crisp rings.\n\n"
            "With a fine stylus or comb, the artisan draws patterns slowly before laying paper on top. Rushing blurs the boundaries; "
            "for this reason, ebru functions as a quiet training ground for deliberate attention."
        ),
        "question": "What allows the pigments to open evenly across the water surface?",
        "options_json": ["Tragacanth gum", "A measured drop of ox-gall", "A wooden comb"],
        "correct_index": 1,
        "source_citation": "Traditional Ebru Craftsmanship · Deliberate Pace Study",
    },
    {
        "slug": "finishing-habit-04",
        "step_level": 4,
        "difficulty_tier": 1,
        "lang": "en",
        "title": "Long Text",
        "subtitle": "Sustained flow and closure",
        "body": (
            "On his desktop sat a folder titled 'to-finish' containing nine half-built projects. Every time Kerem opened it, "
            "all nine tasks competed for working memory at once—a burden known in psychology as the Zeigarnik effect.\n\n"
            "One evening a mentor offered a plain rule: 'You cannot carry nine stones at once. Put one on the desk, finish it, and remove it from the pack.'\n\n"
            "The next morning he ignored the full list and picked the smallest forty-line utility. Within an hour it worked cleanly and he shared it with a friend. "
            "That small closure lowered the starting friction for the next task.\n\n"
            "A month later he renamed the folder 'finished'. Unfinished ideas still existed, yet they no longer triggered mental fog because they now waited in a calm, visible sequence."
        ),
        "question": "What psychological effect describes unfinished tasks occupying working memory?",
        "options_json": ["Processing fluency", "The Zeigarnik effect", "The Von Restorff effect"],
        "correct_index": 1,
        "source_citation": "Zeigarnik, B. (1927) & Masicampo & Baumeister (2011), JPSP.",
    },
    # --- ENGLISH (EN) · TIER 2 (ADAPTIVE PROGRESSION) ---
    {
        "slug": "cognitive-fluency-01-t2",
        "step_level": 1,
        "difficulty_tier": 2,
        "lang": "en",
        "title": "One Sentence",
        "subtitle": "Processing fluency calibration · Tier 2",
        "body": "When processing fluency is high, the mind spends its energy deepening comprehension rather than decoding visual clutter.",
        "question": "When processing fluency is high, where does the mind direct its energy?",
        "options_json": [
            "Decoding visual clutter",
            "Deepening comprehension",
            "Monitoring incoming notifications",
        ],
        "correct_index": 1,
        "source_citation": "Reber, Schwarz & Winkielman (2004), Processing Fluency",
    },
    {
        "slug": "working-memory-02-t2",
        "step_level": 2,
        "difficulty_tier": 2,
        "lang": "en",
        "title": "One Paragraph",
        "subtitle": "Working memory boundaries · Tier 2",
        "body": (
            "Human working memory can hold only a small number of independent chunks at any given moment. "
            "Crowded interfaces, pop-ups, and concurrent alerts rapidly saturate this narrow capacity, hindering the transfer of "
            "read sentences into long-term memory. A quiet reading surface protects working memory and strengthens recall."
        ),
        "question": "According to the passage, what do crowded interfaces and concurrent alerts hinder?",
        "options_json": [
            "Transferring read sentences into long-term memory",
            "Adjusting display brightness",
            "Selecting a reading typeface",
        ],
        "correct_index": 0,
        "source_citation": "Cowan, N. (2001). The magical number 4 in short-term memory. BBS.",
    },
]


async def seed_initial_contents(db: AsyncSession) -> int:
    inserted = 0
    for item in INITIAL_CONTENTS:
        stmt = select(Content).where(Content.slug == item["slug"], Content.lang == item["lang"])
        exists = (await db.execute(stmt)).scalar_one_or_none()
        if exists:
            continue
        body = item["body"]
        words = len(body.split())
        score = compute_atesman_readability(body)
        db.add(
            Content(
                slug=item["slug"],
                step_level=item["step_level"],
                difficulty_tier=item["difficulty_tier"],
                lang=item["lang"],
                title=item["title"],
                subtitle=item["subtitle"],
                body=body,
                word_count=words,
                readability_score=score,
                question=item["question"],
                options_json=item["options_json"],
                correct_index=item["correct_index"],
                source_citation=item["source_citation"],
            )
        )
        inserted += 1
    if inserted:
        await db.commit()
    return inserted
