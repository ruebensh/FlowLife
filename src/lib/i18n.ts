import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "dashboard": "Dashboard",
      "habits": "Habits",
      "routines": "Routines",
      "analytics": "Analytics",
      "ai_coach": "AI Coach",
      "gamification": "Achievements",
      "journal": "Journal",
      "prayer_times": "Namoz vaqtlari",
      "settings": "Settings",
      "welcome": "Welcome back, {{name}}!",
      "today": "Today",
      "streak": "Current Streak",
      "level": "Level",
      "logout": "Logout",
      "add_habit": "Add Habit",
      "create_routine": "Create Routine",
      "start": "Start",
      "complete": "Complete",
      "save": "Save",
      "cancel": "Cancel"
    }
  },
  uz: {
    translation: {
      "dashboard": "Asosiy",
      "habits": "Odatlar",
      "routines": "Tartiblar",
      "analytics": "Tahlil",
      "ai_coach": "AI Murabbiy",
      "gamification": "Yutuqlar",
      "journal": "Kundalik",
      "prayer_times": "Namoz vaqtlari",
      "settings": "Sozlamalar",
      "welcome": "Xush kelibsiz, {{name}}!",
      "today": "Bugun",
      "streak": "Davomiylik",
      "level": "Daraja",
      "logout": "Chiqish",
      "add_habit": "Odat qo'shish",
      "create_routine": "Tartib yaratish",
      "start": "Boshlash",
      "complete": "Tugatish",
      "save": "Saqlash",
      "cancel": "Bekor qilish"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
