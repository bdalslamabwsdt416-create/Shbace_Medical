(() => {
  'use strict';

  const init = () => {
    const root = document.querySelector('#panel-paediatric .pedi-interpreter');
    if (!root || root.querySelector('#pedi-paper-guide')) return;

    const guide = document.createElement('details');
    guide.id = 'pedi-paper-guide';
    guide.className = 'pedi-paper-guide';
    guide.innerHTML =
      '<summary><span>How to read an ECG paper and extract measurements?</span><span class="pedi-guide-chevron" aria-hidden="true"></span></summary>' +
      '<div class="pedi-guide-content">' +
        '<div class="pedi-guide-methods" role="group" aria-label="Choose a measurement">' +
          '<button type="button" data-method="calibration">Paper calibration</button>' +
          '<button type="button" data-method="rate">Heart Rate (HR)</button>' +
          '<button type="button" data-method="rr">R–R interval</button>' +
          '<button type="button" data-method="atrial">Atrial Rate</button>' +
          '<button type="button" data-method="rhythm">Rhythm regularity</button>' +
          '<button type="button" data-method="p-waves">P waves</button>' +
          '<button type="button" data-method="pqrs">P–QRS relationship</button>' +
          '<button type="button" data-method="pr-behaviour">PR across beats</button>' +
          '<button type="button" data-method="ectopy">Early / ectopic beats</button>' +
          '<button type="button" data-method="pr">PR interval</button>' +
          '<button type="button" data-method="qrs">QRS duration</button>' +
          '<button type="button" data-method="qt">QT interval</button>' +
          '<button type="button" data-method="qtc">QTc</button>' +
          '<button type="button" data-method="axis">QRS axis</button>' +
          '<button type="button" data-method="st-t">ST segment &amp; T wave</button>' +
          '<button type="button" data-method="q-waves">Q waves</button>' +
          '<button type="button" data-method="r-progression">R-wave progression</button>' +
          '<button type="button" data-method="voltage">QRS voltage</button>' +
          '<button type="button" data-method="u-wave">U wave</button>' +
          '<button type="button" data-method="lead-layout">12-lead distribution</button>' +
        '</div>' +
        '<div class="pedi-guide-rate-methods" id="pedi-guide-rate-methods" hidden>' +
          '<button type="button" data-rate-method="rr">Regular rhythm · small-square R–R method</button>' +
          '<button type="button" data-rate-method="six">Irregular / variable rhythm · 6-second QRS count</button>' +
        '</div>' +
        '<div class="pedi-guide-sheet-wrap">' +
          '<div class="pedi-guide-sheet-label">12-lead ECG</div>' +
          '<svg id="pedi-guide-sheet" class="pedi-guide-sheet" viewBox="0 0 1000 315" role="img" aria-label="Schematic 12-lead ECG sheet with interactive lead highlights"></svg>' +
        '</div>' +
        '<div class="pedi-guide-strip-block">' +
          '<div class="pedi-guide-strip-heading"><strong>Lead II · rhythm strip</strong><span id="pedi-guide-speed-label"></span></div>' +
          '<div class="pedi-guide-strip-scroll" tabindex="0" aria-label="Six-second ECG rhythm strip">' +
            '<svg id="pedi-guide-strip" class="pedi-guide-strip" role="img" aria-label="Six-second ECG rhythm strip with interactive measurement markers"></svg>' +
          '</div>' +
        '</div>' +
        '<div class="pedi-guide-axis-practice" id="pedi-guide-axis-practice" hidden>' +
          '<div class="pedi-guide-axis-lead" data-axis-lead-block="I"><strong>Lead I</strong><div class="pedi-guide-polarities">' +
            '<button type="button" data-axis-lead="I" data-polarity="positive">Positive</button>' +
            '<button type="button" data-axis-lead="I" data-polarity="negative">Negative</button>' +
            '<button type="button" data-axis-lead="I" data-polarity="isoelectric">Isoelectric</button>' +
          '</div></div>' +
          '<div class="pedi-guide-axis-lead" data-axis-lead-block="aVF"><strong>Lead aVF</strong><div class="pedi-guide-polarities">' +
            '<button type="button" data-axis-lead="aVF" data-polarity="positive">Positive</button>' +
            '<button type="button" data-axis-lead="aVF" data-polarity="negative">Negative</button>' +
            '<button type="button" data-axis-lead="aVF" data-polarity="isoelectric">Isoelectric</button>' +
          '</div></div>' +
          '<p id="pedi-guide-axis-result" aria-live="polite">اختر صافي اتجاه QRS في Lead I وaVF لترى كيف يتحدد الربع.</p>' +
        '</div>' +
        '<div class="pedi-guide-explanation" aria-live="polite">' +
          '<div><strong id="pedi-guide-explanation-title">اختر القياس الذي تريد تعلّمه</strong><p id="pedi-guide-explanation-text">اضغط على أحد القياسات؛ ستظهر علاماته مباشرة على ورقة ECG.</p></div>' +
          '<ul id="pedi-guide-explanation-steps"></ul>' +
          '<button type="button" id="pedi-guide-jump" hidden>اذهب إلى خانة الإدخال</button>' +
        '</div>' +
      '</div>';

    const hero = root.querySelector('.pedi-hero');
    if (hero) hero.insertAdjacentElement('afterend', guide);
    else root.insertAdjacentElement('afterbegin', guide);

    const sheet = guide.querySelector('#pedi-guide-sheet');
    const strip = guide.querySelector('#pedi-guide-strip');
    const speedSelect = root.querySelector('#pedi-speed');
    const axisState = { I: null, aVF: null };
    const leadSlots = {
      I:{x:14,y:48,row:0,col:0}, aVR:{x:264,y:48,row:0,col:1}, V1:{x:514,y:48,row:0,col:2}, V4:{x:764,y:48,row:0,col:3},
      II:{x:14,y:143,row:1,col:0}, aVL:{x:264,y:143,row:1,col:1}, V2:{x:514,y:143,row:1,col:2}, V5:{x:764,y:143,row:1,col:3},
      III:{x:14,y:238,row:2,col:0}, aVF:{x:264,y:238,row:2,col:1}, V3:{x:514,y:238,row:2,col:2}, V6:{x:764,y:238,row:2,col:3}
    };
    const explanations = {
      calibration: {
        title:'معايرة ورقة ECG',
        text:'ابدأ بسرعة الورق والحساسية المطبوعتين على التخطيط.',
        steps:['عند 25 mm/s: المربع الصغير 40 ms والكبير 200 ms.','عند 50 mm/s: المربع الصغير 20 ms والكبير 100 ms.','عند 10 mm/mV: كل 10 mm عمودياً تساوي 1 mV.']
      },
      rateRR: {
        title:'Heart Rate (HR) · المربعات الصغيرة أولاً',
        text:'Heart Rate هنا هو المعدل البطيني. قِس من قمة R إلى قمة R التالية، والبرنامج يحسب من عدد المربعات الصغيرة.',
        steps:['عند 25 mm/s: HR = 1500 ÷ عدد المربعات الصغيرة. مثال: 19 مربعاً صغيراً = نحو 79 bpm.','عند 50 mm/s: HR = 3000 ÷ عدد المربعات الصغيرة.','للمقارنة: عند 25 mm/s، 19 صغيرة = 3 مربعات كبيرة + 4 صغيرة؛ وعند 50 mm/s، 38 صغيرة = 7 كبيرة + 3 صغيرة.','القانون بالمربعات الكبيرة مساعد: 300 ÷ الكبيرة عند 25، أو 600 ÷ الكبيرة عند 50.']
      },
      rateSix: {
        title:'Heart rate · طريقة 6 ثوانٍ',
        text:'عندما تتغير المسافات بين R، لا تعتمد على مسافة واحدة. عدّ كل مركبات QRS داخل الست ثواني.',
        steps:['حدّد بداية ونهاية 6 ثوانٍ على شريط النظم.','عدّ كل قمم R / مركبات QRS داخل الفترة كاملة.','اضرب العدد ×10 لتحصل على bpm.','30 مربعاً كبيراً عند 25 mm/s، أو 60 مربعاً كبيراً عند 50 mm/s.']
      },
      atrial: {
        title:'Atrial Rate · المعدل الأُذيني',
        text:'Atrial Rate هو عدد مرات تنشيط الأذينين في الدقيقة. قِس من قمة P إلى قمة P التالية؛ لا تستخدم R–R مكان P–P.',
        steps:['عند 25 mm/s: 1500 ÷ مربعات P–P الصغيرة، أو 300 ÷ المربعات الكبيرة.','عند 50 mm/s: 3000 ÷ مربعات P–P الصغيرة، أو 600 ÷ المربعات الكبيرة.','إذا كانت P واضحة لكن المسافات غير منتظمة: عدّ موجات P خلال 6 ثوانٍ ×10.','في Atrial fibrillation لا توجد P منفصلة؛ لذلك لا نحسب P–P ولا نخترع رقماً لـ Atrial Rate.','قد يختلف Atrial Rate عن Ventricular Rate، مثل Complete AV block.']
      },
      rhythm: {
        title:'Rhythm regularity · انتظام النظم',
        text:'لا تقرر الانتظام من ضربة واحدة. قارن عدة مسافات متتالية بين قمم R.',
        steps:['اختر ثلاث مسافات R–R متتابعة على شريط النظم.','عدّ المربعات الصغيرة في كل مسافة.','إذا كانت الفروق ضمن هامش القياس التعليمي، يعدّ البرنامج المسافات منتظمة؛ وإذا زادت الفروق يظهر أنها متغيرة.','لا تسمِّ Respiratory sinus arrhythmia من اختلاف الأرقام وحده؛ يحتاج نمطاً يتوافق مع التنفس وسياقاً سريرياً.']
      },
      'p-waves': {
        title:'P waves · كيف تتعرف عليها؟',
        text:'ابحث عن موجة صغيرة قبل QRS، وراقب شكلها واتجاهها وتكرارها في Lead II.',
        steps:['حدد موجة P قبل مركب QRS، ولا تخلطها بموجة T للضربة السابقة.','قارن شكل واتجاه P من ضربة إلى أخرى.','إذا لم توجد موجات منفصلة أو كانت مخفية داخل QRS، لا تقِس P–P.','الخط المتموج دون P واضحة لا يسمح بحساب P–P وقد يلائم نشاطاً أُذينياً رجفانياً؛ يحتاج تأكيداً من التخطيط.']
      },
      pqrs: {
        title:'P–QRS relationship · التوصيل الأُذيني البطيني',
        text:'تابع كل موجة P إلى المركب QRS الذي يليها. المطلوب مطابقة الموجات، لا اختيار اسم AV block.',
        steps:['هل تتبع كل P موجة QRS واحدة؟ سجّل 1:1.','هل توجد P لا يتبعها QRS؟ سجّل أن بعض الموجات لم تُوصل.','هل عدد موجات P أكثر من QRS؟ قارن المعدلين الأُذيني والبطيني.','هل P وQRS مستقلان في التوقيت؟ يلزم شريط طويل لتأكيد AV dissociation.']
      },
      'pr-behaviour': {
        title:'PR behaviour across beats · تغيّر PR',
        text:'قِس PR في أكثر من ضربة موصلة، ثم قارن الأرقام بالترتيب.',
        steps:['في كل ضربة: من بداية P إلى بداية QRS التالي.','أدخل 2–3 قياسات PR بالمربعات الصغيرة.','القيم المتقاربة تعني PR ثابتاً ضمن هامش القياس.','ازدياد PR تدريجياً مع ضربة غير موصلة يدعم Mobitz I، ويجب تأكيده على شريط كامل.']
      },
      ectopy: {
        title:'Early / ectopic beats · الضربة المبكرة',
        text:'ابحث عن ضربة تأتي قبل موعدها المتوقع، ثم قارن شكل QRS وموجة P السابقة.',
        steps:['قارن المسافة R–R حول الضربة؛ هل جاءت الضربة أبكر من المتوقع؟','قارن شكل وعرض QRS مع الضربات المعتادة.','ابحث هل توجد P قبل الضربة المبكرة وهل يختلف شكلها.','ضربة مبكرة مع P سابقة قد تدعم PAC؛ وغياب P مع QRS مختلف/أعرض قد يدعم PVC. لا يُحسم النوع من التوقيت وحده.']
      },
      rr: {
        title:'RR interval',
        text:'هي المسافة الزمنية بين قمتي R متتاليتين، وليست بين بداية موجتين.',
        steps:['ابدأ من قمة R الأولى وانتهِ عند قمة R التالية.','عدّ المربعات الصغيرة، ويمكن تقدير أجزاء المربع.','حوّلها: عدد المربعات ×40 ms عند 25 mm/s، أو ×20 ms عند 50 mm/s.']
      },
      pr: {
        title:'PR interval',
        text:'قِس من بداية موجة P إلى بداية مركّب QRS.',
        steps:['البداية: أول انحراف لموجة P عن خط الأساس.','النهاية: أول انحراف في QRS، وليس قمة R.','عدّ المربعات الصغيرة بين النقطتين.']
      },
      qrs: {
        title:'QRS duration',
        text:'قِس عرض المركّب البطيني من أول انحراف إلى آخر انحراف.',
        steps:['البداية: أول Q أو R يخرج عن خط الأساس.','النهاية: آخر جزء من QRS قبل مقطع ST.','لا تدخل موجة T في القياس.']
      },
      qt: {
        title:'QT interval',
        text:'قِس من بداية QRS إلى نهاية موجة T.',
        steps:['البداية: أول انحراف في QRS.','النهاية: عودة موجة T إلى خط الأساس.','لا تضم موجة U إلى QT.']
      },
      qtc: {
        title:'QTc',
        text:'QTc هو QT بعد تصحيحه حسب RR؛ لا تخلط بين QT وQTc.',
        steps:['قِس QT أولاً من بداية QRS إلى نهاية T.','استخدم RR السابق مباشرة للضربة التي قست QT فيها.','Bazett: QT ÷ √RR. Fridericia: QT ÷ ∛RR.','في النظم غير المنتظم لا تستخدم متوسط HR بديلاً عن RR السابق.']
      },
      'st-t': {
        title:'ST segment & T wave',
        text:'اقرأ مقطع ST وموجة T بعد كل QRS، وقارنها بخط الأساس وبقية الاشتقاقات.',
        steps:['حدد خط الأساس من TP أو PR segment عندما يكون واضحاً.','لاحظ هل ST أعلى أو أسفل خط الأساس، وهل التغير موجود في اشتقاقات متجاورة.','افحص اتجاه وشكل T؛ انقلاب T في الأطفال يعتمد على العمر والاشتقاق.','لا تشخّص STEMI أو pericarditis أو electrolyte disorder من شكل واحد فقط؛ اربط التوزيع بالعمر والسياق وبقية التخطيط.']
      },
      'q-waves': {
        title:'Q waves · العمق والعرض والتوزيع',
        text:'موجة Q هي أول انحراف سلبي يسبق R في مركب QRS. لا يكفي أن ترى موجة سالبة واحدة لتسميها مرضية.',
        steps:['حدد أول انحراف في QRS: إذا كان سالباً قبل R فهو Q؛ وإذا لم توجد R وكان المركب سالباً بالكامل فهو QS.','قِس العرض أفقياً بالمربعات الصغيرة، والعمق عمودياً من خط الأساس.','راجع الاشتقاقات التي تظهر فيها Q، وقارن توزيعها وعمقها بعمر الطفل؛ قد تكون Q صغيرة طبيعية في اشتقاقات محددة.','تأكد من وضع الأقطاب وقارن مع ECG سابق. لا تستنتج تضخم البطين أو احتشاءً من Q وحدها.']
      },
      'r-progression': {
        title:'R-wave progression · V1 to V6',
        text:'اتبع ارتفاع R وعمق S عبر الاشتقاقات الصدرية من V1 إلى V6، وليس في اشتقاق واحد فقط.',
        steps:['اقرأ V1 ثم V2 ثم V3 ثم V4 ثم V5 ثم V6 بالترتيب.','في النمط المعتاد يزداد R تدريجياً ويقل عمق S باتجاه V5–V6.','حدد منطقة الانتقال عندما يصبح R مساوياً تقريباً لـ S، غالباً قرب V3–V4 مع وجود اختلافات طبيعية.','إذا كان التدرج ضعيفاً أو معكوساً، أعد فحص مواقع V1–V6 وقارن العمر والتخطيط السابق قبل استنتاج سبب مرضي.']
      },
      voltage: {
        title:'QRS voltage · قياس الارتفاع',
        text:'الجهد يُقاس عمودياً من خط الأساس إلى قمة الموجة، أو من أعمق S إلى أعلى R عندما يتطلب المعيار ذلك.',
        steps:['اختر الاشتقاق المطلوب وحدد خط الأساس قبل قياس الموجة.','عدّ المربعات الصغيرة عمودياً؛ كل مربع صغير = 1 mm.','عند 10 mm/mV: كل 10 mm = 1 mV. إذا تغيرت الحساسية، استخدم قيمة المعايرة المطبوعة.','قارن القياس بمرجع الأطفال المناسب للعمر والاشتقاق. ارتفاع QRS وحده لا يشخّص RVH أو LVH.']
      },
      'u-wave': {
        title:'U wave · الموجة بعد T',
        text:'قد تظهر موجة U صغيرة بعد نهاية T وقبل الموجة التالية. يسهل تمييزها أحياناً مع بطء القلب.',
        steps:['حدد نهاية T أولاً، ثم افحص ما إذا كانت هناك موجة صغيرة منفصلة بعدها.','لا تخلط U مع T عريضة أو ثنائية الطور أو مع artifact.','إذا كانت واضحة، لاحظ اتجاهها وارتفاعها والاشتقاقات التي تظهر فيها.','U بارزة قد ترافق بطء القلب أو نقص البوتاسيوم، لكنها لا تثبت اضطراباً كهربائياً أو مخبرياً وحدها.']
      },
      'lead-layout': {
        title:'12-lead distribution · أين تنظر؟',
        text:'كل مجموعة اشتقاقات تنظر إلى القلب من اتجاه مختلف. اقرأ التغيرات عبر اشتقاقات متجاورة قبل وصف توزيعها.',
        steps:['Limb leads: I, II, III, aVR, aVL, aVF وتعرض المستوى الجبهي.','Chest leads: V1–V6 وتعرض المستوى الأفقي.','Inferior: II, III, aVF. Lateral: I, aVL, V5, V6. Anterior / septal: V1–V4 مع مراعاة التداخل.','تأكد من وضع الأقطاب؛ وإذا كان السؤال السريري يتطلب ذلك قد تحتاج right-sided أو posterior leads.']
      },
      axis: {
        title:'QRS axis',
        text:'المحور يعتمد على صافي QRS في اشتقاقات الأطراف، لا على ارتفاع R وحدها.',
        steps:['Positive: مجموع الانحرافات فوق خط الأساس أكبر.','Negative: مجموع الانحرافات تحت خط الأساس أكبر.','Isoelectric: الانحراف الموجب والسالب متقاربان.','افحص Lead I وaVF، ثم راجع الاشتقاق الأكثر isoelectric وقارن بعمر الطفل.']
      }
    };

    let activeMethod = '';
    let activeRateMethod = '';
    let speed = '25';
    let activePolarityLead = '';

    const pxPerSecond = () => Number(speed) * 5;
    const stripWidth = () => 6 * pxPerSecond();

    function smallGridDefs(id) {
      return '<defs>' +
        '<pattern id="' + id + '-small" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="var(--ecg-paper-grid-small,rgba(198,103,126,.18))" stroke-width=".4"/></pattern>' +
        '<pattern id="' + id + '-large" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="var(--ecg-paper-grid-major,rgba(174,76,100,.30))" stroke-width=".8"/></pattern>' +
        '</defs>';
    }

    function leadPath(x, y, polarity) {
      const r = polarity === 'negative' ? -8 : (polarity === 'isoelectric' ? -18 : -30);
      const s = polarity === 'negative' ? 29 : (polarity === 'isoelectric' ? 18 : 9);
      return 'M'+x+' '+y+
        ' L'+(x+22)+' '+y+' Q'+(x+27)+' '+(y-5)+' '+(x+33)+' '+y+
        ' L'+(x+45)+' '+y+' L'+(x+50)+' '+(y+5)+' L'+(x+56)+' '+(y+r)+
        ' L'+(x+62)+' '+(y+s)+' L'+(x+70)+' '+y+' L'+(x+96)+' '+y+
        ' Q'+(x+112)+' '+(y-16)+' '+(x+129)+' '+y+' L'+(x+165)+' '+y+' L'+(x+205)+' '+y;
    }

    function renderSheet() {
      let content = smallGridDefs('pedi-sheet') +
        '<rect width="1000" height="315" fill="var(--ecg-paper-fill,#fffaf7)"/>' +
        '<rect width="1000" height="315" fill="url(#pedi-sheet-small)"/>' +
        '<rect width="1000" height="315" fill="url(#pedi-sheet-large)"/>';
      Object.keys(leadSlots).forEach(name => {
        const item = leadSlots[name];
        const y = item.y + 18;
        const polarity = axisState[name] || (name === 'aVR' ? 'negative' : 'positive');
        content += '<text class="pedi-guide-lead-name" x="' + item.x + '" y="' + item.y + '">' + name + '</text>' +
          '<path class="pedi-guide-lead-trace" d="' + leadPath(item.x + 26, y, polarity) + '"/>';
      });
      if (activeMethod === 'axis') {
        ['I','aVF'].forEach(name => {
          const item = leadSlots[name];
          const polarity = axisState[name];
          content += '<rect class="pedi-guide-lead-highlight" x="' + (item.x-6) + '" y="' + (item.y-17) + '" width="230" height="65" rx="4"/>';
          if (polarity) {
            content += '<text class="pedi-guide-polarity-tag" x="' + (item.x+210) + '" y="' + (item.y-4) + '">' +
              (polarity === 'positive' ? '+' : polarity === 'negative' ? '−' : '±') + '</text>';
          }
        });
      }
      if (activeMethod === 'calibration') {
        content += '<path class="pedi-guide-measure" d="M35 22V12H' + (35+125*Number(speed)/25) + 'V22 M35 12H' + (35+125*Number(speed)/25) + '"/>' +
          '<text class="pedi-guide-measure-label" x="' + (35+62.5*Number(speed)/25) + '" y="9" text-anchor="middle">5 large squares = ' + (speed === '25' ? '1.0 s' : '0.5 s') + '</text>';
      }
      if (activeMethod === 'r-progression') {
        ['V1','V2','V3','V4','V5','V6'].forEach(name => {
          const item=leadSlots[name];
          content += '<rect class="pedi-guide-lead-highlight" x="'+(item.x-6)+'" y="'+(item.y-17)+'" width="230" height="65" rx="4"/>';
        });
        content += '<text class="pedi-guide-measure-label" x="500" y="307" text-anchor="middle">V1 → V6 · follow R height and S depth in sequence</text>';
      }
      if (activeMethod === 'lead-layout') {
        const groups=[
          {name:'INFERIOR',leads:['II','III','aVF']},
          {name:'LATERAL',leads:['I','aVL','V5','V6']},
          {name:'ANTERIOR / SEPTAL',leads:['V1','V2','V3','V4']}
        ];
        groups.forEach((group,index)=>{
          group.leads.forEach(name=>{
            const item=leadSlots[name];
            content += '<rect class="pedi-guide-lead-highlight" x="'+(item.x-6)+'" y="'+(item.y-17)+'" width="230" height="65" rx="4"/>';
          });
          content += '<text class="pedi-guide-polarity-tag" x="'+(40+index*310)+'" y="304">'+group.name+'</text>';
        });
      }
      sheet.innerHTML = content;
    }

    function getBeatTimes(irregular) {
      if (irregular) return [0.25,0.8,1.55,2.05,2.95,3.65,4.65,5.5];
      return [0.25,1.01,1.77,2.53,3.29,4.05,4.81,5.57];
    }

    function makeRhythmPath(times, pps, baseline) {
      let d = '';
      times.forEach((t, index) => {
        const r = t * pps;
        const x = r - 0.22 * pps;
        const points = [
          [x,baseline],[r-0.16*pps,baseline],
          [r-0.12*pps,baseline-5],[r-0.08*pps,baseline],
          [r-0.04*pps,baseline],[r-0.02*pps,baseline+6],
          [r,baseline-31],[r+0.02*pps,baseline+10],
          [r+0.04*pps,baseline],[r+0.15*pps,baseline],
          [r+0.24*pps,baseline-14],[r+0.30*pps,baseline-8],
          [r+0.34*pps,baseline],[r+0.43*pps,baseline]
        ];
        if (index === 0) d = 'M' + points[0][0] + ' ' + points[0][1];
        points.slice(1).forEach(p => { d += ' L' + p[0] + ' ' + p[1]; });
        if (index < times.length-1) {
          const nextStart = times[index+1]*pps - 0.22*pps;
          d += ' L' + nextStart + ' ' + baseline;
        }
      });
      return d;
    }

    function arrowLine(x1,x2,y,label,fromY,toY) {
      const mid = (x1+x2)/2;
      return '<path class="pedi-guide-measure" d="M'+x1+' '+y+'H'+x2+' M'+x1+' '+y+'l7 -4 M'+x1+' '+y+'l7 4 M'+x2+' '+y+'l-7 -4 M'+x2+' '+y+'l-7 4 M'+x1+' '+(y+5)+'V'+fromY+' M'+x2+' '+(y+5)+'V'+toY+'"/>' +
        '<text class="pedi-guide-measure-label" x="'+mid+'" y="'+(y-5)+'" text-anchor="middle">'+label+'</text>';
    }

    function renderStrip() {
      const pps = pxPerSecond();
      const width = stripWidth();
      const regularTimes = getBeatTimes(false);
      const irregularTimes = getBeatTimes(true);
      const useIrregular = (activeMethod === 'rate' && activeRateMethod === 'six') || activeMethod === 'ectopy';
      const times = useIrregular ? irregularTimes : regularTimes;
      const baseline = 78;
      let content = smallGridDefs('pedi-strip') +
        '<rect width="' + width + '" height="112" fill="#fffdfb"/>' +
        '<rect width="' + width + '" height="112" fill="url(#pedi-strip-small)"/>' +
        '<rect width="' + width + '" height="112" fill="url(#pedi-strip-large)"/>' +
        '<path class="pedi-guide-rhythm-trace" d="' + makeRhythmPath(times,pps,baseline) + '"/>';

      if (activeMethod === 'rate' && activeRateMethod === 'six') {
        content += '<rect class="pedi-guide-six-window" x="1" y="5" width="' + (width-2) + '" height="100" rx="2"/>' +
          '<path class="pedi-guide-measure" d="M1 8V4H' + (width-1) + 'V8"/>' +
          '<text class="pedi-guide-measure-label" x="' + (width/2) + '" y="17" text-anchor="middle">6 seconds · count every QRS</text>';
        times.forEach((t,index) => {
          const x = t*pps;
          content += '<circle class="pedi-guide-count-dot" cx="' + x + '" cy="31" r="9"/>' +
            '<text class="pedi-guide-count-number" x="' + x + '" y="34">' + (index+1) + '</text>' +
            '<path class="pedi-guide-count-line" d="M' + x + ' 41V' + (baseline-32) + '"/>';
        });
        content += '<text class="pedi-guide-result-label" x="' + (width/2) + '" y="109" text-anchor="middle">8 QRS × 10 = 80 bpm</text>';
      } else if ((activeMethod === 'rate' && activeRateMethod === 'rr') || activeMethod === 'rr') {
        const x1 = regularTimes[0]*pps, x2 = regularTimes[1]*pps;
        const small = Math.round((x2-x1)/5);
        const largeWhole = Math.floor(small/5);
        const remainder = small%5;
        const largeExact = (small/5).toFixed(1);
        const formula = speed==='25'?'1500':'3000';
        const largeFormula = speed==='25'?'300':'600';
        const hr = Math.round(Number(formula)/small);
        content += '<path class="pedi-guide-r-mark" d="M'+x1+' 43V'+(baseline-29)+' M'+x2+' 43V'+(baseline-29)+'"/>' +
          arrowLine(x1,x2,28,'R–R: '+small+' small = '+largeWhole+' large + '+remainder+' small',baseline-31,baseline-31);
        content += '<text class="pedi-guide-result-label" x="' + (width/2) + '" y="109" text-anchor="middle">' +
          (activeMethod === 'rr' ? '0.76 s = 760 ms' : 'HR = '+formula+' ÷ '+small+' ≈ '+hr+' bpm  ·  '+largeFormula+' ÷ '+largeExact+' large ≈ '+hr+' bpm') + '</text>';
      } else if (activeMethod === 'atrial') {
        const p1=(regularTimes[0]-.08)*pps, p2=(regularTimes[1]-.08)*pps;
        const small=Math.round((p2-p1)/5);
        const formula=speed==='25'?'1500':'3000';
        const rate=Math.round(Number(formula)/small);
        content += '<path class="pedi-guide-r-mark" d="M'+p1+' 42V'+(baseline-6)+' M'+p2+' 42V'+(baseline-6)+'"/>' +
          '<circle class="pedi-guide-p-mark" cx="'+p1+'" cy="'+(baseline-5)+'" r="5"/><circle class="pedi-guide-p-mark" cx="'+p2+'" cy="'+(baseline-5)+'" r="5"/>' +
          arrowLine(p1,p2,28,'P–P: '+small+' small squares',baseline-5,baseline-5) +
          '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Atrial Rate = '+formula+' ÷ '+small+' ≈ '+rate+' bpm · independent of ventricular rate</text>';
      } else if (activeMethod === 'rhythm') {
        const marks=regularTimes.slice(0,4);
        marks.forEach((t,i)=>{const x=t*pps;content+='<path class="pedi-guide-r-mark" d="M'+x+' 43V'+(baseline-28)+'"/><text class="pedi-guide-measure-label" x="'+x+'" y="21" text-anchor="middle">R'+(i+1)+'</text>';});
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Compare several consecutive R–R gaps — not one interval</text>';
      } else if (activeMethod === 'p-waves') {
        regularTimes.slice(0,5).forEach((t,i)=>{const x=(t-.08)*pps;content+='<circle class="pedi-guide-p-mark" cx="'+x+'" cy="'+(baseline-5)+'" r="5"/><text class="pedi-guide-measure-label" x="'+x+'" y="24" text-anchor="middle">P</text>';});
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Find a separate P wave before each QRS; compare its shape and direction</text>';
      } else if (activeMethod === 'pqrs') {
        regularTimes.slice(0,4).forEach((t,i)=>{const p=(t-.08)*pps,r=t*pps;content+='<path class="pedi-guide-r-mark" d="M'+p+' 44V'+(baseline-5)+' M'+r+' 44V'+(baseline-28)+'"/><text class="pedi-guide-measure-label" x="'+p+'" y="22" text-anchor="middle">P</text><text class="pedi-guide-measure-label" x="'+r+'" y="22" text-anchor="middle">QRS</text>';});
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Match every P with the QRS that follows; this example shows 1:1</text>';
      } else if (activeMethod === 'pr-behaviour') {
        regularTimes.slice(0,3).forEach((t,i)=>{const r=t*pps,extra=i*.02*pps,p=r-(.16+extra)*pps,end=r-.04*pps;content+=arrowLine(p,end,34,'PR '+(i+1),baseline-5,baseline-5);});
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Compare PR measurements in sequence across conducted beats</text>';
      } else if (activeMethod === 'ectopy') {
        const times=irregularTimes,x=times[3]*pps;
        content += '<ellipse class="pedi-guide-ectopic-mark" cx="'+x+'" cy="'+(baseline-10)+'" rx="23" ry="43"/><path class="pedi-guide-measure" d="M'+x+' 28V38"/><text class="pedi-guide-measure-label" x="'+x+'" y="20" text-anchor="middle">Early?</text>';
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Compare timing, preceding P wave and QRS width / shape</text>';
      } else if (activeMethod === 'st-t') {
        const r=regularTimes[2]*pps,st1=r+.04*pps,st2=r+.15*pps,t1=r+.24*pps,t2=r+.34*pps;
        content += '<rect class="pedi-guide-st-mark" x="'+st1+'" y="'+(baseline-4)+'" width="'+(st2-st1)+'" height="12" rx="2"/><rect class="pedi-guide-t-mark" x="'+t1+'" y="'+(baseline-24)+'" width="'+(t2-t1)+'" height="24" rx="3"/><text class="pedi-guide-measure-label" x="'+((st1+st2)/2)+'" y="35" text-anchor="middle">ST</text><text class="pedi-guide-measure-label" x="'+((t1+t2)/2)+'" y="35" text-anchor="middle">T</text>';
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Compare ST with baseline and T-wave direction across leads</text>';
      } else if (activeMethod === 'q-waves') {
        const r=regularTimes[2]*pps,q=r-.02*pps;
        content += '<ellipse class="pedi-guide-q-mark" cx="'+q+'" cy="'+(baseline+5)+'" rx="7" ry="11"/><path class="pedi-guide-measure" d="M'+q+' 37V49"/><text class="pedi-guide-measure-label" x="'+q+'" y="28" text-anchor="middle">Q</text>';
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Measure Q width horizontally and depth vertically; compare lead distribution and age</text>';
      } else if (activeMethod === 'voltage') {
        const gain=Number(root.querySelector('#pedi-gain')?.value||'10'),x=regularTimes[2]*pps+10,y1=baseline,y2=baseline-50;
        content += '<path class="pedi-guide-voltage-mark" d="M'+x+' '+y1+'V'+y2+' M'+(x-5)+' '+y1+'H'+(x+5)+' M'+(x-5)+' '+y2+'H'+(x+5)+'"/><text class="pedi-guide-measure-label" x="'+(x+10)+'" y="'+((y1+y2)/2)+'" text-anchor="start">10 mm</text>';
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">10 mm = '+(10/gain).toFixed(1)+' mV at '+gain+' mm/mV · example</text>';
      } else if (activeMethod === 'u-wave') {
        const r=regularTimes[2]*pps,u=r+.39*pps;
        content += '<circle class="pedi-guide-u-mark" cx="'+u+'" cy="'+(baseline-4)+'" r="4"/><path class="pedi-guide-measure-secondary" d="M'+u+' 37V'+(baseline-9)+'"/><text class="pedi-guide-measure-label" x="'+u+'" y="28" text-anchor="middle">U</text>';
        content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">Look for a separate small wave after T and before the next P</text>';
      } else if (['pr','qrs','qt','qtc'].includes(activeMethod)) {
        const r = (activeMethod === 'qt' || activeMethod === 'qtc' ? regularTimes[1] : regularTimes[0]) * pps;
        let start = r, end = r, label = '';
        if (activeMethod === 'pr') { start=r-.16*pps; end=r-.04*pps; label='PR · P onset to QRS onset · 120 ms'; }
        if (activeMethod === 'qrs') { start=r-.04*pps; end=r+.04*pps; label='QRS · onset to end · 80 ms'; }
        if (activeMethod === 'qt' || activeMethod === 'qtc') { start=r-.04*pps; end=r+.34*pps; label='QT · QRS onset to T-wave end · 380 ms'; }
        content += '<path class="pedi-guide-r-mark" d="M'+start+' 39V'+(baseline+12)+' M'+end+' 39V'+(baseline+12)+'"/>' +
          arrowLine(start,end,28,label,baseline+10,baseline+10);
        if (activeMethod === 'qtc') {
          const prev = regularTimes[0]*pps;
          content += '<path class="pedi-guide-measure-secondary" d="M'+prev+' 55V48 M'+r+' 55V48 M'+prev+' 51H'+r+'"/>' +
            '<text class="pedi-guide-measure-label" x="'+((prev+r)/2)+'" y="45" text-anchor="middle">preceding RR · 760 ms</text>';
          const formula = root.querySelector('#pedi-qtc-formula')?.value || 'bazett';
          content += '<text class="pedi-guide-result-label" x="'+(width/2)+'" y="109" text-anchor="middle">'+
            (formula==='fridericia'?'Fridericia: QT ÷ ∛RR':'Bazett: QT ÷ √RR')+' · QTc ≈ '+(formula==='fridericia'?Math.round(380/Math.cbrt(0.76)):Math.round(380/Math.sqrt(0.76)))+' ms (example)</text>';
        }
      } else if (activeMethod === 'calibration') {
        const x1 = 32, x2 = 32 + 125*Number(speed)/25;
        content += arrowLine(x1,x2,30,'25 small squares = 5 large squares',baseline,baseline) +
          '<path class="pedi-guide-calibration-step" d="M35 93V43H' + (35+25*Number(speed)/25) + 'V93H' + (35+125*Number(speed)/25) + '"/>' +
          '<text class="pedi-guide-result-label" x="' + (width/2) + '" y="109" text-anchor="middle">' +
            (speed==='25'?'1 small square = 40 ms · 1 large square = 200 ms':'1 small square = 20 ms · 1 large square = 100 ms') + '</text>';
      }
      strip.setAttribute('viewBox','0 0 '+width+' 112');
      strip.setAttribute('width',width);
      strip.setAttribute('height','112');
      strip.style.width = width + 'px';
      strip.innerHTML = content;
      guide.querySelector('#pedi-guide-speed-label').textContent = speed + ' mm/s' + (speedSelect?.value === '25' || speedSelect?.value === '50' ? '' : ' · example; confirm paper speed');
    }

    function explain(key) {
      let item = explanations[key] || {title:'اختر القياس',text:'اضغط على أحد القياسات لتظهر علاماته على ورقة ECG.',steps:[]};
      if (key === 'rateRR' || key === 'rateSix') key = 'rate';
      guide.querySelector('#pedi-guide-explanation-title').textContent = item.title;
      guide.querySelector('#pedi-guide-explanation-text').textContent = item.text;
      const list = guide.querySelector('#pedi-guide-explanation-steps');
      list.innerHTML = item.steps.map(x => '<li>' + x + '</li>').join('');
      const jump = guide.querySelector('#pedi-guide-jump');
      jump.hidden = !key || (activeMethod === 'rate' && !activeRateMethod) || (key === 'axis' && !activeMethod);
      jump.dataset.target = key;
    }

    function updateAxisResult() {
      const a = axisState.I, b = axisState.aVF;
      let message = 'اختر صافي اتجاه QRS في Lead I وaVF لترى الربع الناتج.';
      if (a && b) {
        if (a === 'isoelectric' || b === 'isoelectric') {
          message = 'أحد الاشتقاقين isoelectric؛ افحص Lead II والاشتقاق الأقرب للتساوي لتحديد المحور بصورة أدق.';
        } else {
          const map = {
            'positive|positive':'Lead I + وaVF +  → Quadrant I (0° to +90°).',
            'positive|negative':'Lead I + وaVF −  → Quadrant IV (0° to −90°).',
            'negative|positive':'Lead I − وaVF +  → Quadrant II (+90° to +180°).',
            'negative|negative':'Lead I − وaVF −  → Quadrant III (−90° to −180°).'
          };
          message = map[a+'|'+b];
        }
      }
      guide.querySelector('#pedi-guide-axis-result').textContent = message;
      guide.querySelectorAll('[data-axis-lead][data-polarity]').forEach(button => {
        const selected = axisState[button.dataset.axisLead] === button.dataset.polarity;
        button.classList.toggle('is-selected',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
    }

    function selectMethod(method) {
      activeMethod = method;
      activeRateMethod = '';
      guide.querySelectorAll('[data-method]').forEach(button => {
        const selected = button.dataset.method === method;
        button.classList.toggle('is-selected',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
      guide.querySelector('#pedi-guide-rate-methods').hidden = method !== 'rate'; guide.querySelectorAll('[data-rate-method]').forEach(button => {button.classList.remove('is-selected');button.setAttribute('aria-pressed','false');});
      guide.querySelector('#pedi-guide-axis-practice').hidden = method !== 'axis';
      if (method === 'axis') {
        axisState.I = null;
        axisState.aVF = null;
        activePolarityLead = 'I';
        updateAxisResult();
      }
      renderSheet();
      renderStrip();
      explain(method);
      if (method === 'rate') {
        guide.querySelector('#pedi-guide-explanation-title').textContent = 'اختر طريقة حساب المعدل';
        guide.querySelector('#pedi-guide-explanation-text').textContent = 'منتظم: قِس R–R. متغير أو غير منتظم: عدّ QRS خلال 6 ثوانٍ.';
        guide.querySelector('#pedi-guide-explanation-steps').innerHTML = '';
      }
    }

    guide.querySelectorAll('[data-method]').forEach(button => {
      button.addEventListener('click',() => selectMethod(button.dataset.method));
    });

    guide.querySelectorAll('[data-rate-method]').forEach(button => {
      button.addEventListener('click',() => {
        activeMethod = 'rate';
        activeRateMethod = button.dataset.rateMethod;
        guide.querySelectorAll('[data-rate-method]').forEach(item => {
          const selected = item === button;
          item.classList.toggle('is-selected',selected);
          item.setAttribute('aria-pressed',String(selected));
        });
        renderStrip();
        explain(activeRateMethod === 'rr' ? 'rateRR' : 'rateSix');
        guide.querySelector('#pedi-guide-jump').dataset.target = activeRateMethod === 'rr' ? 'rr' : 'six';
      });
    });

    guide.querySelectorAll('[data-axis-lead][data-polarity]').forEach(button => {
      button.addEventListener('click',() => {
        const lead = button.dataset.axisLead;
        axisState[lead] = button.dataset.polarity;
        activePolarityLead = lead;
        renderSheet();
        updateAxisResult();
      });
    });

    guide.querySelector('#pedi-guide-jump').addEventListener('click',() => {
      const target = guide.querySelector('#pedi-guide-jump').dataset.target;
      const ids = {
        calibration:['pedi-speed'],
        rate:['pedi-regularity-choice'],
        rr:['pedi-regularity-choice'],
        six:['pedi-regularity-choice'],
        atrial:['pedi-pwaves'],
        rhythm:['pedi-regularity-choice'],
        'p-waves':['pedi-pwaves'],
        pqrs:['pedi-pqrs-observation'],
        'pr-behaviour':['pedi-pr-squares'],
        ectopy:['pedi-early-beat'],
        'st-t':['pedi-st'],
        pr:['pedi-pr-squares'],
        qrs:['pedi-qrs-squares'],
        qt:['pedi-qt-squares'],
        qtc:['pedi-qt-squares'],
        axis:['pedi-axis-i','pedi-axis-avf'],
        'q-waves':['pedi-qwaves'],
        'r-progression':['pedi-r-progression'],
        voltage:['pedi-voltage'],
        'u-wave':['pedi-u'],
        'lead-layout':['pedi-st-leads']
      };
      const field = root.querySelector('#' + ((ids[target] || [])[0] || 'pedi-age'));
      if (field) {
        // Open collapsed optional sections that contain this measurement.
        let parentDetails = field.closest('details');
        while (parentDetails) {
          parentDetails.open = true;
          parentDetails = parentDetails.parentElement?.closest('details') || null;
        }
        const focusTarget=field.matches('input,select,textarea')?field:(field.querySelector('input,select,textarea')||field);
        focusTarget.scrollIntoView({behavior:'smooth',block:'center'});
        focusTarget.focus({preventScroll:true});
        const keepVisible=()=>{
          const vv=window.visualViewport;
          const safeTop=(vv?.offsetTop||0)+12;
          const safeBottom=(vv?.offsetTop||0)+(vv?.height||window.innerHeight)-30;
          const rect=focusTarget.getBoundingClientRect();
          if(rect.bottom>safeBottom)window.scrollBy({top:rect.bottom-safeBottom+20,behavior:'smooth'});
          else if(rect.top<safeTop)window.scrollBy({top:rect.top-safeTop-12,behavior:'smooth'});
        };
        window.setTimeout(keepVisible,180);
        window.setTimeout(keepVisible,450);
        window.visualViewport?.addEventListener('resize',keepVisible,{once:true});
      }
    });

    const refresh = () => {
      speed = speedSelect?.value === '50' ? '50' : '25';
      renderSheet();
      renderStrip();
      if (activeMethod === 'rate' && activeRateMethod === 'six') explain('rateSix');
    };
    speedSelect?.addEventListener('change',refresh);
    root.querySelector('#pedi-qtc-formula')?.addEventListener('change',renderStrip);
    renderSheet();
    renderStrip();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
