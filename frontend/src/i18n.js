import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "Welcome": "Welcome",
      "WelcomeBack": "Welcome back, {{name}}!",
      "Login": "Login",
      "Dashboard": "Dashboard",
      "DashboardSub": "Here's what's happening on your skill exchange dashboard.",
      "SkillsOffered": "Skills Offered",
      "TotalExchanges": "Total Exchanges",
      "YourRating": "Your Rating",
      "PointsEarned": "Points Earned",
      "QuickActions": "Quick Actions",
      "PostSkill": "Post a New Skill",
      "FindPartners": "Find Partners",
      "ViewLeaderboard": "View Leaderboard",
      "TrendingSkills": "Trending Skills",
      "SearchUsers": "Search Users"
    }
  },
  hi: {
    translation: {
      "Welcome": "स्वागत है",
      "WelcomeBack": "वापसी पर स्वागत है, {{name}}!",
      "Login": "लॉग इन",
      "Dashboard": "डैशबोर्ड",
      "DashboardSub": "यहाँ आपके कौशल विनिमय डैशबोर्ड पर क्या हो रहा है।",
      "SkillsOffered": "पेश किए गए कौशल",
      "TotalExchanges": "कुल विनिमय",
      "YourRating": "आपकी रेटिंग",
      "PointsEarned": "अर्जित अंक",
      "QuickActions": "त्वरित क्रियाएं",
      "PostSkill": "नया कौशल पोस्ट करें",
      "FindPartners": "भागीदार खोजें",
      "ViewLeaderboard": "लीडरबोर्ड देखें",
      "TrendingSkills": "ट्रेंडिंग कौशल",
      "SearchUsers": "उपयोगकर्ता खोजें"
    }
  },
  te: {
    translation: {
      "Welcome": "స్వాగతం",
      "WelcomeBack": "తిరిగి స్వాగతం, {{name}}!",
      "Login": "ప్రవేశించండి",
      "Dashboard": "డాష్బోర్డ్",
      "DashboardSub": "మీ నైపుణ్య మార్పిడి డాష్బోర్డ్లో ఏమి జరుగుతుందో ఇక్కడ ఉంది.",
      "SkillsOffered": "అందించిన నైపుణ్యాలు",
      "TotalExchanges": "మొత్తం మార్పిడి",
      "YourRating": "మీ రేటింగ్",
      "PointsEarned": "పొందిన పాయింట్లు",
      "QuickActions": "త్వరిత చర్యలు",
      "PostSkill": "కొత్త నైపుణ్యాన్ని పోస్ట్ చేయండి",
      "FindPartners": "భాగస్వాములను కనుగొనండి",
      "ViewLeaderboard": "లీడర్ బోర్డ్ చూడండి",
      "TrendingSkills": "ట్రెండింగ్ నైపుణ్యాలు",
      "SearchUsers": "వినియోగదారులను శోధించండి"
    }
  },
  ta: {
    translation: {
      "Welcome": "வரவேற்பு",
      "WelcomeBack": "மீண்டும் வருக, {{name}}!",
      "Login": "உள்நுழைய",
      "Dashboard": "டாஷ்போர்டு",
      "DashboardSub": "உங்கள் திறன் பரிமாற்ற டாஷ்போர்டில் என்ன நடக்கிறது என்பது இங்கே.",
      "SkillsOffered": "வழங்கப்படும் திறன்கள்",
      "TotalExchanges": "மொத்த பரிமாற்றங்கள்",
      "YourRating": "உங்கள் மதிப்பீடு",
      "PointsEarned": "பெற்ற புள்ளிகள்",
      "QuickActions": "விரைவான செயல்கள்",
      "PostSkill": "புதிய திறனை பதிவு செய்யவும்",
      "FindPartners": "பங்குதாரர்களைக் கண்டறியவும்",
      "ViewLeaderboard": "லீடர்போர்டைக் காண்க",
      "TrendingSkills": "பிரபலமான திறன்கள்",
      "SearchUsers": "பயனர்களைத் தேடு"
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
