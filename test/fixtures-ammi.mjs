// n|items|what he typed|deed>target …  (rewrite: AMMI_WRITE=1 node test/ammi.test.mjs, and read every changed line by eye)
export default `
0|tissue|نشفت القهوه بالكلينكس قبل لا تلقط بالزوليه|dry>dallah
0|bucket|كبيت عليها مويه وفركتها فرك|pour>dallah dry
1|bucket|حطيت السطل تحت المكيف عشان العم ما يتبلل|put>ac
1|towel|لفيت راس العم بالفوطه وقلت له معليش|wrap>elder say>elder
1||قومت العم وقعدته بالطرف الثاني|~stand ~sit
1|tape|سديت الخرم حق المكيف باللزقه|plug>ac
2|pillow|غطيت الفتق بالمخده وقعدت فوقها|cover>sofa sit>sofa
2|tape|لزقت الفتق بالشطرطون|tape>sofa
3||نهزته من فوق الدله وفزعت له|~pull help>dallah
3|towel|مسحت ثوب الضيف بالفوطه|dry>guest
4|candle|شبيت الشمعه وحطيتها بنص المجلس|switch put>chandelier
4|torch|شغلت الكشاف ووزعت النور عليهم|switch switch>chandelier
4||رحت للطبلون ورفعت القاطع|switch>fuse_box
5|spoon|شلت اللعبه من الصحن بالملعقه|lift>toy
5||هاوشت البزران وطلعت اللعبه|~angry ~remove
6|phone|سويت نفسي اكلم بالجوال وانحشت|call run
6|coffee|صبيت له فنجال عشان يسكت شوي|give>elder
7||فكيت الشماغ شوي شوي من المسمار|open
7|hammer|دقيت المسمار لين دخل|hammer>nail
8|fan|شبيت المروحه على الدخان|switch>incense
8||فتحت الدرايش كلها|open>window
8|water|طفيت المبخره بالمويه|extinguish>incense
9|dates|قهويتهم تمر لين تجهز القهوه|give>guest give>elder
9|coffee|سويت قهوه جديده وعبيت الدله|cook>dallah fill>dallah
9||ارسلت الولد يجيب بن من البقاله|call come ~fetch>dallah
10||طفيت الجوال وحطيته بجيبي|unplug>phone hide>phone
10|pillow|كتمت صوت الجوال بالمخده|unplug>phone
11|shoe|عطيت الضيف جزمتي يمشي فيها|give>guest
11||دورت الجزمه تحت الكنب|seek>shoe fetch fetch>shoe
11|fish|اغريت البسه بسمكه عشان ترجع الجزمه|give>cat ~fetch>shoe
12||فزعت لابو سعود وشلت الستاره عنه|help>elder lift>curtain
12|ladder|طلعت السلم وركبت الستاره|climb>curtain
12|hammer|سمرت الستاره بالجدار|hammer>curtain
13|shirt|لبست المعرس ثوب نظيف|give>groom
13|tissue|فركت البقعه بالمناديل|dry>groom
13|ice|حكيت ثوبه بالثلج|rub>groom
14|horn|دقيت البوري عشان يوخرون عني|sing
14|rope|ربطت السياره بالحبل في العمود|tie>sedan
14||نزلت رجلي من الباب اوقفها|enter>sedan stop>sedan
14|stone|حطيت حجر تحت الكفر|put>sedan
15|jack wrench|عفرت السياره وبدلت الكفر|swap>tire
15||وقفت على جنب وكلمت سطحه|run call come ~pull
15|pump|نفخت الكفر بالمنفاخ|blow>tire
16|pliers|رجعت الجنزير مكانه بالزراديه|repair>bike
16|oil|زيتت الجنزير وركبته|pour>bike repair>bike
16||شلت السيكل على كتفي وركضت|lift>bike run
17|flag|نزلت اصرف السيارات بالعلم|wave
17||دعست وقطعت الاشاره|switch>sedan ride
17|phone|دقيت على المرور يجون يصلحونها|call come ~repair
18|magnet rope|ربطت المغناطيس بالحبل وسحبت الجوال|use>manhole remove>phone
18|stick gum|لزقت علك بالعصا وطلعت الجوال|use>manhole remove>phone
18||دخلت يدي بالبلاعه وطلعته|insert remove>manhole
19|bone|رميت للكلب عظم|throw>dog
19|sandwich|حذفت السندويتش بعيد|throw>dog
19||وقفت وطالعت فيه وصرخت عليه|stop look shout
20|pump|نفخت الاستبنه|blow>tire
20||اشرت لاول سياره تمر|wave>suv
21|bag|لبست اكياس فوق النعال|wear
21|umb|فكيت الشمسيه ومشيت|shade trip
21|plank|حطيت لوح وعديت عليه|put>puddle trip>puddle
21||شلت نعالي بيدي وخضت بالمويه|lift>shoe trip>hero
22|card|ضغطت زر الالغاء لين طلعت البطاقه|switch>atm
22||رفست الصرافه|kick>atm
22|pliers|سحلت البطاقه بالزراديه|remove>atm
23|rope|لميت الاوراق وربطت الشنطه بالحبل|sweep>papers tie>bag
23|broom|كنست الاوراق بالمكنسه|sweep>papers
24||ركضت ورا الباص وانا ادق عليه|run>bus hit>bus
24|phone|طلبت اوبر|come ride>
24|horn|زمرت للباص لين وقف|sing
25|ice water|رشيت نعالي بمويه بارده لين فكت|spray>shoe
25|spoon|كشطت الزفت بالملعقه|remove
25||فصخت النعال ومشيت حافي|remove>shoe trip
26|paper|سحبت الورقه المحشوره وعبيت ورق جديد|remove>printer fill
26||عطيتها كف|hit
27|fan|حطيت المروحه قدامهم|put>ac
27|ice|وزعت عليهم ثلج|wave
27||صلحت المكيف بيدي|repair>ac
28||رجعت الملف من سلة المحذوفات|seek>laptop put>desk
28|papers|طبعت نسخه ثانيه|write
29||ضغطت زر الطواري|switch
29|crowbar|فكيت الباب بالعتله|open>elevator
29||دقيت الجرس وزعقت|hammer>bell shout
30||ارسلت ايميل ثاني اعتذر فيه|sorry
30|phone|دقيت على الدعم يسحبون الايميل|call
31|batt|غيرت بطاريه المايك|put>mic
31|speaker|مسكت البوق وكلمتهم فيه|hold call
31||رفعت صوتي وصارخت|shout shout
32|glue|غريت رجل الكرسي|tape>chair
32|tape|لفيت الرجل باللزق وقعدت|tape>chair sit
32||قمت وسويت نفسي امزح|stand distract>man laugh
33|towel|قلبت الكيبورد ونشفته|flip>keyboard dry>keyboard
33|rice|دفنت الكيبورد بالرز|put>keyboard
34|charger|شبكت الجوال بالشاحن|connect>phone
34||تسلفت شاحن من خويي|connect>phone
35||صرفته وقلت له مشغول|expel say
35|flower|عطيته ورده وقلت له سامحني|give>guest say>guest
36|lens|دققت بالفاتوره بالعدسه|check
36||قطعت الفاتوره|cut>money
36||كاسرت المحاسب لين نزل السعر|bargain
37|cream|رقعت الكيكه بالكريمه|pour>cake
37|knife|قصيت الخربان وبقيت الزين|cut>cake
37|cake|جبت كيكه غيرها|put>cake
38|balloon|نفخت بالونه ثانيه وعطيتها العروس|blow give>bride
38||ضحكت وصفقت عشان يضحكون|laugh clap
39||بعدت المايك عن السماعه|pull>mic
39|batt|فصلت السلك حق السماعه|unplug>speaker
40|chair|جبت كرسي من برا وقعدته عليه|put>guest ~sit
40|pillow|فرشت له مخده بالارض|put>chair
40||قمت من مكاني وعطيته كرسيي|stand put>chair ~sit>chair
41|phone|شبكت جوالي وشغلت شيله|connect>dj_booth switch
41|drum|طقيت الطبل وغنيت|sing sing
42|yarn|خيطت الفستان بابره وخيط|sew>bride
42|shmagh|سترتها بالشماغ|cover>bride
42|pins|شبكته بالدبابيس|connect
43|torch|نورت للعروس بالكشاف|switch
43|candle|وزعت شموع على الطريق|put>chandelier
44|coffee|طبخت قهوه ثانيه بالسريع|cook
44|water|خففت القهوه بالمويه وصبيتها|put>dallah fill>dallah
45|water|بخيت على الالعاب مويه|spray>fireworks
45||قلت للجيران هذا جزء من الحفله|say come ~repair
46|dates|غمست التمر بالعسل وعطيته الجده|give>grandma
46||رحت جبت علبه حلاوه ثانيه|trip put>sweets
47|sand|رشيت رمل على الارض عشان ما يتزحلقون|put>puddle
47|drum|ضبطت لهم الايقاع بالطبل|sing
48|tissue|نشفت فستان العروس بالمناديل|dry>bride
48||مسكت البزران وقعدتهم|hold>boy ~sit
48|ball|لهيت البزران بالكوره|dance
49|charger|شحنت الكاميرا|connect>camera
49|phone|صورتهم بجوالي|film
50||طلعت الدرج على رجولي|climb>escalator
50|horn|صرخت بالناس يوخرون|shout
51||ناديت عليه بالمايك|lure>boy
51|balloon|طلعت بالونه فوق عشان يشوفها ويجي|lure>boy
51||شلته على كتفي وديته لامه|lift ~go ~jump seek>boy
52||عدلت العربه وشلت البيض|repair>cart lift>egg
52|broom|كنست البيض المكسر|sweep>egg
53||رحت لكاشير ثاني|trip
53|coin|حطيت الفلوس على الطاوله ومشيت|put>table trip
54|tape|حطيت لزقه جروح على رجلي|heal>man
54|oil|دهنت الجزمه بزيت|pour>shoe
54||فصختها ومشيت حافي|remove trip
55|torch|ولعت الكشاف ومشيت قدامهم|switch trip
56||غمضت عيوني ولفيت ظهري|cover spin>man
56|phone|طالعت بالجوال لين وصلنا|look
57|broom|لميت القزاز بالمكنسه|sweep>cup
57|glue|لزقت الكوب|tape>cup
58|phone|سويت نفسي مشغول بالجوال|distract
58||شريت منه وخلصت|pay>guest
58||انحشت وتخبيت ورا الرف|run hide
59||استنيت لين طلع واحد ووقفت مكانه|wait ride>sedan
59|cone|حجزت الموقف بكرسي|put
60|ladder|نطيت ولحقت على الخيط|jump chase>balloon
60|balloon|عطيت الورع بالونه بدالها|give>boy
60|candy|سكته بحلاوه|give
61|coin|دفعت كاش|pay>cashier
61||حولت له الفلوس|pay>cashier
62|hammer|عدلت المسمار بالمطرقه|hammer>nail
62|pliers|شلعت المسمار ودقيت غيره|remove>nail hammer>plank
63|screwdriver|فكيت البراغي بالمفك بيدي|repair
63||شبكت المثقاب بمولد|connect>drill
64|towel|مسحت الصبغ بفوطه وتنر|dry
64|paper|فرشت جرايد على الصبغ|put
65|rope|ربطت السلم بالحبل عشان ما يزل|tie>ladder
65|colleague|خليت خويي يمسك السلم|come ~hold
66|glue|لصقت الخشبتين بالغرا وشديتها|tape>plank pull>plank
66|hammer|سمرت الخشبه بمسامير|hammer>plank
67|screwdriver|ركبت مفصلات الباب|repair>door
67||سندت الباب بظهري|put>door
68|mask|عطيت العامل كمامه|give>worker
68|water|رشيت مويه على الغبار|spray
68|broom|كنست الورشه|sweep
69|tape|لفيت البايب بشريط|tape>pipe
69|wrench|شديت الماسوره بالمفتاح|repair>pipe
69||قفلت المحبس|close>pipe
70||دورت العده بالسياره|seek>toolbox
70||تسلفت عده من جاري|fetch>toolbox
71|oil|زيتت المكبس وسحبت يدي|pour>vise trip
71|crowbar|فتحت المكبس بالعتله وفكيت يدي|open>vise
72|bucket|حطيت سطل تحت النقاط|put
72||وخرت الطاوله عن المكيف|touch>table
73|glove|لبست قفازات وطفيت الطبلون|wear switch>fuse_box
73||نفضت يدي وضحكت معهم|shake dance
74|sand|نسمت الكفرات وطلعت|hiss>pickup switch>pickup
74|plank|حطيت اخشاب تحت الكفرات ودعست|put>pickup switch>pickup
74||حفرت قدام الكفرات بيدي|dig>pickup
74|rope|سحبنا السياره بجيب خويي|pull>pickup
75|rope|شديت الحبال ودقيت الاوتاد|pull>tent stake>tent
75||ركضت وراها ومسكتها|run hold
76|plank|رقيت الجيب فوق لوح|put>suv
76|wood|زودت الحطب على النار|put>fire_pit
77|charcoal|شبيت الفحم من جديد|switch
77|fan|هفيت على الجمر بالمهفه|blow
78|towel|مسحت الشاهي وطردت النمل|dry>ants expel>ants
78|sugar|حطيت سكر بعيد عشان يروح له النمل|lure>ants
79|bone|رميت عظم للكلاب|throw>dog
79|stick|حشت الكلاب بالعصا|scare>dog
80|umb|غطيت الفرش بالشمسيه|shade>blanket
80||دخلت الفرش داخل الخيمه|insert>blanket
81|compass|مشيت على البوصله|look trip
81||مشيت على النجوم|look trip
82|wood|شبيت ضو وحميت القهوه|switch>fire_pit put>fire_pit
82||لحفتهم ببطانيات|cover
83|stick|طاردت الثعلب بالعصا|chase>fox
83|fish|رميت له سمكه وخذت الاكل منه|throw>fox remove>food
84|stone|رفعت السياره بالحجر وبدلت الكفر|put>pickup swap>tire
84|gum|سديت الثقب بعلك ونفخته|plug>pickup blow>pickup
85|drum|طبلت فوق روسهم|sing>man
85|water|رشيت وجيههم مويه|spray>man
85||صحيتهم واحد واحد|wake
86||رفعت الطاوله ورجعت الاكل|lift>table put>food
86|rope|ثبت الطاوله بالحبل|tie>table
87||طفيت الغاز ووخرت الحليب|switch>stove expel>milk
87|sponge|مسحت الغاز بالسفنجه|dry>stove
88||طلبت مندي من المطعم|call come ~fetch>pot
88|bread|حطيت خبزه فوق الرز تسحب الحرقه|put>pot
88||كشطت الرز الزين من فوق|remove>pot
89|lid|غطيت المقلاه|cover>pan
89|glove|لبست قفاز وكملت قلي|wear
90||وصلت اسطوانه غاز جديده|repair>gas_cylinder
90|charcoal|كملت الطبخ عالفحم|switch>fire_pit put>pot
91|ice|حطيت ثلج بالثلاجه|put>fridge
91||شبكت فيش الثلاجه زين|plug>fridge
91||وديت الاكل لثلاجة الجيران|take>food trip
92|glasses|لبست نظاره وكملت تقطيع|wear cut>onion
92|tissue|لفيت صبعي بمنديل|heal>man
92|ice|حطيت البصل بالثلج اول|put>onion
93|broom|لميت الصحن المكسور|sweep>plate
93||شغلت التلفزيون اغطي عالصوت|switch>tv sing
94|sugar|زودت السكر وحركتها|pour>dallah mix>dallah
94|cardamom|حطيت هيل زياده|pour>dallah
95|plate|طفيت المحمصه وشلت الخبز بالملقاط|extinguish>toaster remove>toaster
95||فتحت الشباك يطلع الدخان|open>window
96|plunger|ضغطت بالشفاطه لين سلكت|hold
96|wire|سلكتها بسلك|open
97|phone|دقيت على امي اخذ الوصفه|call come ~take
97||طبخت على ذوقي|cook>pot
98|knife|قشطت المحروق بالسكين|remove>cake
98|cream|غطيت الحرق بالكريمه|pour>cake
99|cardamom|عدلت الكرك بالهيل|cook>teapot
99|water|وزعت عليهم مويه بارده|wave
0|tissue|قعدت امسح القهوه بالكلينكس لين راح اللون|dry>dallah
0||قلبت الزوليه على الوجه الثاني|flip>carpet
0||حطيت الطاوله فوق البقعه وسكتنا|put>table ~calm
0|water|كبيت مويه على البقعه وفركتها|pour>dallah dry>dallah
1||زحيت العم عن المكيف|push>elder
1|bucket|ركيت السطل تحت المكيف|put>ac
1|umb|خليت العم يمسك الشمسيه|shade>elder
1||قلت للعم قم اجلس هنا|say
2|tape|شطرطت الفتق|tape>sofa
2|pillow|دسيت الفتق بالمخده|cover>sofa
2||جلست على الفتق عشان محد يشوفه|sit>sofa
2|yarn|خيطت الكنبه بالخيط|sew>sofa
3||قلت له قوم يا رجال انت جالس على الدله|say>guest
3|towel|نشفت ثوبه من ورا|dry>guest
3|shirt|عطيته ثوب يلبسه|give>guest
4|torch|نورت المجلس بالكشاف|switch
4||كلمت شركة الكهرب|call
4||خليت كل واحد يشغل فلاش جواله|~switch
4|candle|شبيت شمعه وحطيتها بالنص|switch put>chandelier
5|spoon|شلت اللعبه بالملعقه|lift>toy
5||عطيت البزران لعبه ثانيه|give ~play
5||غرفت من الجهه الثانيه|pour
6|phone|سويت اني اكلم وطلعت|call trip
6|dates|سديت حلقه بتمره|give>elder
6||قلت له ياعم كمل بعدين|say
6||انسدحت ونمت|sleep
7|ruler|فكيت الشماغ من المسمار بالمسطره|open>man
7||نزعت المسمار بيدي|remove>nail
7||خليت خويي يفك الشماغ|~open
8|fan|هفيت الدخان برا|blow>incense
8||فتحت الدريشه|open>window
8||طلعت المبخره للحوش|remove>incense
9|karak|صبيت لهم كرك بدال القهوه|give>guest give>elder
9||ارسلت ولدي يجيب قهوه من الجيران|call come ~fetch>dallah
9||طبخت لهم قهوه بسرعه|cook>dallah
10||حطيته صامت وابتسمت|extinguish>phone laugh
10|tissue|لفيت الجوال بالمناديل|wrap>phone
10||كحيت بصوت عالي عشان اغطي على الرنه|cough
10||رميت الجوال من الدريشه|throw>phone
11||شفت كاميرات البيت|look
11||عطيت الضيف نعالي|put>shoe
11|torch|دورت الجزمه بالكشاف|seek>shoe fetch fetch>shoe
11|fish|قايضت القطو السمكه بالجزمه|swap>cat
12||رفعت الستاره عن ابو سعود|lift>curtain
12|ladder|ركبت السلم وعلقتها من جديد|climb>curtain
12||ناديت العيال يشيلونها معي|shout ~lift
13|ice|حطيت ثلج على البقعه|put>groom
13|shirt|بدلت للمعرس ثوبه|give>groom
13|shmagh|غطيت البقعه بالبشت|cover>groom
13||عطيته ثوبي|give>groom
14|rope|ربطت الحبل بعمود|tie>lamp_post
14||سحبت الجلنط|stop>sedan
14||نزلت السرعه بالقير|stop
14|pillow|حطيت مخدات قدام السياره|put>sedan
15|wrench|فكيت الصواميل وركبت السبير|repair>speaker
15||اتصلت على نجم|call
15||وقفت على كتف الطريق وشغلت الفلشر|stop switch>lamp
15|balloon|نفخت بالونه وحشيتها في الكفر|blow insert>tire
16|pliers|رجعت الجنزير بالزراديه|repair>bike
16|oil|زيتت السلسله وركبتها|pour>bike repair>bike
17|flag|وقفت بنص الشارع انظم السير بالعلم|wave
17|horn|ناديت على السواقين بالميكرفون واحد واحد|wave
17||اتصلت على المرور|call come ~order
17|stick|ضربت الاشاره بعصا|hit>traffic_light
18|magnet|ربطت المغناطيس بخيط ونزلته|tie tie put>manhole
18||نزلت يدي وطلعت الجوال|enter remove>phone
18|rope|دليت الحبل لين علق الجوال|put>manhole
18||كلمت البلديه يفتحون البالوعه|call
19|bone|حذفت العظمه بعيد|throw>dog
19|ball|شتت الكوره للكلب|kick>dog
19||صرخت على الكلب لين هج|shout>dog
19||طلعت فوق السياره|climb>sedan
20|balloon|عبيت الكفر بالونات|fill>tire
20||اشرت للسيارات توقف|wave
20||قلت خلنا نمشي على رجولنا|say trip
21|bag|لبست كيس على رجولي|wear
21|plank|سويت كوبري بالخشب|build
21||نقزت من بلكه لبلكه|jump
21||خليت خويي يشيلني على ظهره|~lift
22|horn|ناديت حارس البنك|shout>security
22|paper|علقت ورقه عطلان وطلعت|hang>atm trip
23||ركضت ورا الاوراق|run>papers
23|box|لميت الورق بالكرتون|sweep>papers
23||ربطت الشنطه زين هالمره|tie>bag
24|shoe|ركضت وراه باقصى سرعه|run
24|camel|ركبت الناقه ولحقت الباص|come ride> chase>bus
25|ice|بردت الاسفلت بالثلج|cool
25|water|رشيت مويه على النعال|spray>shoe
26|ruler|نكشت الورقه العالقه|remove>printer
26||طبعت من مكتب ثاني|put>printer
26||فصلتها ورجعت شغلتها|unplug switch
26||كتبت التقرير بيدي|write
27|fan|هويت على المدير لين برد|blow>boss
27||نقلنا الاجتماع برا تحت الشجره|~leave
27|ice|وزعت ثلج على الموظفين|wave
28||دورت في الايميل لقيته|seek
28||قلت للمدير الملف اكله الكلب|say>boss
28||رسمت العرض على السبوره|write>screen
29|ruler|فتحت باب المصعد بالمسطره|open>elevator
29||دقيت زر الطوارئ|switch
29||طلعت من السقف زي الافلام|climb>roof
29||غنيت للمدير لين يجي الفني|sing come ~repair
30||سحبت الرساله قبل يقراها|write>laptop
30||قلت ان حسابي متهكر|say
30||طفيت النت عن الشركه كلها|unplug>laptop
31||تكلمت بصوت عالي بدون مايك|shout
31|horn|استخدمت المكبر بدال المايك|shout>man
31||غيرت بطارية المايك|put>mic
32||سويت نفسي اسوي ضغط|hold
32|tape|رقعت الكرسي باللزق|tape>chair
32||وقفت وكملت كلامي عادي|stop say
33|towel|نشفت الكيبورد بالفوطه|dry>keyboard
33||قلبت الكيبورد ونفضته|flip>keyboard shake>keyboard
33|fan|نشفته بالهوا|dry
34||استلفت شاحن من السكرتيره|connect>phone
34||رحت للمدير بنفسي|trip>boss
35||قلت له الله يعينك وسحبت|say>guest run
35||تمارضت وكحيت|cough
35|paper|وريته جدولي مليان|show
36|coin|دفعت بالقطاره|push>bus
36|glasses|راجعت الفاتوره بند بند|check
36||خليت المحاسب يقسطها|pay>boss
37|spoon|عدلت الكيكه بالملعقه|repair>cake
37|flower|زينت الكيكه بالورد|decorate>cake
37||اكلناها من الارض|eat
38|flower|عطيت العروس ورده تضحك|give>bride laugh
38||سويت للعروس حركات مضحكه|~laugh ~dance
38|tissue|مسحت دموعها|dry
39||وطيت الصوت|close>speaker
39||سحبت فيشة السماعه|unplug>speaker
39||وقفت بعيد عن السماعه|trip
40|pillow|فرشت له مخده|put>chair
40||قمت له من مكاني|stand put>chair ~sit>chair
40||جلسته على البوفيه|~sit
41|drum|دقيت لهم على الطبل|sing
41||شغلت شيلات من جوالي|switch
41||خليت المعازيم يصفقون ويغنون|~clap ~sing
42|tape|لزقت الفستان من ورا|tape>bride
42||خليت البنات يوقفون وراها|come ~stand
43|torch|ولعت الكشاف ولحقت العروس|switch chase>bride
43|candle|وزعت شموع على البنات|give>bride
43||فتحت فلاش الجوال|switch
44|dates|مشيت عليهم بتمر|trip
44||رحت للمقهى وعبيت الدله|trip fill>dallah
44||قلت لهم القهوه بالطريق|say>guest
45|water|طفيتها بالمويه قبل تنفجر|extinguish
45||ابعدت الناس عن الالعاب|~back
45||خليت الناس تصور وتستانس|~film ~cheer
46|dates|عطيت الجده تمره|give>grandma
46||بست راس الجده واعتذرت|kiss>grandma sorry
46||قسمت حلاوتي نصين بيني وبينها|split>sweets
47|sand|نثرت رمل على الارض|put>puddle
47||فصخوا جزمهم ودبكوا|dance
47||مسكتهم واحد واحد عشان ما يطيحون|hold>guest
48|tissue|نشفت فستان العروس|dry>bride
48|balloon|لهيت الاطفال بالبالون|dance
48||رصيت الاطفال في صف وقعدتهم|tidy>boy ~sit
49|charger|شبكت الكاميرا بالشاحن|connect>camera
49|phone|صورت بجوالي|film
49||استعرت بطاريه من المصور الثاني|fetch
50||مشيت عليه عادي زي الدرج|trip
50||شلت الحرمه الكبيره ونزلتها|lift remove
50|rope|سحبت الناس بالحبل لفوق|pull>man
51|balloon|لوحت بالبالون لين شافنا الولد|lure>boy ~look
51||ناديت باسمه بالسماعات|lure>boy
51||لقيت الولد عند الالعاب ورجعته لامه|~go ~jump ~go seek>boy
52|bucket|لميت الاغراض بالسطل|sweep
52||رفعت العربه وساعدتهم|lift>cart help>cart
52|broom|كنست البيض|sweep>egg
53|coin|رميت الفلوس على الطاوله ومشيت|throw>table trip
53||فتحت كاشير على حسابي|open>cashier
53||دفعت من التطبيق|pay>cashier
54|sock|لبست شراب ثقيل|wear
54|tape|لصقت كعبي|tape>shoe
54||مشيت حافي بالمول|trip
55|torch|دليت الناس على المخرج بالكشاف|switch
55||غنيت لهم لين رجع الكهرب|sing
56|shmagh|تلطمت بالشماغ عشان ما اشوف|wear
56||قعدت على الارض وسميت|sit
56||مسكت بيد اللي جنبي|hold>man
57|broom|كنست القزاز|sweep>cup
57||ضحكت وقلت كسرنا الشر|laugh say>man
58||سويت نفسي ما اسمعه|distract
58||قلت له راجع لك بعد شوي وانحشت|say run
58|coin|شريت منه وافتكيت|pay>guest sit
59||وقفت على الرصيف|stop>curb
59||شفت واحد طالع واخذت مكانه|look ride>sedan
59||خليت خويي يوقف بالموقف يحجزه|~stand ~stop
60|ladder|طلعت السلم وجبت البالون|climb put>balloon
60||شريت له بالون ثاني|put>balloon
60|sugar|راضيته بحلاوه|give
61|coin|عطيته كاش|give>man
61||قلت للي وراي تفضل|say
61||جربت البطاقه مره ثانيه|pay>cashier
62|hammer|عدلت المسمار بالشاكوش|hammer>nail
62|pliers|شلعت المسمار|remove>nail
62||ركبت مسمار جديد|repair>nail
63||خرمت الجدار بالشاكوش والمسمار|cut>wall
63||رجعت الكهرب من الطبلون|switch>fuse_box
63|screw|لفيت البرغي بيدي|spin
64|towel|جففت الصبغه بالفوط|dry>paint_can
64|sand|ذريت رمل على الصبغه|pour>paint_can
64||صبغت الارض كلها نفس اللون|paint>paint_can
65|rope|وثقت السلم بالحبل|tie>ladder
65||نقزت على الارض|jump
66|tape|رجعت لصقت الخشبه|tape>plank
66|nail|دقيت مسامير بالخشبه|hammer
67|hammer|ركبت الباب وسمرته|hammer>door
67||علقت ستاره بدال الباب|hang>door
68|facemask|لبست العامل كمامه|give>worker
68||شغلت الشفاط|switch
69|tape|شديت على الانبوب باللزق|tape>pipe
69|wrench|شديت الصامولة بالمفتاح|repair>pipe
70|torch|فتشت الورشه بالكشاف|seek
70||استلفت عده من جارنا|fetch>toolbox
70|magnet|لقطت المفكات بالمغناطيس|take
71|oil|زلقت يدي بالزيت|pour>man
71||ناديت العامل يرخيها|shout come ~throw
71|jack|رفعت المكبس بالجك|lift>vise
72|bucket|خليت السطل يصبر المويه|put>table
72||شلت الاغراض عن الطاوله|tidy>table
72||نظفت فلتر المكيف|wash>ac
73|kglove|لبست القفاز وكملت|wear
73||فصلت الكهرب من القاطع|unplug>fuse_box
73||بعدت يدي بسرعه|trip
74|plank|دحست اللوح تحت الكفر|put>pickup
74|shovel|حفرت الرمل من قدام الكفر|dig>pickup
74||دزينا السياره كلنا|~push
75|rope|ثبتنا الخيمه بالحبال والاوتاد|stake>tent
75||تعلقت بالخيمه عشان ما تطير|hold>tent
75|stone|ثقلنا الخيمه بالحصى|put>tent
76||شحنا الجيب بسياره ثانيه|shout pull>suv
76||مشينا على الرمل ناخذ العشا|trip take>pot
77|fan|هفينا على الجمر|blow>fire_pit
77|charcoal|زودنا الفحم وهفينا عليه|put>fire_pit blow
77||طبخنا على دافور الغاز|~cook
78|towel|مسحت الشاي من السفره|dry>teapot
78|bag|فرشت سفره ثانيه فوقها|put>blanket
79|bone|لهيت الكلاب بالعظمه|give>dog
79||شردت الكلاب وجبت الخروف|expel>dog ~go ~eat
79||ركضت بين الكلاب والخروف|run>sheep
80|bag|غطينا الفرشه بالمشمع|cover>blanket
80||دخلنا كلنا الخيمه|~insert
80||رقصنا تحت المطر|~dance
81||شبيت نار عشان يشوفونا|switch>fire_pit
81||طلعت فوق الطعس اشوف وين حنا|climb>dune look
0|towel|جبت فوطه ومسحت فيها السجاد عن بكرة ابوها|put>guest dry>carpet
0||نادينا الشغاله تنظفها|shout come ~wash
0|ice|حكيت السجاد بالثلج|rub>carpet
1||طفيت المكيف ونشفت راس العم|unplug>ac dry>elder
1|tape|سديت مكان التسريب بالشطرطون|tape>ac
1|shmagh|حطيت شماغي فوق راس العم|put>elder
4|charger|شبكت الليت في شاحن متنقل|connect>chandelier
4||رحت للطبلون ورفعت السكينه|switch>fuse_box
4|phone|فتحت نور التلفون|switch
8|water|رشيت على المبخره مويه|spray>incense
8|bucket|كبيت سطل مويه على المبخره|pour>incense
9||قلت لهم القهوه ما عندنا بس عندنا عصير|say>guest
9|dates|الهيتهم بالتمر لين تجهز القهوه|give>guest give>elder
11|rope|قفيت على اثر الحرامي وكتفته|imtyyqps>shoe come ~take tie ~fetch>shoe
11|phone|دقيت على فردتي الثانيه|hammer>shoe
12|ladder|صعدت السلم ورجعت الستاره مكانها|climb>curtain
13|tissue|جففت ثوب العريس بمنديل|dry>groom
13||خليت العريس يلبس البشت فوق الثوب|~wear
14||دعست البريك لين وقف|stop>sedan
14|rope|رميت الحبل على عمود ووقفت السياره|throw>lamp_post stop>sedan
15|jack wrench|رفعت السياره بالجك وغيرت الكفر|lift>sedan swap>tire
15||وقفت تكسي وكملت مشواري|come ~whistle
16|tape|ربطت السلسله بشطرطون|tie>bike
17||عديت الاشاره وهي حمرا|ride
18|stick gum|حطيت علك براس العصا وطلعت الجوال|use>manhole remove>phone
18|rope|نزلت في البالوعه بالحبل|enter>hero
19|dates|رميت تمر للكلب عشان يلهى|throw>dog
19||تصادقت مع الكلب|give>dog
20|pump|عبيت الكفر هوا بالمنفاخ|blow>tire
21|plank|مديت لوح ومشيت عليه|put>puddle trip>puddle
21|umb|فتحت الشمسيه وعديت الشارع|shade trip
22|pliers|سحبت البطاقه بالزراديه|remove>atm
22||اتصلت على البنك يوقفون البطاقه|call>atm
23|stone|حطيت حجر فوق الاوراق|put>papers
24|horn|صحت للباص بالمكبر يوقف|shout
25|plank|دوست على اللوح|put>shoe
26|ruler|دخلت المسطره في الطابعه وطلعت الورقه|insert>printer remove>printer
27|water|كبيت على نفسي مويه بارده|wash
27|paper|سوينا مراوح من الورق|build
28|files|طلعت نسخه من الملف الاحتياطي|remove
29|phone|اتصلت على الصيانه يفتحون المصعد|call>elevator come ~open
30||ارسلت ايميل ثاني اعتذر|sorry
31|drum|دقيت الطبل بدل المايك|sing
32|tape stick|جبرت رجل الكرسي بعصا ولزق|use>chair
33|rice|حطيت اللابتوب في الرز|put>keyboard
34|coin|شريت شاحن من البقاله|fetch put>man
35|phone|تظاهرت ان عندي مكالمه|imitate
36|coin|سددت الفاتوره وانا ابكي|pay>man cry
37|cream|لبست الكيكه كريمه عشان تنستر|pour>cake
38|balloon|جبت للعروس بالونه ثانيه|give>bride ~go ~dance
39|cotton|حطينا قطن في السماعه|put>speaker
40|box|قلبت الصندوق وصار كرسي|put>guest ~sit
41|phone|شغلت الاغنيه من سبوتيفاي|switch>dj_booth
42|yarn|خيطت الفستان على السريع|sew>bride
43|lantern|علقت الفانوس بالسقف|hang>roof
44|karak|بدلت القهوه بكرك وما احد انتبه|swap>dallah
45|water|رشيت الالعاب بالمويه|spray>fireworks
46|sugar|سويت حلى من السكر|give>bride
47|towel|فرشت فوط على الارض|put>puddle
48|ball|عطيت الورعان كوره يلعبون فيها|give>boy give>girl
50|shoe|ركضت على السلم لين وصلت|run
51|balloon teddy|جذبت الولد بالبالون والدبدوب|lure>boy
52|bag|عبيت الاغراض في كيس|fill
53|coin|عطيت الكاشير فلوس زياده|give>man
54|tissue|حشيت الجزمه مناديل|insert>shoe
55|torch|ضويت الطريق للناس بالكشاف|switch
56|mask|غميت عيوني بالقناع|wear
57|broom|قشيت الزجاج بالمكنسه|sweep>cup
58||ناديت السكيورتي يطلعه|shout come ~remove
59|horn|زمرت لين واحد طلع|sing trip
60|ladder|ركبت السلم ومسكت خيط البالونه|climb hold>balloon
61|coin|حاسبت كاش|pay>cashier
62|pliers|سحبت المسمار بالزراديه ودقيت غيره|pull>nail hammer>plank
63|charger|شحنت الدريل|connect>drill
64|sand|كبيت رمل فوق الصبغه وكنسته|pour>paint_can sweep>paint_can
65|rope|ربطت السلم بالعمود|tie>ladder
66|tape|لحمت الخشبه بالغرا|tape>plank
67|nail hammer|سمرت الباب بالمسامير|use>door
68|water|بخيت مويه في الهوا عشان يرقد الغبار|spray
69|bucket|حطيت جردل تحت الماسوره|put>pipe
70|coffee|قهويت العمال عشان يدورون معي|come ~spin
71|oil|كبيت زيت على المكبس وسحبت يدي|pour>vise trip
72|bucket|حطيت السطل فوق الطاوله|put>table
73|stick|بعدت السلك بعصا خشب|push>cable
74|jack plank|رفعت السياره بالجك ودحشت اللوح تحتها|lift>pickup put>pickup
75|peg hammer|دقيت الاوتاد بالارض|use>tent stake>tent
76|rope camel|ربطت الجيب بالناقه وجرته|tie>suv expel>man
77|charcoal candle|ولعت الفحم من جديد|use>fire_pit switch>fire_pit
78|towel|مسحت السفره|dry>blanket
79|bone|رميت العظم بعيد والكلاب لحقته|throw>dog chase>dog
80|umb|فتحنا الشماسي وكملنا السهره|shade ~sit
81|flag|لوحت بالعلم لطيارة الانقاذ|wave
82|dallah karak|دفيناهم بالكرك|give>man give>guest
83|alarm|حطيت المنبه عند اذنه|put>man
84|stone|حطيت حصاه على السفره|put
85|lid|غطيت الحليب بالغطا|cover>clock
87|kglove|لبست القفازات وشلت القدر|wear lift>pot
88|lid|خمدت النار بالغطا|extinguish>pot
90|stove|استخدمت الدافور بدل الفرن|switch>custom put>pot
90||طلبت دبة غاز|call
91|ice|حطيت ثلج في الثلاجه|put>fridge
91||وديت الاكل لثلاجة جارنا|take>food trip
92|tape|لفيت جرحي بلزق|heal>man
93|broom|لميت كسر الصحن|sweep>plate
94|sugar|زدت سكر على القهوه|pour>dallah
95|stick|طلعت الخبزه بعصا خشب|remove>toaster
96|plunger|سلكت المغسله بالشفاط|suck>sink
97|phone|كلمت امي تقول لي الوصفه|call come ~say
99|milk|ضفت حليب للكرك|pour
`;
