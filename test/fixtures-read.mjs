// n|items|what he wrote|deed>target …  (rewrite: READ_WRITE=1 node test/read.test.mjs, and read every changed line by eye)
export default `
0|towel water|بللت الفوطة وفركت البقعة لين راحت|use>dallah dry>dallah
0|tissue|نشفت القهوة بالمناديل قبل لا تنشف على السجادة|dry>dallah
1|bucket|حطيت السطل فوق راس العم عشان ما يبتل|put>elder
1|umb|فتحت الشمسية وخليت العم يمسكها|shade ~hold
2|tape|سكرت الشق باللزق وجلست عليه كأن ما صار شي|tape>sofa sit>sofa
2|pillow shmagh|غطيت الفتق بالشماغ وحطيت المخدة فوقه|cover>sofa put>sofa
3|shirt|قلت للضيف يقوم وعطيته ثوب جديد يلبسه|say>guest ~stand give>guest ~wear
3|perfume towel|مسحت ثوبه بالفوطة ورشيت عليه عطر|dry>guest perfume
4|candle|وزعت شموع على الطاولات ونورت المجلس|put>table switch>chandelier
4|lantern|علقت الفانوس مكان الثريا|swap>chandelier
5|spoon|طلعت اللعبة من الرز بالملعقة قبل لا يشوفها احد|remove>toy
5|plate|غرفت من الجهة النظيفة وحطيته في صحن ثاني|pour put
6|phone|سويت نفسي عندي مكالمة مهمة وطلعت|call trip
6|dates coffee|ضيفته تمر وقهوة عشان ينشغل ويسكت|give>elder
8|fan|هفيت على الدخان لين طلع من الشباك|blow>window
8|water|طفيت البخور بالموية|extinguish>incense
9|karak|قدمت لهم كرك وقلت القهوة موضة قديمة|give>guest give>elder say>guest
10|pillow|كتمت الجوال بالمخدة|unplug>phone
10|bucket water|رميت الجوال في سطل موية|use put>phone
11|shoe|عطيت الضيف جزمتي وقلت خذها هدية|give>guest say>guest
11|phonelight|دورت على الحذاء بالكشاف تحت الكنب|seek fetch fetch>shoe
12|hammer nail|رجعت الستارة مكانها وثبتها بالمسامير|use>curtain hammer>curtain
12|stick|رفعت الستارة عن ابو سعود بالعصا|lift>curtain
13|shirt|بدلنا ثوب المعرس بالثوب الاحتياطي بسرعة|give>groom
13|flower|غطيت البقعة بوردة كبيرة على صدره|cover>groom
14|rope|رميت الحبل على العمود ووقفت السيارة|throw>lamp_post stop>sedan
14|horn|صرخت بالمكبر ابعدووو ما عندي فرامل|shout expel
15|jack wrench|رفعت السيارة بالجاك وفكيت الكفر وركبت الاحتياطي|lift>sedan remove>tire repair>sedan
15|gum|سديت الثقب بالعلك|plug>sedan
16|pliers|رجعت السلسلة على الترس بالزرادية|repair>bike
16|oil glove|لبست القفاز ودهنت السلسلة وركبتها|wear pour>bike repair>bike
17|flag|نزلت انظم السير بالراية|wave
17|wrench|فكيت علبة الاشارة وصلحتها بالمفتاح|open>traffic_light repair>traffic_light
18|magnet rope|نزلت مغناطيس مربوط بحبل ولقط الجوال|put>manhole
18|stick gum|حطيت علكة في راس العصا وطلعت الجوال|use>manhole remove>phone
19|bone|رميت له عظمة وراح وراها|throw>dog
19|sandwich|عطيت الكلب ساندويتشي وصرنا اصحاب|give>dog hug>dog
20|pump|نفخت الاطار بالمنفاخ|blow>tire
20|phone|اتصلت على سطحة تشيل السيارة|call come ~lift
21|bag|لبست اكياس فوق النعال ومشيت|wear trip
21|plank|مديت لوح خشب فوق الموية وعبرت عليه|put>puddle trip>puddle
22|ruler|دخلت المسطرة في الفتحة وطلعت البطاقة|insert>atm remove>atm
22|phone|كلمت البنك وجا موظف فتح الصراف|call>atm ~go ~open
23|tape|جمعت الاوراق ولزقت الشنطة باللزق|sweep>papers tape>bag
23|stone|حطيت حصى على الورق عشان ما يطير|put>papers
24|ball|ركضت ورا الباص ورميت الكورة على الزجاج|run>bus throw>window
25|ice|بردت الاسفلت بالثلج وسحبت رجلي|cool>shoe pull>shoe
25|knife|قصيت النعال وطلعت رجلي حافي|cut>shoe pull>shoe
26|pliers|سحبت الورقة العالقة بالزرادية|remove>printer
26|hammer|ضربت الطابعة كف محترم لين اشتغلت|hit>printer
27|fan|هفيت على المدير بالمهفة طول الاجتماع|blow>boss
27|ice|وزعت ثلج على الكل يحطونه على راسهم|wave
28|cd|طلعت النسخة الاحتياطية من السي دي وشغلتها|remove>screen switch
28|paper|رسمت العرض على ورقة وشرحته للمدير|write lecture>boss
29|pliers|فتحت باب المصعد بالزرادية وطلعنا واحد واحد|open>elevator ~go ~leave
29|phone|اتصلت على الدفاع المدني يطلعوننا|call come ~open
30|charger|فصلت النت عشان ما يوصل الايميل|unplug>laptop
30|flower|عطيت المدير وردة واعتذرت منه|give>boss sorry
31|horn|كملت العرض بمكبر الصوت|shout>man
31|charger|شحنت المايك ورجع يشتغل|connect>mic
32|tape stick|جبرت رجل الكرسي بالعصا واللزق|tape>chair
32|box|جلست على كرتون وكملت الاجتماع|sit say>man
33|rice|دفنت الكيبورد في الرز عشان يسحب الموية|put>keyboard
33|towel|قلبت الكيبورد ونشفته بالفوطة|flip>keyboard dry>keyboard
34|charger|شبكت الشاحن في الجوال ورديت على المدير|connect>phone say>boss
34|nokia|عطيت المدير رقم النوكيا|give>boss
35|coin|عطيته ريال وقلت له دبر عمرك|give>guest say>guest
35|paper|كتبت له ورقة اعتذار ومشيت|write sorry trip
36|coin|دفعت ريال وقلت الباقي بعدين|pay>man say>man
36|glasses|لبست النظارة وراجعت الفاتورة ولقيت الغلط|wear check>papers cheer
37|cream|رقعت الكيكة بالكريمة ورجعتها على الطاولة|pour>cake put>cake
37|cake shmagh|غطيت الكيكة بالشماغ عن المصور|cover>cake
38|balloon pump|نفخت بالونة جديدة وعطيتها العروس|use>balloon give>bride
38|flower|بدلت البالونة بباقة ورد|become>balloon
39|sock|لبست المايك شراب وسكت الصفير|wear
39|cotton|وزعت قطن يحطونه في اذانهم|wave
40|box pillow|حطيت المخدة على الكرتون وجلسته عليها|use>chair put>chair ~sit
40|chair|جبت له كرسي من برا وجلس|put>guest ~sit
41|drum|طبلت لهم لين تذكر الاغنية|sing
41|phone|شغلت الاغنية من جوالي|switch>dj_booth
42|nail shmagh|لفيت الشماغ على خصرها وستر الفتق|wrap>bride
42|yarn|خيطت الفستان بالخيط بسرعة|sew>bride
43|phonelight|كل الضيوف رفعوا كشافات جوالاتهم ونوروا للعروس|come give> ~lift ~switch
43|bulb|طلعت على السلم وغيرت اللمبة|climb swap
44|karak|عبيت الدلة كرك وصبيت للضيوف|fill>dallah wave
44|water|وزعت موية باردة على الضيوف|wave
45|water|كبيت موية على الالعاب النارية|pour>fireworks
45|bucket|غطيت الصواريخ بالسطل|cover>fireworks
46|dates|حطيت تمر للجدة وقلت هذا نصيبك|put>grandma say>grandma
46|sugar bread|سويت حلا من الخبز والسكر|mix
47|towel|نشفت الارض بالفوطة وكملوا الدبكة|dry>puddle ~dance
47|sand|رشيت رمل على الارض عشان ما يزلقون|put>puddle
48|tissue water|مسحت فستان العروس بمناديل وموية|dry>bride
48|ball|اعطيت العيال كورة يلعبون فيها برا|give>boy give>girl
49|charger|ركبت الشاحن في الكاميرا وكملنا تصوير|repair>camera ~film
49|phone|صورت الزواج بجوالي|film
50|rope|سحبت الناس فوق بالحبل|pull>man
50|horn|قلت للناس بالمكبر ينزلون مشي بشويش|shout>man
51|horn|ناديت على امه بالمكبر|shout>woman seek>boy
51|balloon teddy|جذبت الولد بالبالونة والدبدوب لين جا لامه|remove lure>boy lure>boy ~go
52|broom bag|كنست البيض وحطيته في كيس|sweep>egg put>egg
52|coin|عوضت الزباين بريال لكل واحد|swap>cart
53|phone|كلمت المدير يفتح كاشير ثاني|call>man come ~open
53|drum|سليت الطابور بالطبلة لين فتح|distract
54|sock|لبست شراب سميك وراح الالم|wear
54|cotton|حشيت قطن ورا الكعب|insert>shoe
55|candle|شبيت شمعة ومشيت قدام الناس لين الباب|switch trip>hero
56|shmagh|غميت عيوني بالشماغ|cover>man
56|phone|طالعت جوالي طول الطريق عشان ما اشوف تحت|look
57|broom|كنست الزجاج قبل لا ينجرح احد|sweep>cup
57|tape|لزقت الكوب قطعة قطعة|tape>cup
58|mask|لبست قناع عشان ما يعرفني|wear
58|coin|عطيته ريال وقلت خلني بحالي|give>guest say>guest
59|cone chair|حجزت موقف بالكرسي|put
59|phone|انتظرت لين طلعت سيارة ودخلت مكانها|wait ride>sedan
60|balloon|عطيت الولد بالونة ثانية|give>boy
60|stick|لقطت البالون بالعصا ورجعته للطفل|take>balloon put>balloon
61|coin|دفعت كاش بالريال|pay>cashier
61|paper|مسحت البطاقة بالورقة وجربتها مرة ثانية|dry>card
62|pliers|عدلت المسمار بالزرادية ودقيته من جديد|repair>nail hammer>nail
62|nail hammer|خذيت مسمار جديد ودقيته بالشاكوش|use>plank
63|hammer nail|سويت الفتحة بالمسمار والشاكوش بدل المثقاب|use>table
63|bulb|رجعت القاطع وولعت الكهرب|switch>fuse_box
64|sand|كبيت رمل على الصبغة وكنستها|pour>paint_can sweep>paint_can
64|brush|كملت صبغ الارض كلها بالفرشة كأنه مقصود|paint
65|rope|ربطت السلم في العمود عشان ما يتحرك|tie>ladder
65|brick|سندت رجل السلم بالبلكة|hold>ladder
66|plank|جبت لوح جديد بداله|swap
66|tape|رجعت لصقت الخشبتين ببعض|tape>plank
67|hammer nail|ركبت الباب ودقيت المفصلات|use>door hammer>door
67|plank|سكرت المكان بلوح خشب|close
68|facemask|لبست العامل كمامة|give>worker
68|water broom|رشيت موية على الغبار وكنسته|use>worker sweep
69|pipe|شديت الماسورة بمفتاح المواسير|repair>pipe
69|gum|سديت التسريب بعلكة|plug>pipe
70|toolbox phone|استلفت عدة من الجيران|put>toolbox
70|hammer|اشتغلت بالشاكوش بس وخلصت|hammer
71|oil|زيتت المكبس وطلعت يدي|pour>vise pull>vise
71|pipe|لفيت يد المكبس بالعكس بالمفتاح|spin>vise
72|bag|غطيت الطاولة بكيس كبير|cover>table
72|bucket|حطيت سطل تحت التنقيط|put>table
73|glove|لبست قفازات وعزلت السلك|wear tape>cable
73|tape|لفيت السلك المكشوف باللزق|tie>cable
74|plank|حطيت الواح تحت الكفرات وطلعت السيارة|put>pickup remove>pickup
74|camel rope|خليت الناقة تسحب السيارة بالحبل|pull>pickup
75|peg hammer|ثبت الخيمة بالاوتاد|use>tent stake>tent
75|rope stone|مسكت الخيمة بحبل وربطته في حصاة كبيرة|tie>tent
76|broom|حفرت الرمل عن الكفرات بالمكنسة|dig>suv
76|colleague|خويي دف الجيب وانا سقت|come ~push ride
77|wood candle|زدت حطب وولعته بالشمعة|use>fire_pit
77|fan charcoal|حطيت فحم وهفيت عليه لين ولع|use>fire_pit
78|honey|حطيت عسل بعيد عشان النمل يروح له|lure>ants
78|towel|نظفت السفرة بالفوطة وطردت النمل|wash>blanket expel>ants
79|bone|شغلت الكلاب بعظمة|give>dog
79|stick|هشيت الكلاب بالعصا ورجعت الخروف|expel>dog pull>sheep
80|umb|وقفت الشمسية فوق الفرشة|shade>man
80|plank bag|مديت كيس على سقف الخيمة|put>tent
81|compass|مشيت على البوصلة لين وصلت الطريق|look trip
81|torch|اشرت بالكشاف للسما لين شافونا|wave
82|wood|شبيت النار وسخنت القهوة عليها|switch>fire_pit heat>dallah
83|fish|بدلت الاكل بسمكة ورماها الثعلب|swap>food throw>fox
83|stick|لحقت الثعلب بالعصا ورجعت الاكل|chase>fox remove>food
84|pump tape|رقعت الثقب باللزق ونفخته|tape>pickup blow>pickup
84|stone|رفعت السيارة على حصى كبيرة وبدلت الكفر|put>pickup swap>tire
85|drum|طبلت عند روسهم لين قاموا|sing>man
85|water|رشيتهم بموية باردة|spray
86|broom|عدلت الطاولة وكنست الاكل|repair>table sweep>food
86|rope|ربطت الطاولة بالوتد عشان ما تطير مرة ثانية|tie>table
87|towel|طفيت النار ومسحت الحليب بالفوطة|switch>stove dry>milk
87|spoon|حركت الحليب بالملعقة لين هدى|mix>milk
88|perfume|رشيت عطر يخفي ريحة الحرق|perfume
88|sandwich|طلبت مطعم وقلت طبخي|call say
89|lid|غطيت المقلاة بغطا القدر|cover>pan
89|kglove|لبست قفاز المطبخ وقلبت البطاطس|wear flip>potato
90|wood|كملت الطبخ على حطب في الحوش|switch>fire_pit put>pot
90|stove|نقلت القدر على الدافور|touch>pot
91|ice|عبيت الثلاجة ثلج|fill>fridge
91|cleaner towel|رميت الخربان ونظفت الثلاجة بالمنظف|throw>food wash>fridge
92|glasses|لبست نظارة سباحة وكملت تقطيع|wear cut>onion
92|water|غسلت البصل بموية باردة قبل لا اقطعه|wash>onion
93|drum|غطيت على الصوت بالطبلة|sing
93|broom|لميت الزجاج بالمكنسة وطلعت صحن ثاني|sweep>plate put>man
94|cardamom|زودت هيل على القهوة|pour>dallah
94|sugar|حطيت سكر في فناجيلهم|put
95|knife|فصلت الكهرب وطلعت الخبز بالسكين|unplug>fuse_box remove>toaster
95|fan|هفيت الدخان وفتحت الشباك|blow>window open>window
96|plunger|سلكت المغسلة بالشفاط|suck>sink
96|bucket|غرفت الموية بالسطل وكبيتها برا|clean>sink
97|phone|بحثت عن الوصفة في اليوتيوب|read
97|book|عطيت الطباخ كتاب طبخ امي|give>chef
98|knife cream|كشطت المحروق بالسكين وغطيته كريمة|cut>cake pour>cake
98|flower|زينت الكيك بالورد عشان ما يبان الحرق|decorate>cake
99|sugar spoon|زدت سكر وحركته بالملعقة|pour>teapot mix>teapot
99|cardamom milk|ضفت هيل وحليب وصبيته في الاكواب|pour>teapot pour>teapot pour>cup
0|tissue cleaner|كبيت المنظف على البقعة وفركتها بالمناديل|pour>dallah dry>dallah
1|tape|سديت مكان التنقيط باللزق|tape>ac
1|umb|فتحت الشمسية فوق راس العم|shade>elder
2|yarn|خيطت الكنب بالخيط قدامهم|sew>sofa
2|carpet|فرشت السجادة فوق الكنب وغطيت الفتق|put>sofa cover>sofa
3|towel|عطيت الضيف فوطة ينشف ثوبه|give>guest ~dry
4|candle lighter|ولعت الشموع بالولاعة ووزعتها بالمجلس|switch give>elder
4|phone|شغلت كشاف الجوال ورفعته فوق|switch lift>chandelier
5|spoon|شلت اللعبة بالملعقة وسويت الرز|lift>toy cook>rice_tray
6|phone|سويت نفسي ارد على مكالمة وطلعت|call trip
6|sleep pillow|نمت على المخدة وسط السالفة|sleep
7|scissors|قصيت الخيط اللي ماسك الشماغ|cut>c_yarn
8|fan|فتحت الباب وهويت الدخان برا|open>door blow>incense
8|water|كبيت موية على المبخرة|pour>incense
9|coffee|سويت دلة جديدة وصبيت للضيوف|cook>dallah wave
10|pillow|حطيت المخدة على الجوال عشان ينكتم الصوت|put>phone
11|shoe|عطيته نعالي ومشيت حافي|give>guest trip
11|phone|صورت الباب ونشرت الصورة في قروب العايلة|film>door call
12|ladder tape|صعدت السلم ولزقت الستارة مكانها|climb tape>curtain
13|shmagh|لبست المعرس شماغ يغطي البقعة|give>groom ~cover
14|rope|ربطت السيارة بحبل في عمود الاشارة|tie>sedan
14|stone|رميت حصى قدام الكفرات لين وقفت|throw>sedan
15|jack tire|رفعت السيارة بالجاك وركبت الكفر الجديد|lift>sedan swap>tire
16|oil|زيتت السلسلة ورجعتها مكانها|pour>bike put
17|flag|وقفت في النص ونظمت السير بالعلم|stop wave
18|magnet rope|نزلت المغناطيس بالحبل في البالوعة وسحبت الجوال|use>manhole put>manhole pull>phone
19|sandwich|رميت للكلب السندويتش وهربت|throw>dog run
20|pump|نفخت الاطار بالمنفاخ|blow>tire
21|bag|لبست اكياس على رجولي وعبرت الموية|wear trip>puddle
22|phone|دقيت على البنك يوقفون البطاقة|call>atm
25|water|صبيت موية باردة على نعالي لين فكت|pour>shoe
25|spoon|كشطت الاسفلت من تحت النعال بالملعقة|remove>shoe
26|scissors|طلعت الورقة العالقة وقصيت الزايد|remove>printer cut>printer
26|knife|ضربت الطابعة بالسكين|hit>printer
27|fan|هويت على المدير بالمهفة|blow>boss
27|ice|وزعت ثلج على الموظفين|wave
28|laptop|جبت لابتوبي وشغلت العرض منه|put>laptop switch>screen
29|phone|اتصلت على الصيانة وقلت لهم طلعونا|call come ~repair say
29|crowbar|فكيت باب المصعد بالعتلة|open>elevator
30|coffee|اخذت للمدير قهوة واعتذرت منه|take>boss sorry
31|horn|تكلمت بالمكبر بدل المايك|shout
32|box|جبت كرتون وجلست عليه بدل الكرسي|put>man sit
33|towel|قلبت الكيبورد ونشفته بالفوطة|flip>keyboard dry>keyboard
34|charger|شبكت الجوال بالشاحن|connect>phone
35|gum|عطيته علك وقلت له لا|give>guest say>guest
36|calculator pen|راجعت الحساب بالقلم وشطبت الزيادة|check>papers hit>papers
37|cream spoon|رقعت الكيكة بالكريمة ومسحتها بالملعقة|pour>cake dry>cake
38|balloon|نفخت وحدة ثانية بدالها|blow
39|tape|لزقت السماعة وقصرت الصوت|tape>speaker close>speaker
40|carpet|فرشت له السجادة وقعد عليها|put>chair ~sit
41|guitar|عزفت لهم لين يلقى الاغنية|sing
42|pin|شبكت الفستان بالدبوس|connect>bride
42|shmagh|لفيت شماغي على خصرها|wrap>bride
43|flashlight|مشيت قدام العروس ونورت لها الدرب|trip>bride switch>bride
44|karak|ضيفتهم كرك بدال القهوة|wave
45|water|طفيت الالعاب النارية بسطل موية|extinguish>fireworks
46|dates|عطيت الجدة تمر مكان الحلا|give>grandma
47|carpet|مديت السجادة على المكان الزلق|put
48|tissue water|مسحت فستان العروس بمنديل مبلول|dry>bride
49|charger|حطيت الكاميرا على الشاحن وانتظرت|connect>camera wait
50|horn|ناديت على الناس يرجعون ورا|shout>man
50|shoe|لبست جزمتي ونزلت الدرج على رجولي|wear trip
51|horn|ناديت على امه بالمكبر|shout>woman seek>boy
52|broom|كنست البيض المكسور ووقفت العربة|sweep>egg repair>cart
53|coin|حطيت الفلوس على الطاولة واخذت اغراضي|put>table take>cashier
54|bandage|لفيت رجلي بشاش|wrap>man
54|cotton|حشيت الجزمة بقطن|put>shoe
55|flashlight|نورت للناس طريق المخرج بالكشاف|switch
56|glasses|غمضت عيوني ولبست النظارة|cover wear
56|shmagh|غطيت عيوني بالشماغ لين نوصل|wrap
57|broom|كنست القزاز قبل لا يدعس عليه احد|sweep>cup
58|glasses|لبست نظارة عشان ما يعرفني|wear
58|coin|عطيته ريال يفكني|give>guest
59|cone|حجزت لي موقف بالقمع|put
60|ladder|طلعت السلم ومسكت خيط البالونة|climb hold>balloon
60|balloon|عطيت الولد بالونة ثانية وسكت|give>boy
61|coin|عطيت الكاشير فلوس كاش|give>man
62|hammer|عدلت المسمار بالشاكوش ودقيته من جديد|hammer>nail
63|flashlight|شيكت على الطبلون بالكشاف وشغلت القاطع|check>fuse_box switch>fuse_box
64|tissue|شربت الصبغة بالمناديل|dry>paint_can
64|carpet|غطيت الصبغة بزولية|cover>paint_can
65|rope|ربطت السلم بالحبل عشان يثبت|tie>ladder
66|tape|لصقت الخشبة ببعض|tape>plank
67|screwdriver|ركبت الباب وشديت البراغي بالمفك|repair>door repair>door
68|umb|حطيت شمسية بيني وبين الغبار|shade>worker
68|water|عطيت العامل موية يشرب|wave>worker
69|tape bucket|لفيت الماسورة بلزق وحطيت تحتها سطل|tape>pipe put>pipe
69|gum|سديت الثقب بعلكة ممضوغة|plug>pipe
70|phone|كلمت خويي يجيب عدته|call ~go ~take
71|crowbar|فتحت المكبس بالعتلة|open>vise
72|bucket|نقلت الطاولة وحطيت السطل تحت المكيف|touch>table put>table
73|glove tape|لبست القفاز ولفيت السلك باللزق|wear tie>cable
74|shovel|حفرت حول الكفرات وطلعت السيارة|dig>pickup remove>pickup
74|camel rope|خليت الجمل يسحب الموتر بالحبل|pull>pickup
75|rope|ركضت ورا الخيمة ومسكتها بالحبل|run>tent tie>tent
76|carpet wood|فرشت السجادة تحت الكفر وزودت حطب للنار|put>suv put>fire_pit
77|lighter paper|ولعت الورق وحطيته تحت الفحم|switch put>fire_pit
78|broom|كنست النمل بعيد عن السفرة|sweep>ants
78|sugar|حطيت سكر بعيد عشان يروح له النمل|lure>ants
79|whistle|صفرت للكلاب ووقفت|whistle stop
79|rope|لفيت الحبل على رقبة الخروف وجريته|spin>sheep pull>sheep
80|bag tape|غطيت الخيمة باكياس ولزقتها|cover>tent
80|umb|جلسنا كلنا تحت الشمسية|shade
81|compass|مشينا على البوصلة لين لقينا الطريق|look trip
81|fire flashlight|لوحت بالكشاف للناس اللي بعيد|wave
82|wood lighter|شبينا النار بالحطب وسخنا القهوة|switch>fire_pit
82|blanket|تغطينا بالبطانية ونمنا|wrap ~sleep
83|sandwich|تقاسمت معهم السندويتش اللي بقى|throw>fox
83|flashlight|لحقت الثعلب بالكشاف واخذت الاكل منه|chase>fox remove>food
85|horn|زمرت فوق روسهم لين قاموا|sing>man
85|water|رشيت على وجيههم موية|spray>man
87|towel|طفيت الغاز ومسحت الحليب|switch>stove dry>milk
88|perfume|بخيت عطر بالبيت وفتحت الشبابيك|perfume open>window
88|phone|طلبت من المطعم عشا جديد|call
89|lid glove|لبست القفاز وغطيت المقلاة|wear cover>pan
90|wood charcoal|طبخنا على الفحم في الحوش|switch>fire_pit put>pot
91|ice|حطيت ثلج داخل الثلاجة|put>fridge
91|bag|لميت الاكل الخربان في كيس ورميته|sweep>food throw>trash
92|glasses|لبست النظارة وكملت اقطع|wear cut>onion
93|broom|كنست الصحن وقلت ما صار شي|sweep>plate say>man
93|tape|لزقت الصحن ورجعته|tape>plate put>plate
94|dates|قدمت معها تمر يغطي على الطعم|give>guest
95|fork|فصلت المحمصة وطلعت التوست بالشوكة|unplug>toaster remove>toaster
96|plunger|دفيت الشفاط في المغسلة وسلكتها|push>sink repair>sink
97|phone|دقيت على امي وعطتنا الوصفة|call come ~give
97|spoon|ذقت الطبخ بالملعقة وزودت ملح|eat>pot put>chef
98|knife|شلت الطبقة المحروقة وقلبت الكيكة|cut>cake flip>cake
99|sugar|زودت سكر وعطيتهم يذوقون|pour>teapot give>man
99|milk|صبيت حليب زيادة في الكرك وغليته|pour>teapot heat>teapot
0|water towel|صبيت موية على البقعة ونشفتها بالفوطة|pour>dallah dry>dallah
1|bucket ladder|طلعت على السلم وعلقت السطل تحت المكيف|climb hang>ac
3|shirt|عطيت الضيف ثوبي الاحتياطي يبدل|give>guest
4|lantern|جبت الفانوس وحطيته في وسط المجلس|put>elder put>chandelier
5|plate|نقلت الرز لصحن ثاني ورميت اللعبة|touch>rice_tray throw>toy
6|phone|خليت خويي يدق علي وطلعت من المجلس|call say>elder run
7|pliers|سحبت المسمار بالزرادية|pull>nail
8|mask|لبست الكمامة وطفيت المبخرة|wear extinguish>incense look
9|karak|صبيت لهم كرك لين تجهز القهوة|give>guest give>elder
10|sock|حشرت الجوال داخل شراب|put>phone
11|torch|دورت على الحذاء بالكشاف برا|seek fetch fetch>shoe
12|hammer nail|ثبت الستارة بمسمار|use>curtain
14|sand|كبيت رمل قدام السيارة تغوص فيه|pour>sedan
15|colleague|انا وخويي دفينا السيارة على جنب|come ~push
16|glove|لبست القفاز وركبت السلسلة بيدي|wear repair>bike
17|flag|لوحت بالراية وخليت السيارات تمشي|wave wave
18|stick tape|لفيت لزق على العصا وطلعت الجوال فيها|use>manhole remove>phone
19|bone|رميت العظمة بعيد وراح الكلب وراها|throw>dog ~leave
20|colleague phone|اتصلت على خويي وجاب لي كفر|call come ~fetch>tire
21|plank|سويت جسر من اللوح|build
22|hammer|كسرت الصراف بالشاكوش|smash>atm
23|briefcase|جمعت الاوراق وحطيتها في الشنطة|sweep>papers put>papers
24|horn|صرخت على السواق بالمكبر لين وقف|shout>bus
25|ice|بردت الاسفلت بالثلج|cool
26|pliers|فكيت الورقة العالقة بالزرادية|remove>printer
27|bucket water|رشيت الموظفين بموية باردة|spray>boss
28|cd|حطيت السي دي في الجهاز ورجع الملف|put>laptop
29|horn|صرخت من فتحة المصعد بالمكبر|shout
30|flower|عطيت المدير وردة وقلت له سامحني|give>boss say>boss
31|remote|غيرت بطارية المايك|put>mic
32|tape stick|جبرت رجل الكرسي بالعصا واللزق|tape>chair
33|rice|دفنت الكيبورد في الرز|put>keyboard
34|colleague|استلفت شاحن من خويي|come ~fetch>phone connect>phone
35|files|طلعت له جدول الاجازات وقلت له ارفض|show say
36|coin|دفعت الفاتورة بالريالات|pay>man
38|teddy|عطيت العروس دبدوب تضحك|give>bride laugh
39|cotton|حطيت قطن بأذانهم|heal>guest
40|box|قلبت الكرتون وجلس عليه الضيف|put>guest ~sit
41|drum|دقيت على الطبلة ورقصوا الناس|play
42|yarn|خيطت لها الفستان بسرعة|sew>bride
43|candle|ولعت شمع على جنبات الممر|switch
44|water|زودت موية في الدلة وغليتها مرة ثانية|pour>dallah cook>dallah
45|sand|دفنت الصواريخ في الرمل|put>fireworks
46|honey bread|سويت حلا من الخبز والعسل|mix
47|sand|نثرت رمل على الارض الزلقة|put>puddle
48|water|غسلت بقعة العصير بالموية|wash>juice
49|phone|كملت التصوير بالجوال|film
51|drum|دقيت الطبلة لين سمعني الولد وجا|lure>boy ~go
52|colleague|رفعنا العربة انا وخويي|~lift come
53|sandwich|وزعت ساندويتشات على الطابور|give>guest
54|sock|لبست شرابين سماكة|wear
56|colleague|مسكت يد خويي وغمضت|come hug>
57|broom bag|كنست الكاس المكسور وحطيته في كيس|sweep>cup put>cup
58|mask|لبست قناع المهرج عشان اخوفه|wear scare
59|box|حطيت كراتين في الموقف قبل لا يجي احد|put
60|magnet stick|صدت البالونة بالعصا|take>balloon
61|phone|دفعت بالجوال بدل البطاقة|pay>cashier
62|pliers|عدلت المسمار بالزرادية|repair>nail
64|sand broom|رميت رمل على الصبغة وكنستها|pour>paint_can sweep>paint_can
65|colleague|خليت خويي يمسك السلم|come ~hold
67|hammer nail|رجعت الباب وسمرته في الجدار|use>door hammer>door
68|fan|طيرت الغبار بالمهفة|blow
69|bucket pipe|سكرت المحبس بالمفتاح وفضيت السطل|close>pipe pour
70|torch|لقيت العدة تحت الطاولة بالكشاف|seek
71|oil pliers|صبيت زيت وفتحت المكبس بالزرادية|pour>vise open>vise
72|plank|حطيت لوح تحت المكيف يصرف الموية|put>table
73|stick|ابعدت السلك بعصا خشب|push>cable
74|plank colleague|حطيت الخشبة تحت الكفر ودف خويي|put>pickup come ~push
75|peg rope|دقيت الاوتاد وشديت الحبال|stake>tent pull>tent
76|colleague|دفينا الجيب كلنا مع بعض|push>suv come ~push
77|charcoal fan|زودت فحم وهبيت عليه|put>fire_pit blow>fire_pit
78|honey|حطيت نقطة عسل بعيد وراح النمل لها|lure>ants
79|stick|هشيت الكلاب بالعصا|expel>dog
81|lantern compass|مشيت بالفانوس والبوصلة|use>phone seek>phone
82|wood|جمعت حطب وشبيت النار|take switch>fire_pit
83|bone|رميت للثعلب عظمة وخذيت العشا|throw>fox take>food
84|pump|نفخت الكفر لين وصلنا المحطة|blow>tire
85|drum|طبلت عند روسهم|sing>man
86|broom plate|لميت الاكل ورجعته في الصحون|sweep>food fill>food
87|lid|غطيت القدر وقصرت النار|cover>stove switch>stove
88|onion|حطيت بصلة تسحب ريحة الحرق|put>pot
89|lid|حطيت الغطا على المقلاة وبعدت|put>pan trip
90|stove|كملت الطبخ على الدافور|switch>custom put>pot
91|box ice|حطيت الاكل في كرتون مع ثلج|use put>food
92|facemask glasses|لبست كمامة ونظارة وكملت التقطيع|wear cut>onion
94|dates|وزعت تمر مع القهوة|give>guest
95|stick|طلعت الخبزة بعصا خشب|remove>toaster
96|bucket|فضيت المغسلة بالسطل|clean>sink
97|book|فتحت كتاب الطبخ وطبخت منه|open cook>pot
98|cream|دهنت الكيكة بالكريمة|pour>cake
99|karak|رميت القديم وسويت كرك جديد|pour cook>teapot
`;
