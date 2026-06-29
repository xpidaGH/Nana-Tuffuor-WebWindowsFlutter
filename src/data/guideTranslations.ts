export interface GuideContent {
  langName: string;
  voiceLangCode: string; // SpeechSynthesis language code (e.g. 'en-US', 'ar-SA', etc.)
  executiveSummary: string;
  setupPhase: {
    title: string;
    uiContext: string;
    action: string;
  };
  triggerAlerts: {
    title: string;
    uiContext: string;
    action: string;
  };
  postActivation: {
    title: string;
    uiContext: string;
    action: string;
  };
  troubleshooting: {
    title: string;
    gpsTitle: string;
    gpsText: string;
    contactsTitle: string;
    contactsText: string;
  };
}

export const guideTranslations: { [lang: string]: GuideContent } = {
  en: {
    langName: "English",
    voiceLangCode: "en-US",
    executiveSummary: "Nana SOS is a lightweight life-saving application designed to keep you safe in critical moments. It automatically monitors safety state indicators and broadcasts real-time GPS coordinates, audio recordings, and emergency notifications to your trusted respondents list via SMS, E-mail, and WhatsApp when danger is triggered.",
    setupPhase: {
      title: "Setup & Configuration Phase",
      uiContext: "Inside the Settings dashboard & device control panels.",
      action: "To begin, input your primary email, mobile phone, and WhatsApp configurations. Add custom respondents with their designated phone numbers, emails, and relationships. Navigate to the top margin toggles to explicitly grant required system permissions for precise GPS tracking, high-sensitivity microphone access, and local notifications."
    },
    triggerAlerts: {
      title: "Triggering Safety Alerts",
      uiContext: "The front active display panel with high-contrast distress keys or hardware overrides.",
      action: "In an active threat, click the massive 'Assault' or 'Intruder' action cards on the home screen. Alternatively, configure the hardware quick-actions (such as the status bar double-tap or silent volume key override) to dispatch signals covertly without visual signs."
    },
    postActivation: {
      title: "Post-Activation Tracking",
      uiContext: "The live emergency response control screen and tactical map viewer.",
      action: "Once an alarm is fired, the screen switches to a high-visibility distress mode. The system continuously streams real-time GPS coordinates to your respondents. An automated background recording captures ambient audio while secure notifications are dispatched at regular intervals until the alarm is verified safe."
    },
    troubleshooting: {
      title: "Troubleshooting Guide",
      gpsTitle: "Poor GPS Connectivity",
      gpsText: "If the signal is weak, move to an open area or enable Wi-Fi. The system automatically caches the last known coordinates and restricts GPS frequency on low battery to preserve juice.",
      contactsTitle: "Updating Respondents",
      contactsText: "Open the Settings screen, tap any contact to edit details, or press 'Add Respondent' to register new trusted nodes immediately."
    }
  },
  ar: {
    langName: "العربية",
    voiceLangCode: "ar-SA",
    executiveSummary: "تطبيق Nana SOS هو تطبيق خفيف لإنقاذ الحياة مصمم للحفاظ على سلامتك في اللحظات الحرجة. يقوم تلقائيًا بمراقبة مؤشرات السلامة وبث إحداثيات نظام تحديد المواقع (GPS) في الوقت الفعلي والتسجيلات الصوتية وإشعارات الطوارئ إلى قائمة جهات الاتصال الموثوقة عبر الرسائل القصيرة والبريد الإلكتروني والواتساب عند استشعار الخطر.",
    setupPhase: {
      title: "مرحلة الإعداد والتهيئة",
      uiContext: "داخل لوحة التحكم بالإعدادات وأجهزة التحكم بالجهاز.",
      action: "للبدء، أدخل بريدك الإلكتروني الأساسي ورقم الهاتف وتكوينات واتساب. أضف جهات الاتصال المخصصة مع أرقام هواتفهم ورسائلهم. انتقل إلى مفاتيح الأذونات لمنح النظام صلاحية الوصول الدقيق لنظام تحديد المواقع (GPS)، والميكروفون عالي الحساسية، والإشعارات المحلية."
    },
    triggerAlerts: {
      title: "تفعيل تنبيهات السلامة",
      uiContext: "اللوحة الأمامية النشطة التي تحتوي على مفاتيح استغاثة عالية التباين أو تجاوزات مادية.",
      action: "في حالة وجود تهديد نشط، اضغط على بطاقات العمل الضخمة 'الاعتداء' أو 'المتسلل' على الشاشة الرئيسية. بدلاً من ذلك، قم بتكوين الإجراءات السريعة للأجهزة (مثل النقر المزدوج على شريط الحالة) لإرسال الإشارات سرًا دون علامات مرئية."
    },
    postActivation: {
      title: "تتبع ما بعد التفعيل",
      uiContext: "شاشة التحكم في استجابة الطوارئ الحية وعارض الخرائط التكتيكية.",
      action: "بمجرد إطلاق الإنذار، تنتقل الشاشة إلى وضع الاستغاثة عالي الرؤية. يبث النظام باستمرار إحداثيات GPS المباشرة إلى جهات الاتصال الخاصة بك. يلتقط تسجيل الخلفية التلقائي الصوت المحيط بينما يتم إرسال الإشعارات الآمنة على فترات منتظمة حتى يتم تأكيد الأمان."
    },
    troubleshooting: {
      title: "دليل استكشاف الأخطاء وإصلاحها",
      gpsTitle: "ضعف اتصال نظام تحديد المواقع (GPS)",
      gpsText: "إذا كانت الإشارة ضعيفة، فانتقل إلى منطقة مفتوحة أو قم بتنشيط Wi-Fi. يقوم النظام تلقائيًا بتخزين آخر إحداثيات معروفة وتقليل تكرار البحث للحفاظ على طاقة البطارية المنخفضة.",
      contactsTitle: "تحديث جهات الاتصال",
      contactsText: "افتح شاشة الإعدادات، واضغط على أي جهة اتصال لتعديل التفاصيل، أو اضغط على 'إضافة جهة اتصال موثوقة' لتسجيل جهات اتصال جديدة على الفور."
    }
  },
  bn: {
    langName: "বাংলা",
    voiceLangCode: "bn-IN",
    executiveSummary: "Nana SOS হল একটি হালকা ও জীবন রক্ষাকারী অ্যাপ্লিকেশন যা সংকটময় মুহূর্তে আপনাকে সুরক্ষিত রাখার জন্য ডিজাইন করা হয়েছে। এটি স্বয়ংক্রিয়ভাবে সুরক্ষার সূচকগুলি পর্যবেক্ষণ করে এবং বিপদ সংকেত সক্রিয় হলে রিয়েল-টাইম জিপিএস স্থানাঙ্ক, অডিও রেকর্ডিং এবং জরুরি বিজ্ঞপ্তিগুলি আপনার বিশ্বস্ত যোগাযোগ তালিকায় এসএমএস, ইমেল এবং হোয়াটসঅ্যাপের মাধ্যমে প্রেরণ করে।",
    setupPhase: {
      title: "সেটআপ এবং কনফিগারেশন পর্যায়",
      uiContext: "সেটিংস ড্যাশবোর্ড এবং ডিভাইস নিয়ন্ত্রণ প্যানেলের ভিতরে।",
      action: "শুরু করতে, আপনার প্রাথমিক ইমেল, মোবাইল ফোন এবং হোয়াটসঅ্যাপ তথ্য ইনপুট করুন। তাদের ফোন নম্বর এবং সম্পর্কের বিবরণ সহ বিশ্বস্ত যোগাযোগ যুক্ত করুন। সঠিক জিপিএস ট্র্যাকিং, মাইক্রোফোন অ্যাক্সেস এবং বিজ্ঞপ্তির জন্য অনুমতিগুলি সক্রিয় করুন।"
    },
    triggerAlerts: {
      title: "সুরক্ষা অ্যালার্ট সক্রিয়করণ",
      uiContext: "উচ্চ-বৈপরীত্যের জরুরি বোতাম বা হার্ডওয়্যার শর্টকাট সহ প্রধান স্ক্রিন।",
      action: "সক্রিয় বিপদের ক্ষেত্রে, হোম স্ক্রিনে থাকা বড় 'আক্রমণ' বা 'অনুপ্রবেশকারী' অ্যাকশন কার্ডগুলিতে ক্লিক করুন। বিকল্পভাবে, কোনো দৃশ্যমান লক্ষণ ছাড়াই গোপনে সংকেত পাঠাতে স্ট্যাটাস বারে ডাবল-ট্যাপ বা ভলিউম কী শর্টকাট ব্যবহার করুন।"
    },
    postActivation: {
      title: "অ্যালার্ট পরবর্তী ট্র্যাকিং",
      uiContext: "লাইভ জরুরি প্রতিক্রিয়া নিয়ন্ত্রণ স্ক্রিন এবং মানচিত্র ভিউ।",
      action: "একবার অ্যালার্ট সক্রিয় হলে, স্ক্রিনটি উচ্চ-দৃশ্যমানতার মোডে চলে যায়। সিস্টেমটি ক্রমাগত আপনার বিশ্বস্ত যোগাযোগদের কাছে জিপিএস স্থানাঙ্ক পাঠায়। একটি স্বয়ংক্রিয় ব্যাকগ্রাউন্ড রেকর্ডিং আশেপাশের অডিও রেকর্ড করে এবং নিরাপদ না হওয়া পর্যন্ত নিয়মিত বিজ্ঞপ্তি পাঠানো হয়।"
    },
    troubleshooting: {
      title: "সমস্যা সমাধান গাইড",
      gpsTitle: "দুর্বল জিপিএস সংযোগ",
      gpsText: "যদি সিগন্যাল দুর্বল থাকে, তবে খোলা জায়গায় যান বা ওয়াই-ফাই চালু করুন। ব্যাটারি বাঁচাতে সিস্টেম স্বয়ংক্রিয়ভাবে শেষ জানা স্থানাঙ্ক ক্যাশে করে এবং জিপিএস ট্র্যাকিংয়ের ফ্রিকোয়েন্সি কমিয়ে দেয়।",
      contactsTitle: "যোগাযোগের তথ্য আপডেট করা",
      contactsText: "সেটিংস স্ক্রিন খুলুন, যেকোনো যোগাযোগের তথ্য পরিবর্তন করতে তার ওপর আলতো চাপুন, অথবা নতুন যোগাযোগের জন্য 'নতুন যোগ করুন' বোতামটি চাপুন।"
    }
  },
  zh: {
    langName: "中文 (Mandarin)",
    voiceLangCode: "zh-CN",
    executiveSummary: "Nana SOS 是一款轻量级的生命安全救援应用程序，旨在关键时刻保障您的安全。当触发危险警报时，它会自动监控安全状态指标，并通过短信、电子邮件和 WhatsApp 向您的信任联系人列表广播实时 GPS 坐标、录音和紧急通知。",
    setupPhase: {
      title: "安装与配置阶段",
      uiContext: "在设置仪表板和设备控制面板中。",
      action: "首先，输入您的主要电子邮件、手机号码和 WhatsApp 账号。添加自定义联系人并设定其电话、邮箱和亲属关系。导航到顶部的权限开关，明确授予精确 GPS 定位、高灵敏度麦克风和本地通知所需的系统权限。"
    },
    triggerAlerts: {
      title: "触发安全警报",
      uiContext: "配备高对比度求救键或硬件快捷键的前端活动显示面板。",
      action: "在遭遇主动威胁时，点击主屏幕上显眼的“人身袭击”或“入侵者”动作卡。或者，配置硬件快速操作（例如双击状态栏或静音音量键覆盖），以便在没有任何视觉迹象的情况下隐蔽发送求救信号。"
    },
    postActivation: {
      title: "激活后实时追踪",
      uiContext: "实时应急响应控制屏幕和战术地图查看器。",
      action: "警报一旦触发，屏幕将切换到高能见度的求救模式。系统会持续向您的联系人推送实时 GPS 坐标。自动后台录音将捕捉环境声音，同时系统会定期发送安全通知，直至确认安全。"
    },
    troubleshooting: {
      title: "故障排除指南",
      gpsTitle: "GPS 信号不佳",
      gpsText: "如果 GPS 信号微弱，请移动到开阔区域或开启 Wi-Fi。系统会自动缓存上次已知的位置坐标，并在低电量时降低 GPS 刷新频率以节省电量。",
      contactsTitle: "更新紧急联系人",
      contactsText: "打开设置屏幕，点击任意联系人即可编辑其详细信息，或按“添加紧急联系人”立即注册新的信任节点。"
    }
  },
  wuu: {
    langName: "吳語 (Wu)",
    voiceLangCode: "zh-CN", // Falls back to zh-CN if Wu-specific engine is absent
    executiveSummary: "纳娜求救（Nana SOS）是一只轻量级生命安防应用，专门用勒危险关头保全你个安全。一旦有危险，渠会自动监控安全状态，通过手机短信、电子邮件同WhatsApp，向你信任个联络人广播实时GPS定位、现场录音跟紧急通知。",
    setupPhase: {
      title: "系统设置和配置阶段",
      uiContext: "勒设置控制面板和设备控制面板里向。",
      action: "开始之前，先输入你常用个电子邮箱、手机号头同WhatsApp。添加信任个联系人，写好电话、邮箱跟关系。到屏幕顶浪，点开授权开关，拿精确GPS定位、高灵敏度麦克风还有通知权限全部开好。"
    },
    triggerAlerts: {
      title: "发动安全求救警报",
      uiContext: "前台高对比度个求救按键或者硬件快捷键控制面板。",
      action: "碰着突发威胁，直接点击主屏幕浪显眼个“人身袭击”或者“入侵者”大按钮。或者，侬也可以配置硬件快捷键（譬如双击状态栏，或者静音按音量键），无声无息里向拿求救信号发出去。"
    },
    postActivation: {
      title: "求救激活之后个追踪",
      uiContext: "实时应急响应控制器跟战术地图界面。",
      action: "警报一响，屏幕马上切换到高亮个求救警示模式。系统会不断向你个联系人发送最新个GPS定位。后台录音也会自动开启，记录现场声音，并且定期发送安全播报，一直到侬确认安全为止。"
    },
    troubleshooting: {
      title: "故障解决手册",
      gpsTitle: "GPS 信号不好",
      gpsText: "如果GPS信号差，请走到开阔个室外或者开通Wi-Fi。系统会自动记录最后一次定位，并且勒手机电量不足个时节调低刷新频率来省电。",
      contactsTitle: "更新联络人信息",
      contactsText: "进入设置界面，随便点击哪一个联系人就可以修改渠个信息，或者点击“增加联系人”来立刻注册新个信任节点。"
    }
  },
  fr: {
    langName: "Français",
    voiceLangCode: "fr-FR",
    executiveSummary: "Nana SOS est une application de sécurité légère conçue pour garantir votre intégrité physique dans les moments critiques. Elle surveille en continu les indicateurs de sécurité et diffuse en direct vos coordonnées GPS, des enregistrements sonores et des notifications à vos contacts de confiance par SMS, e-mail et WhatsApp.",
    setupPhase: {
      title: "Phase d'Installation & Configuration",
      uiContext: "Dans l'onglet des Paramètres globaux et les contrôles système.",
      action: "Pour débuter, saisissez votre adresse e-mail, votre numéro de mobile et vos identifiants WhatsApp. Ajoutez vos contacts de confiance. Activez les autorisations en haut de l'écran afin de donner l'accès au GPS, au microphone et aux notifications locales."
    },
    triggerAlerts: {
      title: "Déclenchement des Alertes de Sécurité",
      uiContext: "L'écran d'accueil actif avec des boutons d'urgence à haut contraste.",
      action: "En cas de menace immédiate, appuyez sur les boutons 'Agression' ou 'Intrus' de l'écran d'accueil. Vous pouvez également configurer les raccourcis physiques (comme le double-clic sur la barre d'état) pour envoyer une alerte discrète sans aucun signal visuel."
    },
    postActivation: {
      title: "Suivi Post-Activation",
      uiContext: "L'écran d'intervention d'urgence et la carte de géolocalisation tactique.",
      action: "Dès que l'alerte est lancée, l'interface bascule en mode d'urgence haute visibilité. Le système diffuse continuellement votre position GPS en temps réel. Un enregistrement audio s'active en arrière-plan, tandis que des messages d'alerte sont envoyés régulièrement jusqu'à désactivation sécurisée."
    },
    troubleshooting: {
      title: "Guide de Dépannage",
      gpsTitle: "Mauvaise Réception GPS",
      gpsText: "Si le signal est faible, déplacez-vous vers un espace ouvert ou activez le Wi-Fi. Le système sauvegarde la dernière position connue et limite la fréquence GPS en cas de batterie faible pour économiser l'énergie.",
      contactsTitle: "Mise à jour des Contacts",
      contactsText: "Ouvrez les Paramètres, appuyez sur un contact pour modifier ses informations, ou cliquez sur 'Ajouter un contact de confiance' pour en ajouter un nouveau."
    }
  },
  de: {
    langName: "Deutsch",
    voiceLangCode: "de-DE",
    executiveSummary: "Nana SOS ist eine leichtgewichtige, lebensrettende Anwendung, die Ihre Sicherheit in kritischen Momenten schützt. Sie überwacht automatisch Sicherheitsindikatoren und überträgt im Ernstfall Live-GPS-Koordinaten, Audiomitschnitte und Notfallbenachrichtigungen via SMS, E-Mail und WhatsApp an Ihre vertrauenswürdigen Kontakte.",
    setupPhase: {
      title: "Einrichtungs- und Konfigurationsphase",
      uiContext: "Im Einstellungs-Dashboard und den Gerätesteuerungs-Panels.",
      action: "Geben Sie zu Beginn Ihre primäre E-Mail-Adresse, Mobiltelefonnummer und WhatsApp-Konfiguration ein. Fügen Sie vertrauenswürdige Kontakte hinzu. Aktivieren Sie die Berechtigungen für präzises GPS-Tracking, Mikrofonzugriff und Benachrichtigungen."
    },
    triggerAlerts: {
      title: "Sicherheitsalarme auslösen",
      uiContext: "Die aktive Benutzeroberfläche mit kontrastreichen Notruftasten oder Hardware-Overrides.",
      action: "Tippen Sie bei Bedrohung auf die großen Schaltflächen 'Überfall' oder 'Einbrecher' auf dem Startbildschirm. Alternativ können Sie Hardware-Schnellaktionen (wie Doppeltippen auf die Statusleiste) konfigurieren, um Signale unauffällig zu senden."
    },
    postActivation: {
      title: "Nachverfolgung nach der Aktivierung",
      uiContext: "Das Live-Notruf-Kontrollzentrum und die taktische Kartenansicht.",
      action: "Sobald ein Alarm ausgelöst wird, wechselt der Bildschirm in den auffälligen Notfallmodus. Das System sendet kontinuierlich Live-GPS-Daten an Ihre Kontakte. Eine Hintergrundaufnahme zeichnet Umgebungsgeräusche auf, während in regelmäßigen Abständen Warnungen gesendet werden, bis Entwarnung gegeben wird."
    },
    troubleshooting: {
      title: "Fehlerbehebung",
      gpsTitle: "Schlechte GPS-Verbindung",
      gpsText: "Gehen Sie bei schwachem Signal ins Freie oder aktivieren Sie Wi-Fi. Das System speichert die letzte bekannte Position und reduziert bei niedrigem Akkustand die GPS-Häufigkeit, um Energie zu sparen.",
      contactsTitle: "Kontakte aktualisieren",
      contactsText: "Öffnen Sie die Einstellungen, tippen Sie auf einen Kontakt, um Details zu bearbeiten, oder drücken Sie auf 'Kontakt hinzufügen', um sofort neue Kontakte zu registrieren."
    }
  },
  hi: {
    langName: "हिन्दी",
    voiceLangCode: "hi-IN",
    executiveSummary: "नाना एसओएस (Nana SOS) एक जीवन रक्षक लाइटवेट एप्लिकेशन है जो संकट के समय आपको सुरक्षित रखने के लिए बनाया गया है। यह सुरक्षा संकेतकों की निगरानी करता है और खतरा होने पर एसएमएस, ईमेल और व्हाट्सएप के माध्यम से आपके भरोसेमंद संपर्कों को रीयल-टाइम जीपीएस लोकेशन, ऑडियो रिकॉर्डिंग और आपातकालीन सूचनाएं भेजता है।",
    setupPhase: {
      title: "सेटअप और कॉन्फ़िगरेशन चरण",
      uiContext: "सेटिंग्स डैशबोर्ड और डिवाइस कंट्रोल पैनल के अंदर।",
      action: "शुरू करने के लिए, अपना ईमेल, मोबाइल नंबर और व्हाट्सएप विवरण दर्ज करें। अपने विश्वसनीय संपर्कों को जोड़ें। सटीक जीपीएस ट्रैकिंग, माइक्रोफ़ोन एक्सेस और स्थानीय नोटिफिकेशन की अनुमति सक्रिय करें।"
    },
    triggerAlerts: {
      title: "सुरक्षा अलर्ट सक्रिय करना",
      uiContext: "उच्च-कंट्रास्ट आपातकालीन बटन या हार्डवेयर शॉर्टकट पैनल वाला मुख्य स्क्रीन।",
      action: "खतरे की स्थिति में, होम स्क्रीन पर 'हमला' या 'घुसपैठिया' बटन दबाएं। वैकल्पिक रूप से, बिना किसी दृश्य संकेत के चुपचाप संकेत भेजने के लिए हार्डवेयर शॉर्टकट (जैसे स्टेटस बार पर डबल-टैप) का उपयोग करें।"
    },
    postActivation: {
      title: "अलर्ट के बाद की ट्रैकिंग",
      uiContext: "लाइव आपातकालीन प्रतिक्रिया नियंत्रण स्क्रीन और नक्शा व्यू।",
      action: "अलर्ट चालू होने पर, स्क्रीन हाई-विजिबिलिटी संकट मोड में बदल जाती है। सिस्टम लगातार आपके संपर्कों को जीपीएस लोकेशन भेजता है। बैकग्राउंड रिकॉर्डिंग आसपास की आवाजों को रिकॉर्ड करती है और सुरक्षित घोषित होने तक अलर्ट संदेश भेजे जाते हैं।"
    },
    troubleshooting: {
      title: "समस्या निवारण निर्देशिका",
      gpsTitle: "कमजोर जीपीएस सिग्नल",
      gpsText: "यदि जीपीएस सिग्नल कमजोर है, तो खुली जगह पर जाएं या वाई-फाई चालू करें। बैटरी बचाने के लिए सिस्टम अंतिम ज्ञात स्थान को सहेज लेता है और जीपीएस अपडेट की आवृत्ति कम कर देता है।",
      contactsTitle: "संपर्क जानकारी अपडेट करना",
      contactsText: "सेटिंग्स स्क्रीन खोलें, किसी भी संपर्क पर टैप करके विवरण संपादित करें, या नया संपर्क जोड़ने के लिए 'संपर्क जोड़ें' पर क्लिक करें।"
    }
  },
  ur: {
    langName: "اردو",
    voiceLangCode: "ur-PK",
    executiveSummary: "Nana SOS ایک ہلکی پھلکی اور زندگی بچانے والی ایپلی کیشن ہے جو نازک لمحات میں آپ کی حفاظت کو یقینی بنانے کے لیے بنائی گئی ہے۔ یہ خود بخود حفاظتی اشاریوں کی نگرانی کرتی ہے اور خطرے کی صورت میں آپ کے قابل اعتماد رابطوں کو ایس ایم ایس، ای میل اور واٹس ایپ کے ذریعے لائیو جی پی ایس لوکیشن، آڈیو ریکارڈنگ اور ہنگامی پیغامات بھیجتی ہے۔",
    setupPhase: {
      title: "سیٹ اپ اور کنفیگریشن کا مرحلہ",
      uiContext: "سیٹنگز ڈیش بورڈ اور ڈیوائس کنٹرول پینلز کے اندر۔",
      action: "شروع کرنے کے لیے، اپنا بنیادی ای میل، موبائل فون اور واٹس ایپ درج کریں۔ اپنے بھروسہ مند رابطوں کو فون نمبر اور رشتہ داری کی تفصیلات کے ساتھ شامل کریں۔ جی پی ایس لوکیشن، مائیکروفون اور نوٹیفیکیشنز کی اجازتیں فراہم کریں۔"
    },
    triggerAlerts: {
      title: "حفاظتی الرٹس کو فعال کرنا",
      uiContext: "ہائی کنٹراسٹ ہنگامی بٹنوں یا فزیکل شارٹ کٹس کے ساتھ ہوم اسکرین۔",
      action: "کسی بھی خطرے کی صورت میں، ہوم اسکرین پر موجود بڑے 'حملہ' یا 'مداخلت کار' کارڈز پر کلک کریں۔ متبادل طور پر، خاموشی سے الرٹ بھیجنے کے لیے ہارڈ ویئر شارٹ کٹس (جیسے اسٹیٹس بار پر ڈبل ٹیپ) کا استعمال کریں۔"
    },
    postActivation: {
      title: "الرٹ کے بعد کی ٹریکنگ",
      uiContext: "لائیو ایمرجنسی رسپانس کنٹرول اسکرین اور نقشہ کا نظارہ۔",
      action: "ایک بار الرٹ فعال ہونے پر، اسکرین ہائی ویزیبلٹی ایمرجنسی موڈ میں چلی جاتی ہے۔ سسٹم مسلسل آپ کے رابطوں کو لائیو جی پی ایس لوکیشن بھیجتا ہے۔ بیک گراؤنڈ ریکارڈنگ ارد گرد کی آوازیں ریکارڈ کرتی ہے اور الرٹ ختم ہونے تک باقاعدہ پیغامات بھیجے جاتے ہیں۔"
    },
    troubleshooting: {
      title: "مسائل کا حل",
      gpsTitle: "کمزور جی پی ایس سگنل",
      gpsText: "اگر سگنل کمزور ہے تو کھلی جگہ پر جائیں یا وائی فائی آن کریں۔ بیٹری بچانے کے لیے سسٹم آخری معلوم لوکیشن کو محفوظ کرتا ہے اور جی پی ایس اپ ڈیٹس کو کم کرتا ہے۔",
      contactsTitle: "رابطوں کی معلومات تبدیل کرنا",
      contactsText: "سیٹنگز اسکرین کھولیں، کسی بھی رابطے پر کلک کر کے معلومات تبدیل کریں، یا نیا رابطہ شامل کرنے کے لیے 'رابطہ شامل کریں' پر کلک کریں۔"
    }
  },
  mr: {
    langName: "मराठी",
    voiceLangCode: "hi-IN", // Falls back to Hindi engine
    executiveSummary: "नाना एसओएस (Nana SOS) हे एक अत्यंत उपयुक्त जीवन रक्षक ॲप्लिकेशन आहे जे कठीण प्रसंगात तुमच्या सुरक्षिततेसाठी तयार केले गेले आहे. हे आपोआप सुरक्षा निर्देशकांवर लक्ष ठेवते आणि संकट प्रसंगी एसएमएस, ईमेल आणि व्हॉट्सॲपद्वारे तुमच्या विश्वासू संपर्कांना रिअल-टाइम जीपीएस लोकेशन, ऑडिओ रेकॉर्डिंग आणि आपत्कालीन संदेश पाठवते.",
    setupPhase: {
      title: "सेटअप आणि कॉन्फिगरेशन टप्पा",
      uiContext: "सेटिंग्ज डॅशबोर्ड आणि डिव्हाइस नियंत्रण पॅनेलच्या आत.",
      action: "सुरुवात करण्यासाठी, तुमचे ईमेल, मोबाईल नंबर आणि व्हॉट्सॲप तपशील भरा. तुमचे विश्वासू संपर्क जोडा. अचूक जीपीएस ट्रॅकिंग, मायक्रोफोन आणि नोटिफिकेशन्सच्या परवानग्या सुरू करा."
    },
    triggerAlerts: {
      title: "सुरक्षा अलर्ट सुरू करणे",
      uiContext: "उच्च-कंट्रास्ट आपत्कालीन बटणे किंवा हार्डवेअर शॉर्टकट असलेली मुख्य स्क्रीन.",
      action: "धोका असल्यास, होम स्क्रीनवरील 'हल्ला' किंवा 'घुसखोर' बटणावर क्लिक करा. किंवा, कोणत्याही बाह्य लक्षणांशिवाय गुपचूप अलर्ट पाठवण्यासाठी हार्डवेअर शॉर्टकट (जसे की स्टेटस बारवर डबल-टॅप) वापरा."
    },
    postActivation: {
      title: "अलर्ट नंतरचे ट्रॅकिंग",
      uiContext: "लाईव्ह आपत्कालीन प्रतिसाद नियंत्रण स्क्रीन आणि नकाशा व्ह्यू.",
      action: "एकदा अलर्ट सुरू झाल्यावर, स्क्रीन हाय-व्हिजिबिलिटी आपत्कालीन मोडमध्ये बदलते. सिस्टम सतत तुमच्या संपर्कांना जीपीएस लोकेशन पाठवत राहते. बॅकग्राउंड ऑडिओ रेकॉर्डिंग चालू होते आणि सुरक्षितता निश्चित होईपर्यंत नियमित संदेश पाठवले जातात."
    },
    troubleshooting: {
      title: "समस्या निवारण",
      gpsTitle: "कमकुवत जीपीएस सिग्नल",
      gpsText: "जीपीएस सिग्नल कमकुवत असल्यास, मोकळ्या जागेत जा किंवा वाय-फाय सुरू करा. बॅटरी वाचवण्यासाठी सिस्टम शेवटचे माहीत असलेले स्थान सेव्ह करते आणि जीपीएस शोधण्याची वारंवारता कमी करते.",
      contactsTitle: "संपर्क माहिती अपडेट करणे",
      contactsText: "सेटिंग्ज स्क्रीन उघडा, कोणत्याही संपर्कावर टॅप करून माहिती संपादित करा, किंवा नवीन संपर्कासाठी 'संपर्क जोडा' वर क्लिक करा."
    }
  },
  te: {
    langName: "తెలుగు",
    voiceLangCode: "te-IN",
    executiveSummary: "నానా ఎస్ఓఎస్ (Nana SOS) అనేది అత్యవసర సమయాల్లో మిమ్మల్ని సురక్షితంగా ఉంచడానికి రూపొందించబడిన ఒక తేలికపాటి జీవరక్షక అప్లికేషన్. ఇది స్వయంచాలకంగా భద్రతా సూచికలను పర్యవేక్షిస్తుంది మరియు ప్రమాదం సంభవించినప్పుడు మీ విశ్వసనీయ పరిచయాలకు ఎస్ఎంఎస్, ఈమెయిల్ మరియు వాట్సాప్ ద్వారా రియల్-టైమ్ జీపీఎస్ స్థానాలు, ఆడియో రికార్డింగ్‌లు మరియు అత్యవసర నోటిఫికేషన్‌లను బ్రాడ్‌కాస్ట్ చేస్తుంది.",
    setupPhase: {
      title: "సెటప్ & కాన్ఫిగరేషన్ దశ",
      uiContext: "సెట్టింగుల డాష్‌బోర్డ్ మరియు పరికర నియంత్రణ ప్యానెల్ లోపల.",
      action: "ప్రారంభించడానికి, మీ ప్రాథమిక ఈమెయిల్, మొబైల్ నంబర్ మరియు వాట్సాప్ వివరాలను నమోదు చేయండి. విశ్వసనీయ పరిచయాలను జోడించండి. ఖచ్చితమైన జీపీఎస్ ట్రాకింగ్, మైక్రోఫోన్ మరియు నోటిఫికేషన్‌ల అనుమతులను ప్రారంభించండి."
    },
    triggerAlerts: {
      title: "భద్రతా అలర్ట్‌లను ప్రారంభించడం",
      uiContext: "అధిక కాంట్రాస్ట్ అత్యవసర బటన్లు లేదా హార్డ్‌వేర్ షార్ట్‌కట్ ప్యానెల్ ఉన్న హోమ్ స్క్రీన్.",
      action: "ప్రమాదంలో ఉన్నప్పుడు, హోమ్ స్క్రీన్‌పై ఉన్న 'దాడి' లేదా 'చొరబాటుదారుడు' బటన్లపై క్లిక్ చేయండి. లేదా, ఎవరికీ తెలియకుండా రహస్యంగా సిగ్నల్ పంపడానికి హార్డ్‌వేర్ షార్ట్‌కట్‌లను (స్టేటస్ బార్‌పై డబుల్-ట్యాప్ వంటివి) కాన్ఫిగర్ చేయండి."
    },
    postActivation: {
      title: "అలర్ట్ తదుపరి ట్రాకింగ్",
      uiContext: "లైవ్ అత్యవసర స్పందన నియంత్రణ స్క్రీన్ మరియు మ్యాప్ వ్యూ.",
      action: "అలర్ట్ ప్రారంభమైన వెంటనే, స్క్రీన్ హై-విజిబిలిటీ అత్యవసర మోడ్‌లోకి మారుతుంది. సిస్టమ్ నిరంతరం మీ పరిచయాలకు లైవ్ జీపీఎస్ లొకేషన్ పంపుతుంది. బ్యాక్‌గ్రౌండ్ రికార్డింగ్ చుట్టుపక్కల ఆడియోను రికార్డ్ చేస్తుంది మరియు సురక్షితంగా ఉన్నట్లు నిర్ధారించే వరకు నోటిఫికేషన్‌లు పంపబడతాయి."
    },
    troubleshooting: {
      title: "సమస్యల నివారణ గైడ్",
      gpsTitle: "బలహీనమైన జీపీఎస్ సిగ్నల్",
      gpsText: "జీపీఎస్ సిగ్నల్ బలహీనంగా ఉంటే, ఖాళీ ప్రదేశానికి వెళ్ళండి లేదా వై-ఫై ఆన్ చేయండి. బ్యాటరీని ఆదా చేయడానికి సిస్టమ్ చివరి స్థానాన్ని సేవ్ చేస్తుంది మరియు జీపీఎస్ ట్రాకింగ్ ఫ్రీక్వెన్సీని తగ్గిస్తుంది.",
      contactsTitle: "పరిచయాలను అప్‌డేట్ చేయడం",
      contactsText: "సెట్టింగుల స్క్రీన్‌ను తెరిచి, వివరాలను సవరించడానికి ఏదైనా కాంటాక్ట్‌పై ట్యాప్ చేయండి లేదా కొత్తవారిని నమోదు చేయడానికి 'పరిచయాన్ని జోడించు' క్లిక్ చేయండి."
    }
  },
  ta: {
    langName: "தமிழ்",
    voiceLangCode: "ta-IN",
    executiveSummary: "நானா எஸ்ஓஎஸ் (Nana SOS) என்பது ஆபத்தான நேரங்களில் உங்களைப் பாதுகாப்பாக வைத்திருக்க வடிவமைக்கப்பட்ட ஒரு எளிய உயிர் காக்கும் செயலியாகும். இது தானாகவே பாதுகாப்பு குறிகாட்டிகளைக் கண்காணித்து, ஆபத்து ஏற்படும் போது எஸ்எம்எஸ், மின்னஞ்சல் மற்றும் வாட்ஸ்அப் மூலம் உங்கள் நம்பகமான தொடர்புகளுக்கு நிகழ்நேர ஜிபிஎஸ் இருப்பிடம், ஆடியோ பதிவுகள் மற்றும் அவசர அறிவிப்புகளை அனுப்புகிறது.",
    setupPhase: {
      title: "அமைவு மற்றும் உள்ளமைப்பு நிலை",
      uiContext: "அமைப்புகள் கட்டுப்பாட்டு குழு மற்றும் சாதன கட்டுப்பாட்டு பேனல்களுக்குள்.",
      action: "தொடங்குவதற்கு, உங்கள் முதன்மை மின்னஞ்சல், மொபைல் எண் மற்றும் வாட்ஸ்அப் விவரங்களை உள்ளிடவும். உங்கள் நம்பகமான தொடர்புகளைச் சேர்க்கவும். துல்லியமான ஜிபிஎஸ் டிராக்கிங், மைக்ரோஃபோன் அணுகல் மற்றும் அறிவிப்பு அனுமதிகளை இயக்கவும்."
    },
    triggerAlerts: {
      title: "பாதுகாப்பு எச்சரிக்கைகளைத் தூண்டுதல்",
      uiContext: "உயர்-மாறுபட்ட அவசர பொத்தான்கள் அல்லது வன்பொருள் குறுக்குவழிகளுடன் கூடிய முதன்மைத் திரை.",
      action: "ஆபத்து ஏற்படும் போது, முகப்புத் திரையில் உள்ள 'தாக்குதல்' அல்லது 'ஊடுருவல்காரர்' பொத்தான்களை அழுத்தவும். அல்லது, எவ்வித காட்சி அறிகுறியும் இல்லாமல் ரகசியமாக எச்சரிக்கை அனுப்ப வன்பொருள் குறுக்குவழிகளைப் (நிலைப்பட்டியில் இருமுறை தட்டுவது போன்ற) பயன்படுத்தவும்."
    },
    postActivation: {
      title: "செயல்படுத்திய பின் கண்காணிப்பு",
      uiContext: "நேரடி அவசரக்கால செயல்பாட்டுத் திரை மற்றும் வரைபடக் காட்சி.",
      action: "எச்சரிக்கை தூண்டப்பட்டதும், திரை உயர்-தெளிவுத்திறன் அவசர நிலைக்கு மாறும். கணினி தொடர்ந்து உங்கள் தொடர்புகளுக்கு ஜிபிஎஸ் இருப்பிடத்தை அனுப்பும். பின்னணி ஆடியோ பதிவு சுற்றுப்புற ஒலிகளைப் பதிவு செய்யும் மற்றும் பாதுகாப்பை உறுதி செய்யும் வரை அறிவிப்புகள் அனுப்பப்படும்."
    },
    troubleshooting: {
      title: "பிரச்சினை தீர்க்கும் வழிகாட்டி",
      gpsTitle: "பலவீனமான ஜிபிஎஸ் சிக்னல்",
      gpsText: "ஜிபிஎஸ் சிக்னல் பலவீனமாக இருந்தால், திறந்தவெளிக்குச் செல்லவும் அல்லது வைஃபை ஆன் செய்யவும். பேட்டரியைச் சேமிக்க கணினி கடைசியாக அறிந்த இருப்பிடத்தைச் சேமித்து, ஜிபிஎஸ் புதுப்பிப்பு அதிர்வெண்ணைக் குறைக்கும்.",
      contactsTitle: "தொடர்புகளைப் புதுப்பித்தல்",
      contactsText: "அமைப்புகள் திரையைத் திறந்து, விவரங்களைத் தொகுக்க ஏதேனும் தொடர்பைத் தட்டவும், அல்லது புதிய தொடர்புகளைப் பதிவு செய்ய 'தொடர்பைச் சேர்' என்பதை அழுத்தவும்."
    }
  },
  id: {
    langName: "Bahasa Indonesia",
    voiceLangCode: "id-ID",
    executiveSummary: "Nana SOS adalah aplikasi penyelamat hidup ringan yang dirancang untuk menjaga Anda tetap aman di saat-saat kritis. Aplikasi ini memantau indikator status keselamatan secara otomatis dan membagikan koordinat GPS langsung, rekaman audio, dan notifikasi darurat ke daftar kontak tepercaya Anda melalui SMS, Email, dan WhatsApp saat bahaya terpicu.",
    setupPhase: {
      title: "Tahap Pengaturan & Konfigurasi",
      uiContext: "Di dalam dasbor Pengaturan & panel kontrol perangkat.",
      action: "Untuk memulai, masukkan email utama, nomor telepon, dan konfigurasi WhatsApp Anda. Tambahkan kontak tepercaya dengan nomor telepon dan hubungannya. Berikan izin sistem untuk pelacakan GPS yang tepat, akses mikrofon, dan notifikasi lokal."
    },
    triggerAlerts: {
      title: "Memicu Peringatan Keselamatan",
      uiContext: "Panel tampilan utama aktif dengan tombol darurat kontras tinggi atau pintasan perangkat keras.",
      action: "Saat menghadapi ancaman aktif, ketuk tombol tindakan 'Penyerangan' (Assault) atau 'Penyusup' (Intruder) di layar utama. Alternatif lain, gunakan pintasan perangkat keras (seperti mengetuk bilah status dua kali) untuk mengirimkan sinyal secara rahasia tanpa tanda visual."
    },
    postActivation: {
      title: "Pelacakan Pasca-Aktivasi",
      uiContext: "Layar kontrol respons darurat langsung dan tampilan peta taktis.",
      action: "Setelah alarm aktif, layar beralih ke mode darurat visibilitas tinggi. Sistem terus mengirimkan koordinat GPS langsung ke kontak Anda. Perekaman latar belakang otomatis menangkap suara sekitar sementara pemberitahuan dikirim secara berkala hingga dikonfirmasi aman."
    },
    troubleshooting: {
      title: "Panduan Pemecahan Masalah",
      gpsTitle: "Koneksi GPS Buruk",
      gpsText: "Jika sinyal lemah, pindahlah ke area terbuka atau aktifkan Wi-Fi. Sistem akan menyimpan koordinat terakhir yang diketahui dan mengurangi frekuensi pembaruan GPS pada kondisi baterai lemah untuk menghemat daya.",
      contactsTitle: "Memperbarui Kontak Tepercaya",
      contactsText: "Buka layar Pengaturan, ketuk kontak mana saja untuk mengubah detailnya, atau tekan 'Tambah Kontak' untuk mendaftarkan kontak tepercaya baru segera."
    }
  },
  it: {
    langName: "Italiano",
    voiceLangCode: "it-IT",
    executiveSummary: "Nana SOS è un'applicazione salvavita leggera progettata per garantire la tua sicurezza nei momenti critici. Monitora automaticamente gli indicatori di sicurezza e trasmette in tempo reale coordinate GPS, registrazioni audio e notifiche di emergenza ai tuoi contatti fidati tramite SMS, E-mail e WhatsApp in caso di pericolo.",
    setupPhase: {
      title: "Fase di Installazione e Configurazione",
      uiContext: "All'interno del pannello Impostazioni e dei controlli del dispositivo.",
      action: "Per iniziare, inserisci la tua email principale, il numero di telefono e la configurazione WhatsApp. Aggiungi i contatti fidati. Abilita le autorizzazioni di sistema in alto per consentire la localizzazione GPS accurata, l'accesso al microfono e le notifiche locali."
    },
    triggerAlerts: {
      title: "Attivazione degli Allarmi di Sicurezza",
      uiContext: "L'interfaccia principale con pulsanti di emergenza ad alto contrasto o scorciatoie hardware.",
      action: "In caso di minaccia immediata, premi i pulsanti 'Aggressione' o 'Intrusione' sulla schermata principale. In alternativa, configura le scorciatoie fisiche (come il doppio tocco sulla barra di stato) per inviare segnali in modo invisibile."
    },
    postActivation: {
      title: "Tracciamento Post-Attivazione",
      uiContext: "Schermata di controllo delle emergenze e mappa di localizzazione tattica.",
      action: "Una volta attivato l'allarme, la schermata passa alla modalità di emergenza ad alta visibilità. Il sistema invia costantemente la posizione GPS in tempo reale ai tuoi contatti. Una registrazione audio in background acquisisce i rumori ambientali, mentre notifiche di sicurezza vengono inviate a intervalli regolari."
    },
    troubleshooting: {
      title: "Guida alla Risoluzione dei Problemi",
      gpsTitle: "Segnale GPS Debole",
      gpsText: "Se il segnale è debole, spostati all'aperto o attiva il Wi-Fi. Il sistema memorizza l'ultima posizione nota e riduce la frequenza GPS quando la batteria è scarica per risparmiare energia.",
      contactsTitle: "Aggiornamento dei Contatti",
      contactsText: "Apri le Impostazioni, tocca un contatto per modificarne i dettagli, o premi 'Aggiungi Contatto' per registrarne subito uno nuovo."
    }
  },
  ja: {
    langName: "日本語",
    voiceLangCode: "ja-JP",
    executiveSummary: "Nana SOS は、緊急時にあなたの安全を守るために設計された軽量のライフセーブアプリです。危険が感知されると、安全状態インジケーターを自動的に監視し、信頼できる連絡先リストに対して、SMS、Eメール、WhatsAppを通じてリアルタイムのGPS座標、音声録音、緊急通知を送信します。",
    setupPhase: {
      title: "セットアップと初期設定フェーズ",
      uiContext: "設定ダッシュボードおよびデバイス管理パネル内。",
      action: "まず、プライマリメールアドレス、携帯電話番号、WhatsAppアカウントを入力します。信頼できる連絡先を追加し、その電話番号と関係を設定します。上部の許可スイッチをONにして、GPS追跡、高感度マイクへのアクセス、およびローカル通知の権限を明示的に許可します。"
    },
    triggerAlerts: {
      title: "安全アラートのトリガー方法",
      uiContext: "高コントラストの緊急ボタンまたは物理的なショートカットを備えたメイン画面。",
      action: "差し迫った脅威に直面した場合は、ホーム画面の大きな「暴行」または「侵入者」のアクションカードをタップします。または、ステータスバーをダブルタップするなどのハードウェアショートカットを設定して、視覚的な兆候なしに秘密裏に信号を送信します。"
    },
    postActivation: {
      title: "アクティベーション後の追跡",
      uiContext: "リアルタイムの緊急応答コントロール画面とタクティカルマップビュー。",
      action: "アラームが作動すると、画面は視認性の高い緊急モードに切り替わります。システムは継続的にリアルタイムのGPS位置情報を連絡先に送信します。自動バックグラウンド録音が周囲の音をキャプチャし、安全が確認されるまで定期的に通知が送信されます。"
    },
    troubleshooting: {
      title: "トラブルシューティングガイド",
      gpsTitle: "GPSの接続不良",
      gpsText: "信号が弱い場合は、屋外の開けた場所に移動するか、Wi-Fiを有効にしてください。アプリは最後に検出された座標を自動的にキャッシュし、バッテリー残量が少なくなると、バッテリーを節約するためにGPSの更新頻度を制限します。",
      contactsTitle: "連絡先の更新",
      contactsText: "設定画面を開き、任意の連絡先をタップして詳細を編集するか、「連絡先を追加」を押して新しい信頼できる連絡先をすぐに登録します。"
    }
  },
  sw: {
    langName: "Kiswahili",
    voiceLangCode: "sw-TZ", // Standard Swahili voice code
    executiveSummary: "Nana SOS ni programu nyepesi ya kuokoa maisha iliyoundwa ili kukulinda katika nyakati ngumu. Inafuatilia kiotomatiki viashiria vya usalama na kutuma viwianisho vya GPS vya wakati halisi, rekodi za sauti, na arifa za dharura kwa orodha ya watu unaowaamini kupitia SMS, Barua pepe na WhatsApp hatari inapotokea.",
    setupPhase: {
      title: "Awamu ya Usanidi na Urekebishaji",
      uiContext: "Ndani ya dashibodi ya Mipangilio na paneli za kudhibiti kifaa.",
      action: "Ili kuanza, ingiza barua pepe yako ya msingi, simu ya mkononi, na maelezo ya WhatsApp. Ongeza watu unaowaamini pamoja na nambari zao za simu na uhusiano wao. Washa ruhusa za mfumo kwa ufuatiliaji sahihi wa GPS, maikrofoni na arifa za ndani."
    },
    triggerAlerts: {
      title: "Kuanzisha Arifa za Usalama",
      uiContext: "Skrini kuu inayotumika yenye vitufe vya dharura vya utofautishaji wa juu au njia za mkato za kifaa.",
      action: "Kukiwa na tishio thabiti, gonga kadi kubwa za dharura za 'Kushambuliwa' (Assault) au 'Mvamizi' (Intruder) kwenye skrini ya nyumbani. Pia, unaweza kusanidi njia za mkato za kifaa (kama vile kugonga mara mbili upau wa hali) ili kutuma ishara kwa siri bila kuonyesha dalili za kuonekana."
    },
    postActivation: {
      title: "Ufuatiliaji Baada ya Kuanzishwa",
      uiContext: "Skrini ya kudhibiti majibu ya dharura ya moja kwa moja na ramani ya dharura.",
      action: "Baada ya kengele kuanzishwa, skrini hubadilika na kuwa modi ya dharura yenye mwonekano wa juu. Mfumo hutuma viwianisho vya GPS moja kwa moja kwa watu wako wa karibu. Rekodi ya kiotomatiki ya chinichini inarekodi sauti za mazingira wakati arifa salama zinatumwa kwa vipindi maalum hadi dharura iishe."
    },
    troubleshooting: {
      title: "Mwongozo wa Kutatua Matatizo",
      gpsTitle: "Muunganisho Mbaya wa GPS",
      gpsText: "Ikiwa mawimbi ni dhaifu, nenda kwenye eneo la wazi au washa Wi-Fi. Mfumo huhifadhi viwianisho vya mwisho vinavyojulikana na kupunguza masafa ya utafutaji wa GPS wakati betri inapungua ili kuokoa chaji.",
      contactsTitle: "Kusasisha Anwani Zako",
      contactsText: "Fungua skrini ya Mipangilio, gonga anwani yoyote ili kuhariri maelezo, au bonyeza 'Ongeza Anwani' ili kusajili anwani mpya unaowaamini mara moja."
    }
  },
  pt: {
    langName: "Português",
    voiceLangCode: "pt-PT",
    executiveSummary: "O Nana SOS é uma aplicação de segurança leve concebida para salvaguardar a sua integridade física em momentos críticos. Monitoriza automaticamente os indicadores de segurança e envia em tempo real coordenadas GPS, gravações de áudio e notificações para a sua lista de contactos fidedignos através de SMS, E-mail e WhatsApp sempre que o perigo é detetado.",
    setupPhase: {
      title: "Fase de Configuração e Instalação",
      uiContext: "No painel de definições gerais e controlos do dispositivo.",
      action: "Primeiro, insira o seu e-mail principal, número de telemóvel e configurações do WhatsApp. Adicione contactos de confiança e defina o parentesco. Conceda as permissões necessárias na barra superior para acesso ao GPS, microfone de alta sensibilidade e notificações locais."
    },
    triggerAlerts: {
      title: "Desencadear Alertas de Segurança",
      uiContext: "Interface ativa com botões de SOS de alto contraste ou atalhos físicos.",
      action: "Sob ameaça imediata, clique nos botões 'Agressão' ou 'Intruso' no ecrã principal. Alternativamente, configure ações rápidas de hardware (como duplo toque na barra de estado) para despachar sinais de forma invisível sem indícios visuais."
    },
    postActivation: {
      title: "Acompanhamento Pós-Ativação",
      uiContext: "Ecrã de controlo de emergência ao vivo e visualizador do mapa tático.",
      action: "Após a ativação do alarme, o ecrã muda para o modo SOS de alta visibilidade. O sistema transmite continuamente a sua localização GPS para os contactos. A gravação de áudio em segundo plano regista o som ambiente, enquanto são enviados alertas regulares até que a situação de perigo passe."
    },
    troubleshooting: {
      title: "Resolução de Problemas",
      gpsTitle: "Sinal de GPS Fraco",
      gpsText: "Se o sinal estiver fraco, desloque-se para uma área aberta ou ligue o Wi-Fi. O sistema armazena a última localização conhecida e reduz a frequência de atualização do GPS quando a bateria está fraca para poupar energia.",
      contactsTitle: "Atualizar Contactos",
      contactsText: "Aceda às Definições, toque em qualquer contacto para editar os dados ou pressione 'Adicionar Contacto' para registar imediatamente um novo contacto de confiança."
    }
  },
  ru: {
    langName: "Русский",
    voiceLangCode: "ru-RU",
    executiveSummary: "Nana SOS — это легковесное приложение для личной безопасности, созданное для защиты в критические моменты. Оно автоматически отслеживает состояние безопасности и в случае опасности передает ваши GPS-координаты, аудиозаписи и экстренные оповещения вашим доверенным контактам через SMS, Email и WhatsApp.",
    setupPhase: {
      title: "Настройка и конфигурация",
      uiContext: "Внутри панели настроек и элементов управления устройством.",
      action: "Для начала введите ваш основной email, номер телефона и параметры WhatsApp. Добавьте доверенные контакты с их номерами телефонов и связью. Перейдите к переключателям вверху экрана, чтобы предоставить разрешения на доступ к GPS, микрофону и локальным уведомлениям."
    },
    triggerAlerts: {
      title: "Запуск экстренных оповещений",
      uiContext: "Главный экран с высококонтрастными кнопками SOS или аппаратными ярлыками.",
      action: "В случае активной угрозы нажмите кнопку 'Нападение' или 'Вторжение' на главном экране. В качестве альтернативы настройте аппаратные ярлыки (например, двойное касание строки состояния), чтобы отправить сигнал скрытно, без внешних признаков."
    },
    postActivation: {
      title: "Отслеживание после активации",
      uiContext: "Экран оперативного управления чрезвычайной ситуацией и тактическая карта.",
      action: "После активации тревоги экран переключается в контрастный режим бедствия. Система непрерывно передает текущие GPS-координаты вашим контактам. Автоматическая фоновая запись фиксирует окружающий звук, а уведомления отправляются регулярно до отмены тревоги."
    },
    troubleshooting: {
      title: "Руководство по устранению неполадок",
      gpsTitle: "Слабый сигнал GPS",
      gpsText: "Если сигнал GPS слабый, выйдите на открытое пространство или включите Wi-Fi. Система автоматически кэширует последние известные координаты и снижает частоту поиска GPS при низком заряде батареи для экономии энергии.",
      contactsTitle: "Обновление списка контактов",
      contactsText: "Откройте экран настроек, нажмите на любой контакт для редактирования информации или нажмите кнопку 'Добавить контакт', чтобы мгновенно зарегистрировать нового доверенного человека."
    }
  },
  es: {
    langName: "Español",
    voiceLangCode: "es-ES",
    executiveSummary: "Nana SOS es una aplicación de seguridad ligera diseñada para mantenerte a salvo en momentos críticos. Supervisa automáticamente los indicadores de seguridad y transmite en tiempo real tus coordenadas GPS, grabaciones de audio y alertas de emergencia a tus contactos de confianza a través de SMS, correo electrónico y WhatsApp en caso de peligro.",
    setupPhase: {
      title: "Fase de Configuración e Instalación",
      uiContext: "En la sección de Ajustes Generales y controles del dispositivo.",
      action: "Para comenzar, introduce tu correo electrónico principal, número de teléfono móvil y configuración de WhatsApp. Añade contactos de confianza. Activa los permisos del sistema en la barra superior para permitir la localización GPS exacta, el acceso al micrófono y las notificaciones locales."
    },
    triggerAlerts: {
      title: "Activación de Alertas de Seguridad",
      uiContext: "Interfaz principal activa con botones de SOS de alto contraste o accesos directos físicos.",
      action: "Bajo una amenaza inminente, presiona los botones de 'Agresión' o 'Intruso' en la pantalla de inicio. También puedes configurar accesos directos de hardware (como el doble toque en la barra de estado) para enviar señales discretamente sin indicios visuales."
    },
    postActivation: {
      title: "Seguimiento tras la Activación",
      uiContext: "Pantalla de control de emergencias en vivo y visualizador del mapa táctico.",
      action: "Una vez activada la alarma, la pantalla cambia al modo SOS de alta visibilidad. El sistema transmite continuamente tu ubicación GPS en tiempo real. La grabación de audio en segundo plano registra el sonido ambiental, mientras que se envían notificaciones de seguridad periódicas."
    },
    troubleshooting: {
      title: "Guía de Resolución de Problemas",
      gpsTitle: "Señal de GPS Débil",
      gpsText: "Si la señal es débil, muévete a un área abierta o activa el Wi-Fi. El sistema guarda la última posición conocida y reduce la frecuencia de actualización del GPS cuando la batería está baja para ahorrar energía.",
      contactsTitle: "Actualización de Contactos",
      contactsText: "Accede a los Ajustes, toca cualquier contacto para editar sus detalles, o presiona 'Añadir Contacto' para registrar de inmediato un nuevo nodo de confianza."
    }
  },
  tr: {
    langName: "Türkçe",
    voiceLangCode: "tr-TR",
    executiveSummary: "Nana SOS, kritik anlarda güvenliğinizi korumak için tasarlanmış hafif ve hayat kurtarıcı bir uygulamadır. Güvenlik durumu göstergelerini otomatik olarak izler ve tehlike anında güvenilir kişi listenize SMS, E-posta ve WhatsApp üzerinden gerçek zamanlı GPS koordinatları, ses kayıtları ve acil durum bildirimleri gönderir.",
    setupPhase: {
      title: "Kurulum ve Yapılandırma Aşaması",
      uiContext: "Ayarlar paneli ve cihaz kontrol arayüzü içinde.",
      action: "Başlamak için ana e-posta adresinizi, cep telefonunuzu ve WhatsApp ayarlarınızı girin. Güvenilir kişileri telefon numarası ve yakınlık ilişkisiyle birlikte ekleyin. Hassas GPS takibi, yüksek hassasiyetli mikrofon erişimi ve yerel bildirimler için izinleri etkinleştirin."
    },
    triggerAlerts: {
      title: "Güvenlik Uyarılarını Tetikleme",
      uiContext: "Yüksek kontrastlı acil durum butonları veya fiziksel kısayollara sahip ana ekran arayüzü.",
      action: "Aktif bir tehdit durumunda, ana ekrandaki büyük 'Saldırı' veya 'Davetsiz Misafir' butonlarına tıklayın. Alternatif olarak, görsel hiçbir belirti olmadan gizlice acil durum çağrısı göndermek için donanım kısayollarını (durum çubuğuna çift tıklama gibi) kullanın."
    },
    postActivation: {
      title: "Etkinleştirme Sonrası Takip",
      uiContext: "Canlı acil durum yanıt kontrol ekranı ve taktiksel harita görünümü.",
      action: "Alarm tetiklendiğinde ekran yüksek görünürlüklü acil durum moduna geçer. Sistem, kişilerinize sürekli olarak canlı GPS koordinatlarını gönderir. Arka planda ses kaydı ortam seslerini yakalarken, tehlike geçene kadar düzenli bildirimler gönderilmeye devam eder."
    },
    troubleshooting: {
      title: "Sorun Giderme Kılavuzu",
      gpsTitle: "Zayıf GPS Bağlantısı",
      gpsText: "GPS sinyali zayıfsa açık bir alana geçin veya Wi-Fi'yi açın. Sistem, şarjı korumak için bilinen son koordinatları önbelleğe alır ve düşük pil seviyesinde GPS arama sıklığını azaltır.",
      contactsTitle: "Kişi Bilgilerini Güncelleme",
      contactsText: "Ayarlar ekranını açın, düzenlemek için herhangi bir kişiye tıklayın veya yeni bir güvenilir kişi eklemek için 'Kişi Ekle' düğmesine basın."
    }
  }
};
