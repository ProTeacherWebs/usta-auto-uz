export type ServiceCategory =
  | "ТО"
  | "Диагностика"
  | "Ходовая"
  | "Двигатель"
  | "Шиномонтаж";

export interface ServiceItem {
  id: number;
  title: string;
  category: ServiceCategory | string;
  description: string;
  priceUzs: number;
  duration: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SiteSettingsMap {
  brand_name: string;
  hero_title: string;
  hero_subtitle: string;
  address: string;
  landmark: string;
  phone_primary: string;
  phone_secondary: string;
  work_hours: string;
  workshop_title: string;
  workshop_description: string;
  telegram_handle: string;
}

export interface FaqSeedItem {
  question: string;
  answer: string;
  source: "admin" | "ai";
}

export const SERVICE_CATEGORIES: Array<"Все" | ServiceCategory> = [
  "Все",
  "ТО",
  "Диагностика",
  "Ходовая",
  "Двигатель",
  "Шиномонтаж",
];

export const DEFAULT_SETTINGS: SiteSettingsMap = {
  brand_name: "USTA AUTO",
  hero_title: "Честный сервис и точная смета в сумах до начала работ",
  hero_subtitle:
    "Обслуживаем Chevrolet, Kia, Hyundai, BYD и Toyota в Ташкенте. Сначала осматриваем автомобиль на подъёмнике и фиксируем цену в заказ-наряде, затем приступаем к ремонту.",
  address: "г. Ташкент, Мирзо-Улугбекский район, ул. Темура Малика, 146",
  landmark: "Ориентир: перекрёсток массива Карасу-1",
  phone_primary: "+998 71 200 45 67",
  phone_secondary: "+998 90 123 45 67",
  work_hours: "Пн–Сб: 09:00 – 20:00, Вс: 10:00 – 17:00",
  workshop_title: "Четыре подъёмника и дилерские сканеры в одном цеху",
  workshop_description:
    "Работаем без навязывания лишних замен. Старые запчасти возвращаем в багажник по первому требованию, на выполненные работы даём гарантийный талон на 6 месяцев.",
  telegram_handle: "@usta_auto_tashkent_bot",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Замена моторного масла и фильтра",
    category: "ТО",
    description:
      "Слив отработки, замена масляного фильтра, проверка уровня технических жидкостей и сброс сервисного интервала.",
    priceUzs: 280000,
    duration: "40 мин",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 2,
    title: "Компьютерная диагностика OBD-II",
    category: "Диагностика",
    description:
      "Чтение ошибок всех электронных блоков, проверка коррекций топлива и работы датчиков дилерским сканером.",
    priceUzs: 180000,
    duration: "30 мин",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 3,
    title: "Диагностика и ремонт ходовой части",
    category: "Ходовая",
    description:
      "Проверка шаровых, сайлентблоков, амортизаторов и рулевых тяг на подъёмнике с составлением ведомости.",
    priceUzs: 350000,
    duration: "1.5 часа",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 4,
    title: "Замена передних или задних тормозных колодок",
    category: "Ходовая",
    description:
      "Замена колодок на одной оси, очистка и смазка направляющих суппорта, проверка состояния тормозных дисков.",
    priceUzs: 240000,
    duration: "50 мин",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 5,
    title: "Развал-схождение на 3D-стенде",
    category: "Ходовая",
    description:
      "Регулировка углов установки колёс передней и задней оси с распечаткой геометрии до и после.",
    priceUzs: 220000,
    duration: "45 мин",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: 6,
    title: "Обслуживание и заправка автокондиционера",
    category: "ТО",
    description:
      "Вакуумирование системы, проверка герметичности, дозаправка хладагентом R134a и компрессорным маслом.",
    priceUzs: 320000,
    duration: "1 час",
    sortOrder: 6,
    isActive: true,
  },
  {
    id: 7,
    title: "Замена комплекта ремня ГРМ",
    category: "Двигатель",
    description:
      "Замена приводного ремня, роликов и помпы по меткам производителя с контролем натяжения.",
    priceUzs: 950000,
    duration: "3.5 часа",
    sortOrder: 7,
    isActive: true,
  },
  {
    id: 8,
    title: "Шиномонтаж и балансировка 4 колёс (R15–R18)",
    category: "Шиномонтаж",
    description:
      "Снятие, перебортовка, электронная балансировка грузиками и проверка давления в шинах.",
    priceUzs: 200000,
    duration: "45 мин",
    sortOrder: 8,
    isActive: true,
  },
];

export const DEFAULT_FAQ: FaqSeedItem[] = [
  {
    question: "Сколько стоит замена масла?",
    answer:
      "Работа по замене моторного масла и масляного фильтра стоит 280 000 сум и занимает около 40 минут. Если масло и фильтр наши, подберём комплект под ваш двигатель до начала работ.",
    source: "admin",
  },
  {
    question: "Где вы находитесь и какой график работы?",
    answer:
      "Наш автосервис USTA AUTO расположен в Ташкенте, Мирзо-Улугбекский район, ул. Темура Малика, 146 (ориентир: Карасу-1). Работаем Пн–Сб с 09:00 до 20:00 и в воскресенье с 10:00 до 17:00.",
    source: "admin",
  },
  {
    question: "Какие марки автомобилей вы обслуживаете?",
    answer:
      "Основная специализация — Chevrolet (Cobalt, Lacetti, Malibu, Tracker, Onix), Kia, Hyundai, BYD и Toyota. Для диагностики используем мультимарочные и дилерские сканеры.",
    source: "admin",
  },
  {
    question: "Сколько стоит компьютерная диагностика?",
    answer:
      "Компьютерная диагностика всех электронных блоков OBD-II стоит 180 000 сум и занимает около 30 минут. По итогам выдаём перечень ошибок и рекомендации мастера.",
    source: "admin",
  },
];
