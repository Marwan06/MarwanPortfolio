import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const I18nContext = createContext(null);

const translations = {
  en: {
    language: 'العربية', themeLight: 'Light mode', themeDark: 'Dark mode',
    nav: { about: 'About', skills: 'Skills', projects: 'Projects', contact: 'Contact', admin: 'Admin' },
    hero: { available: 'Junior Full Stack Web Developer', greeting: 'Hello, I’m Marwan', titleBefore: 'Junior Full Stack', titleAfter: 'Web Developer', viewProjects: 'View my projects', talk: 'Let’s talk', basedIn: 'BASED IN', availableFor: 'AVAILABLE FOR', opportunities: 'Full-time · Freelance' },
    about: { eyebrow: '01 — ABOUT ME', title: 'A bit about me', subtitle: 'Curious by nature, developer by choice.', point1: 'Responsive interfaces', point2: 'Interactive dashboards', point3: 'Practical API and data workflows', link: 'Let’s build something together', quote: 'Good software is built with curiosity, care, and a willingness to keep learning.', quoteLabel: 'A THOUGHT I BUILD BY' },
    skills: { eyebrow: '02 — WHAT I WORK WITH', title: 'Tools of the trade', subtitle: 'A growing toolkit for turning ideas into products.' },
    process: { eyebrow: '03 — HOW I WORK', title: 'From idea to interface', subtitle: 'A practical process for turning requirements into clear, usable web experiences.', understand: 'Understand', understandText: 'Break down the idea, users, and workflow before choosing the right structure for the product.', build: 'Build', buildText: 'Create responsive interfaces, connect the application logic, and keep the experience simple to use.', refine: 'Refine', refineText: 'Review the details, test the important flows, and improve the result across screen sizes.' },
    projects: { eyebrow: '04 — SELECTED WORK', title: 'Things I’ve built', subtitle: 'A few projects that show what I love to make.', loading: 'Loading projects…', unavailable: 'Projects are temporarily unavailable. Please check back soon.', empty: 'No projects published yet. Check back soon for new work.', caseStudy: 'Case study', source: 'Source code', live: 'Live preview', dashboard: 'Dashboard' },
    contact: { eyebrow: '05 — SAY HELLO', title: 'Have a project in mind?', subtitle: 'I’d love to hear what you’re working on. Drop me a message and I’ll get back to you.', talk: 'Let’s talk', open: 'Whether it’s a role, collaboration, or just a question — my inbox is open.', name: 'Your name', email: 'Email address', subject: 'What’s this about?', message: 'Message', send: 'Send message', sending: 'Sending…', success: 'Message sent — thanks for reaching out!', job: 'Job offer', freelance: 'Freelance', other: 'Other' },
    detail: { back: 'Back to portfolio', caseStudy: 'CASE STUDY', loading: 'Loading project…', unavailable: 'Project details are temporarily unavailable.', missing: 'This project could not be found.', overview: 'OVERVIEW', approach: 'THE APPROACH', outcome: 'OUTCOME', role: 'ROLE', technologies: 'TECHNOLOGIES', highlights: 'HIGHLIGHTS', note: 'NOTE', explore: 'Explore more projects', live: 'Live preview', dashboard: 'Dashboard', source: 'Source code' },
    auth: { back: 'Back to portfolio', private: 'PRIVATE AREA', welcome: 'Welcome back', intro: 'Sign in to manage your portfolio.', email: 'Email address', password: 'Password', signIn: 'Sign in', signingIn: 'Signing in…', authorized: 'AUTHORIZED ACCESS ONLY' },
    admin: { workspace: 'WORKSPACE', projects: 'Projects', messages: 'Messages', view: 'View portfolio', signOut: 'Sign out', control: 'PORTFOLIO CONTROL', add: 'Add project', save: 'Save project', saving: 'Saving…', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', tryAgain: 'Try again' }
  },
  ar: {
    language: 'English', themeLight: 'الوضع الفاتح', themeDark: 'الوضع الداكن',
    nav: { about: 'نبذة عني', skills: 'المهارات', projects: 'المشاريع', contact: 'تواصل معي', admin: 'الإدارة' },
    hero: { available: 'مطور ويب متكامل مبتدئ', greeting: 'مرحبًا، أنا مروان', titleBefore: 'مطور ويب', titleAfter: 'متكامل مبتدئ', viewProjects: 'شاهد مشاريعي', talk: 'لنتحدث', basedIn: 'الموقع', availableFor: 'متاح لـ', opportunities: 'وظيفة بدوام كامل · عمل حر' },
    about: { eyebrow: '01 — نبذة عني', title: 'نبذة بسيطة عني', subtitle: 'فضولي بطبيعتي، ومطور باختياري.', point1: 'واجهات متجاوبة', point2: 'لوحات تحكم تفاعلية', point3: 'تدفقات عملية للواجهات البرمجية والبيانات', link: 'لنبنِ شيئًا معًا', quote: 'تُبنى البرمجيات الجيدة بالفضول والاهتمام والاستعداد للتعلم المستمر.', quoteLabel: 'فكرة أؤمن بها' },
    skills: { eyebrow: '02 — ما أعمل به', title: 'أدوات العمل', subtitle: 'مجموعة مهارات متنامية لتحويل الأفكار إلى منتجات.' },
    process: { eyebrow: '03 — طريقة عملي', title: 'من الفكرة إلى الواجهة', subtitle: 'منهج عملي لتحويل المتطلبات إلى تجارب ويب واضحة وسهلة الاستخدام.', understand: 'فهم المتطلبات', understandText: 'تفكيك الفكرة والمستخدمين وسير العمل قبل اختيار البنية المناسبة للمنتج.', build: 'البناء', buildText: 'إنشاء واجهات متجاوبة وربط منطق التطبيق مع الحفاظ على سهولة الاستخدام.', refine: 'التحسين', refineText: 'مراجعة التفاصيل واختبار التدفقات المهمة وتحسين النتيجة على مختلف الشاشات.' },
    projects: { eyebrow: '04 — أعمال مختارة', title: 'أشياء بنيتها', subtitle: 'مجموعة من المشاريع التي تعكس ما أحب تنفيذه.', loading: 'جارٍ تحميل المشاريع…', unavailable: 'المشاريع غير متاحة مؤقتًا. يرجى المحاولة لاحقًا.', empty: 'لا توجد مشاريع منشورة حاليًا. تفقد الموقع لاحقًا.', caseStudy: 'دراسة المشروع', source: 'المصدر البرمجي', live: 'المعاينة المباشرة', dashboard: 'لوحة التحكم' },
    contact: { eyebrow: '05 — تواصل معي', title: 'هل لديك مشروع في ذهنك؟', subtitle: 'يسعدني معرفة ما تعمل عليه. أرسل رسالة وسأعود إليك.', talk: 'لنتحدث', open: 'سواء كانت وظيفة أو تعاونًا أو مجرد سؤال، صندوق بريدي مفتوح.', name: 'الاسم', email: 'البريد الإلكتروني', subject: 'ما موضوع الرسالة؟', message: 'الرسالة', send: 'إرسال الرسالة', sending: 'جارٍ الإرسال…', success: 'تم إرسال الرسالة، شكرًا لتواصلك!', job: 'عرض وظيفي', freelance: 'عمل حر', other: 'أخرى' },
    detail: { back: 'العودة إلى الموقع', caseStudy: 'دراسة مشروع', loading: 'جارٍ تحميل المشروع…', unavailable: 'تفاصيل المشروع غير متاحة مؤقتًا.', missing: 'تعذر العثور على هذا المشروع.', overview: 'نظرة عامة', approach: 'النهج المتبع', outcome: 'النتيجة', role: 'الدور', technologies: 'التقنيات', highlights: 'أهم المميزات', note: 'ملاحظة', explore: 'استكشف المزيد من المشاريع', live: 'المعاينة المباشرة', dashboard: 'لوحة التحكم', source: 'المصدر البرمجي' },
    auth: { back: 'العودة إلى الموقع', private: 'منطقة خاصة', welcome: 'مرحبًا بعودتك', intro: 'سجّل الدخول لإدارة ملفك التعريفي.', email: 'البريد الإلكتروني', password: 'كلمة المرور', signIn: 'تسجيل الدخول', signingIn: 'جارٍ تسجيل الدخول…', authorized: 'دخول مصرح به فقط' },
    admin: { workspace: 'مساحة العمل', projects: 'المشاريع', messages: 'الرسائل', view: 'عرض الموقع', signOut: 'تسجيل الخروج', control: 'إدارة الملف التعريفي', add: 'إضافة مشروع', save: 'حفظ المشروع', saving: 'جارٍ الحفظ…', cancel: 'إلغاء', edit: 'تعديل', delete: 'حذف', tryAgain: 'المحاولة مجددًا' }
  }
};

export function I18nProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('marwan-language') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('marwan-theme') || 'dark');
  useEffect(() => { localStorage.setItem('marwan-language', language); document.documentElement.lang = language; document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'; }, [language]);
  useEffect(() => { localStorage.setItem('marwan-theme', theme); document.documentElement.dataset.theme = theme; }, [theme]);
  const value = useMemo(() => ({ language, theme, setLanguage, setTheme, t: (key) => key.split('.').reduce((obj, part) => obj?.[part], translations[language]) || key }), [language, theme]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
