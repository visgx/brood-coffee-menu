import type { AllergenId, CustomerReview, LocalizedText, ScheduleRow } from '@/types/menu';

export const CAFE_INFO = {
  name: {
    ar: 'قهوة بروود',
    en: 'Brewd',
  },
  brandLatin: 'Brewd',
  cateringMotto: {
    ar: 'بروود معك بكل مكان',
    en: 'Brewd With You Everywhere',
  },
  /** Exact quote from Brewd's framed botanical wall frame inside the cafe. */
  storyQuote: {
    ar: 'بدأنا بفكرة.. أن القهوة أكثر من مشروب، هي لغة صامتة يفهمها الجميع. وفي Brewd، ترجمنا هذه اللغة إلى نكهات، وروائح، ولحظات، تجعل من كل زيارة بداية جديدة.',
    en: 'We started with an idea — coffee is more than a drink; it is a silent language everyone understands. At Brewd, we translate that language into flavors, aromas, and moments that make every visit a new beginning.',
  },
  shortQuote: {
    ar: 'القهوة أكثر من مشروب.. هي لغة صامتة يفهمها الجميع.',
    en: 'Coffee is more than a drink — a silent language everyone understands.',
  },
  rating: '4.8',
  reviewCount: 509,
  priceRange: {
    ar: '٢٠–٤٠ ر.س',
    en: '20–40 SAR',
  },
  address: {
    ar: 'طريق الأمير سعد بن عبدالرحمن الأول، حي الفيحاء، الرياض 14243',
    en: 'Prince Saad Ibn Abdulrahman Al Awal Rd, Al Fayha, Riyadh 14243',
  },
  shortAddress: {
    ar: 'الفيحاء، الرياض',
    en: 'Al Fayha, Riyadh',
  },
  plusCode: 'MRV6+9M',
  phoneDisplay: '057 362 6850',
  phoneIntl: '966573626850',
  schedule: [
    {
      days: { ar: 'الأحد – الخميس', en: 'Sun – Thu' },
      hours: { ar: '٥:٣٠ ص – ١٢:٠٠ ص', en: '5:30 AM – 12:00 AM' },
      dayIndices: [0, 1, 2, 3, 4],
    },
    {
      days: { ar: 'الجمعة', en: 'Friday' },
      hours: { ar: '١٢:٣٠ م – ١٢:٠٠ ص', en: '12:30 PM – 12:00 AM' },
      dayIndices: [5],
    },
    {
      days: { ar: 'السبت', en: 'Saturday' },
      hours: { ar: '١:٠٠ م – ١٢:٠٠ ص', en: '1:00 PM – 12:00 AM' },
      dayIndices: [6],
    },
  ] as ScheduleRow[],
  mapsUrl:
    'https://www.google.com/maps/place/%D9%82%D9%87%D9%88%D8%A9+%D8%A8%D8%B1%D9%88%D9%88%D8%AF%E2%80%AD/@24.693435,46.8123543,19z/data=!3m1!4b1!4m6!3m5!1s0x3e2f07ec187614d7:0x5af465ad0d2ee9f1!8m2!3d24.693435!4d46.8117106!16s%2Fg%2F11xsp_dtwd',
  keetaUrl:
    'https://m.mykeeta.com/marketing/applaunch/index.html?openType=appLaunch&locale=ar&region=SA&bizline=3&qrcode_id=1sv9josd&url_id=1965256391979454495&utm_source=organic&utm_medium=others&utm_campaign=googlemap&lch=default~*googlemap~*SA~*1430395707&inner_url=sailorc%3A%2F%2Fkeeta.com%2Fmachpro%3Fmach_bundle_name%3Dmach_pro_sailor_c_shop%26shopId%3D1430395707&redirect=https%3A%2F%2Ffooddelivery.mykeeta.com%2Fmpweb%2Fshop_golden%3FuseShopPoi%3D1%26channel%3Dgooglemap%26shopId%3D1430395707%26cityId%3D1150000081%26lch%3Ddefault%7E*googlemap%7E*SA%7E*1430395707',
  keetaMeta: {
    ar: 'توصيل ٢٠–٤٠ د · استلام ٥–١٠ د',
    en: 'Delivery 20–40 min · Pickup 5–10 min',
  },
} as const;

export const REVIEW_HIGHLIGHTS: Array<{ ar: string; en: string; count: number }> = [
  { ar: 'حلى', en: 'Desserts', count: 25 },
  { ar: 'خيالي', en: 'Amazing', count: 23 },
  { ar: 'الإسبريسو', en: 'Espresso', count: 23 },
  { ar: 'الكركديه', en: 'Hibiscus', count: 19 },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'r1',
    author: 'Bchh Dygty',
    role: { ar: 'مراجعة على قوقل', en: 'Google Reviewer' },
    rating: 5,
    dateLabel: { ar: 'قبل أسبوعين', en: '2 weeks ago' },
    quote: {
      ar: 'كل شي خيال! جربت ألفريدو لذيذ بشكل، وماتيلدا كيك ١٠/١٠ طعم التشوكلت رائع، ولا يفوتكم الكلاودي كيك. الموظفين تعاملهم راقي والأسعار ممتازة.',
      en: 'Everything is incredible! The Freddo is delicious, Matilda cake is 10/10 rich chocolate, and do not miss the Cloudy Cake. Refined staff and great prices.',
    },
  },
  {
    id: 'r2',
    author: 'hassan almarer',
    role: { ar: 'مرشد محلي · 62 مراجعة', en: 'Local Guide · 62 reviews' },
    rating: 5,
    dateLabel: { ar: 'قبل أسبوعين', en: '2 weeks ago' },
    quote: {
      ar: 'قهوة لذيذة ومكان جميل، وبعد التعديل صار للمكان طابع أجمل وتفاصيل مميزة، والتايقر له حضوره الخاص ويكمل جمال التجربة.',
      en: 'Delicious coffee and a lovely space. After the redesign it has even more character and distinctive details, and the feline touch has its own presence completing the experience.',
    },
  },
  {
    id: 'r3',
    author: 'Bashayer Saud',
    role: { ar: 'مرشد محلي · 21 مراجعة', en: 'Local Guide · 21 reviews' },
    rating: 5,
    dateLabel: { ar: 'قبل 3 أشهر', en: '3 months ago' },
    quote: {
      ar: 'جربت الآيس ماتشا والآيس بروود بالإضافة إلى الترامنجو. جميع المشروبات لذيذة ومنعشة، والحلى مميز بطعم متوازن وغير مبالغ فيه.',
      en: 'Tried the Iced Matcha, Iced Brewd, and Tiramango. Every drink was refreshing and delicious, and the dessert had a remarkably balanced flavor.',
    },
  },
];

export const ALLERGEN_LABELS: Record<AllergenId, LocalizedText> = {
  dairy: { ar: 'الحليب ومشتقاته', en: 'Dairy' },
  gluten: { ar: 'القمح / الغلوتين', en: 'Gluten' },
  eggs: { ar: 'البيض', en: 'Eggs' },
  nuts: { ar: 'المكسرات', en: 'Nuts' },
  soy: { ar: 'الصويا', en: 'Soy' },
};
