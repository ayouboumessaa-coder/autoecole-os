export type Lang = 'ar' | 'fr'

export const LANGUAGES: Record<Lang, { label: string; dir: 'ltr' | 'rtl' }> = {
  ar: { label: 'العربية', dir: 'rtl' },
  fr: { label: 'Français', dir: 'ltr' },
}

export const DEFAULT_LANG: Lang = 'fr'

type TranslationRecord = Record<Lang, string>

interface Translations {
  [key: string]: TranslationRecord
}

const translations: Translations = {
  appName: {
    ar: 'درايفبولس',
    fr: 'DRIVEPULSE',
  },
  tagline: {
    ar: 'منصة الذكاء لتعليم القيادة',
    fr: 'L\'intelligence pour l\'auto-école',
  },
  language: {
    ar: 'اللغة',
    fr: 'Langue',
  },
  login: {
    ar: 'تسجيل الدخول',
    fr: 'Se connecter',
  },
  logout: {
    ar: 'تسجيل الخروج',
    fr: 'Déconnexion',
  },
  email: {
    ar: 'البريد الإلكتروني',
    fr: 'E-mail',
  },
  password: {
    ar: 'كلمة المرور',
    fr: 'Mot de passe',
  },
  forgotPassword: {
    ar: 'نسيت كلمة المرور؟',
    fr: 'Mot de passe oublié ?',
  },
  resetPassword: {
    ar: 'إعادة تعيين كلمة المرور',
    fr: 'Réinitialiser le mot de passe',
  },
  role: {
    ar: 'الدور',
    fr: 'Rôle',
  },
  school: {
    ar: 'المدرسة',
    fr: 'École',
  },
  schoolName: {
    ar: 'اسم المدرسة',
    fr: 'Nom de l\'école',
  },
  createSchool: {
    ar: 'إنشاء مدرسة',
    fr: 'Créer une école',
  },
  dashboard: {
    ar: 'لوحة القيادة',
    fr: 'Tableau de bord',
  },
  students: {
    ar: 'المتعلمون',
    fr: 'Élèves',
  },
  lessons: {
    ar: 'الحصص',
    fr: 'Leçons',
  },
  passport: {
    ar: 'الجواز الرقمي',
    fr: 'Passeport numérique',
  },
  analytics: {
    ar: 'التحليلات',
    fr: 'Analyses',
  },
  settings: {
    ar: 'الإعدادات',
    fr: 'Paramètres',
  },
  todayLessons: {
    ar: 'حصص اليوم',
    fr: 'Leçons du jour',
  },
  pendingAssessments: {
    ar: 'التقييمات المعلقة',
    fr: 'Évaluations en attente',
  },
  weakSkills: {
    ar: 'مهارات ضعيفة',
    fr: 'Compétences faibles',
  },
  upcomingGoals: {
    ar: 'أهداف قادمة',
    fr: 'Objectifs à venir',
  },
  createStudent: {
    ar: 'إضافة متعلّم',
    fr: 'Ajouter un élève',
  },
  assignInstructor: {
    ar: 'تعيين مدرب',
    fr: 'Assigner un moniteur',
  },
  createLesson: {
    ar: 'إنشاء حصة',
    fr: 'Créer une leçon',
  },
  evaluateSkills: {
    ar: 'تقييم المهارات',
    fr: 'Évaluer les compétences',
  },
  save: {
    ar: 'حفظ',
    fr: 'Enregistrer',
  },
  cancel: {
    ar: 'إلغاء',
    fr: 'Annuler',
  },
  delete: {
    ar: 'حذف',
    fr: 'Supprimer',
  },
  edit: {
    ar: 'تعديل',
    fr: 'Modifier',
  },
  name: {
    ar: 'الاسم',
    fr: 'Nom',
  },
  phone: {
    ar: 'الهاتف',
    fr: 'Téléphone',
  },
  dateOfBirth: {
    ar: 'تاريخ الميلاد',
    fr: 'Date de naissance',
  },
  licenseCategory: {
    ar: 'فئة الرخصة',
    fr: 'Catégorie de permis',
  },
  fileNumber: {
    ar: 'رقم الملف',
    fr: 'Numéro de dossier',
  },
  lessonDate: {
    ar: 'تاريخ الحصة',
    fr: 'Date de la leçon',
  },
  startTime: {
    ar: 'وقت البدء',
    fr: 'Heure de début',
  },
  duration: {
    ar: 'المدة (دقيقة)',
    fr: 'Durée (minutes)',
  },
  notes: {
    ar: 'ملاحظات',
    fr: 'Notes',
  },
  status: {
    ar: 'الحالة',
    fr: 'Statut',
  },
  planned: {
    ar: 'مجدولة',
    fr: 'Planifiée',
  },
  completed: {
    ar: 'مكتملة',
    fr: 'Terminée',
  },
  cancelled: {
    ar: 'ملغاة',
    fr: 'Annulée',
  },
  skill: {
    ar: 'المهارة',
    fr: 'Compétence',
  },
  score: {
    ar: 'التقييم',
    fr: 'Évaluation',
  },
  scale1to5: {
    ar: 'مقياس من 1 إلى 5',
    fr: 'Échelle de 1 à 5',
  },
  category: {
    ar: 'الفئة',
    fr: 'Catégorie',
  },
  description: {
    ar: 'الوصف',
    fr: 'Description',
  },
  observation: {
    ar: 'ملاحظة',
    fr: 'Observation',
  },
  instructor: {
    ar: 'المدرب',
    fr: 'Moniteur',
  },
  student: {
    ar: 'المتعلّم',
    fr: 'Élève',
  },
  progress: {
    ar: 'التقدم',
    fr: 'Progression',
  },
  strengths: {
    ar: 'نقاط القوة',
    fr: 'Points forts',
  },
  improvements: {
    ar: 'مهارات تحتاج تحسيناً',
    fr: 'Compétences à améliorer',
  },
  feedback: {
    ar: 'تعليقات المدرب',
    fr: 'Commentaires du moniteur',
  },
  upcomingObjectives: {
    ar: 'الأهداف القادمة',
    fr: 'Objectifs à venir',
  },
  schoolIndicators: {
    ar: 'مؤشرات المدرسة',
    fr: 'Indicateurs de l\'école',
  },
  noData: {
    ar: 'لا توجد بيانات',
    fr: 'Aucune donnée',
  },
  loading: {
    ar: 'جاري التحميل...',
    fr: 'Chargement...',
  },
  success: {
    ar: 'تم بنجاح',
    fr: 'Succès',
  },
  error: {
    ar: 'حدث خطأ',
    fr: 'Une erreur est survenue',
  },
  notOfficial: {
    ar: 'هذا تقرير تقدم تربوي وليس وثيقة رسمية.',
    fr: 'Ce rapport est un rapport de progression pédagogique, non un document officiel.',
  },
  educationalReport: {
    ar: 'تقرير تقدم تربوي',
    fr: 'Rapport de progression pédagogique',
  },
  studentReference: {
    ar: 'مرجع الطالب',
    fr: 'Référence élève',
  },
  evaluationDates: {
    ar: 'تاريخ التقييمات',
    fr: 'Dates d\'évaluation',
  },
  instructorComments: {
    ar: 'تعليقات المدرب',
    fr: 'Commentaires du moniteur',
  },
  syncStatus: {
    ar: 'حالة المزامنة',
    fr: 'État de synchronisation',
  },
  synced: {
    ar: 'مزامن',
    fr: 'Synchronisé',
  },
  pending: {
    ar: 'معلق',
    fr: 'En attente',
  },
  offline: {
    ar: 'غير متصل',
    fr: 'Hors ligne',
  },
  online: {
    ar: 'متصل',
    fr: 'En ligne',
  },
  archive: {
    ar: 'أرشفة',
    fr: 'Archiver',
  },
  active: {
    ar: 'فعال',
    fr: 'Actif',
  },
  archived: {
    ar: 'مؤرشف',
    fr: 'Archivé',
  },
  skillCatalog: {
    ar: 'كatalog المهارات',
    fr: 'Catalogue des compétences',
  },
  isActive: {
    ar: 'نشط',
    fr: 'Actif',
  },
  evaluationCriteria: {
    ar: 'معايير التقييم',
    fr: 'Critères d\'évaluation',
  },
  licenseCategories: {
    ar: 'فئات الرخصة',
    fr: 'Catégories de permis',
  },
}

export function t(key: string, lang: Lang): string {
  const record = translations[key]
  if (!record) return key
  return record[lang] ?? record[DEFAULT_LANG] ?? key
}

export function isRtl(lang: Lang): boolean {
  return LANGUAGES[lang].dir === 'rtl'
}

export const LANG_STORAGE_KEY = 'drivepulse-lang'

export function getSavedLang(): Lang {
  if (typeof window === 'undefined') return DEFAULT_LANG
  const saved = localStorage.getItem(LANG_STORAGE_KEY) as Lang | null
  return saved && (saved in LANGUAGES) ? saved : DEFAULT_LANG
}

