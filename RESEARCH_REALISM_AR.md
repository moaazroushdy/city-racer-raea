# بحث: إيه اللي بيخلي لعبة سباق عربيات في المتصفح واقعية وممتعة؟ (GTA-like)

> **الخلاصة في سطر:** الواقعية مش جرافيك بس. الإحساس بييجي من 4 طبقات بالترتيب: **(1) فيزياء عربية لها وزن وبتفقد التماسك، (2) كاميرا وصوت بيبيعوا السرعة، (3) إضاءة/انعكاسات PBR مظبوطة، (4) مدينة حية حوالين اللاعب بس (مش محاكاة مدينة كاملة).** لو الطبقة الأولى ضعيفة، العربية هتبقى «صندوق بيتزحلق» مهما كان الموديل حلو [3].

> ⚠️ **حدود البحث:** Rockstar لم تنشر معمارية GTA الداخلية؛ كلام المرور/الـNPC تحت هو استنتاج من أنماط ألعاب العالم المفتوح العامة وبراءة اختراع منشورة، مش حقائق مؤكدة عن GTA نفسها [13][14].

---

## الجدول الرئيسي: الرافعة / ليه مهمة / تنفيذ رخيص في المتصفح / الأولوية

| # | الرافعة | ليه بتفرق في الإحساس | تنفيذ رخيص في المتصفح (Three.js) | الأولوية |
|---|---|---|---|---|
| 1 | **نموذج عربية Raycast** (هيكل واحد + 4 أشعة تعليق) | ده النموذج القياسي في الألعاب: العجلات مش أجسام فيزيائية بتلف وتخبط في المضلعات، بل أشعة من الهيكل بتحسب قوة السوستة والتماسك عند نقطة اللمس — ثابت وسريع وقابل للضبط [4][6] | `Three.js` للرسم + `Rapier3D` (WASM) بـ`DynamicRayCastVehicleController`؛ خطوة فيزياء ثابتة 1/60 مع substeps. بديل أخف للبروتوتايب: cannon-es (JS صغير ~150KB) لكن Rapier هو التوصية للإنتاج والمركبات [7][8] | **MVP** |
| 2 | **نقل الوزن Weight Transfer** | فرملة = مقدمة تغوص وتحمّل الكاوتش الأمامي وتخفف الخلفي؛ تسارع = مقدمة تترفع؛ ملف = جسم يميل لبرّه. العين بتقرأ الحركة دي «كتلة» قبل ما تلاحظ السرعة القصوى [3]. وبيغيّر التماسك فعليًا لكل عجلة [2] | يطلع طبيعيًا من هيكل ديناميكي بكتلة حقيقية (~1150kg) + سوست ناعمة + مركز ثقل منخفض (ballast تحت الأرضية) عشان تميل من غير ما تتقلب [3]. معادلات صريحة لو نموذج مخصص: `longitudinal = m·a·h_cg / wheelbase` و`lateral = m·a_lat·h_cg / track` [2] | **MVP** |
| 3 | **التعليق Suspension** | من غيره العربية ملزوقة في الأرض = لعبة أطفال. السوست بتسمح بـpitch/roll وامتصاص الرصيف والمطبات [3][4] | سوستة+مخمّد لكل عجلة: `F = stiffness×compression + damping×compressionVelocity`. تردد طبيعي لعربية ركاب 1.2–1.6Hz، ونسبة تخميد 0.3–0.7 (أقل من 0.2 = نطّاط، قريب من 1 = قاسي) [1][4]. Sag حوالي 8سم تحت الوزن بيدي مساحة للميل [3] | **MVP** |
| 4 | **تماسك الكاوتش Tire Grip (Pacejka مبسّط)** | التماسك اللي «بيخلص» تدريجيًا هو سر المتعة: انزلاق بيبدأ ناعم ويرجع، مش قطع مفاجئ. Pacejka المبسّط بيدي ذروة ناعمة وذيل انزلاق قابل للضبط، مناسب للـsimcade والدريفت والعالم المفتوح [1] | `F = D·sin(C·atan(B·slip − E·(B·slip − atan(B·slip))))` بزاوية انزلاق جانبية ونسبة انزلاق طولية لكل عجلة؛ قيم بداية: B=10–15 جانبي، C=1.3–1.9، D=1 مضروب في الحمل [2]. دائرة/إهليج احتكاك: الفرملة+الملف معًا بيشاركوا نفس ميزانية التماسك [1] | **MVP** (مبسّط) |
| 5 | **الدريفت Drift** | لحظة كسر التماسك الخلفي والتحكم فيها هي ذروة المتعة في GTA-like. بيحصل طبيعيًا لما البنزين يشبّع تماسك الخلف أو الهاند بريك يقلله [1][3] | هاند بريك يقلل grip الخلف فجأة (مثال مقاس: خلفي 3.2→1.3 مقابل أمامي 2.6 للثبات) [3] + دخان + علامات كاوتش + صوت صرير (انظر #15) + عداد نقاط دريفت | **MVP** |
| 6 | **التوجيه Steering** | توجيه حاد على سرعة عالية = عربية عصبية بتتقلب؛ بطيء على سرعة منخفضة = شاحنة. الإحساس الصح: زاوية قصوى بتقل مع السرعة وعودة ناعمة للمنتصف | حد أقصى لزاوية العجل يتناقص مع السرعة (speed-sensitive)، تنعيم إدخال (lerp بمعدل ثابت)، Ackermann تقريبي (العجلة الداخلية تلف أكتر)، ومساعدة خفيفة ضد الـoversteer للاعب الكيبورد. دي قرارات ضبط (tuning) مش فيزياء — تتظبط بالتجربة | **MVP** |
| 7 | **كاميرا المطاردة + FOV ديناميكي** | السرعة إدراك مش رقم: FOV واسع بيشد أطراف الشاشة وبيخلي نفس الحركة أسرع بكتير؛ الألعاب بتوسّع FOV مع السرعة وتضيّقه في الملفات من غير ما اللاعب يلاحظ [9][10] | كاميرا chase بـspring/damping (تتأخر سنة في الملفات وتلحق)، FOV من ~62° واقف لـ~75–82° عند السرعة القصوى/NOS بـlerp ناعم، كاميرا تنخفض وتقرب من الأرض مع السرعة. أوضاع إضافية لاحقًا: hood/bumper = إحساس سرعة أعلى [10] | **MVP** |
| 8 | **التدفق البصري Optical Flow (عناصر قريبة من الطريق)** | المخ بيقرأ السرعة من حركة أطراف مجال الرؤية: عناصر قريبة (حواجز، أعمدة، مباني، خطوط طريق) بتطير بسرعة، والبعيدة بطيئة — الفرق ده هو إحساس السرعة نفسه [9] | كثافة props ملاصقة للطريق (أعمدة نور، حواجز، شجر، لافتات) حتى لو بسيطة، وخطوط حارات واضحة ومتكررة. أرخص «سرعة» في اللعبة كلها — أهم من رفع السرعة القصوى [9] | **MVP** |
| 9 | **Motion Blur + اهتزاز كاميرا** | بيحاكي ضبابية الحركة الحقيقية وغياب قوى G؛ من غيره السرعة بتبان بطيئة/مقطعة، خصوصًا على فريم ريت أقل [10][11] | الأرخص: اهتزاز كاميرا صغير متناسب مع السرعة (Perlin noise) + vignette/speed-lines خفيفة عند NOS [5]. الـmotion blur الحقيقي (post-process) أغلى لكل بكسل — خليه إعداد اختياري لاحقًا مع إمكانية إطفاء | اهتزاز **MVP** / blur **لاحقًا** |
| 10 | **إضاءة PBR + Tone Mapping + Environment** | المعدن من غير خريطة بيئة بيبان أسود، وكل حاجة من غيرها بلاستيك. الـACES tone mapping + sRGB + IBL هي الطبقات اللي بتنقل المشهد من ديمو تقني لصورة كونسول، وتكلفتها قريبة من الصفر [15][16] | `outputColorSpace = SRGB`، `ACESFilmicToneMapping` exposure ~1.05–1.1، و`scene.environment` من `RoomEnvironment` عبر PMREM (من غير ملف HDR) [15][16]. هيكل العربية: `MeshPhysicalMaterial` بـclearcoat للدهان اللامع [17] | **MVP** |
| 11 | **ظلال Shadows** | من غير ظل، العربية «عايمة» فوق الأسفلت. ظل واحد حاد من الشمس بيبيع الوزن والمكان [16] | `DirectionalLight` واحد بظل PCF، خريطة 2048 (1024 موبايل)، وكاميرا ظل صغيرة بتتبع اللاعب (مش المدينة كلها) عشان الحدة والتكلفة. ظلال مزيّفة (blob) للعربيات البعيدة/المرور | **MVP** |
| 12 | **انعكاسات Reflections** | دهان عربية بيعكس السما والمباني = واقعية فورية. انعكاسات ray-traced حقيقية غالية على المتصفح | رخيص وكافي: environment map (من #10) على الدهان والزجاج + `envMapIntensity` مضبوط [17]. لاحقًا: انعكاس مستوٍ (planar reflector) لأسفلت مبلول بالليل بس، أو SSR — الاتنين اختياريين ومكلفين | Env **MVP** / حقيقي **لاحقًا** |
| 13 | **Bloom + Fog** | اللمبات والنيون من غير bloom مش «سخنة»؛ والضباب بيدي عمق وبيخبي نهاية العالم وحدود الرسم [16] | `EffectComposer`: Render → `UnrealBloomPass` (قوة ~0.28–0.5، threshold عالي ~0.85–1.0 عشان بس اللمبات تنوّر) → OutputPass أخيرًا [15][16]. Fog بلون السما من 30% لـ100% مسافة الرؤية. على الموبايل: إطفاء الـcomposer كله [15] | Fog **MVP** / Bloom **MVP خفيف** (قابل للإطفاء) |
| 14 | **صوت المحرك Engine Audio** | الصوت بيقفل إحساس السرعة: عربية صامتة على 120 بتبان مملة. لوب واحد ممدود على كل الـRPM = ماكينة خياطة [11][18] | WebAudio توليدي من غير ملفات: مذبذبات sawtooth عند تردد الإشعال (RPM×cylinders/120) + هارمونيكس + نويز مفلتر للعادم، أو 3–4 لوبات RPM بـcrossfade. RPM مزيف بسن منشار على شرائح سرعة (نقلات) لو مفيش جيربوكس: `rpm = idle + (redline−idle)·frac(speed/band)` مع هبوط قصير عند النقلة [18]. المدخلات: rpm/throttle/load/slip [18] | **MVP** |
| 15 | **صوت الكاوتش/الانزلاق + رياح** | الصرير هو إشارة «أنت على حد التماسك» سمعيًا، وبيعلّم اللاعب الدريفت من غير شرح. الرياح بتتصاعد مع السرعة وبتثبّت الإحساس [11][18] | نويز أبيض عبر bandpass ضيق، حجمه = مقدار slip الجانبي/الطولي فوق عتبة؛ نويز منخفض مفلتر للرياح بحجم ∝ السرعة². طبقات منفصلة: engine / skid / wind / crash عشان المكس [18] | **MVP** |
| 16 | **مرور AI Traffic** | مدينة من غير عربيات = حلبة فاضية. المرور بيخلق عوائق حية ومواقف near-miss ومطاردات. الحل القياسي: شبكة طرق (nodes/links) + نموذج متابعة سيارة + spawn/despawn حوالين اللاعب + محاكاة أرخص كل ما بعدت [13][14] | رسم حارات كـgraph بسيط (شبكة شوارع = nodes عند التقاطعات)، كل عربية تتبع حارتها وتفرمل حسب الفجوة قدامها (IDM مبسّط: سرّع لو الفجوة كبيرة، افرمل لو صغرت — بيولّد موجات فرملة واقعية) [14]، إشارات مرور state machine، spawn في حلقة 80–150م برّه الكاميرا وdespawn وراها، كلاكس/فرامل مضيئة عند اقتراب اللاعب. 10–20 عربية حوالين اللاعب تكفي [19] | **MVP** (بسيط) |
| 17 | **مشاة Pedestrians** | بيبيعوا «مدينة عايشة» وبيخلقوا مخاطرة أخلاقية/لعبية. GTA بيحلها بحلقات محاكاة: قريب = AI كامل، وسط = مسار جاهز، بعيد = إحصائي [13] | MVP: شخصيات low-poly بتمشي على رصيف (مسارات مستقيمة)، تهرب/تصرخ لو عربية قربت بسرعة. بدون فيزياء كاملة إلا القريبين جدًا. مثال متصفح شغال: 26 ماشي بيهربوا ويتصلوا بالشرطة [19] | **لاحقًا** (أو نسخة بدائية MVP+) |
| 18 | **تصادمات Collisions** | خبطة من غير رد فعل = عالم كرتون. اللاعب بيجرّب يخبط أول حاجة | فيزياء Rapier للهيكل ضد مباني/حواجز/عربيات مرور (أجسام بسيطة)، props خفيفة قابلة للطيران (صناديق، مخاريط، براميل) بأجسام ديناميكية نائمة لحد ما تتلمس. رد فعل فوري: اهتزاز كاميرا + صوت خبطة متناسب مع الـimpulse + شرار [20] | **MVP** |
| 19 | **تلف Damage** | عربية بتتخبط وتفضل جديدة = مفيش عواقب. التلف البصري التدريجي بيخلي كل خبطة لها تمن | رخيص وفعّال: دفع رؤوس (vertices) قريبة من نقطة الخبطة لجوه بـfalloff ناعم وسقف أقصى لكل جزء (باب 0.38م، سقف 0.30م)، عتبة قوة عشان الخدش ما يشوّهش [20]؛ + دخان/نار على مراحل + أجزاء تتفك (صدام/باب) لاحقًا + تأثير على الأداء (عزم أقل/انحراف توجيه) في مراحل متقدمة [21] | تشويه بسيط+دخان **MVP** / أجزاء تتفك **لاحقًا** |
| 20 | **خريطة مصغرة Minimap + GPS** | في مدينة مفتوحة اللاعب بيضيع؛ الخريطة هي عقد الثقة. GTA بيخليها ديناميكية (تظهر عند الحاجة) أو ثابتة حسب اختيار اللاعب [22] | Canvas 2D: رسم شبكة الشوارع مرة واحدة في صورة، وكل فريم قصّ نافذة حوالين اللاعب وتدويرها مع اتجاهه + سهم لاعب + نقاط أهداف/شرطة. خط GPS بـA* على نفس graph المرور (#16) — نفس البنية تخدم الاتنين. عدّاد سرعة + RPM جنبها | **MVP** (بدون GPS أولًا) |
| 21 | **دورة ليل/نهار Day Cycle** | نفس المدينة بتتولد من جديد كل ساعة: غروب ذهبي، ليل نيون وكشافات. أرخص محتوى بصري متجدد [19] | متغير وقت واحد يحرّك: زاوية/لون الشمس، لون السما والضباب (lerp بين keyframes)، شدة الـenvironment. بالليل: كشافات عربية اللاعب SpotLight حقيقي واحد/اتنين + باقي العربيات emissive + sprites، شبابيك مباني emissive بتولّع، أعمدة نور بـsprite glow (مش أنوار حقيقية). يوم كامل ~10–12 دقيقة [19] | **MVP** (نسخة مبسطة) |
| 22 | **كثافة المدينة City Density** | مباني عارية متباعدة = مدينة أشباح. الكثافة البصرية (شبابيك، لافتات، أرصفة، props) أهم من مساحة الخريطة | Instancing للمباني/الأعمدة/الشجر (draw calls قليلة)، واجهات بـtexture atlas فيه شبابيك ولافتات، تنويع ارتفاع/لون بذرة عشوائية، LOD واستبعاد بالمسافة، props قريبة من الطريق أولوية (#8). شبكة 5×5 بلوكات متقنة > خريطة ضخمة فاضية [19] | **MVP** |
| 23 | **Game Feel / Juice** | الفرق بين «بيتحرك» و«ممتع»: كل فعل له رد فعل فوري متعدد الحواس | حزمة رخيصة: علامات كاوتش (ribbon decals)، دخان دريفت/غبار (particles بـpooling)، شرار خبطات، اهتزاز كاميرا وFOV kick عند NOS، صوت whoosh ونقاط عند near-miss، نقاط دريفت/قفز، فلاش خفيف عند الخبطة. كلها أنظمة جسيمات/أصوات معاد تدويرها — تكلفة شبه صفر | **MVP** (الأساسيات) |
| 24 | **أداء ثابت 60fps** | فريم ريت واطي/متذبذب بيقتل إحساس السرعة أكتر من أي نقص جرافيك؛ الحركة بتبان قفزات مش انسياب [10] | `pixelRatio = min(devicePixelRatio, 2)`، فيزياء ثابتة الخطوة، pooling لكل حاجة بتتولد/تموت، نوم الأجسام الساكنة، إعدادات جودة (ظل/bloom/مسافة رسم) تتظبط تلقائيًا حسب الفريم تايم. محاكاة بس حوالين اللاعب في حلقات [13] | **MVP** (شرط، مش ميزة) |

---

## ترتيب البناء المقترح (MVP ← لاحقًا)

**MVP — «العربية بتحسس والمدينة عايشة»:**
1. Raycast vehicle (Rapier) + نقل وزن + تعليق + Pacejka مبسّط + هاند بريك دريفت (#1–6)
2. كاميرا مطاردة + FOV ديناميكي + props قريبة من الطريق (#7–8) + اهتزاز خفيف (#9)
3. ACES + environment + ظل شمس واحد + fog + bloom خفيف (#10–13)
4. صوت محرك توليدي بنقلات مزيفة + صرير + رياح (#14–15)
5. مرور بسيط على graph حارات + إشارات + spawn حوالين اللاعب (#16)
6. تصادمات + تشويه بسيط + دخان + شرار (#18–19)
7. Minimap canvas + عدّاد سرعة (#20)، دورة ليل/نهار مبسطة (#21)، مدينة instanced كثيفة (#22)
8. Juice الأساسي: علامات كاوتش، دخان، near-miss (#23) — وكل ده على 60fps (#24)

**لاحقًا — «الواقعية العميقة»:**
- Motion blur حقيقي، انعكاس أسفلت مبلول/SSR، مطر
- مشاة بهروب وردود فعل، شرطة بمطاردة ونجوم wanted (state machine: مطاردة/بحث/استسلام بناءً على آخر مكان معروف [13])
- أجزاء عربية تتفك، تلف بيأثر على الأداء، إصلاح/جراج
- GPS بخط مسار A*، مهمات/سباقات، راديو (موسيقى مولّدة)
- عربيات متعددة بضبط مختلف (عضلات/رياضية/شاحنة)، كاميرات hood/cockpit

## أخطاء قاتلة تتجنبها
- ❌ تحريك العربية بـ`transform.Translate` بدل قوى فيزيائية — مفيش وزن ولا انزلاق طبيعي [5]
- ❌ نسيان التعليق — العربية الملزوقة في الأرض لعبة أطفال مهما كان الموديل [3][5]
- ❌ لوب محرك واحد ممدود على كل السرعات، أو RPM متناسب مع السرعة من غير نقلات [18]
- ❌ محاكاة المدينة كلها طول الوقت — بس حلقة حوالين اللاعب، والباقي وهم إحصائي [13][14]
- ❌ رفع السرعة القصوى بدل بيع الإحساس (FOV + optical flow + صوت) [9][10]
- ❌ أنوار حقيقية كتير بالليل — كشاف اللاعب بس، والباقي emissive/sprites

---

## المصادر

1. 3D Vehicle Physics: Raycast Suspension, Pacejka Tires, and Drift Tuning Guide — https://docs.mint.gg/guides/3d-vehicle-physics-raycast-suspension-pacejka-tires-and-drift-tuning-guide
2. Designing Fast Vehicle Physics for Infinite Driver — https://benzar.co.uk/devlog/infinite-driver-car-physics/
3. Three.js Car Physics: Why GTA-Style Driving Feels So Good — https://www.shanebrumback.com/articles/threejs-car-physics-gta-style-driving.html
4. Vehicle physics: suspension, wheels and traction — https://enterprisecampus.net/courses/video-game-physics/06-05-vehicle-physics
5. Racing Game Physics Explained: Drift, Grip, and Vehicle Simulation — https://gameandanimearmy.com/blog/racing-game-physics-tutorial-drift-simulation-2026
6. Building the Best Browser Game to Learn Formula 1 Physics (Three.js + Rapier raycast) — https://dipakwani.com/2026/10/21/f1-physics-engine-in-the-browser/
7. Game physics for web games (Rapier vs cannon-es vs Ammo) — https://cinevva-site.pages.dev/tutorials/game-physics-libraries
8. Three.js Physics (Cannon / Rapier) — https://www.iwantcoding.com/threejs/physics
9. How Racing Games Create the Feeling of Speed (optical flow, FOV) — https://www.loanhelp.online/blog/how-racing-games-simulate-speed/
10. Why Are Racing Games So Slow (FOV, fps, motion blur) — https://pcgaminguniverse.com/why-are-racing-games-so-slow/
11. How video games trick your brain into feeling fast (FOV, blur, audio) — https://antidote.gg/how-video-games-trick-your-brain-into-feeling-fast/
12. How to Make Racing Games Feel Faster — https://www.Makeuseof.Com/how-to-optimize-racing-games/
13. Are the NPCs in GTA 6 AI? (simulation LOD rings, state machines — inference, not official) — https://thita.ai/blog/system-design/gta-6-npc-ai-wanted-system
14. GTA 6 Traffic AI Explained (road graph, IDM car-following, spawning — educated guess) — https://justcompiled.dev/videos/gta-6-traffic-ai/
15. A four-pass post stack — bloom, FXAA, IBL from RoomEnvironment — https://metaworldos.com/en/blog/tank-battle-post-processing-stack-bloom-fxaa-pmrem
16. Three.js cinematic look: tone mapping, light, fog and bloom — https://opendrama.ai/create/skill/threejs-cinematic-look
17. Three.js AAA Graphics Builder (PBR recipes, clearcoat car paint) — https://www.agskills.dev/majidmanzarpour/threejs-game-skills/threejs-aaa-graphics-builder?file=references%2Fshader-cookbook.md
18. Engine and Tyre Audio Driven by RPM and Slip — https://excor.is/library/engine-and-tyre-audio-driven-by-rpm-and-slip
19. SOLMARINA GTA6-Clone (browser open-world: traffic, pedestrians, day/night, minimap — working reference) — https://github.com/rsuryatna/GTA6-Clone
20. Crumple Zone — How It's Made (vertex dent damage, contact-force thresholds) — https://www.vibespire.ai/crumple-zone/how-its-made.html
21. RCCP Damage System (mesh deformation, detachable parts, zone health) — https://www.bonecrackergames.com/demos/RCCP/New6/Documentation/11_damage_system.html
22. GTA 6 Navigation Experience: Minimap Options — https://beebom.com/gta-6-minimap-and-compass-navigation-experience-guide
