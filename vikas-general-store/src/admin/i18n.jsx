import React, { createContext, useContext, useState } from 'react';

const LANG_KEY = 'vgs_admin_lang_v1';

export const LANGUAGES = [
  { code: 'en', label: 'EN', fullName: 'English' },
  { code: 'hi', label: 'हिन्दी', fullName: 'हिन्दी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', fullName: 'ਪੰਜਾਬੀ' },
];

export const TRANSLATIONS = {
  en: {
    adminTitle: 'Store Admin',
    shopOwnerPanel: 'Shop Owner Panel',
    logout: 'Logout',
    viewStore: 'View Store',

    // Auth
    loginHeading: 'Owner Login',
    loginSub: 'Sign in to manage products, offers and store settings',
    emailOrPhone: 'Phone number or Email',
    emailOrPhonePlaceholder: '9736013704 or admin@vikasstore.in',
    password: 'Password',
    passwordPlaceholder: 'Enter password',
    signIn: 'Sign In',
    invalidCreds: 'Wrong phone/email or password. Please try again.',
    demoHint: 'Demo login: 9736013704 (or admin@vikasstore.in) / vikas123',

    // Nav tabs
    navProducts: 'Products',
    navCategories: 'Categories',
    navBanners: 'Banners',
    navBulk: 'Bulk',
    navSettings: 'Settings',

    // Products list
    productsTitle: 'All Products',
    searchProducts: 'Search your items...',
    allCategories: 'All',
    addItem: 'Add Item',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    noItemsFound: 'No items found',
    tapToEdit: 'Tap any item to edit',
    deleteConfirmTitle: 'Delete this item?',
    deleteConfirmDesc: 'It will be removed from your store right away.',
    cancel: 'Cancel',
    delete: 'Delete',
    itemsCount: 'items',

    // Add / Edit Item
    addNewItem: 'Add New Item',
    editItem: 'Edit Item',
    back: 'Back',
    searchLibraryLabel: 'Search item name',
    searchLibraryPlaceholder: 'Type e.g. Amul Milk, Atta, Maggi, Surf...',
    libraryHint: 'Pick a suggestion to auto-fill details & photo, or add your own below.',
    libraryMatchBadge: 'Auto-fill',
    noMatchUpload: 'Not in list? Add photo & details below',
    itemPhoto: 'Item Photo',
    takePhoto: 'Camera',
    chooseGallery: 'Gallery',
    photoAutoNote: 'Auto-cropped to square & compressed',
    itemName: 'Item Name',
    itemNamePlaceholder: 'e.g. Aashirvaad Shudh Chakki Atta',
    category: 'Category',
    price: 'Selling Price (₹)',
    mrp: 'MRP (₹) — Optional',
    packSize: 'Pack Size',
    packSizePlaceholder: 'e.g. 500, 1, 5',
    unit: 'Unit',
    stockAvailable: 'Stock Available',
    stockYes: 'Yes, In Stock',
    stockNo: 'Out of Stock',
    stockQty: 'Quantity in stock (optional)',
    description: 'Description (Optional)',
    descriptionPlaceholder: 'Short note about brand, quality or pack...',
    save: 'Save Item',
    saveAndAddAnother: 'Save & Add Another',
    savedToast: 'Item saved! Live on store now.',
    requiredName: 'Please enter item name',
    requiredPrice: 'Please enter a valid price',

    // Categories
    categoriesTitle: 'Categories',
    categoriesSub: 'Add, rename, reorder or change icons',
    addCategory: 'Add Category',
    categoryName: 'Category Name',
    categoryPlaceholder: 'e.g. Baby Care, Pooja Items',
    chooseIcon: 'Choose Icon',
    rename: 'Rename',
    saveCategory: 'Save',
    deleteCatConfirm: 'Delete this category?',

    // Banners
    bannersTitle: 'Home Page Banners',
    bannersSub: 'Upload offer posters or turn banners on/off',
    addBanner: 'Add Offer Banner',
    uploadBannerPhoto: 'Upload Banner Image',
    bannerTitle: 'Offer Headline',
    bannerTitlePlaceholder: 'e.g. Sunday Mega Sale - 20% Off',
    bannerSubtitle: 'Short Subtitle (Optional)',
    bannerSubtitlePlaceholder: 'e.g. Fresh veggies & dal at best rates',
    bannerActive: 'Showing on Home',
    bannerHidden: 'Hidden',
    createBanner: 'Publish Banner',

    // Settings
    settingsTitle: 'Store Settings',
    storeStatus: 'Store Status',
    storeOpen: 'STORE IS OPEN',
    storeClosed: 'STORE IS CLOSED',
    storeOpenDesc: 'Customers can browse and send WhatsApp orders.',
    storeClosedDesc: 'Customer site shows a Closed banner and ordering is paused.',
    tapToClose: 'Tap to Close Store',
    tapToOpen: 'Tap to Open Store',
    storeName: 'Store Name',
    whatsappNumber: 'WhatsApp Number for Orders',
    phoneNumber: 'Phone Number (for calls)',
    address: 'Store Address',
    openingHours: 'Opening Hours',
    deliveryFee: 'Delivery Fee (₹)',
    freeDeliveryMin: 'Free Delivery Minimum (₹)',
    saveSettings: 'Save Settings',
    settingsSaved: 'Settings Saved!',
    testWhatsApp: 'Send Test WhatsApp',
    resetDefaults: 'Reset',

    // Bulk Upload
    bulkTitle: 'Bulk Upload',
    bulkSub: 'Add many items at once using a CSV or Excel file',
    downloadSample: 'Download Sample CSV',
    uploadFile: 'Choose CSV or Excel (.xlsx) File',
    uploadHint: 'Columns: name, category, price, mrp, unit, stock, description',
    previewTitle: 'Ready to Import',
    validRows: 'valid items',
    importNow: 'Import Items Now',
    importSuccess: 'Items added to your store!',
    clearFile: 'Clear',
    parseError: 'Could not read this file. Please use the sample CSV format.',
  },

  hi: {
    adminTitle: 'दुकान एडमिन',
    shopOwnerPanel: 'दुकानदार पैनल',
    logout: 'लॉगआउट',
    viewStore: 'दुकान देखें',

    // Auth
    loginHeading: 'दुकानदार लॉगिन',
    loginSub: 'सामान, ऑफर और दुकान की सेटिंग्स संभालने के लिए लॉगिन करें',
    emailOrPhone: 'फ़ोन नंबर या ईमेल',
    emailOrPhonePlaceholder: '9736013704 या admin@vikasstore.in',
    password: 'पासवर्ड',
    passwordPlaceholder: 'पासवर्ड डालें',
    signIn: 'लॉगिन करें',
    invalidCreds: 'फ़ोन/ईमेल या पासवर्ड गलत है। कृपया फिर से कोशिश करें।',
    demoHint: 'डेमो लॉगिन: 9736013704 (या admin@vikasstore.in) / vikas123',

    // Nav tabs
    navProducts: 'सामान',
    navCategories: 'कैटेगरी',
    navBanners: 'बैनर',
    navBulk: 'बल्क',
    navSettings: 'सेटिंग्स',

    // Products list
    productsTitle: 'सभी सामान',
    searchProducts: 'सामान खोजें...',
    allCategories: 'सभी',
    addItem: 'नया सामान जोड़ें',
    inStock: 'स्टॉक में',
    outOfStock: 'खत्म',
    noItemsFound: 'कोई सामान नहीं मिला',
    tapToEdit: 'बदलने के लिए सामान पर टैप करें',
    deleteConfirmTitle: 'यह सामान हटाएं?',
    deleteConfirmDesc: 'यह तुरंत आपकी दुकान की वेबसाइट से हट जाएगा।',
    cancel: 'रद्द करें',
    delete: 'हटाएं',
    itemsCount: 'सामान',

    // Add / Edit Item
    addNewItem: 'नया सामान जोड़ें',
    editItem: 'सामान बदलें',
    back: 'पीछे',
    searchLibraryLabel: 'सामान का नाम खोजें',
    searchLibraryPlaceholder: 'जैसे: Amul Milk, Atta, Maggi, Surf...',
    libraryHint: 'लिस्ट से चुनें तो फोटो और जानकारी अपने आप भर जाएगी।',
    libraryMatchBadge: 'ऑटो-फिल',
    noMatchUpload: 'लिस्ट में नहीं है? नीचे फोटो और नाम डालें',
    itemPhoto: 'सामान की फोटो',
    takePhoto: 'कैमरा',
    chooseGallery: 'गैलरी',
    photoAutoNote: 'फोटो अपने आप चौकोर और छोटी हो जाएगी',
    itemName: 'सामान का नाम',
    itemNamePlaceholder: 'जैसे: आशीर्वाद आटा',
    category: 'कैटेगरी',
    price: 'दाम (₹)',
    mrp: 'MRP (₹) — वैकल्पिक',
    packSize: 'पैक साइज़',
    packSizePlaceholder: 'जैसे: 500, 1, 5',
    unit: 'माप (यूनिट)',
    stockAvailable: 'स्टॉक उपलब्ध है?',
    stockYes: 'हाँ, स्टॉक में है',
    stockNo: 'स्टॉक खत्म है',
    stockQty: 'स्टॉक की संख्या (वैकल्पिक)',
    description: 'विवरण (वैकल्पिक)',
    descriptionPlaceholder: 'सामान के बारे में छोटी जानकारी...',
    save: 'सेव करें',
    saveAndAddAnother: 'सेव करें और नया जोड़ें',
    savedToast: 'सामान सेव हो गया! अब दुकान पर दिख रहा है।',
    requiredName: 'कृपया सामान का नाम लिखें',
    requiredPrice: 'कृपया सही दाम डालें',

    // Categories
    categoriesTitle: 'कैटेगरी',
    categoriesSub: 'कैटेगरी जोड़ें, नाम बदलें, क्रम बदलें या आइकन चुनें',
    addCategory: 'नई कैटेगरी जोड़ें',
    categoryName: 'कैटेगरी का नाम',
    categoryPlaceholder: 'जैसे: पूजा सामग्री, बेबी केयर',
    chooseIcon: 'आइकन चुनें',
    rename: 'बदलें',
    saveCategory: 'सेव करें',
    deleteCatConfirm: 'यह कैटेगरी हटाएं?',

    // Banners
    bannersTitle: 'होम पेज बैनर',
    bannersSub: 'ऑफर पोस्टर अपलोड करें या चालू/बंद करें',
    addBanner: 'नया ऑफर बैनर जोड़ें',
    uploadBannerPhoto: 'बैनर फोटो चुनें',
    bannerTitle: 'ऑफर की हेडिंग',
    bannerTitlePlaceholder: 'जैसे: संडे महा सेल - 20% छूट',
    bannerSubtitle: 'छोटी जानकारी (वैकल्पिक)',
    bannerSubtitlePlaceholder: 'जैसे: ताज़ी सब्ज़ियाँ और दाल सबसे सस्ते दाम पर',
    bannerActive: 'होम पेज पर चालू',
    bannerHidden: 'बंद है',
    createBanner: 'बैनर लगाएं',

    // Settings
    settingsTitle: 'दुकान की सेटिंग्स',
    storeStatus: 'दुकान की स्थिति',
    storeOpen: 'दुकान खुली है',
    storeClosed: 'दुकान बंद है',
    storeOpenDesc: 'ग्राहक सामान देख सकते हैं और व्हाट्सएप ऑर्डर भेज सकते हैं।',
    storeClosedDesc: 'वेबसाइट पर "दुकान बंद है" दिखेगा और ऑर्डर बंद रहेंगे।',
    tapToClose: 'दुकान बंद करें',
    tapToOpen: 'दुकान खोलें',
    storeName: 'दुकान का नाम',
    whatsappNumber: 'ऑर्डर के लिए व्हाट्सएप नंबर',
    phoneNumber: 'कॉल के लिए फ़ोन नंबर',
    address: 'दुकान का पता',
    openingHours: 'दुकान खुलने का समय',
    deliveryFee: 'डिलीवरी चार्ज (₹)',
    freeDeliveryMin: 'फ्री डिलीवरी न्यूनतम ऑर्डर (₹)',
    saveSettings: 'सेटिंग्स सेव करें',
    settingsSaved: 'सेटिंग्स सेव हो गईं!',
    testWhatsApp: 'टेस्ट व्हाट्सएप भेजें',
    resetDefaults: 'रीसेट',

    // Bulk Upload
    bulkTitle: 'एक साथ सामान जोड़ें',
    bulkSub: 'CSV या Excel फाइल से कई सामान एक बार में डालें',
    downloadSample: 'सैंपल CSV डाउनलोड करें',
    uploadFile: 'CSV या Excel (.xlsx) फाइल चुनें',
    uploadHint: 'कॉलम: name, category, price, mrp, unit, stock, description',
    previewTitle: 'इम्पोर्ट के लिए तैयार',
    validRows: 'सही सामान',
    importNow: 'अभी सभी जोड़ें',
    importSuccess: 'सभी सामान आपकी दुकान में जुड़ गए!',
    clearFile: 'हटाएं',
    parseError: 'फाइल पढ़ी नहीं जा सकी। कृपया सैंपल CSV फॉर्मेट का उपयोग करें।',
  },

  pa: {
    adminTitle: 'ਦੁਕਾਨ ਐਡਮਿਨ',
    shopOwnerPanel: 'ਦੁਕਾਨਦਾਰ ਪੈਨਲ',
    logout: 'ਲੌਗਆਉਟ',
    viewStore: 'ਦੁਕਾਨ ਵੇਖੋ',

    // Auth
    loginHeading: 'ਦੁਕਾਨਦਾਰ ਲੌਗਿਨ',
    loginSub: 'ਸਮਾਨ, ਆਫ਼ਰ ਅਤੇ ਦੁਕਾਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਸੰਭਾਲਣ ਲਈ ਲੌਗਿਨ ਕਰੋ',
    emailOrPhone: 'ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ',
    emailOrPhonePlaceholder: '9736013704 ਜਾਂ admin@vikasstore.in',
    password: 'ਪਾਸਵਰਡ',
    passwordPlaceholder: 'ਪਾਸਵਰਡ ਲਿਖੋ',
    signIn: 'ਲੌਗਿਨ ਕਰੋ',
    invalidCreds: 'ਫ਼ੋਨ/ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਗਲਤ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    demoHint: 'ਡੈਮੋ ਲੌਗਿਨ: 9736013704 (ਜਾਂ admin@vikasstore.in) / vikas123',

    // Nav tabs
    navProducts: 'ਸਮਾਨ',
    navCategories: 'ਕੈਟੇਗਰੀ',
    navBanners: 'ਬੈਨਰ',
    navBulk: 'ਬਲਕ',
    navSettings: 'ਸੈਟਿੰਗਾਂ',

    // Products list
    productsTitle: 'ਸਾਰਾ ਸਮਾਨ',
    searchProducts: 'ਸਮਾਨ ਲੱਭੋ...',
    allCategories: 'ਸਭ',
    addItem: 'ਨਵਾਂ ਸਮਾਨ ਜੋੜੋ',
    inStock: 'ਸਟਾਕ ਵਿੱਚ',
    outOfStock: 'ਖ਼ਤਮ',
    noItemsFound: 'ਕੋਈ ਸਮਾਨ ਨਹੀਂ ਮਿਲਿਆ',
    tapToEdit: 'ਬਦਲਣ ਲਈ ਸਮਾਨ ਤੇ ਟੈਪ ਕਰੋ',
    deleteConfirmTitle: 'ਇਹ ਸਮਾਨ ਹਟਾਉਣਾ ਹੈ?',
    deleteConfirmDesc: 'ਇਹ ਤੁਰੰਤ ਤੁਹਾਡੀ ਦੁਕਾਨ ਤੋਂ ਹਟ ਜਾਵੇਗਾ।',
    cancel: 'ਰੱਦ ਕਰੋ',
    delete: 'ਹਟਾਓ',
    itemsCount: 'ਚੀਜ਼ਾਂ',

    // Add / Edit Item
    addNewItem: 'ਨਵਾਂ ਸਮਾਨ ਜੋੜੋ',
    editItem: 'ਸਮਾਨ ਬਦਲੋ',
    back: 'ਪਿੱਛੇ',
    searchLibraryLabel: 'ਸਮਾਨ ਦਾ ਨਾਮ ਲੱਭੋ',
    searchLibraryPlaceholder: 'ਜਿਵੇਂ: Amul Milk, Atta, Maggi, Surf...',
    libraryHint: 'ਲਿਸਟ ਵਿੱਚੋਂ ਚੁਣੋ ਤਾਂ ਫੋਟੋ ਅਤੇ ਵੇਰਵਾ ਆਪਣੇ ਆਪ ਭਰ ਜਾਵੇਗਾ।',
    libraryMatchBadge: 'ਆਟੋ-ਭਰੋ',
    noMatchUpload: 'ਲਿਸਟ ਵਿੱਚ ਨਹੀਂ ਹੈ? ਹੇਠਾਂ ਫੋਟੋ ਅਤੇ ਨਾਮ ਲਿਖੋ',
    itemPhoto: 'ਸਮਾਨ ਦੀ ਫੋਟੋ',
    takePhoto: 'ਕੈਮਰਾ',
    chooseGallery: 'ਗੈਲਰੀ',
    photoAutoNote: 'ਫੋਟੋ ਆਪਣੇ ਆਪ ਚੌਰਸ ਅਤੇ ਛੋਟੀ ਹੋ ਜਾਵੇਗੀ',
    itemName: 'ਸਮਾਨ ਦਾ ਨਾਮ',
    itemNamePlaceholder: 'ਜਿਵੇਂ: ਆਸ਼ੀਰਵਾਦ ਆਟਾ',
    category: 'ਕੈਟੇਗਰੀ',
    price: 'ਕੀਮਤ (₹)',
    mrp: 'MRP (₹) — ਵਿਕਲਪਿਕ',
    packSize: 'ਪੈਕ ਸਾਈਜ਼',
    packSizePlaceholder: 'ਜਿਵੇਂ: 500, 1, 5',
    unit: 'ਯੂਨਿਟ',
    stockAvailable: 'ਸਟਾਕ ਮੌਜੂਦ ਹੈ?',
    stockYes: 'ਹਾਂ, ਸਟਾਕ ਵਿੱਚ ਹੈ',
    stockNo: 'ਸਟਾਕ ਖ਼ਤਮ ਹੈ',
    stockQty: 'ਸਟਾਕ ਦੀ ਗਿਣਤੀ (ਵਿਕਲਪਿਕ)',
    description: 'ਵੇਰਵਾ (ਵਿਕਲਪਿਕ)',
    descriptionPlaceholder: 'ਸਮਾਨ ਬਾਰੇ ਛੋਟੀ ਜਾਣਕਾਰੀ...',
    save: 'ਸੇਵ ਕਰੋ',
    saveAndAddAnother: 'ਸੇਵ ਕਰੋ ਤੇ ਹੋਰ ਜੋੜੋ',
    savedToast: 'ਸਮਾਨ ਸੇਵ ਹੋ ਗਿਆ! ਹੁਣ ਦੁਕਾਨ ਤੇ ਦਿਸ ਰਿਹਾ ਹੈ।',
    requiredName: 'ਕਿਰਪਾ ਕਰਕੇ ਸਮਾਨ ਦਾ ਨਾਮ ਲਿਖੋ',
    requiredPrice: 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਕੀਮਤ ਲਿਖੋ',

    // Categories
    categoriesTitle: 'ਕੈਟੇਗਰੀਆਂ',
    categoriesSub: 'ਕੈਟੇਗਰੀ ਜੋੜੋ, ਨਾਮ ਬਦਲੋ, ਕ੍ਰਮ ਬਦਲੋ ਜਾਂ ਆਈਕਨ ਚੁਣੋ',
    addCategory: 'ਨਵੀਂ ਕੈਟੇਗਰੀ ਜੋੜੋ',
    categoryName: 'ਕੈਟੇਗਰੀ ਦਾ ਨਾਮ',
    categoryPlaceholder: 'ਜਿਵੇਂ: ਪੂਜਾ ਸਮੱਗਰੀ, ਬੇਬੀ ਕੇਅਰ',
    chooseIcon: 'ਆਈਕਨ ਚੁਣੋ',
    rename: 'ਬਦਲੋ',
    saveCategory: 'ਸੇਵ ਕਰੋ',
    deleteCatConfirm: 'ਇਹ ਕੈਟੇਗਰੀ ਹਟਾਉਣੀ ਹੈ?',

    // Banners
    bannersTitle: 'ਹੋਮ ਪੇਜ ਬੈਨਰ',
    bannersSub: 'ਆਫ਼ਰ ਪੋਸਟਰ ਅਪਲੋਡ ਕਰੋ ਜਾਂ ਚਾਲੂ/ਬੰਦ ਕਰੋ',
    addBanner: 'ਨਵਾਂ ਆਫ਼ਰ ਬੈਨਰ ਜੋੜੋ',
    uploadBannerPhoto: 'ਬੈਨਰ ਫੋਟੋ ਚੁਣੋ',
    bannerTitle: 'ਆਫ਼ਰ ਦੀ ਹੈਡਿੰਗ',
    bannerTitlePlaceholder: 'ਜਿਵੇਂ: ਐਤਵਾਰ ਸੇਲ - 20% ਛੋਟ',
    bannerSubtitle: 'ਛੋਟਾ ਵੇਰਵਾ (ਵਿਕਲਪਿਕ)',
    bannerSubtitlePlaceholder: 'ਜਿਵੇਂ: ਤਾਜ਼ੀਆਂ ਸਬਜ਼ੀਆਂ ਤੇ ਦਾਲਾਂ ਸਭ ਤੋਂ ਵਧੀਆ ਰੇਟ ਤੇ',
    bannerActive: 'ਹੋਮ ਪੇਜ ਤੇ ਚਾਲੂ',
    bannerHidden: 'ਬੰਦ ਹੈ',
    createBanner: 'ਬੈਨਰ ਲਗਾਓ',

    // Settings
    settingsTitle: 'ਦੁਕਾਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ',
    storeStatus: 'ਦੁਕਾਨ ਦੀ ਸਥਿਤੀ',
    storeOpen: 'ਦੁਕਾਨ ਖੁੱਲ੍ਹੀ ਹੈ',
    storeClosed: 'ਦੁਕਾਨ ਬੰਦ ਹੈ',
    storeOpenDesc: 'ਗਾਹਕ ਸਮਾਨ ਵੇਖ ਸਕਦੇ ਹਨ ਅਤੇ ਵਟਸਐਪ ਆਰਡਰ ਭੇਜ ਸਕਦੇ ਹਨ।',
    storeClosedDesc: 'ਵੈੱਬਸਾਈਟ ਤੇ "ਦੁਕਾਨ ਬੰਦ ਹੈ" ਦਿਸੇਗਾ ਅਤੇ ਆਰਡਰ ਬੰਦ ਰਹਿਣਗੇ।',
    tapToClose: 'ਦੁਕਾਨ ਬੰਦ ਕਰੋ',
    tapToOpen: 'ਦੁਕਾਨ ਖੋਲ੍ਹੋ',
    storeName: 'ਦੁਕਾਨ ਦਾ ਨਾਮ',
    whatsappNumber: 'ਆਰਡਰ ਲਈ ਵਟਸਐਪ ਨੰਬਰ',
    phoneNumber: 'ਕਾਲ ਲਈ ਫ਼ੋਨ ਨੰਬਰ',
    address: 'ਦੁਕਾਨ ਦਾ ਪਤਾ',
    openingHours: 'ਦੁਕਾਨ ਖੁੱਲ੍ਹਣ ਦਾ ਸਮਾਂ',
    deliveryFee: 'ਡਿਲੀਵਰੀ ਫੀਸ (₹)',
    freeDeliveryMin: 'ਮੁਫ਼ਤ ਡਿਲੀਵਰੀ ਘੱਟੋ-ਘੱਟ ਆਰਡਰ (₹)',
    saveSettings: 'ਸੈਟਿੰਗਾਂ ਸੇਵ ਕਰੋ',
    settingsSaved: 'ਸੈਟਿੰਗਾਂ ਸੇਵ ਹੋ ਗਈਆਂ!',
    testWhatsApp: 'ਟੈਸਟ ਵਟਸਐਪ ਭੇਜੋ',
    resetDefaults: 'ਰੀਸੈੱਟ',

    // Bulk Upload
    bulkTitle: 'ਇੱਕਠਾ ਸਮਾਨ ਅਪਲੋਡ',
    bulkSub: 'CSV ਜਾਂ Excel ਫਾਈਲ ਨਾਲ ਕਈ ਚੀਜ਼ਾਂ ਇੱਕੋ ਵਾਰ ਜੋੜੋ',
    downloadSample: 'ਸੈਂਪਲ CSV ਡਾਊਨਲੋਡ ਕਰੋ',
    uploadFile: 'CSV ਜਾਂ Excel (.xlsx) ਫਾਈਲ ਚੁਣੋ',
    uploadHint: 'ਕਾਲਮ: name, category, price, mrp, unit, stock, description',
    previewTitle: 'ਇੰਪੋਰਟ ਲਈ ਤਿਆਰ',
    validRows: 'ਸਹੀ ਚੀਜ਼ਾਂ',
    importNow: 'ਹੁਣੇ ਸਭ ਜੋੜੋ',
    importSuccess: 'ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ ਤੁਹਾਡੀ ਦੁਕਾਨ ਵਿੱਚ ਜੁੜ ਗਈਆਂ!',
    clearFile: 'ਹਟਾਓ',
    parseError: 'ਇਹ ਫਾਈਲ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਸੈਂਪਲ CSV ਵਰਤੋ।',
  },
};

const AdminLangContext = createContext(null);

export function AdminLangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return TRANSLATIONS[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = (code) => {
    if (!TRANSLATIONS[code]) return;
    setLangState(code);
    try {
      localStorage.setItem(LANG_KEY, code);
    } catch {
      /* ignore */
    }
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <AdminLangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </AdminLangContext.Provider>
  );
}

export function useAdminLang() {
  const ctx = useContext(AdminLangContext);
  if (!ctx) throw new Error('useAdminLang must be used within AdminLangProvider');
  return ctx;
}
