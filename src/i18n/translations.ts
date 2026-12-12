import type { LanguageCode, NavRoute } from '../types';

export interface UiStrings {
  brandSubtitle: string;
  prototypeMode: string;
  demoLabel: string;
  prototypeDesc: string;
  searchPlaceholder: string;
  greeting: string;
  demoDataLabel: string;
  nav: Record<NavRoute, string>;
  quickActions: {
    cropAdvisor: string;
    diseaseDetection: string;
    irrigationPlanner: string;
  };
  kpis: {
    totalFarmArea: string;
    currentCrop: string;
    cropHealth: string;
    waterReq: string;
    cultivationCost: string;
    expectedYield: string;
  };
  sections: {
    healthOverview: string;
    weeklyWeather: string;
    recentAiRecs: string;
    askAi: string;
    alertsNotifications: string;
    activityTimeline: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    brandSubtitle: 'AI for Bharat',
    prototypeMode: 'Prototype Mode',
    demoLabel: 'Demo',
    prototypeDesc: 'Illustrative Gujarat farm data for hackathon demonstration.',
    searchPlaceholder: 'Search crops, advisories, or mandis...',
    greeting: 'Good morning, Farmer!',
    demoDataLabel: 'Demo Data',
    nav: {
      dashboard: 'Dashboard',
      'my-farm': 'My Farm',
      'crop-advisor': 'Crop Advisor',
      'crop-health': 'Crop Health',
      irrigation: 'Irrigation Planner',
      finance: 'Farm Finance',
      market: 'Market Intelligence',
      'ai-manager': 'AI Farm Manager',
      settings: 'Settings',
    },
    quickActions: {
      cropAdvisor: 'Crop Advisor',
      diseaseDetection: 'Disease Detection',
      irrigationPlanner: 'Irrigation Planner',
    },
    kpis: {
      totalFarmArea: 'Total Farm Area',
      currentCrop: 'Current Crop',
      cropHealth: 'Crop Health Indicator',
      waterReq: 'Est. Water Requirement',
      cultivationCost: 'Est. Cultivation Cost',
      expectedYield: 'Expected Yield (Est.)',
    },
    sections: {
      healthOverview: 'Crop Health Overview (6-Week Trend)',
      weeklyWeather: 'Weekly Weather',
      recentAiRecs: 'Recent AI Recommendations',
      askAi: 'Ask AI',
      alertsNotifications: 'Alerts & Notifications',
      activityTimeline: 'Farm Activity Timeline',
    },
  },
  gu: {
    brandSubtitle: 'ભારત માટે એઆઈ',
    prototypeMode: 'પ્રોટોટાઇપ મોડ',
    demoLabel: 'ડેમો',
    prototypeDesc: 'પ્રદર્શન માટે ગુજરાત ખેતીનો નમૂનારૂપ ડેટા.',
    searchPlaceholder: 'પાક, સલાહ અથવા મંડી ભાવ શોધો...',
    greeting: 'સુપ્રભાત, ખેડૂત ભાઈ!',
    demoDataLabel: 'ડેમો ડેટા',
    nav: {
      dashboard: 'ડેશબોર્ડ',
      'my-farm': 'મારું ખેતર',
      'crop-advisor': 'પાક સલાહકાર',
      'crop-health': 'પાક આરોગ્ય',
      irrigation: 'સિંચાઈ આયોજન',
      finance: 'ખેતી હિસાબ',
      market: 'બજાર ભાવ',
      'ai-manager': 'AI ફાર્મ મેનેજર',
      settings: 'સેટિંગ્સ',
    },
    quickActions: {
      cropAdvisor: 'પાક સલાહકાર',
      diseaseDetection: 'રોગ તપાસ',
      irrigationPlanner: 'સિંચાઈ આયોજન',
    },
    kpis: {
      totalFarmArea: 'કુલ ખેતર વિસ્તાર',
      currentCrop: 'વર્તમાન પાક',
      cropHealth: 'પાક આરોગ્ય સ્કોર',
      waterReq: 'અંદાજિત પાણી જરૂરિયાત',
      cultivationCost: 'અંદાજિત ખેતી ખર્ચ',
      expectedYield: 'અપેક્ષિત ઉત્પાદન',
    },
    sections: {
      healthOverview: 'પાક આરોગ્ય ઝાંખી (૬-અઠવાડિયાનો ટ્રેન્ડ)',
      weeklyWeather: 'સાપ્તાહિક હવામાન',
      recentAiRecs: 'તાજેતરની AI સલાહ',
      askAi: 'AI ને પૂછો',
      alertsNotifications: 'ચેતવણીઓ અને સૂચનાઓ',
      activityTimeline: 'ખેતરની પ્રવૃત્તિઓ',
    },
  },
  hi: {
    brandSubtitle: 'भारत के लिए एआई',
    prototypeMode: 'प्रोटोटाइप मोड',
    demoLabel: 'डेमो',
    prototypeDesc: 'प्रदर्शन के लिए गुजरात खेत का उदाहरण डेटा।',
    searchPlaceholder: 'फसल, सलाह या मंडी भाव खोजें...',
    greeting: 'सुप्रभात, किसान भाई!',
    demoDataLabel: 'डेमो डेटा',
    nav: {
      dashboard: 'डैशबोर्ड',
      'my-farm': 'मेरा खेत',
      'crop-advisor': 'फसल सलाहकार',
      'crop-health': 'फसल स्वास्थ्य',
      irrigation: 'सिंचाई योजना',
      finance: 'खेती वित्त',
      market: 'मंडी भाव',
      'ai-manager': 'AI फार्म मैनेजर',
      settings: 'सेटिंग्स',
    },
    quickActions: {
      cropAdvisor: 'फसल सलाहकार',
      diseaseDetection: 'रोग पहचान',
      irrigationPlanner: 'सिंचाई योजना',
    },
    kpis: {
      totalFarmArea: 'कुल खेत क्षेत्र',
      currentCrop: 'वर्तमान फसल',
      cropHealth: 'फसल स्वास्थ्य सूचक',
      waterReq: 'अनुमानित पानी आवश्यकता',
      cultivationCost: 'अनुमानित खेती लागत',
      expectedYield: 'अपेक्षित उपज (अनुमान)',
    },
    sections: {
      healthOverview: 'फसल स्वास्थ्य अवलोकन (6-सप्ताह)',
      weeklyWeather: 'साप्ताहिक मौसम',
      recentAiRecs: 'हालिया AI सुझाव',
      askAi: 'AI से पूछें',
      alertsNotifications: 'अलर्ट और सूचनाएं',
      activityTimeline: 'खेत गतिविधि टाइमलाइन',
    },
  },
};
