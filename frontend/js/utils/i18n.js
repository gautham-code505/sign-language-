// Simple i18n implementation for English, Tamil, and Hindi
const dictionary = {
    'en': {
        'Home': 'Home',
        'Translator': 'Translator',
        'Gesture Studio': 'Gesture Studio',
        'Emergency': 'Emergency',
        'Dashboard': 'Dashboard',
        'Settings': 'Settings',
        'Need Doctor': 'Need Doctor',
        'Need Ambulance': 'Need Ambulance',
        'Chest Pain': 'Chest Pain',
        'Help': 'Help',
        'General emergency alert': 'General emergency alert',
        'Request immediate assistance': 'Request immediate assistance',
        'Live Detection': 'Live Detection',
        'Hello': 'Hello',
        'Thank You': 'Thank You',
        'Yes': 'Yes',
        'No': 'No',
        'I Love You': 'I Love You',
        'Please': 'Please',
        'Sorry': 'Sorry',
        'Stop': 'Stop',
        'OK': 'OK',
    },
    'ta': {
        'Home': 'முகப்பு',
        'Translator': 'மொழிபெயர்ப்பாளர்',
        'Gesture Studio': 'சைகை ஸ்டுடியோ',
        'Emergency': 'அவசரம்',
        'Dashboard': 'கட்டுப்பாட்டு அறை',
        'Settings': 'அமைப்புகள்',
        'Need Doctor': 'மருத்துவர் தேவை',
        'Need Ambulance': 'ஆம்புலன்ஸ் தேவை',
        'Chest Pain': 'நெஞ்சு வலி',
        'Help': 'உதவி',
        'General emergency alert': 'பொதுவான அவசர எச்சரிக்கை',
        'Request immediate assistance': 'உடனடி உதவி தேவை',
        'Live Detection': 'நேரடி கண்டறிதல்',
        'Hello': 'வணக்கம்',
        'Thank You': 'நன்றி',
        'Yes': 'ஆம்',
        'No': 'இல்லை',
        'I Love You': 'நான் உன்னை நேசிக்கிறேன்',
        'Please': 'தயவுசெய்து',
        'Sorry': 'மன்னிக்கவும்',
        'Stop': 'நிறுத்து',
        'OK': 'சரி',
    },
    'hi': {
        'Home': 'होम',
        'Translator': 'अनुवादक',
        'Gesture Studio': 'जेस्चर स्टूडियो',
        'Emergency': 'आपातकाल',
        'Dashboard': 'डैशबोर्ड',
        'Settings': 'सेटिंग्स',
        'Need Doctor': 'डॉक्टर की जरूरत है',
        'Need Ambulance': 'एम्बुलेंस की जरूरत है',
        'Chest Pain': 'सीने में दर्द',
        'Help': 'मदद',
        'General emergency alert': 'सामान्य आपातकालीन चेतावनी',
        'Request immediate assistance': 'तत्काल सहायता का अनुरोध करें',
        'Live Detection': 'लाइव डिटेक्शन',
        'Hello': 'नमस्ते',
        'Thank You': 'धन्यवाद',
        'Yes': 'हाँ',
        'No': 'नहीं',
        'I Love You': 'मैं तुमसे प्यार करता हूँ',
        'Please': 'कृपया',
        'Sorry': 'माफ़ करें',
        'Stop': 'रुकें',
        'OK': 'ठीक है',
    }
};

let currentLanguage = 'en';

export function setLanguage(langCode) {
    if (dictionary[langCode]) {
        currentLanguage = langCode;
        localStorage.setItem('signalbridge_language', langCode);
    }
}

export function getLanguage() {
    return currentLanguage;
}

export function t(key) {
    if (!dictionary[currentLanguage]) return key;
    return dictionary[currentLanguage][key] || key;
}

// Init language
const savedLang = localStorage.getItem('signalbridge_language');
if (savedLang) {
    setLanguage(savedLang);
}
