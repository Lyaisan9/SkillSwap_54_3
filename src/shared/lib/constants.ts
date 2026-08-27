export const ROUTES = {
  HOME: '/',
  SKILL: '/skill/:id',
  PROFILE: '/profile',
  FAVORITES: '/favorites',
  CREATE: '/create',
  LOGIN: '/login',

  REGISTER: '/register/step1',
  REGISTER_STEP_1: '/register/step1',
  REGISTER_STEP_2: '/register/step2',
  REGISTER_STEP_3: '/register/step3',
} as const

export const SKILL_CATEGORIES = [
  'Программирование',
  'Дизайн',
  'Языки',
  'Музыка',
  'Спорт',
  'Кулинария',
  'Фото и видео',
  'Бизнес',
  'Другое',
] as const

export const LOCAL_STORAGE_KEYS = {
  AUTH_USER: 'skillswap_auth_user',
  FAVORITES: 'skillswap_favorites',
  REQUESTS: 'skillswap_requests',
  THEME: 'skillswap_theme',
  REGISTRATION_DATA: 'skillswap_registration_data',
  CREATED_SKILLS: 'skillswap_created_skills',
} as const

export const SKILL_TITLE_MIN_LENGTH = 3
export const SKILL_TITLE_MAX_LENGTH = 50
export const SKILL_DESCRIPTION_MAX_LENGTH = 500
export const SKILL_MAX_TAGS = 5
export const SKILL_IMAGE_MAX_SIZE_BYTES = 2 * 1024 * 1024
export const SKILL_IMAGE_ALLOWED_TYPES = ['image/jpeg', 'image/png'] as const

export const MOCK_CITIES = [
  { id: '1', name: 'Москва' },
  { id: '2', name: 'Санкт-Петербург' },
  { id: '3', name: 'Казань' },
  { id: '4', name: 'Новосибирск' },
  { id: '5', name: 'Екатеринбург' },
  { id: '6', name: 'Самара' },
  { id: '7', name: 'Омск' },
  { id: '8', name: 'Ростов-на-Дону' },
  { id: '9', name: 'Уфа' },
  { id: '10', name: 'Красноярск' },
  { id: '11', name: 'Воронеж' },
  { id: '12', name: 'Пермь' },
  { id: '13', name: 'Волгоград' },
  { id: '14', name: 'Краснодар' },
  { id: '15', name: 'Нижний Новгород' },
  { id: '16', name: 'Челябинск' },
] as const