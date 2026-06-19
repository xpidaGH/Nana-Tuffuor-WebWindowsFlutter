export interface I18nDictionary {
  [key: string]: { [lang: string]: string };
}

export const languagesList = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'zh', name: '中文 (Mandarin)' },
  { code: 'wuu', name: '吳語 (Wu)' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ur', name: 'اردو' },
  { code: 'mr', name: 'मराठी' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'it', name: 'Italiano' },
  { code: 'ja', name: '日本語' },
  { code: 'sw', name: 'Kiswahili' },
  { code: 'pt', name: 'Português' },
  { code: 'ru', name: 'Русский' },
  { code: 'es', name: 'Español' },
  { code: 'tr', name: 'Türkçe' }
];

export const i18nTranslations: I18nDictionary = {
  nanaSos: {
    en: 'Nana SOS', ar: 'نانا إس أو إس', bn: 'নানা এসওএস', zh: '纳娜紧急求救', wuu: '纳娜求救',
    fr: 'Nana SOS', de: 'Nana SOS', hi: 'नाना एसओएस', ur: 'نانا ایس او ایس', mr: 'नाना एसओएस',
    te: 'నానా ఎస్ఓఎస్', ta: 'நானா எஸ்ஓஎஸ்', id: 'Nana SOS', it: 'Nana SOS', ja: 'ナナSOS',
    sw: 'Nana SOS', pt: 'Nana SOS', ru: 'Нана SOS', es: 'Nana SOS', tr: 'Nana SOS'
  },
  homeTopic: {
    en: 'Nana_SOS', ar: 'موضوع نانا_إس_أو_إس', bn: 'নানা_এসওএস', zh: 'Nana_SOS 主题', wuu: 'Nana_SOS 主题',
    fr: 'Nana_SOS', de: 'Nana_SOS', hi: 'नाना_एसओएस', ur: 'نانا_ایس_او_ایس', mr: 'नाना_एसओएस',
    te: 'నానా_ఎస్ఓఎస్', ta: 'நானா_எஸ்ஓஎஸ்', id: 'Nana_SOS', it: 'Nana_SOS', ja: 'Nana_SOS',
    sw: 'Nana_SOS', pt: 'Nana_SOS', ru: 'Nana_SOS', es: 'Nana_SOS', tr: 'Nana_SOS'
  },
  assaultEmergency: {
    en: 'Assault Emergency', ar: 'طوارئ اعتداء', bn: 'আক্রমণ জরুরি অবস্থা', zh: '人身袭击紧急', wuu: '人身袭击紧急',
    fr: 'Urgence Agression', de: 'Überfall-Notruf', hi: 'हमला आपातकाल', ur: 'حملے کی ہنگامی حالت', mr: 'हल्ला आणीबाणी',
    te: 'దాడి అత్యవసర పరిస్థితి', ta: 'தாக்குதல் அவசரநிலை', id: 'Darurat Penyerangan', it: 'Emergenza Aggressione', ja: '暴行緊急事態',
    sw: 'Dharura ya Kushambuliwa', pt: 'Emergência de Agressão', ru: 'Нападение', es: 'Emergencia por Agresión', tr: 'Saldırı Acil Durumu'
  },
  intruderEmergency: {
    en: 'Intruder Emergency', ar: 'طوارئ متسلل', bn: 'অনুপ্রবেশকারী জরুরি', zh: '入侵者紧急', wuu: '入侵者紧急',
    fr: 'Urgence Intrusion', de: 'Einbrecher-Notruf', hi: 'घुसपैठिया आपातकाल', ur: 'مداخلت کار ہنگامی حالت', mr: 'घुसखोर आणीबाणी',
    te: 'చొరబాటుదారుడు అత్యవసర', ta: 'ஊடுருவல்காரர் அவசரநிலை', id: 'Darurat Penyusup', it: 'Emergenza Intrusione', ja: '侵入者緊急事態',
    sw: 'Dharura ya Mvamizi', pt: 'Emergência de Intruso', ru: 'Вторжение', es: 'Emergencia por Intruso', tr: 'Davetsiz Misafir Acil'
  },
  generalEmergency: {
    en: 'General Emergency', ar: 'طوارئ عامة', bn: 'সাধারণ জরুরি অবস্থা', zh: '普通紧急情况', wuu: '普通紧急情况',
    fr: 'Urgence Générale', de: 'Allgemeiner Notruf', hi: 'सामान्य आपातकाल', ur: 'عام ہنگامی حالت', mr: 'सामान्य आणीबाणी',
    te: 'సాధారణ అత్యవసర పరిస్థితి', ta: 'பொது அவசரநிலை', id: 'Darurat Umum', it: 'Emergenza Generale', ja: '一般緊急事態',
    sw: 'Dharura ya Jumla', pt: 'Emergência Geral', ru: 'Общая тревога', es: 'Emergencia General', tr: 'Genel Acil Durum'
  },
  medicalEmergency: {
    en: 'Medical Emergency', ar: 'طوارئ طبية', bn: 'চিকিৎসা জরুরি অবস্থা', zh: '医疗紧急情况', wuu: '医疗紧急情况',
    fr: 'Urgence Médicale', de: 'Medizinischer Notruf', hi: 'चिकित्सा आपातकाल', ur: 'طبی ہنگامی حالت', mr: 'वैद्यकीय आणीबाणी',
    te: 'వైద్య అత్యవసర పరిస్థితి', ta: 'மருத்துவ அவசரநிலை', id: 'Darurat Medis', it: 'Emergenza Medica', ja: '医療緊急事態',
    sw: 'Dharura ya Matibabu', pt: 'Emergência Médica', ru: 'Медицинская помощь', es: 'Emergencia Médica', tr: 'Tıbbi Acil Durum'
  },
  roadEmergency: {
    en: 'Road Emergency', ar: 'طوارئ الطريق', bn: 'রাস্তা জরুরি অবস্থা', zh: '道路交通事故紧急', wuu: '道路交通事故紧急',
    fr: 'Urgence Routière', de: 'Straßen-Notruf', hi: 'सड़क आपातकाल', ur: 'سڑک پر ہنگامی حالت', mr: 'रस्ता आणीबाणी',
    te: 'రోడ్డు అత్యవసర పరిస్థితి', ta: 'சாலை அவசரநிலை', id: 'Darurat Jalan Raya', it: 'Emergenza Stradale', ja: '道路緊急事態',
    sw: 'Dharura ya Barabarani', pt: 'Emergência Rodoviária', ru: 'ДТП', es: 'Emergencia Vial', tr: 'Yol Acil Durumu'
  },
  fireEmergency: {
    en: 'Fire Emergency', ar: 'طوارئ حريق', bn: 'অগ্নিকাণ্ড জরুরি অবস্থা', zh: '火灾紧急情况', wuu: '火灾紧急情况',
    fr: 'Urgence Incendie', de: 'Feuer-Notruf', hi: 'अग्नि आपातकाल', ur: 'آگ کی ہنگامی حالت', mr: 'आग आणीबाणी',
    te: 'అగ్నిప్రమాద అత్యవసర పరిస్థితి', ta: 'தீ அவசரநிலை', id: 'Darurat Kebakaran', it: 'Emergenza Incendio', ja: '火災緊急事態',
    sw: 'Dharura ya Moto', pt: 'Emergência de Incêndio', ru: 'Пожар', es: 'Emergencia por Incendio', tr: 'Yangın Acil Durumu'
  },
  anxiousTrips: {
    en: 'Anxious Trips', ar: 'رحلات قلقة', bn: 'উদ্বিগ্ন যাত্রা', zh: '焦虑出行', wuu: '焦虑出行',
    fr: 'Trajets Anxieux', de: 'Angstreisen', hi: 'चिंतित यात्राएं', ur: 'اضطراب انگیز سفر', mr: 'काळजीयुक्त प्रवास',
    te: 'ఆందోళనకర ప్రయాణాలు', ta: 'பதற்றமான பயணங்கள்', id: 'Perjalanan Cemas', it: 'Viaggio Ansioso', ja: '不安なトリップ',
    sw: 'Safari za Wasiwasi', pt: 'Viagens Ansiosas', ru: 'Беспокойная поездка', es: 'Viajes Ansiosos', tr: 'Endişeli Yolculuklar'
  },
  redAlert: {
    en: 'Red Alert', ar: 'إنذار أحمر', bn: 'রেড অ্যালার্ট', zh: '红色警报', wuu: '红色警报',
    fr: 'Alerte Rouge', de: 'Roter Alarm', hi: 'रेड अलर्ट', ur: 'سرخ الرٹ', mr: 'रेड अलर्ट',
    te: 'రెడ్ అలర్ట్', ta: 'சிவப்பு எச்சரிக்கை', id: 'Siaga Merah', it: 'Allarme Rosso', ja: 'レッドアラート',
    sw: 'Tahadhari Nyekundu', pt: 'Alerta Vermelho', ru: 'Красная тревога', es: 'Alerta Roja', tr: 'Kırmızı Alarm'
  },
  receiveEmergencies: {
    en: 'Receive Emergencies', ar: 'تلقي الطوارئ', bn: 'জরুরি অবস্থা গ্রহণ', zh: '接收紧急消息', wuu: '接收紧急消息',
    fr: 'Recevoir les Urgences', de: 'Notrufe Empfangen', hi: 'आपातकाल प्राप्त करें', ur: 'ہنگامی پیغامات موصول کریں', mr: 'आणीबाणी प्राप्त करा',
    te: 'అత్యవసరాలను స్వీకరించు', ta: 'அவசரநிலைகளை பெறுக', id: 'Terima Darurat', it: 'Ricevi Emergenze', ja: '緊急事態受信',
    sw: 'Pokea Dharura', pt: 'Receber Emergências', ru: 'Прием сигналов', es: 'Recibir Emergencias', tr: 'Acil Durumları Al'
  },
  monitorIntrusions: {
    en: 'Monitor Intrusions', ar: 'مراقبة التسلل', bn: 'অনুপ্রবেশ মনিটর', zh: '监视入侵', wuu: '监视入侵',
    fr: 'Surveiller les Intrusions', de: 'Einbruchsüberwachung', hi: 'घुसपैठ की निगरानी', ur: 'مداخلت کی نگرانی', mr: 'घुसखोरीवर देखरेख',
    te: 'చొరబాట్లను పర్యవేక్షించు', ta: 'ஊடுருவல்களை கண்காணி', id: 'Pantau Penyusupan', it: 'Monitora Intrusioni', ja: '侵入監視',
    sw: 'Fuatilia Uvamizi', pt: 'Monitorar Intrusões', ru: 'Монитор вторжений', es: 'Monitorear Intrusiones', tr: 'Sızmaları İzle'
  },
  settingsTitle: {
    en: 'General Settings', ar: 'الإعدادات العامة', bn: 'সাধারণ সেটিংস', zh: '常规设置', wuu: '常规设置',
    fr: 'Paramètres Généraux', de: 'Allgemeine Einstellungen', hi: 'सामान्य सेटिंग्स', ur: 'عام ترتیبات', mr: 'सामान्य सेटिंग्ज',
    te: 'సాధారణ సెట్టింగులు', ta: 'பொது அமைப்புகள்', id: 'Pengaturan Umum', it: 'Impostazioni Generali', ja: '一般設定',
    sw: 'Mipangilio ya Jumla', pt: 'Configurações Gerais', ru: 'Общие настройки', es: 'Configuración General', tr: 'Genel Ayarlar'
  },
  gps: {
    en: 'GPS', ar: 'نظام تحديد المواقع', bn: 'জিপিএস', zh: 'GPS 定位', wuu: 'GPS 定位',
    fr: 'GPS', de: 'GPS', hi: 'जीपीएस', ur: 'جی پی ایس', mr: 'जीपीएस',
    te: 'జీపీఎస్', ta: 'ஜிபிஎஸ்', id: 'GPS', it: 'GPS', ja: 'GPS',
    sw: 'GPS', pt: 'GPS', ru: 'GPS', es: 'GPS', tr: 'GPS'
  },
  battery: {
    en: 'Battery', ar: 'البطارية', bn: 'ব্যাটারি', zh: '电量', wuu: '电量',
    fr: 'Batterie', de: 'Batterie', hi: 'बैटरी', ur: 'بیٹری', mr: 'बॅटरी',
    te: 'బ్యాటరీ', ta: 'பேட்டரி', id: 'Baterai', it: 'Batteria', ja: 'バッテリー',
    sw: 'Betri', pt: 'Bateria', ru: 'Батарея', es: 'Batería', tr: 'Pil'
  },
  sim: {
    en: 'SIM Card', ar: 'شريحة SIM', bn: 'সিম কার্ড', zh: 'SIM 卡', wuu: 'SIM 卡',
    fr: 'Carte SIM', de: 'SIM-Karte', hi: 'सिम कार्ड', ur: 'سم کارڈ', mr: 'सिम कार्ड',
    te: 'సిమ్ కార్డ్', ta: 'சிம் கார்டு', id: 'Kartu SIM', it: 'Carta SIM', ja: 'SIMカード',
    sw: 'Kadi ya SIM', pt: 'Cartão SIM', ru: 'SIM-карта', es: 'Tarjeta SIM', tr: 'SIM Kartı'
  },
  googleMap: {
    en: 'Google Map', ar: 'خريطة جوجل', bn: 'গুগল ম্যাপ', zh: '谷歌地图', wuu: '谷歌地图',
    fr: 'Google Map', de: 'Google Map', hi: 'गूगल मैप', ur: 'گوگل میپ', mr: 'गूगल मॅप',
    te: 'గూగుల్ మ్యాప్', ta: 'கூகிள் வரைபடம்', id: 'Peta Google', it: 'Google Map', ja: 'Googleマップ',
    sw: 'Ramani ya Google', pt: 'Google Map', ru: 'Карта Google', es: 'Google Map', tr: 'Google Haritası'
  },
  help: {
    en: 'Help', ar: 'مساعدة', bn: 'সাহায্য', zh: '帮助', wuu: '帮助',
    fr: 'Aide', de: 'Hilfe', hi: 'सहायता', ur: 'مدد', mr: 'मदत',
    te: 'సహాయం', ta: 'உதவி', id: 'Bantuan', it: 'Aiuto', ja: 'ヘルプ',
    sw: 'Msaada', pt: 'Ajuda', ru: 'Помощь', es: 'Ayuda', tr: 'Yardım'
  },
  back: {
    en: 'Back', ar: 'رجوع', bn: 'ফিরে যান', zh: '返回', wuu: '返回',
    fr: 'Retour', de: 'Zurück', hi: 'पीछे', ur: 'واپس', mr: 'मागे',
    te: 'వెనుకకు', ta: 'பின்னால்', id: 'Kembali', it: 'Indietro', ja: '戻る',
    sw: 'Nyuma', pt: 'Voltar', ru: 'Назад', es: 'Atrás', tr: 'Geri'
  },
  close: {
    en: 'Close', ar: 'إغلاق', bn: 'বন্ধ করুন', zh: '关闭', wuu: '关闭',
    fr: 'Fermer', de: 'Schließen', hi: 'बंद करें', ur: 'بند کریں', mr: 'बंद करा',
    te: 'మూసివేయి', ta: 'மூடு', id: 'Tutup', it: 'Chiudi', ja: '閉じる',
    sw: 'Funga', pt: 'Fechar', ru: 'Закрыть', es: 'Cerrar', tr: 'Kapat'
  },
  ok: {
    en: 'OK', ar: 'موافق', bn: 'ঠিক আছে', zh: '确定', wuu: '确定',
    fr: 'OK', de: 'OK', hi: 'ओके', ur: 'ٹھیک ہے', mr: 'ओके',
    te: 'సరే', ta: 'சரி', id: 'OK', it: 'OK', ja: 'OK',
    sw: 'Sawa', pt: 'OK', ru: 'ОК', es: 'Aceptar', tr: 'Tamam'
  },
  danger: {
    en: 'Danger', ar: 'خطر', bn: 'বিপদ', zh: '危险', wuu: '危险',
    fr: 'Danger', de: 'Gefahr', hi: 'खतरा', ur: 'خطرہ', mr: 'धोका',
    te: 'ప్రమాదం', ta: 'ஆபத்து', id: 'Bahaya', it: 'Pericolo', ja: '危険',
    sw: 'Hatari', pt: 'Perigo', ru: 'Опасность', es: 'Peligro', tr: 'Tehlike'
  },
  setupGoogleMaps: {
    en: 'Google Map Setup', ar: 'إعداد خريطة جوجل', bn: 'গুগল ম্যাপ সেটআপ', zh: '谷歌地图设置', wuu: '谷歌地图设置',
    fr: 'Configuration Google Map', de: 'Google Map Einrichtung', hi: 'गूगल मैप सेटअप', ur: 'گوگل میپ سیٹ اپ', mr: 'गूगल मॅप सेटअप',
    te: 'గూగుల్ మ్యాప్ సెటప్', ta: 'கூகிள் வரைபட அமைப்பு', id: 'Atur Peta Google', it: 'Configura Google Map', ja: 'Googleマップ設定',
    sw: 'Sanidi Ramani ya Google', pt: 'Configurar Google Map', ru: 'Настройка Карт Google', es: 'Configurar Google Map', tr: 'Google Harita Kurulumu'
  },
  deviceId: {
    en: 'Device ID', ar: 'معرف الجهاز', bn: 'ডিভাইস আইডি', zh: '设备 ID', wuu: '设备 ID',
    fr: 'ID de l\'appareil', de: 'Geräte-ID', hi: 'डिवाइस आईडी', ur: 'ڈیوائس آئی ڈی', mr: 'डिव्हाइस आयडी',
    te: 'పరికరం ఐడీ', ta: 'சாதன ஐடி', id: 'ID Perangkat', it: 'ID Dispositivo', ja: 'デバイスID',
    sw: 'Kitambulisho cha Kifaa', pt: 'ID do Dispositivo', ru: 'ID устройства', es: 'ID de Dispositivo', tr: 'Cihaz Kimliği'
  }
};
