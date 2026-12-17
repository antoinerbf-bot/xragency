import type { Lang } from "./i18n";

export type CompRow = {
  label: Record<Lang, string>;
  p1: boolean;
  p2: boolean;
  p3: boolean;
};

export const SERVICE_COMPARISON: Record<string, CompRow[]> = {
  websites: [
    {
      label: {
        fr: "Design sur mesure mobile & ordinateur + bouton WhatsApp",
        en: "Bespoke mobile & desktop design + WhatsApp button",
        vi: "Thiết kế riêng tối ưu mobile & PC + nút WhatsApp",
        ar: "تصميم مخصص للجوال والحاسوب + زر واتساب",
        ru: "Индивидуальный адаптивный дизайн + кнопка WhatsApp",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Jusqu'à 5 pages + Blog & actualités éditables",
        en: "Up to 5 pages + Easy-to-edit Blog & News",
        vi: "Tối đa 5 trang + Blog dễ tự cập nhật",
        ar: "حتى 5 صفحات + مدونة سهلة التعديل",
        ru: "До 5 страниц + удобный блог",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Architecture SEO avancée + Google Analytics connecté",
        en: "Advanced SEO architecture + Google Analytics",
        vi: "Kiến trúc SEO nâng cao + Google Analytics",
        ar: "بنية SEO متقدمة + ربط Google Analytics",
        ru: "Продвинутое SEO + Google Analytics",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Catalogue produits, paiement en ligne & réservation",
        en: "Product catalog, online checkout & booking calendar",
        vi: "Danh mục sản phẩm, thanh toán & đặt lịch online",
        ar: "كتالوج منتجات، دفع إلكتروني ونظام حجز",
        ru: "Каталог, онлайн-оплата и бронирование",
      },
      p1: false,
      p2: false,
      p3: true,
    },
    {
      label: {
        fr: "Espace client sécurisé & suivi automatique des commandes",
        en: "Secure client account & automated order tracking",
        vi: "Tài khoản khách hàng & theo dõi đơn tự động",
        ar: "حساب عميل آمن وتتبع تلقائي للطلبات",
        ru: "Личный кабинет и трекинг заказов",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  branding: [
    {
      label: {
        fr: "Logo sur mesure + déclinaisons (clair, sombre, monochrome)",
        en: "Bespoke logo + light, dark & monochrome versions",
        vi: "Logo độc quyền + phiên bản sáng/tối/đơn sắc",
        ar: "شعار مخصص + نسخ فاتحة وداكنة وأحادية",
        ru: "Логотип + светлая, тёмная и монохром версии",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Fichiers vectoriels (AI, SVG, PNG, PDF) + 100 % droits",
        en: "Vector files (AI, SVG, PNG, PDF) + 100% rights",
        vi: "Tệp vector (AI, SVG, PNG, PDF) + 100% bản quyền",
        ar: "ملفات فيكتور (AI/SVG/PNG/PDF) + 100% حقوق",
        ru: "Исходники AI/SVG/PNG/PDF + 100% прав",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Palette de couleurs officielle & typographies de marque",
        en: "Official color palette & curated brand typography",
        vi: "Bảng màu chính thức & bộ font chữ thương hiệu",
        ar: "لوحة ألوان رسمية وخطوط للعلامة التجارية",
        ru: "Фирменная палитра и типографика",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Modèles prêts à poster Instagram, Facebook & LinkedIn",
        en: "Ready-to-post Instagram, Facebook & LinkedIn kits",
        vi: "Mẫu bài đăng Instagram, Facebook & LinkedIn",
        ar: "قوالب جاهزة لـ Instagram وFacebook وLinkedIn",
        ru: "Готовые шаблоны Instagram, Facebook и LinkedIn",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Charte graphique complète (PDF 20+ pages) & papeterie pro",
        en: "Complete Brand Book (20+ page PDF) & luxury stationery",
        vi: "Brand Book (PDF 20+ trang) & ấn phẩm văn phòng",
        ar: "دليل هوية كامل (20+ صفحة) ومطبوعات فاخرة",
        ru: "Полный брендбук (20+ стр.) и полиграфия",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  seo: [
    {
      label: {
        fr: "Audit complet + sélection des mots-clés stratégiques",
        en: "Full SEO audit + high-intent keyword selection",
        vi: "Kiểm toán SEO + chọn từ khóa mục tiêu",
        ar: "تدقيق SEO شامل + اختيار الكلمات الاستراتيجية",
        ru: "Полный аудит + подбор ключевых запросов",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Optimisation technique, vitesse & pages principales",
        en: "Technical fixes, speed & core page optimization",
        vi: "Tối ưu kỹ thuật, tốc độ & trang chính",
        ar: "تحسين تقني وسرعة الصفحات الرئيسية",
        ru: "Техническая оптимизация и скорость сайта",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Contenus SEO mensuels & reporting détaillé",
        en: "Monthly SEO content & transparent reporting",
        vi: "Nội dung SEO hàng tháng & báo cáo chi tiết",
        ar: "محتوى SEO شهري وتقارير واضحة",
        ru: "Ежемесячный SEO-контент и отчётность",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Campagnes d'autorité (netlinking) & suivi hebdomadaire",
        en: "Authority link-building & weekly strategic follow-up",
        vi: "Chiến dịch netlinking & theo dõi hàng tuần",
        ar: "بناء الروابط الموثوقة ومتابعة أسبوعية",
        ru: "Ссылочное продвижение и еженедельный контроль",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  maps: [
    {
      label: {
        fr: "Audit préalable + création ou refonte complète de la fiche",
        en: "Expert audit + full profile creation or overhaul",
        vi: "Kiểm toán + tạo mới hoặc tối ưu hồ sơ",
        ar: "تدقيق خبير + إنشاء أو تحديث الملف",
        ru: "Аудит + создание или полная переработка профиля",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Publications hebdomadaires + stratégie avis 5★",
        en: "Weekly geotargeted posts + 5★ review strategy",
        vi: "Đăng bài hàng tuần + chiến lược đánh giá 5★",
        ar: "منشورات أسبوعية + استراتيجية تقييمات 5★",
        ru: "Еженедельные посты + стратегия отзывов 5★",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Défense anti-faux avis + tableau de bord appels & GPS",
        en: "Spam defense + real-time calls & GPS dashboard",
        vi: "Chống đánh giá xấu + thống kê cuộc gọi & chỉ đường",
        ar: "حماية ضد التقييمات المزيفة ولوحة المكالمات",
        ru: "Защита от спама + статистика звонков и маршрутов",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Multi-établissements & réseau (jusqu'à 3 adresses)",
        en: "Multi-location & network (up to 3 branches)",
        vi: "Chuỗi đa địa điểm (tối đa 3 chi nhánh)",
        ar: "متعدد الفروع (حتى 3 مواقع)",
        ru: "Сеть филиалов (до 3 адресов)",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  social: [
    {
      label: {
        fr: "Calendrier éditorial, visuels HD & programmation",
        en: "Editorial calendar, HD visuals & scheduling",
        vi: "Lịch biên tập, hình ảnh HD & lên lịch tự động",
        ar: "تقويم محتوى، تصاميم HD وجدولة",
        ru: "Контент-план, HD-визуалы и автопостинг",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "2 réseaux + 20 publications/mois + formats courts",
        en: "2 networks + 20 posts/mo + short-form formats",
        vi: "2 mạng xã hội + 20 bài/tháng + nội dung ngắn",
        ar: "شبكتان + 20 منشورًا شهريًا + مقاطع قصيرة",
        ru: "2 соцсети + 20 постов/мес. + короткие форматы",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "3 réseaux complets + rythme quotidien (30 posts) + 6j/7",
        en: "3 full networks + daily cadence (30 posts) + 6/7 care",
        vi: "3 mạng xã hội + đăng mỗi ngày (30 bài) + trực 6/7",
        ar: "3 شبكات كاملة + نشر يومي (30 منشورًا) + إدارة 6/7",
        ru: "3 соцсети + ежедневный постинг (30/мес.) + 6/7",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  maintenance: [
    {
      label: {
        fr: "Mises à jour sécurité, SSL & surveillance 99,9 %",
        en: "Security updates, SSL & 99.9% uptime monitoring",
        vi: "Cập nhật bảo mật, SSL & giám sát 99,9%",
        ar: "تحديثات الأمان وSSL ومراقبة 99.9%",
        ru: "Безопасность, SSL и мониторинг 99,9%",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Sauvegardes quotidiennes + 10 modifications/mois + WhatsApp 12h",
        en: "Daily backups + 10 edits/month + 12h WhatsApp support",
        vi: "Sao lưu hàng ngày + 10 chỉnh sửa/tháng + WhatsApp 12h",
        ar: "نسخ احتياطي يومي + 10 تعديلات + دعم واتساب 12 ساعة",
        ru: "Ежедневные бэкапы + 10 правок + WhatsApp 12ч",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Modifications illimitées, nouvelles pages & urgence sous 4h",
        en: "Unlimited edits, new pages & 4h emergency SLA",
        vi: "Chỉnh sửa không giới hạn, tạo trang mới & khẩn cấp 4h",
        ar: "تعديلات غير محدودة، صفحات جديدة وطوارئ خلال 4 ساعات",
        ru: "Безлимитные правки, новые страницы и срочно за 4ч",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  crm: [
    {
      label: {
        fr: "Propriété 100 % du code & base de données (zéro abonnement)",
        en: "100% code & database ownership (zero recurring lock-in)",
        vi: "Sở hữu 100% mã nguồn & dữ liệu (không phí thuê bao)",
        ar: "ملكية 100% للكود والبيانات (صفر اشتراكات)",
        ru: "100% владение кодом и базой (без подписок)",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Réservation directe 0 % commission + paiement Stripe + PDF",
        en: "0% commission direct booking + Stripe + PDF invoices",
        vi: "Đặt lịch trực tiếp 0% hoa hồng + Stripe + PDF",
        ar: "حجز مباشر بدون عمولة + Stripe + فواتير PDF",
        ru: "Прямое бронирование 0% + Stripe + PDF-счета",
      },
      p1: false,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Multi-établissements + automatisations & agents IA 24/7",
        en: "Multi-location dashboard + 24/7 AI automation",
        vi: "Quản trị đa chi nhánh + tự động hóa & AI 24/7",
        ar: "متعدد الفروع + أتمتة ووكلاء ذكاء 24/7",
        ru: "Мультифилиальность + ИИ-автоматизация 24/7",
      },
      p1: false,
      p2: false,
      p3: true,
    },
  ],
  robotics: [
    {
      label: {
        fr: "Robot autonome normes CE + SAV français dédié",
        en: "CE-certified autonomous robot + dedicated support",
        vi: "Robot tự hành chuẩn CE + hỗ trợ kỹ thuật",
        ar: "روبوت ذاتي بمعايير CE + دعم فني",
        ru: "Автономный робот CE + сервисная поддержка",
      },
      p1: true,
      p2: true,
      p3: true,
    },
    {
      label: {
        fr: "Maintenance & mises à jour incluses en formule mensuelle",
        en: "Maintenance & updates included in monthly leasing",
        vi: "Bảo trì & cập nhật phần mềm trọn gói khi thuê",
        ar: "الصيانة والتحديثات مشمولة في الإيجار الشهري",
        ru: "Обслуживание и обновления включены в аренду",
      },
      p1: true,
      p2: false,
      p3: true,
    },
    {
      label: {
        fr: "Propriété définitive & personnalisation complète à votre marque",
        en: "Full ownership & complete brand customization",
        vi: "Sở hữu vĩnh viễn & tùy chỉnh theo thương hiệu",
        ar: "ملكية دائمة وتخصيص كامل للعلامة التجارية",
        ru: "Полная собственность и брендирование",
      },
      p1: false,
      p2: true,
      p3: false,
    },
  ],
};
