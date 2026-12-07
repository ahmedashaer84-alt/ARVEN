export type CourseCategory = string;

export type FilterTab = string;

export type CourseVisualKind = 'photo' | 'artwork-cinema' | 'artwork-language';

export type HomeSectionId =
  | 'hero'
  | 'featured'
  | 'catalog'
  | 'why'
  | 'learningPath'
  | 'faq'
  | 'closing';

export interface HomeSectionConfig {
  id: HomeSectionId;
  label: string;
  visible: boolean;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  category: CourseCategory;
  instructor: string;
  duration: string;
  price: string;
  badge?: string;
  description: string;
  summary: string;
  highlights: string[];
  featured?: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  visualKind: CourseVisualKind;
  coverImage?: string;
  coverImageUrl: string;
  coverAlt: string;
  referralUrl: string;
  registrationLabel: string;
  /** Keywords for natural bilingual search without inventing syllabus facts */
  searchKeywords: string[];
}

export interface SiteSettings {
  brandName: string;
  brandSubname: string;
  logoUrl: string;
  accentColor: string;
  accentSecondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  heroBadge: string;
  heroHeadline: string;
  heroDescription: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroImageUrl: string;
  heroScopeNote: string;
  whatsappNumber: string;
  defaultConsultationUrl: string;
  instagramPersonal: string;
  instagramBrand: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLinkText: string;
  announcementLinkHref: string;
  closingKicker: string;
  closingHeadline: string;
  closingDescription: string;
  closingPrimaryCtaLabel: string;
  footerTagline: string;
  footerCopyright: string;
  footerSubnote: string;
  seoTitle: string;
  seoDescription: string;
  seoOgImage: string;
  categories: string[];
  homeSections: HomeSectionConfig[];
}

export interface WhyPillar {
  number: string;
  title: string;
  description: string;
}

export interface LearningPathTrack {
  category: string;
  editorialTitle: string;
  summary: string;
  focusPoints: string[];
  courseIds: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteContent {
  whyKicker: string;
  whyHeadline: string;
  whyDescription: string;
  whyNote: string;
  whyPillars: WhyPillar[];
  learningPathKicker: string;
  learningPathHeadline: string;
  learningPathDescription: string;
  learningPaths: LearningPathTrack[];
  faqKicker: string;
  faqHeadline: string;
  faqDescription: string;
  faqItems: FaqItem[];
}

export const DEFAULT_CATEGORIES: string[] = [
  'الذكاء الاصطناعي',
  'صناعة المحتوى',
  'التسويق والمبيعات',
  'اللغات',
];

export const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  { id: 'hero', label: 'الواجهة الرئيسية (Hero)', visible: true },
  { id: 'featured', label: 'الدبلومة المختارة (Featured)', visible: true },
  { id: 'catalog', label: 'دليل البرامج التدريبية (Catalog)', visible: true },
  { id: 'why', label: 'لماذا هذه البرامج (Why Programs)', visible: true },
  { id: 'learningPath', label: 'دليل المسار التعليمي (Learning Path)', visible: true },
  { id: 'faq', label: 'الأسئلة الشائعة (FAQ)', visible: true },
  { id: 'closing', label: 'قسم الدعوة الختامي (Closing CTA)', visible: true },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'أحمد الشاعر',
  brandSubname: 'ARVEN',
  logoUrl: '',
  accentColor: '#F6D58A',
  accentSecondaryColor: '#F59E0B',
  backgroundColor: '#090B10',
  surfaceColor: '#111520',
  heroBadge: 'منصة البرامج والدبلومات التطبيقية',
  heroHeadline: 'استثمر في المهارات التي يطلبها السوق الحقيقي اليوم',
  heroDescription:
    'مجموعة منتقاة بعناية من البرامج العملية في الذكاء الاصطناعي، صناعة المحتوى، التسويق الرقمي، والمبيعات.',
  heroPrimaryCtaLabel: 'استكشف البرامج التدريبية',
  heroSecondaryCtaLabel: 'استشارة لاختيار مسارك',
  heroImageUrl: '',
  heroScopeNote: 'إشراف وانتقاء أحمد الشاعر | ARVEN',
  whatsappNumber: '',
  defaultConsultationUrl: '',
  instagramPersonal: '@ahmed1ll7',
  instagramBrand: '@arven.l',
  announcementEnabled: true,
  announcementText:
    'برامج ودبلومات عملية منتقاة في الذكاء الاصطناعي، صناعة المحتوى، التسويق والمبيعات، واللغات',
  announcementLinkText: 'استعرض الدبلومة المختارة',
  announcementLinkHref: '#featured-diploma',
  closingKicker: 'ابدأ خطوتك القادمة بوضوح',
  closingHeadline: 'اختر المهارة التي تصنع الفارق في مسارك المهني اليوم',
  closingDescription:
    'تصفّح الدبلومات والبرامج التدريبية المتاحة، قارن بين المسارات، أو اطلب استشارة لاختيار نقطة الانطلاق الأنسب لك.',
  closingPrimaryCtaLabel: 'استكشف جميع البرامج',
  footerTagline:
    'منصة البرامج والدبلومات التطبيقية في الذكاء الاصطناعي، صناعة المحتوى، التسويق والمبيعات، واللغات.',
  footerCopyright: `© ${new Date().getFullYear()} جميع الحقوق محفوظة لـ أحمد الشاعر | ARVEN.`,
  footerSubnote: 'تعلّم عملي منتقى لمهارات السوق الحقيقي',
  seoTitle: 'أحمد الشاعر | ARVEN — منصة البرامج والدبلومات التطبيقية',
  seoDescription:
    'منصة البرامج والدبلومات التطبيقية — مجموعة منتقاة بعناية من البرامج العملية في الذكاء الاصطناعي، صناعة المحتوى، التسويق الرقمي، المبيعات، واللغات.',
  seoOgImage: '',
  categories: DEFAULT_CATEGORIES,
  homeSections: DEFAULT_HOME_SECTIONS,
};

export const FILTER_TABS: FilterTab[] = ['الكل', ...DEFAULT_CATEGORIES];

export const COURSES: Course[] = [
  {
    id: 'ai-diploma',
    code: '01',
    title: 'AI Diploma – From Ideas to Execution',
    category: 'الذكاء الاصطناعي',
    instructor: 'م. عمرو هلال',
    duration: '16 ساعة',
    price: '150$ + الضريبة',
    badge: 'الأكثر طلباً',
    description:
      'دبلومة شاملة لبناء AI Agents والأتمتة بدون برمجة باستخدام Make و n8n وأدوات الذكاء الاصطناعي.',
    summary:
      'دبلومة شاملة لبناء AI Agents والأتمتة بدون برمجة باستخدام Make و n8n وأدوات الذكاء الاصطناعي.',
    highlights: [
      'بناء AI Agents عملية بدون برمجة',
      'تطبيق الأتمتة باستخدام Make و n8n',
      'توظيف أدوات الذكاء الاصطناعي من الفكرة حتى التنفيذ',
    ],
    featured: true,
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_ai_diploma_1796666487348.jpg',
    coverImageUrl: '/src/assets/images/cover_ai_diploma_1796666487348.jpg',
    coverAlt: 'تكوين بصري فاخر يمثل دبلومة الذكاء الاصطناعي وبناء الوكلاء والأتمتة',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['make', 'n8n', 'ai agents', 'no code', 'أتمتة', 'وكلاء', 'دبلومة', 'عمرو هلال'],
  },
  {
    id: 'ai-in-business',
    code: '02',
    title: 'AI In Business Diploma',
    category: 'الذكاء الاصطناعي',
    instructor: 'نخبة خبراء AI',
    duration: 'دبلومة تطبيقية متكاملة',
    price: 'تواصل للتفاصيل',
    badge: 'مسار المشاريع',
    description:
      'رحلة عملية لبناء متاجر إلكترونية وتطبيقات ويب بالذكاء الاصطناعي وربطها بـ AI Agents.',
    summary:
      'رحلة عملية لبناء متاجر إلكترونية وتطبيقات ويب بالذكاء الاصطناعي وربطها بـ AI Agents.',
    highlights: [
      'بناء متاجر إلكترونية وتطبيقات ويب بالذكاء الاصطناعي',
      'ربط المشاريع الرقمية بـ AI Agents',
      'دبلومة تطبيقية متكاملة مع نخبة خبراء AI',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 2,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_ai_business_1796666353721.jpg',
    coverImageUrl: '/src/assets/images/cover_ai_business_1796666353721.jpg',
    coverAlt: 'تصميم معماري زجاجي وذهبي يمثل دبلومة الذكاء الاصطناعي للأعمال والمتاجر الرقمية',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['business', 'ecommerce', 'web apps', 'متاجر', 'تطبيقات ويب', 'مشاريع', 'ai agents'],
  },
  {
    id: 'ai-content-guide',
    code: '03',
    title: 'AI Content Creation Complete Guide',
    category: 'صناعة المحتوى',
    instructor: 'كريم العطار',
    duration: '8 ساعات',
    price: '150$',
    badge: 'تريند',
    description:
      'احتراف صناعة الإعلانات والمرئيات بالذكاء الاصطناعي وإنتاج محتوى بصري احترافي.',
    summary:
      'احتراف صناعة الإعلانات والمرئيات بالذكاء الاصطناعي وإنتاج محتوى بصري احترافي.',
    highlights: [
      'صناعة الإعلانات بالذكاء الاصطناعي',
      'إنتاج مرئيات ومحتوى بصري احترافي',
      'تطبيق عملي مكثف على مدار 8 ساعات',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 3,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_ai_content_1796666355169.jpg',
    coverImageUrl: '/src/assets/images/cover_ai_content_1796666355169.jpg',
    coverAlt: 'عدسة سينمائية محاطة بخطوط ضوئية ذهبية تمثل صناعة الإعلانات والمرئيات بالذكاء الاصطناعي',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['content', 'ads', 'visuals', 'إعلانات', 'مرئيات', 'محتوى بصري', 'كريم العطار'],
  },
  {
    id: 'ai-automation-growth',
    code: '04',
    title: 'AI Automation for Business Growth',
    category: 'الذكاء الاصطناعي',
    instructor: 'م. عمرو هلال',
    duration: '10 ساعات',
    price: '150$',
    description:
      'أتمتة عمليات الشركات والمبيعات وخدمة العملاء لزيادة الإنتاجية.',
    summary:
      'أتمتة عمليات الشركات والمبيعات وخدمة العملاء لزيادة الإنتاجية.',
    highlights: [
      'أتمتة عمليات الشركات اليومية',
      'أتمتة المبيعات وخدمة العملاء',
      'رفع الإنتاجية التشغيلية عبر 10 ساعات عملية',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 4,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_ai_automation_1796666487514.jpg',
    coverImageUrl: '/src/assets/images/cover_ai_automation_1796666487514.jpg',
    coverAlt: 'آليات معدنية دقيقة بالأسود والذهبي تمثل أتمتة عمليات الشركات ونمو الأعمال',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['automation', 'operations', 'crm', 'إنتاجية', 'خدمة العملاء', 'الشركات', 'عمرو هلال'],
  },
  {
    id: 'digital-marketing-secrets',
    code: '05',
    title: 'Digital Marketing & Content Creation Secrets',
    category: 'التسويق والمبيعات',
    instructor: 'أحمد عبد العزيز',
    duration: '16 ساعة',
    price: '150$',
    description:
      'التسويق الرقمي والحملات واستراتيجيات النمو والمحتوى البيعي.',
    summary:
      'التسويق الرقمي والحملات واستراتيجيات النمو والمحتوى البيعي.',
    highlights: [
      'أسس التسويق الرقمي وإدارة الحملات',
      'بناء استراتيجيات النمو',
      'صياغة المحتوى البيعي الفعّال',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 5,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_marketing_secrets_1796666359073.jpg',
    coverImageUrl: '/src/assets/images/cover_marketing_secrets_1796666359073.jpg',
    coverAlt: 'كتل هندسية متصاعدة من الأوبسيديان والذهب تمثل استراتيجيات النمو والتسويق الرقمي',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['marketing', 'campaigns', 'growth', 'حملات', 'تسويق رقمي', 'محتوى بيعي', 'أحمد عبد العزيز'],
  },
  {
    id: 'world-class-sales',
    code: '06',
    title: 'World Class Sales',
    category: 'التسويق والمبيعات',
    instructor: 'Daniel G',
    duration: '7 ساعات',
    price: '300$',
    badge: 'نخبة المبيعات',
    description:
      'فنون الإقناع وإغلاق الصفقات والتعامل مع اعتراضات العملاء.',
    summary:
      'فنون الإقناع وإغلاق الصفقات والتعامل مع اعتراضات العملاء.',
    highlights: [
      'فنون الإقناع وبناء الثقة في المبيعات',
      'استراتيجيات إغلاق الصفقات',
      'التعامل الاحترافي مع اعتراضات العملاء',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 6,
    visualKind: 'photo',
    coverImage: '/src/assets/images/cover_world_class_sales_1796666364713.jpg',
    coverImageUrl: '/src/assets/images/cover_world_class_sales_1796666364713.jpg',
    coverAlt: 'قطع شطرنج نحتية على رخام أسود وذهبي تمثل فنون الإقناع وإغلاق الصفقات',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['sales', 'closing', 'persuasion', 'إقناع', 'صفقات', 'اعتراضات', 'daniel g'],
  },
  {
    id: 'content-zero-to-hero',
    code: '07',
    title: 'Content Creation – From Zero to Hero',
    category: 'صناعة المحتوى',
    instructor: 'أحمد علاء',
    duration: '25 ساعة',
    price: 'تواصل للتفاصيل',
    description:
      'صناعة المحتوى من الفكرة والتصوير والمونتاج إلى بناء جمهور.',
    summary:
      'صناعة المحتوى من الفكرة والتصوير والمونتاج إلى بناء جمهور.',
    highlights: [
      'تطوير الفكرة والتخطيط للمحتوى',
      'مهارات التصوير والمونتاج العملي',
      'التدرج المنهجي نحو بناء جمهور متفاعل',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 7,
    visualKind: 'artwork-cinema',
    coverImageUrl: '',
    coverAlt: 'تصميم تحريري بصري يمثل مراحل صناعة المحتوى من الفكرة والتصوير والمونتاج إلى بناء الجمهور',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['filming', 'editing', 'audience', 'تصوير', 'مونتاج', 'جمهور', 'أحمد علاء'],
  },
  {
    id: 'english-beginners',
    code: '08',
    title: 'English Language for Beginners',
    category: 'اللغات',
    instructor: 'أميرة البيار',
    duration: '21 ساعة',
    price: '75$',
    description:
      'تأسيس عملي في اللغة الإنجليزية للعمل والمقابلات والحياة اليومية.',
    summary:
      'تأسيس عملي في اللغة الإنجليزية للعمل والمقابلات والحياة اليومية.',
    highlights: [
      'تأسيس عملي منظم للمبتدئين',
      'تطوير اللغة لسياقات العمل والمقابلات',
      'تطبيقات التواصل اليومي عبر 21 ساعة',
    ],
    featured: false,
    isFeatured: false,
    isPublished: true,
    sortOrder: 8,
    visualKind: 'artwork-language',
    coverImageUrl: '',
    coverAlt: 'تكوين تحريري هندسي بالذهب والأوبسيديان يمثل التأسيس العملي في اللغة الإنجليزية',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    searchKeywords: ['english', 'language', 'interviews', 'إنجليزية', 'مقابلات', 'تأسيس', 'أميرة البيار'],
  },
];

export const LEARNING_PATHS: LearningPathTrack[] = [
  {
    category: 'الذكاء الاصطناعي',
    editorialTitle: 'مسار الذكاء الاصطناعي والأتمتة وبناء المشاريع',
    summary:
      'يركز هذا المسار على الانتقال من الفكرة إلى التطبيق العملي عبر بناء AI Agents، أتمتة عمليات الشركات بدون برمجة، وتطوير متاجر وتطبيقات ويب مدعومة بالذكاء الاصطناعي.',
    focusPoints: [
      'بناء AI Agents والأتمتة العملية باستخدام أدوات مثل Make و n8n',
      'أتمتة عمليات الشركات والمبيعات وخدمة العملاء لرفع الإنتاجية',
      'تطوير متاجر إلكترونية وتطبيقات ويب وربطها بأنظمة ذكية',
    ],
    courseIds: ['ai-diploma', 'ai-automation-growth', 'ai-in-business'],
  },
  {
    category: 'صناعة المحتوى',
    editorialTitle: 'مسار صناعة المحتوى والإنتاج البصري',
    summary:
      'يجمع بين التأسيس الكامل في صناعة المحتوى من الفكرة والتصوير والمونتاج، وبين توظيف أدوات الذكاء الاصطناعي لإنتاج الإعلانات والمرئيات الاحترافية.',
    focusPoints: [
      'إنتاج الإعلانات والمحتوى البصري باستخدام أدوات الذكاء الاصطناعي',
      'التدرج العملي من الفكرة والتصوير والمونتاج حتى بناء الجمهور',
      'اختيار المرونة بين برنامج مكثف للمرئيات أو تأسيس ممتد وشامل',
    ],
    courseIds: ['content-zero-to-hero', 'ai-content-guide'],
  },
  {
    category: 'التسويق والمبيعات',
    editorialTitle: 'مسار التسويق الرقمي ونخبة المبيعات',
    summary:
      'يستهدف بناء القدرة على تصميم الحملات الرقمية والمحتوى البيعي، بالتكامل مع مهارات الإقناع وإغلاق الصفقات والتعامل الاحترافي مع اعتراضات العملاء.',
    focusPoints: [
      'إدارة الحملات الرقمية وبناء استراتيجيات النمو والمحتوى البيعي',
      'إتقان فنون الإقناع وإغلاق الصفقات بوضوح وثقة',
      'التعامل المنهجي مع اعتراضات العملاء أثناء التفاوض',
    ],
    courseIds: ['digital-marketing-secrets', 'world-class-sales'],
  },
  {
    category: 'اللغات',
    editorialTitle: 'مسار التأسيس العملي في اللغة الإنجليزية',
    summary:
      'يركز على بناء أساس لغوي عملي يخدم التواصل المهني اليومي، الاستعداد للمقابلات، والتفاعل السلس في بيئة العمل والحياة اليومية.',
    focusPoints: [
      'تأسيس منظم وواضح للمبتدئين يراعي التطبيق الفعلي',
      'استخدام اللغة في سياقات العمل والمقابلات المهنية',
      'تطوير الثقة في التواصل اليومي عبر 21 ساعة تدريبية',
    ],
    courseIds: ['english-beginners'],
  },
];

export const WHY_PILLARS: WhyPillar[] = [
  {
    number: '01',
    title: 'انتقاء مبني على التطبيق الفعلي',
    description:
      'كل برنامج مدرج في المنصة يتمحور حول مهارة قابلة للممارسة المباشرة—من بناء أنظمة الأتمتة ووكلاء الذكاء الاصطناعي إلى صناعة المحتوى، الحملات التسويقية، وإغلاق الصفقات.',
  },
  {
    number: '02',
    title: 'تغطية لأكثر المجالات حضوراً في السوق',
    description:
      'تجمع المنصة أربعة مسارات متكاملة: الذكاء الاصطناعي، صناعة المحتوى، التسويق والمبيعات، واللغة الإنجليزية، بحيث يجد المتعلم ما يرتبط بطبيعة عمله وطموحه المهني.',
  },
  {
    number: '03',
    title: 'تخصص واضح لكل برنامج ومدرب',
    description:
      'تُقدَّم البرامج عبر مدربين متخصصين في مجالاتهم وبمدد واضحة تبدأ من دورات مركزة قصيرة حتى دبلومات تطبيقية متكاملة، مما يسهل اختيار العمق الزمني المناسب.',
  },
  {
    number: '04',
    title: 'وضوح في التفاصيل قبل اتخاذ القرار',
    description:
      'تُعرض معلومات كل برنامج—المدرب، المدة، السعر، والوصف العملي—بشفافية مباشرة، مع إتاحة الاستفسار المسبق لاختيار المسار الملائم دون وعود مبالغ فيها.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'certificates',
    question: 'هل تتوفر شهادات عند إتمام البرامج التدريبية؟',
    answer:
      'تختلف سياسة الشهادات وتوفرها من برنامج لآخر بحسب الجهة أو المدرب المقدم للبرنامج. قبل إتمام التسجيل، يمكنك الاستفسار مباشرة عن تفاصيل الشهادة الخاصة بالبرنامج الذي تختاره للتأكد مما يتضمنه بدقة.',
  },
  {
    id: 'format',
    question: 'ما هي طبيعة التعلم وكيف تُقدَّم البرامج؟',
    answer:
      'تركز جميع البرامج على الجانب العملي التطبيقي في مجالاتها، وتتنوع بين برامج مركزة بعدد ساعات محدد ودبلومات تطبيقية متكاملة. يمكن التأكد من آلية الوصول والمواعيد أو نظام المتابعة لكل برنامج عند التواصل قبل التسجيل.',
  },
  {
    id: 'beginners',
    question: 'هل البرامج مناسبة للمبتدئين بدون خبرة سابقة؟',
    answer:
      'نعم، تتضمن المنصة برامج مصممة خصيصاً للتأسيس والانطلاق من البداية، مثل التأسيس في اللغة الإنجليزية، وصناعة المحتوى من الصفر، وبناء الأتمتة ووكلاء الذكاء الاصطناعي بدون برمجة. يمكنك استخدام دليل المسار التعليمي في الصفحة لاختيار نقطة البداية المناسبة لك.',
  },
  {
    id: 'registration',
    question: 'كيف يمكنني التسجيل أو الاستفسار عن برنامج معين؟',
    answer:
      'يمكنك فتح بطاقة أي برنامج لمراجعة تفاصيله والضغط على خيار التسجيل أو الاستفسار عبر واتساب. يتم تجهيز روابط التسجيل المباشرة ورقم التواصل الرسمي ليتم تفعيلها عبر إعدادات المنصة، كما يمكنك التواصل في أي وقت عبر حسابات إنستغرام الرسمية @ahmed1ll7 و @arven.l.',
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  whyKicker: 'فلسفة اختيار البرامج',
  whyHeadline: 'لماذا هذه البرامج تحديداً؟',
  whyDescription:
    'بدلاً من تشتيت المتعلم وسط عشرات الدورات المتشابهة، تجمع منصة أحمد الشاعر | ARVEN برامج منتقاة تركز على التطبيق المباشر وتطوير مهارات عملية واضحة في مجالات مطلوبة فعلياً.',
  whyNote:
    'التعلم الحقيقي يعتمد على جودة الاختيار والالتزام بالتطبيق العملي؛ لذلك نعرض تفاصيل كل برنامج بوضوح لمساعدتك على اختيار المسار الأنسب لمرحلتك الحالية.',
  whyPillars: WHY_PILLARS,
  learningPathKicker: 'دليل المسار التعليمي التفاعلي',
  learningPathHeadline: 'اختر مجال اهتمامك لاستعراض المسار المناسب',
  learningPathDescription:
    'حدّد المجال الذي ترغب بالتركيز عليه حالياً لتتعرف على البرامج المرتبطة به وتقارن بين مدتها وتفاصيلها.',
  learningPaths: LEARNING_PATHS,
  faqKicker: 'إجابات واضحة ومباشرة',
  faqHeadline: 'الأسئلة الشائعة',
  faqDescription:
    'أهم الاستفسارات حول الشهادات، طبيعة التعلم، مناسبة البرامج للمبتدئين، وآلية التسجيل.',
  faqItems: FAQ_ITEMS,
};
