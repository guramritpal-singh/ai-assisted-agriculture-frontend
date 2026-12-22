'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

// English and Punjabi. The Punjabi is a first draft: have a native speaker check it before farmers see it.
const en = {
  appName: 'Khet Saathi',
  tagline: 'Crop calendar and advice',
  navToday: 'Today', navFields: 'Fields', navProfile: 'Profile', navGuide: 'Crop guide', navExpert: 'Expert', navPendingQueries: 'Pending queries', navAdmin: 'Admin', navUsers: 'Users', navOpenApp: 'Open the app',
  navFarmers: 'Farmers', navManageCrops: 'Update crop cycle', navKnowledgeBase: 'Knowledge base', knowledgeBaseIntro: 'Browse and search what the PAU booklets say.', navProducts: 'Products',
  manageCropsIntro: "Update a crop's stages and tasks. Press Update on a crop to get an editable copy of its live timeline, change it, then publish. Farmers who start the crop after that follow the new version.",
  productsIntro: 'Seeds, fertilisers and sprays you offer to farmers. Coming soon.', productsEmpty: 'You have not added any products yet.', comingSoon: 'Coming soon', addOffering: 'Add product',
  farmersTitle: 'Farmers', farmersIntro: 'Choose a farmer to see the stages of their crops.', searchFarmers: 'Search by name, father, village or username',
  noFarmers: 'No farmers yet.', noMatchingFarmers: 'No farmer matches your search.', noActiveCrops: 'No active crop', activeCrops: 'Active crops',
  backToFarmers: 'All farmers', farmerNoCrop: 'This farmer has no active crop.', stageUnknown: 'stage not set',
  signInTitle: 'Sign in', username: 'Username', password: 'Password', signIn: 'Sign in', signingIn: 'Signing in…', signOut: 'Sign out',
  wrongLogin: 'Wrong username or password.', loginFailed: 'Could not sign in. Please try again.', notForYou: 'This page is not available for your account.', goHome: 'Go to the crop guide',
  switchLanguage: 'ਪੰਜਾਬੀ',
  navHelp: 'Help', helpWhat: 'What does this mean?', helpMore: 'More in Help', helpMissing: 'No help for this yet.',
  helpSearch: 'Search the help, e.g. sowing date', helpContents: 'Contents', helpNoMatch: 'Nothing in the help matches that.',
  helpForFarmers: 'For farmers', helpForExperts: 'For experts', helpForAdmins: 'For admins',
  draftNotice: 'Crop dates are a draft and have not yet been checked by PAU. Follow PAU advice where it differs.',
  chatOpen: 'Ask', chatTitle: 'Ask Khet Saathi', chatClose: 'Close', chatNew: 'New chat', chatHistory: 'Earlier chats',
  chatBack: 'Back', chatPlaceholder: 'Ask about your crop: sowing, fertiliser, weeds, pests…', chatSend: 'Send',
  chatIntro: 'Ask a question about your crops. Answers come from PAU\'s Package of Practices, with the page they are on.',
  chatExamples: 'For example: Which herbicide for gulli danda in wheat? · How much urea for basmati?',
  chatSearching: 'Looking in the PAU booklets…', chatWriting: 'Writing the answer…',
  chatSources: 'From', chatPage: 'p. {page}', chatNoChats: 'No earlier chats.', chatDelete: 'Delete',
  chatDeleteConfirm: 'Delete this chat?', chatCheck: 'Answers are drawn from PAU booklets by AI. Check doses on the product label, and ask the Expert desk when unsure.',
  chatBusy: 'Many farmers are asking right now. Please try again in a minute.',
  chatDailyLimit: 'You have asked the most questions allowed today. Please ask again tomorrow.',
  chatNoProfile: 'Fill in your profile first, then ask.', chatUnavailable: 'The advice service is not available right now. Please try again later.',
  chatFailed: 'Could not write an answer. Please try again.', chatStopped: 'The connection was lost. Open the chat again to see the answer.',
  expertChatTitle: 'Ask PAU research assistant',
  expertChatIntro: 'Ask a technical question. Answers come from the PAU Package of Practices booklets, with citations to the passages used.',
  expertChatExample1: 'Which herbicides control Phalaris minor in wheat, with doses?', expertChatExample2: 'How should late blight in potato be managed?', expertChatExample3: 'What fertiliser schedule is recommended for basmati rice?', expertChatExample4: 'Which insecticides are recommended against whitefly in cotton?',
  expertChatPlaceholder: 'Ask about a crop, pest, disease or recommendation…',
  expertChatCheck: 'Answers are drawn from the PAU booklets in the knowledge base by AI. Check the cited passage before advising a farmer.',
  expertChatBusy: 'The assistant is busy right now. Please try again in a minute.',
  expertChatCrop: 'Crop', expertChatAnyCrop: 'Any crop',
  navAskAi: 'Ask AI', askChats: 'Chats', askToday: 'Today', askYesterday: 'Yesterday', askWeek: 'Previous 7 days', askOlder: 'Older', askSources: 'Sources ({n})', askStop: 'Stop', askStopped: 'Stopped. Open the chat again later to see the full answer.',
  loading: 'Loading…', offline: 'Cannot reach the server. Check your connection and try again.', retry: 'Try again',
  save: 'Save', saving: 'Saving…', saved: 'Saved', cancel: 'Cancel', optional: 'optional',
  todayTitle: 'What to do today', noCrops: 'No crops yet. Start one and the app will plan the season for you.',
  whichField: 'Which field', newFieldOption: '+ A new field', fieldNameHint: 'e.g. Canal field',
  dueNow: 'Due now', overdue: 'Overdue', comingUp: 'Coming up',
  nothingDue: 'Nothing due right now.', openCrop: 'Open crop',
  day: 'Day {n}', beforeSowing: 'Before sowing', afterHarvest: 'Past the last stage',
  harvestAround: 'Harvest around {date}',
  taskDone: 'Done', taskSkip: 'Skip', taskUndo: 'Undo', taskAddPhoto: 'Add photo',
  statusPending: 'To do', statusDone: 'Done', statusSkipped: 'Skipped', statusOverdue: 'Overdue',
  windowRange: '{from} – {to}', source: 'Source', photoGuide: 'How to take the photo',
  fieldsTitle: 'Your fields', addField: 'Add a field', fieldName: 'Field name', district: 'District',
  tehsil: 'Tehsil', pinCode: 'PIN code', fatherName: "Father's name", sonOf: 's/o', askAdminToChange: 'To change these, ask the administrator',
  village: 'Village', area: 'Area (acres)', soilType: 'Soil type', irrigation: 'Irrigation',
  noFields: 'No fields yet.', fieldNotFound: 'This field was not found.',
  cropsOnField: 'Crops on this field', noCyclesOnField: 'No crops recorded on this field yet.',
  startCrop: 'Start a crop', crop: 'Crop', variety: 'Variety', chooseVariety: 'Not sure / not listed',
  sowingDate: 'Sowing date', sowingMethod: 'Sowing method', seedRate: 'Seed rate (kg/acre)',
  transplantDate: 'Transplanting date', transplantDateHint: 'nursery work is planned before it',
  transplantMethod: 'Transplanting method', transplanted: 'Transplanted {date}', changeTransplant: 'Correct the transplanting date',
  previousCrop: 'Previous crop', residueHandling: 'Residue handling', sown: 'Sown {date}',
  statusActive: 'Growing', statusHarvested: 'Harvested',
  recordTitle: 'Record what you see', forTask: 'For task', noTask: 'General',
  note: 'Note', notePlaceholder: 'What do you see? e.g. yellow stripes on lower leaves',
  photo: 'Photo', askExpert: 'Ask an expert to look at this', sendRecord: 'Send',
  needPhotoOrNote: 'Add a photo or a note.',
  recordsTitle: 'Records', noRecords: 'No records yet.',
  waitingExpert: 'Waiting for an expert', expertSays: 'Expert: {label}', advice: 'Advice',
  noteSownAtStart: 'Recorded when this crop record was created.',
  notePastAtStart: 'Its time had already passed when this crop record was created.',
  product: 'Product', dose: 'Dose',
  didYouFollow: 'Did you follow this advice?', yes: 'Yes', no: 'No', notSure: 'Not sure',
  didItHelp: 'Did it help?', feedbackThanks: 'Thank you. Your answer helps other farmers.',
  tasksTitle: 'All tasks', earlierStages: 'Earlier stages ({n} tasks)', varietiesTitle: 'Varieties', productsTitle: 'Products', changeSowing: 'Correct the sowing date', changeSowingHelp: 'Open tasks move with it. Done tasks keep their dates.',
  harvestTitle: 'Harvest', harvestDate: 'Harvest date', yield: 'Yield (quintal/acre)',
  problems: 'Problems faced', problemsHelp: 'Separate with commas', inputCost: 'Input cost (₹)',
  salePrice: 'Sale price (₹/quintal)', notes: 'Notes', saveHarvest: 'Save harvest and close crop',
  followsEdition: 'Days from PAU Package of Practices: {season}.',
  guideTitle: 'Crop guide', guideIntro: 'Stages and work for {crop}, in days after sowing.',
  guideIntroTransplant: 'Stages and work for {crop}, in days after transplanting. Nursery work comes before day 0.',
  days: 'Days {from}–{to}', dayOffset: 'Day {n}', daysBefore: '{from}–{to} days before', dayBefore: '{n} days before',
  sownDay: 'Sown {from} to {to}: {day}',
  yourCropIsHere: 'Your crop is here', stageDone: 'Done', taskCount: '{n} tasks', taskCountOne: '1 task', cropsTitle: 'Crops', prevStage: 'Previous stage', nextStage: 'Next stage', backToMyStage: 'Back to my stage', yourCropOn: 'Your crop · {field}', stageOf: 'Stage {n} of {total}',
  atStageSince: 'Your crop on {field} has been at this stage since {date}.',
  reportStage: 'My crop has reached this stage', stageSince: '{stage} since {date}', stageNotReported: 'Stage not reported yet',
  profileTitle: 'Your profile', editProfile: 'Edit profile', farmerName: 'Your name', phone: 'Phone', language: 'Language',
  myCrops: 'Your crops', noProfile: 'Your farmer profile has not been set up yet. Please ask an administrator.',
  shareTip: 'Share a tip', shareTipHelp: 'An expert checks every tip before other farmers see it.',
  stage: 'Stage', tipSign: 'What you noticed', tipAdvice: 'What you do about it', tipSent: 'Thank you. Your tip is waiting for an expert.',
  expertTitle: 'Expert desk', tabQueue: 'Waiting', tabTips: 'Tips', tabAlerts: 'Alerts', tabCatalog: 'Varieties & products',
  queueEmpty: 'Nothing is waiting.', diagnosisLabel: 'What it is', comment: 'Comment for the farmer',
  adviceText: 'Advice', noProduct: 'No product', sourceRef: 'Source (e.g. PAU Package of Practices, page)',
  sendAnswer: 'Send answer', onlyApproved: 'Only PAU-approved products are listed.',
  tipStatusReview: 'Waiting', tipStatusLive: 'Live', tipStatusRetired: 'Retired', tipStatusDraft: 'Draft',
  makeLive: 'Make live', backToReview: 'Back to review', retire: 'Retire', from: 'From: {origin}',
  when: 'When', then: 'Then', noTips: 'No tips yet.',
  newAlert: 'New alert', alertTitle: 'Title', alertBody: 'Message', severity: 'Severity',
  sevInfo: 'Info', sevWarning: 'Warning', sevUrgent: 'Urgent', validFrom: 'From', validTo: 'Until',
  allDistricts: 'All districts', allCrops: 'All crops', noAlerts: 'No alerts.', publish: 'Publish',
  addVariety: 'Add a variety', varietyName: 'Name', duration: 'Duration (days)',
  windowStart: 'Sowing from', windowEnd: 'Sowing until', month: 'Month', dayOfMonth: 'Day', noVarieties: 'No varieties yet.',
  addProduct: 'Add a product', productName: 'Name', activeIngredient: 'Active ingredient', category: 'Category',
  labelDose: 'Label dose', pauApproved: 'PAU-approved', restrictions: 'Restrictions', noProducts: 'No products yet.',
  approved: 'Approved', notApproved: 'Not approved',
  navWeather: 'Weather', weatherTitle: 'Weather', weatherNow: 'Now', weatherThen: 'At the last update', weatherDays: 'Next 7 days',
  weatherToday: 'Today', weatherTomorrow: 'Tomorrow', weatherRain: 'Rain', weatherChance: 'Chance of rain', weatherRainDay: 'Rain day',
  weatherMax: 'High', weatherMin: 'Low', weatherWind: 'Wind', weatherGusts: 'Gusts', weatherHumidity: 'Humidity',
  weatherMm: '{n} mm', weatherPercent: '{n}%', weatherDegrees: '{n}°C', weatherKmh: '{n} km/h',
  weatherUpdated: 'Updated: {time}', weatherStale: 'This is an old forecast: a new one could not be fetched. Last updated: {time}.',
  weatherUnavailable: 'The forecast for this district is not available right now.',
  weatherNoPlaces: 'To see the weather, add a field and choose its district.', weatherGoFields: 'Go to your fields',
  weatherNote: 'This forecast is for the district. Rain in your village can be different.', weatherCredit: 'Weather data by Open-Meteo.com',
  wxClear: 'Clear', wxPartlyCloudy: 'Partly cloudy', wxCloudy: 'Cloudy', wxFog: 'Fog', wxDrizzle: 'Drizzle', wxRain: 'Rain',
  wxSnow: 'Snow', wxThunderstorm: 'Thunderstorm', wxHail: 'Hail', wxUnknown: 'Not known',
};

export type Key = keyof typeof en;

const pa: Record<Key, string> = {
  chatOpen: 'ਪੁੱਛੋ', chatTitle: 'ਖੇਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', chatClose: 'ਬੰਦ ਕਰੋ', chatNew: 'ਨਵੀਂ ਗੱਲਬਾਤ', chatHistory: 'ਪਿਛਲੀਆਂ ਗੱਲਾਂ',
  chatBack: 'ਪਿੱਛੇ', chatPlaceholder: 'ਆਪਣੀ ਫ਼ਸਲ ਬਾਰੇ ਪੁੱਛੋ: ਬਿਜਾਈ, ਖਾਦ, ਨਦੀਨ, ਕੀੜੇ…', chatSend: 'ਭੇਜੋ',
  chatIntro: 'ਆਪਣੀਆਂ ਫ਼ਸਲਾਂ ਬਾਰੇ ਸਵਾਲ ਪੁੱਛੋ। ਜਵਾਬ PAU ਦੀ ਖੇਤੀ ਸਿਫ਼ਾਰਸ਼ਾਂ ਦੀ ਕਿਤਾਬ ਵਿੱਚੋਂ ਆਉਂਦੇ ਹਨ, ਸਫ਼ੇ ਦੇ ਨੰਬਰ ਨਾਲ।',
  chatExamples: 'ਜਿਵੇਂ: ਕਣਕ ਵਿੱਚ ਗੁੱਲੀ ਡੰਡੇ ਲਈ ਕਿਹੜੀ ਦਵਾਈ? · ਬਾਸਮਤੀ ਵਿੱਚ ਯੂਰੀਆ ਕਿੰਨਾ?',
  chatSearching: 'PAU ਦੀਆਂ ਕਿਤਾਬਾਂ ਵਿੱਚ ਲੱਭ ਰਹੇ ਹਾਂ…', chatWriting: 'ਜਵਾਬ ਲਿਖ ਰਹੇ ਹਾਂ…',
  chatSources: 'ਸਰੋਤ', chatPage: 'ਸਫ਼ਾ {page}', chatNoChats: 'ਕੋਈ ਪਿਛਲੀ ਗੱਲਬਾਤ ਨਹੀਂ।', chatDelete: 'ਮਿਟਾਓ',
  chatDeleteConfirm: 'ਕੀ ਇਹ ਗੱਲਬਾਤ ਮਿਟਾਉਣੀ ਹੈ?', chatCheck: 'ਜਵਾਬ AI ਵੱਲੋਂ PAU ਦੀਆਂ ਕਿਤਾਬਾਂ ਵਿੱਚੋਂ ਲਏ ਗਏ ਹਨ। ਦਵਾਈ ਦੀ ਮਾਤਰਾ ਲੇਬਲ ਉੱਤੇ ਜ਼ਰੂਰ ਵੇਖੋ, ਅਤੇ ਸ਼ੱਕ ਹੋਵੇ ਤਾਂ ਮਾਹਿਰ ਡੈਸਕ ਤੋਂ ਪੁੱਛੋ।',
  chatBusy: 'ਇਸ ਵੇਲੇ ਬਹੁਤ ਕਿਸਾਨ ਪੁੱਛ ਰਹੇ ਹਨ। ਇੱਕ ਮਿੰਟ ਬਾਅਦ ਫਿਰ ਪੁੱਛੋ।',
  chatDailyLimit: 'ਅੱਜ ਲਈ ਸਵਾਲਾਂ ਦੀ ਹੱਦ ਪੂਰੀ ਹੋ ਗਈ ਹੈ। ਕੱਲ੍ਹ ਫਿਰ ਪੁੱਛੋ।',
  chatNoProfile: 'ਪਹਿਲਾਂ ਆਪਣੀ ਪ੍ਰੋਫਾਈਲ ਭਰੋ, ਫਿਰ ਪੁੱਛੋ।', chatUnavailable: 'ਸਲਾਹ ਸੇਵਾ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਹੀ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਪੁੱਛੋ।',
  chatFailed: 'ਜਵਾਬ ਨਹੀਂ ਲਿਖ ਸਕੇ। ਫਿਰ ਪੁੱਛੋ।', chatStopped: 'ਕੁਨੈਕਸ਼ਨ ਟੁੱਟ ਗਿਆ। ਜਵਾਬ ਵੇਖਣ ਲਈ ਗੱਲਬਾਤ ਫਿਰ ਖੋਲ੍ਹੋ।',
  expertChatTitle: 'PAU ਖੋਜ ਸਹਾਇਕ ਨੂੰ ਪੁੱਛੋ',
  expertChatIntro: 'ਕੋਈ ਤਕਨੀਕੀ ਸਵਾਲ ਪੁੱਛੋ। ਜਵਾਬ PAU ਦੀਆਂ ਖੇਤੀ ਸਿਫ਼ਾਰਸ਼ਾਂ ਦੀਆਂ ਕਿਤਾਬਾਂ ਵਿੱਚੋਂ ਆਉਂਦੇ ਹਨ, ਵਰਤੇ ਗਏ ਹਿੱਸਿਆਂ ਦੇ ਹਵਾਲਿਆਂ ਨਾਲ।',
  expertChatExample1: 'ਕਣਕ ਵਿੱਚ ਗੁੱਲੀ ਡੰਡੇ (Phalaris minor) ਦੀ ਰੋਕਥਾਮ ਲਈ ਕਿਹੜੇ ਨਦੀਨਨਾਸ਼ਕ ਹਨ, ਮਾਤਰਾ ਸਮੇਤ?', expertChatExample2: 'ਆਲੂ ਵਿੱਚ ਪਿਛੇਤੇ ਝੁਲਸ ਰੋਗ ਦੀ ਰੋਕਥਾਮ ਕਿਵੇਂ ਕਰੀਏ?', expertChatExample3: 'ਬਾਸਮਤੀ ਲਈ ਖਾਦ ਦੀ ਕੀ ਸਿਫ਼ਾਰਸ਼ ਹੈ?', expertChatExample4: 'ਨਰਮੇ ਵਿੱਚ ਚਿੱਟੀ ਮੱਖੀ ਲਈ ਕਿਹੜੇ ਕੀਟਨਾਸ਼ਕ ਸਿਫ਼ਾਰਸ਼ ਕੀਤੇ ਗਏ ਹਨ?',
  expertChatPlaceholder: 'ਫ਼ਸਲ, ਕੀੜੇ, ਰੋਗ ਜਾਂ ਸਿਫ਼ਾਰਸ਼ ਬਾਰੇ ਪੁੱਛੋ…',
  expertChatCheck: 'ਜਵਾਬ AI ਵੱਲੋਂ ਗਿਆਨ ਭੰਡਾਰ ਵਿਚਲੀਆਂ PAU ਦੀਆਂ ਕਿਤਾਬਾਂ ਵਿੱਚੋਂ ਲਏ ਗਏ ਹਨ। ਕਿਸਾਨ ਨੂੰ ਸਲਾਹ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ ਹਵਾਲੇ ਵਾਲਾ ਹਿੱਸਾ ਜਾਂਚ ਲਓ।',
  expertChatBusy: 'ਸਹਾਇਕ ਇਸ ਵੇਲੇ ਰੁੱਝਿਆ ਹੋਇਆ ਹੈ। ਇੱਕ ਮਿੰਟ ਬਾਅਦ ਫਿਰ ਪੁੱਛੋ।',
  expertChatCrop: 'ਫ਼ਸਲ', expertChatAnyCrop: 'ਕੋਈ ਵੀ ਫ਼ਸਲ',
  navAskAi: 'AI ਨੂੰ ਪੁੱਛੋ', askChats: 'ਗੱਲਾਂ', askToday: 'ਅੱਜ', askYesterday: 'ਕੱਲ੍ਹ', askWeek: 'ਪਿਛਲੇ 7 ਦਿਨ', askOlder: 'ਪੁਰਾਣੀਆਂ', askSources: 'ਸਰੋਤ ({n})', askStop: 'ਰੋਕੋ', askStopped: 'ਰੋਕ ਦਿੱਤਾ ਗਿਆ। ਪੂਰਾ ਜਵਾਬ ਵੇਖਣ ਲਈ ਬਾਅਦ ਵਿੱਚ ਗੱਲਬਾਤ ਫਿਰ ਖੋਲ੍ਹੋ।',
  appName: 'ਖੇਤ ਸਾਥੀ',
  tagline: 'ਫ਼ਸਲ ਕੈਲੰਡਰ ਅਤੇ ਸਲਾਹ',
  navToday: 'ਅੱਜ', navFields: 'ਖੇਤ', navProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ', navGuide: 'ਫ਼ਸਲ ਗਾਈਡ', navExpert: 'ਮਾਹਿਰ', navPendingQueries: 'ਬਾਕੀ ਸਵਾਲ', navAdmin: 'ਪ੍ਰਬੰਧਕ', navUsers: 'ਵਰਤੋਂਕਾਰ', navOpenApp: 'ਐਪ ਖੋਲ੍ਹੋ',
  navFarmers: 'ਕਿਸਾਨ', navManageCrops: 'ਫ਼ਸਲ ਚੱਕਰ ਅੱਪਡੇਟ ਕਰੋ', navKnowledgeBase: 'ਗਿਆਨ ਭੰਡਾਰ', knowledgeBaseIntro: 'PAU ਕਿਤਾਬਚਿਆਂ ਵਿੱਚ ਕੀ ਲਿਖਿਆ ਹੈ, ਉਸਨੂੰ ਵੇਖੋ ਅਤੇ ਖੋਜੋ।', navProducts: 'ਉਤਪਾਦ',
  manageCropsIntro: 'ਫ਼ਸਲ ਦੇ ਪੜਾਅ ਅਤੇ ਕੰਮ ਅੱਪਡੇਟ ਕਰੋ। ਕਿਸੇ ਫ਼ਸਲ ਦੀ ਚਾਲੂ ਸਮਾਂ-ਸਾਰਣੀ ਦੀ ਬਦਲਣਯੋਗ ਕਾਪੀ ਲੈਣ ਲਈ ਉਸ ਦਾ Update ਦਬਾਓ, ਉਸ ਨੂੰ ਬਦਲੋ, ਫਿਰ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ। ਉਸ ਤੋਂ ਬਾਅਦ ਫ਼ਸਲ ਸ਼ੁਰੂ ਕਰਨ ਵਾਲੇ ਕਿਸਾਨ ਨਵੇਂ ਰੂਪ ਨੂੰ ਮੰਨਦੇ ਹਨ।',
  productsIntro: 'ਬੀਜ, ਖਾਦਾਂ ਅਤੇ ਸਪਰੇਅ ਜੋ ਤੁਸੀਂ ਕਿਸਾਨਾਂ ਨੂੰ ਦਿੰਦੇ ਹੋ। ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ।', productsEmpty: 'ਤੁਸੀਂ ਹਾਲੇ ਕੋਈ ਉਤਪਾਦ ਨਹੀਂ ਜੋੜਿਆ।', comingSoon: 'ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ', addOffering: 'ਉਤਪਾਦ ਜੋੜੋ',
  farmersTitle: 'ਕਿਸਾਨ', farmersIntro: 'ਕਿਸਾਨ ਚੁਣੋ ਅਤੇ ਉਸ ਦੀਆਂ ਫ਼ਸਲਾਂ ਦੇ ਪੜਾਅ ਦੇਖੋ।', searchFarmers: 'ਨਾਮ, ਪਿਤਾ, ਪਿੰਡ ਜਾਂ ਯੂਜ਼ਰਨੇਮ ਨਾਲ ਲੱਭੋ',
  noFarmers: 'ਹਾਲੇ ਕੋਈ ਕਿਸਾਨ ਨਹੀਂ।', noMatchingFarmers: 'ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੋਈ ਕਿਸਾਨ ਨਹੀਂ ਮਿਲਿਆ।', noActiveCrops: 'ਕੋਈ ਚਾਲੂ ਫ਼ਸਲ ਨਹੀਂ', activeCrops: 'ਚਾਲੂ ਫ਼ਸਲਾਂ',
  backToFarmers: 'ਸਾਰੇ ਕਿਸਾਨ', farmerNoCrop: 'ਇਸ ਕਿਸਾਨ ਦੀ ਕੋਈ ਚਾਲੂ ਫ਼ਸਲ ਨਹੀਂ।', stageUnknown: 'ਪੜਾਅ ਦਰਜ ਨਹੀਂ',
  signInTitle: 'ਸਾਈਨ ਇਨ ਕਰੋ', username: 'ਯੂਜ਼ਰਨੇਮ', password: 'ਪਾਸਵਰਡ', signIn: 'ਸਾਈਨ ਇਨ', signingIn: 'ਸਾਈਨ ਇਨ ਹੋ ਰਿਹਾ ਹੈ…', signOut: 'ਸਾਈਨ ਆਊਟ',
  wrongLogin: 'ਯੂਜ਼ਰਨੇਮ ਜਾਂ ਪਾਸਵਰਡ ਗ਼ਲਤ ਹੈ।', loginFailed: 'ਸਾਈਨ ਇਨ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', notForYou: 'ਇਹ ਪੰਨਾ ਤੁਹਾਡੇ ਖਾਤੇ ਲਈ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।', goHome: 'ਫ਼ਸਲ ਗਾਈਡ ਤੇ ਜਾਓ',
  switchLanguage: 'English',
  navHelp: 'ਮਦਦ', helpWhat: 'ਇਸ ਦਾ ਕੀ ਮਤਲਬ ਹੈ?', helpMore: 'ਮਦਦ ਵਿੱਚ ਹੋਰ', helpMissing: 'ਇਸ ਬਾਰੇ ਅਜੇ ਮਦਦ ਨਹੀਂ।',
  helpSearch: 'ਮਦਦ ਵਿੱਚ ਲੱਭੋ, ਜਿਵੇਂ ਬਿਜਾਈ ਦੀ ਤਾਰੀਖ਼', helpContents: 'ਸਮੱਗਰੀ', helpNoMatch: 'ਮਦਦ ਵਿੱਚ ਇਸ ਨਾਲ ਮਿਲਦਾ ਕੁਝ ਨਹੀਂ।',
  helpForFarmers: 'ਕਿਸਾਨਾਂ ਲਈ', helpForExperts: 'ਮਾਹਿਰਾਂ ਲਈ', helpForAdmins: 'ਪ੍ਰਬੰਧਕਾਂ ਲਈ',
  draftNotice: 'ਫ਼ਸਲ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ ਅਜੇ ਖਰੜਾ ਹਨ ਅਤੇ PAU ਵੱਲੋਂ ਜਾਂਚੀਆਂ ਨਹੀਂ ਗਈਆਂ। ਜਿੱਥੇ ਫ਼ਰਕ ਹੋਵੇ, PAU ਦੀ ਸਲਾਹ ਮੰਨੋ।',
  loading: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…', offline: 'ਸਰਵਰ ਨਾਲ ਸੰਪਰਕ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ',
  save: 'ਸੰਭਾਲੋ', saving: 'ਸੰਭਾਲ ਰਹੇ ਹਾਂ…', saved: 'ਸੰਭਾਲਿਆ ਗਿਆ', cancel: 'ਰੱਦ ਕਰੋ', optional: 'ਜ਼ਰੂਰੀ ਨਹੀਂ',
  todayTitle: 'ਅੱਜ ਕੀ ਕਰਨਾ ਹੈ', noCrops: 'ਅਜੇ ਕੋਈ ਫ਼ਸਲ ਨਹੀਂ। ਫ਼ਸਲ ਸ਼ੁਰੂ ਕਰੋ, ਐਪ ਪੂਰੇ ਸੀਜ਼ਨ ਦੇ ਕੰਮ ਬਣਾ ਦੇਵੇਗੀ।',
  whichField: 'ਕਿਹੜਾ ਖੇਤ', newFieldOption: '+ ਨਵਾਂ ਖੇਤ', fieldNameHint: 'ਜਿਵੇਂ ਨਹਿਰ ਵਾਲਾ ਖੇਤ',
  dueNow: 'ਹੁਣ ਕਰਨਾ ਹੈ', overdue: 'ਸਮਾਂ ਲੰਘ ਗਿਆ', comingUp: 'ਆਉਣ ਵਾਲੇ ਕੰਮ',
  nothingDue: 'ਇਸ ਵੇਲੇ ਕੋਈ ਕੰਮ ਨਹੀਂ।', openCrop: 'ਫ਼ਸਲ ਖੋਲ੍ਹੋ',
  day: 'ਦਿਨ {n}', beforeSowing: 'ਬਿਜਾਈ ਤੋਂ ਪਹਿਲਾਂ', afterHarvest: 'ਆਖ਼ਰੀ ਪੜਾਅ ਲੰਘ ਗਿਆ',
  harvestAround: 'ਵਾਢੀ ਲਗਭਗ {date}',
  taskDone: 'ਹੋ ਗਿਆ', taskSkip: 'ਛੱਡੋ', taskUndo: 'ਵਾਪਸ ਕਰੋ', taskAddPhoto: 'ਫ਼ੋਟੋ ਪਾਓ',
  statusPending: 'ਕਰਨਾ ਹੈ', statusDone: 'ਹੋ ਗਿਆ', statusSkipped: 'ਛੱਡਿਆ', statusOverdue: 'ਸਮਾਂ ਲੰਘ ਗਿਆ',
  windowRange: '{from} – {to}', source: 'ਸਰੋਤ', photoGuide: 'ਫ਼ੋਟੋ ਕਿਵੇਂ ਖਿੱਚਣੀ ਹੈ',
  fieldsTitle: 'ਤੁਹਾਡੇ ਖੇਤ', addField: 'ਖੇਤ ਜੋੜੋ', fieldName: 'ਖੇਤ ਦਾ ਨਾਮ', district: 'ਜ਼ਿਲ੍ਹਾ',
  tehsil: 'ਤਹਿਸੀਲ', pinCode: 'ਪਿੰਨ ਕੋਡ', fatherName: 'ਪਿਤਾ ਦਾ ਨਾਮ', sonOf: 'ਪੁੱਤਰ', askAdminToChange: 'ਇਹ ਬਦਲਣ ਲਈ ਪ੍ਰਬੰਧਕ ਨੂੰ ਕਹੋ',
  village: 'ਪਿੰਡ', area: 'ਰਕਬਾ (ਏਕੜ)', soilType: 'ਮਿੱਟੀ ਦੀ ਕਿਸਮ', irrigation: 'ਸਿੰਚਾਈ',
  noFields: 'ਅਜੇ ਕੋਈ ਖੇਤ ਨਹੀਂ।', fieldNotFound: 'ਇਹ ਖੇਤ ਨਹੀਂ ਮਿਲਿਆ।',
  cropsOnField: 'ਇਸ ਖੇਤ ਦੀਆਂ ਫ਼ਸਲਾਂ', noCyclesOnField: 'ਇਸ ਖੇਤ ਵਿੱਚ ਅਜੇ ਕੋਈ ਫ਼ਸਲ ਦਰਜ ਨਹੀਂ।',
  startCrop: 'ਫ਼ਸਲ ਸ਼ੁਰੂ ਕਰੋ', crop: 'ਫ਼ਸਲ', variety: 'ਕਿਸਮ', chooseVariety: 'ਪਤਾ ਨਹੀਂ / ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ',
  sowingDate: 'ਬਿਜਾਈ ਦੀ ਤਾਰੀਖ਼', sowingMethod: 'ਬਿਜਾਈ ਦਾ ਤਰੀਕਾ', seedRate: 'ਬੀਜ ਦੀ ਮਾਤਰਾ (ਕਿਲੋ/ਏਕੜ)',
  transplantDate: 'ਲੁਆਈ ਦੀ ਤਾਰੀਖ਼', transplantDateHint: 'ਪਨੀਰੀ ਦੇ ਕੰਮ ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਰੱਖੇ ਜਾਂਦੇ ਹਨ',
  transplantMethod: 'ਲੁਆਈ ਦਾ ਤਰੀਕਾ', transplanted: 'ਲੁਆਈ {date}', changeTransplant: 'ਲੁਆਈ ਦੀ ਤਾਰੀਖ਼ ਠੀਕ ਕਰੋ',
  previousCrop: 'ਪਿਛਲੀ ਫ਼ਸਲ', residueHandling: 'ਪਰਾਲੀ ਦਾ ਪ੍ਰਬੰਧ', sown: 'ਬਿਜਾਈ {date}',
  statusActive: 'ਖੜ੍ਹੀ ਫ਼ਸਲ', statusHarvested: 'ਵੱਢੀ ਗਈ',
  recordTitle: 'ਜੋ ਦਿਸਦਾ ਹੈ ਦਰਜ ਕਰੋ', forTask: 'ਕਿਸ ਕੰਮ ਲਈ', noTask: 'ਆਮ',
  note: 'ਨੋਟ', notePlaceholder: 'ਤੁਹਾਨੂੰ ਕੀ ਦਿਸਦਾ ਹੈ? ਜਿਵੇਂ ਹੇਠਲੇ ਪੱਤਿਆਂ ਉੱਤੇ ਪੀਲੀਆਂ ਧਾਰੀਆਂ',
  photo: 'ਫ਼ੋਟੋ', askExpert: 'ਮਾਹਿਰ ਨੂੰ ਦਿਖਾਓ', sendRecord: 'ਭੇਜੋ',
  needPhotoOrNote: 'ਫ਼ੋਟੋ ਜਾਂ ਨੋਟ ਪਾਓ।',
  recordsTitle: 'ਰਿਕਾਰਡ', noRecords: 'ਅਜੇ ਕੋਈ ਰਿਕਾਰਡ ਨਹੀਂ।',
  waitingExpert: 'ਮਾਹਿਰ ਦੀ ਉਡੀਕ', expertSays: 'ਮਾਹਿਰ: {label}', advice: 'ਸਲਾਹ',
  noteSownAtStart: 'ਇਹ ਫ਼ਸਲ ਦਾ ਰਿਕਾਰਡ ਬਣਾਉਣ ਵੇਲੇ ਦਰਜ ਹੋਇਆ।',
  notePastAtStart: 'ਫ਼ਸਲ ਦਾ ਰਿਕਾਰਡ ਬਣਾਉਣ ਤੱਕ ਇਸ ਦਾ ਸਮਾਂ ਲੰਘ ਚੁੱਕਾ ਸੀ।',
  product: 'ਦਵਾਈ', dose: 'ਮਾਤਰਾ',
  didYouFollow: 'ਕੀ ਤੁਸੀਂ ਇਹ ਸਲਾਹ ਮੰਨੀ?', yes: 'ਹਾਂ', no: 'ਨਹੀਂ', notSure: 'ਪਤਾ ਨਹੀਂ',
  didItHelp: 'ਕੀ ਫ਼ਾਇਦਾ ਹੋਇਆ?', feedbackThanks: 'ਧੰਨਵਾਦ। ਤੁਹਾਡਾ ਜਵਾਬ ਹੋਰ ਕਿਸਾਨਾਂ ਦੀ ਮਦਦ ਕਰਦਾ ਹੈ।',
  tasksTitle: 'ਸਾਰੇ ਕੰਮ', earlierStages: 'ਪਿਛਲੇ ਪੜਾਅ ({n} ਕੰਮ)', varietiesTitle: 'ਕਿਸਮਾਂ', productsTitle: 'ਦਵਾਈਆਂ', changeSowing: 'ਬਿਜਾਈ ਦੀ ਤਾਰੀਖ਼ ਠੀਕ ਕਰੋ', changeSowingHelp: 'ਬਾਕੀ ਕੰਮ ਨਾਲ ਹਿੱਲ ਜਾਣਗੇ। ਹੋ ਚੁੱਕੇ ਕੰਮਾਂ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ ਨਹੀਂ ਬਦਲਣਗੀਆਂ।',
  harvestTitle: 'ਵਾਢੀ', harvestDate: 'ਵਾਢੀ ਦੀ ਤਾਰੀਖ਼', yield: 'ਝਾੜ (ਕੁਇੰਟਲ/ਏਕੜ)',
  problems: 'ਆਈਆਂ ਸਮੱਸਿਆਵਾਂ', problemsHelp: 'ਕੌਮੇ ਨਾਲ ਵੱਖ ਕਰੋ', inputCost: 'ਲਾਗਤ (₹)',
  salePrice: 'ਵਿਕਰੀ ਭਾਅ (₹/ਕੁਇੰਟਲ)', notes: 'ਨੋਟ', saveHarvest: 'ਵਾਢੀ ਸੰਭਾਲੋ ਅਤੇ ਫ਼ਸਲ ਬੰਦ ਕਰੋ',
  followsEdition: 'ਦਿਨ PAU ਦੀਆਂ ਸਿਫ਼ਾਰਸ਼ਾਂ ਤੋਂ: {season}।',
  guideTitle: 'ਫ਼ਸਲ ਗਾਈਡ', guideIntro: '{crop} ਦੇ ਪੜਾਅ ਅਤੇ ਕੰਮ, ਬਿਜਾਈ ਤੋਂ ਬਾਅਦ ਦੇ ਦਿਨਾਂ ਵਿੱਚ।',
  guideIntroTransplant: '{crop} ਦੇ ਪੜਾਅ ਅਤੇ ਕੰਮ, ਲੁਆਈ ਤੋਂ ਬਾਅਦ ਦੇ ਦਿਨਾਂ ਵਿੱਚ। ਪਨੀਰੀ ਦੇ ਕੰਮ ਦਿਨ 0 ਤੋਂ ਪਹਿਲਾਂ ਹਨ।',
  days: 'ਦਿਨ {from}–{to}', dayOffset: 'ਦਿਨ {n}', daysBefore: '{from}–{to} ਦਿਨ ਪਹਿਲਾਂ', dayBefore: '{n} ਦਿਨ ਪਹਿਲਾਂ',
  sownDay: '{from} ਤੋਂ {to} ਤੱਕ ਬੀਜੀ ਫ਼ਸਲ: {day}',
  yourCropIsHere: 'ਤੁਹਾਡੀ ਫ਼ਸਲ ਇੱਥੇ ਹੈ', stageDone: 'ਪੂਰਾ', taskCount: '{n} ਕੰਮ', taskCountOne: '1 ਕੰਮ', cropsTitle: 'ਫ਼ਸਲਾਂ', prevStage: 'ਪਿਛਲਾ ਪੜਾਅ', nextStage: 'ਅਗਲਾ ਪੜਾਅ', backToMyStage: 'ਮੇਰੇ ਪੜਾਅ ਤੇ ਵਾਪਸ', yourCropOn: 'ਤੁਹਾਡੀ ਫ਼ਸਲ · {field}', stageOf: 'ਪੜਾਅ {n} / {total}',
  atStageSince: '{field} ਵਾਲੀ ਤੁਹਾਡੀ ਫ਼ਸਲ {date} ਤੋਂ ਇਸ ਪੜਾਅ ਤੇ ਹੈ।',
  reportStage: 'ਮੇਰੀ ਫ਼ਸਲ ਇਸ ਪੜਾਅ ਤੇ ਪਹੁੰਚ ਗਈ ਹੈ', stageSince: '{date} ਤੋਂ {stage}', stageNotReported: 'ਪੜਾਅ ਅਜੇ ਦੱਸਿਆ ਨਹੀਂ',
  profileTitle: 'ਤੁਹਾਡੀ ਪ੍ਰੋਫ਼ਾਈਲ', editProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ ਬਦਲੋ', farmerName: 'ਤੁਹਾਡਾ ਨਾਮ', phone: 'ਫ਼ੋਨ', language: 'ਭਾਸ਼ਾ',
  myCrops: 'ਤੁਹਾਡੀਆਂ ਫ਼ਸਲਾਂ', noProfile: 'ਤੁਹਾਡੀ ਕਿਸਾਨ ਪ੍ਰੋਫ਼ਾਈਲ ਅਜੇ ਬਣੀ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਪ੍ਰਬੰਧਕ ਨੂੰ ਪੁੱਛੋ।',
  shareTip: 'ਆਪਣਾ ਤਜਰਬਾ ਸਾਂਝਾ ਕਰੋ', shareTipHelp: 'ਹੋਰ ਕਿਸਾਨਾਂ ਨੂੰ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਮਾਹਿਰ ਹਰ ਸੁਝਾਅ ਜਾਂਚਦਾ ਹੈ।',
  stage: 'ਪੜਾਅ', tipSign: 'ਤੁਸੀਂ ਕੀ ਦੇਖਿਆ', tipAdvice: 'ਤੁਸੀਂ ਕੀ ਕਰਦੇ ਹੋ', tipSent: 'ਧੰਨਵਾਦ। ਤੁਹਾਡਾ ਸੁਝਾਅ ਮਾਹਿਰ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ।',
  expertTitle: 'ਮਾਹਿਰ ਡੈਸਕ', tabQueue: 'ਉਡੀਕ ਵਿੱਚ', tabTips: 'ਸੁਝਾਅ', tabAlerts: 'ਚੇਤਾਵਨੀਆਂ', tabCatalog: 'ਕਿਸਮਾਂ ਅਤੇ ਦਵਾਈਆਂ',
  queueEmpty: 'ਕੁਝ ਵੀ ਉਡੀਕ ਵਿੱਚ ਨਹੀਂ।', diagnosisLabel: 'ਇਹ ਕੀ ਹੈ', comment: 'ਕਿਸਾਨ ਲਈ ਟਿੱਪਣੀ',
  adviceText: 'ਸਲਾਹ', noProduct: 'ਕੋਈ ਦਵਾਈ ਨਹੀਂ', sourceRef: 'ਸਰੋਤ (ਜਿਵੇਂ PAU ਸਿਫ਼ਾਰਸ਼ਾਂ, ਸਫ਼ਾ)',
  sendAnswer: 'ਜਵਾਬ ਭੇਜੋ', onlyApproved: 'ਸਿਰਫ਼ PAU ਵੱਲੋਂ ਪ੍ਰਵਾਨਿਤ ਦਵਾਈਆਂ ਦਿਖਾਈਆਂ ਗਈਆਂ ਹਨ।',
  tipStatusReview: 'ਉਡੀਕ ਵਿੱਚ', tipStatusLive: 'ਚਾਲੂ', tipStatusRetired: 'ਬੰਦ', tipStatusDraft: 'ਖਰੜਾ',
  makeLive: 'ਚਾਲੂ ਕਰੋ', backToReview: 'ਮੁੜ ਜਾਂਚ ਲਈ', retire: 'ਬੰਦ ਕਰੋ', from: 'ਕਿਸ ਵੱਲੋਂ: {origin}',
  when: 'ਜਦੋਂ', then: 'ਤਦ', noTips: 'ਅਜੇ ਕੋਈ ਸੁਝਾਅ ਨਹੀਂ।',
  newAlert: 'ਨਵੀਂ ਚੇਤਾਵਨੀ', alertTitle: 'ਸਿਰਲੇਖ', alertBody: 'ਸੁਨੇਹਾ', severity: 'ਗੰਭੀਰਤਾ',
  sevInfo: 'ਜਾਣਕਾਰੀ', sevWarning: 'ਚੇਤਾਵਨੀ', sevUrgent: 'ਜ਼ਰੂਰੀ', validFrom: 'ਤੋਂ', validTo: 'ਤੱਕ',
  allDistricts: 'ਸਾਰੇ ਜ਼ਿਲ੍ਹੇ', allCrops: 'ਸਾਰੀਆਂ ਫ਼ਸਲਾਂ', noAlerts: 'ਕੋਈ ਚੇਤਾਵਨੀ ਨਹੀਂ।', publish: 'ਜਾਰੀ ਕਰੋ',
  addVariety: 'ਕਿਸਮ ਜੋੜੋ', varietyName: 'ਨਾਮ', duration: 'ਸਮਾਂ (ਦਿਨ)',
  windowStart: 'ਬਿਜਾਈ ਤੋਂ', windowEnd: 'ਬਿਜਾਈ ਤੱਕ', month: 'ਮਹੀਨਾ', dayOfMonth: 'ਦਿਨ', noVarieties: 'ਅਜੇ ਕੋਈ ਕਿਸਮ ਨਹੀਂ।',
  addProduct: 'ਦਵਾਈ ਜੋੜੋ', productName: 'ਨਾਮ', activeIngredient: 'ਮੁੱਖ ਤੱਤ', category: 'ਸ਼੍ਰੇਣੀ',
  labelDose: 'ਲੇਬਲ ਮਾਤਰਾ', pauApproved: 'PAU ਪ੍ਰਵਾਨਿਤ', restrictions: 'ਪਾਬੰਦੀਆਂ', noProducts: 'ਅਜੇ ਕੋਈ ਦਵਾਈ ਨਹੀਂ।',
  approved: 'ਪ੍ਰਵਾਨਿਤ', notApproved: 'ਪ੍ਰਵਾਨਿਤ ਨਹੀਂ',
  navWeather: 'ਮੌਸਮ', weatherTitle: 'ਮੌਸਮ', weatherNow: 'ਹੁਣ', weatherThen: 'ਪਿਛਲੀ ਵਾਰ ਦਾ ਹਾਲ', weatherDays: 'ਅਗਲੇ 7 ਦਿਨ',
  weatherToday: 'ਅੱਜ', weatherTomorrow: 'ਭਲਕੇ', weatherRain: 'ਮੀਂਹ', weatherChance: 'ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ', weatherRainDay: 'ਮੀਂਹ ਵਾਲਾ ਦਿਨ',
  weatherMax: 'ਵੱਧ ਤੋਂ ਵੱਧ', weatherMin: 'ਘੱਟ ਤੋਂ ਘੱਟ', weatherWind: 'ਹਵਾ', weatherGusts: 'ਹਵਾ ਦੇ ਬੁੱਲੇ', weatherHumidity: 'ਨਮੀ',
  weatherMm: '{n} ਮਿ.ਮੀ.', weatherPercent: '{n}%', weatherDegrees: '{n}°C', weatherKmh: '{n} ਕਿ.ਮੀ./ਘੰਟਾ',
  weatherUpdated: 'ਤਾਜ਼ਾ ਕੀਤਾ: {time}', weatherStale: 'ਇਹ ਪੁਰਾਣਾ ਅਨੁਮਾਨ ਹੈ: ਨਵਾਂ ਨਹੀਂ ਮਿਲ ਸਕਿਆ। ਆਖ਼ਰੀ ਵਾਰ ਤਾਜ਼ਾ ਕੀਤਾ: {time}।',
  weatherUnavailable: 'ਇਸ ਜ਼ਿਲ੍ਹੇ ਦਾ ਮੌਸਮ ਇਸ ਵੇਲੇ ਨਹੀਂ ਮਿਲ ਰਿਹਾ।',
  weatherNoPlaces: 'ਮੌਸਮ ਵੇਖਣ ਲਈ ਖੇਤ ਜੋੜੋ ਅਤੇ ਉਸ ਦਾ ਜ਼ਿਲ੍ਹਾ ਚੁਣੋ।', weatherGoFields: 'ਆਪਣੇ ਖੇਤਾਂ ਤੇ ਜਾਓ',
  weatherNote: 'ਇਹ ਅਨੁਮਾਨ ਪੂਰੇ ਜ਼ਿਲ੍ਹੇ ਲਈ ਹੈ। ਤੁਹਾਡੇ ਪਿੰਡ ਵਿੱਚ ਮੀਂਹ ਵੱਖਰਾ ਹੋ ਸਕਦਾ ਹੈ।', weatherCredit: 'ਮੌਸਮ ਦੀ ਜਾਣਕਾਰੀ: Open-Meteo.com',
  wxClear: 'ਸਾਫ਼', wxPartlyCloudy: 'ਥੋੜ੍ਹੇ ਬੱਦਲ', wxCloudy: 'ਬੱਦਲਵਾਈ', wxFog: 'ਧੁੰਦ', wxDrizzle: 'ਕਿਣਮਿਣ', wxRain: 'ਮੀਂਹ',
  wxSnow: 'ਬਰਫ਼ਬਾਰੀ', wxThunderstorm: 'ਗਰਜ ਨਾਲ ਤੂਫ਼ਾਨ', wxHail: 'ਗੜੇ', wxUnknown: 'ਪਤਾ ਨਹੀਂ',
};

export type Lang = 'en' | 'pa';

// Written out rather than taken from Intl: many browsers have no Punjabi month names and print "M12".
export const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pa: ['ਜਨਵਰੀ', 'ਫ਼ਰਵਰੀ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗਸਤ', 'ਸਤੰਬਰ', 'ਅਕਤੂਬਰ', 'ਨਵੰਬਰ', 'ਦਸੰਬਰ'],
};
// Sunday first, as Date.getUTCDay() counts.
export const WEEKDAYS: Record<Lang, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  pa: ['ਐਤਵਾਰ', 'ਸੋਮਵਾਰ', 'ਮੰਗਲਵਾਰ', 'ਬੁੱਧਵਾਰ', 'ਵੀਰਵਾਰ', 'ਸ਼ੁੱਕਰਵਾਰ', 'ਸ਼ਨਿੱਚਰਵਾਰ'],
};
const messages: Record<Lang, Record<Key, string>> = { en, pa };

type I18n = {
  lang: Lang;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  /** The Punjabi text when the language is Punjabi and there is one, otherwise the English. */
  pick: (english: string, punjabi?: string | null) => string;
  date: (iso: string | null | undefined) => string;
  setLang: (lang: Lang) => void;
};

const Context = createContext<I18n | null>(null);

export function LanguageProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const setLang = useCallback((next: Lang) => {
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    setLangState(next);
  }, []);
  const t = useCallback((key: Key, vars?: Record<string, string | number>) =>
    messages[lang][key].replace(/\{(\w+)\}/g, (_, name) => String(vars?.[name] ?? '')), [lang]);
  const pick = useCallback((english: string, punjabi?: string | null) =>
    lang === 'pa' && punjabi ? punjabi : english, [lang]);
  const date = useCallback((iso: string | null | undefined) => {
    if (!iso) return '';
    const [, month, day] = iso.slice(0, 10).split('-').map(Number);
    return `${day} ${MONTHS[lang][month - 1]}`;
  }, [lang]);
  return <Context.Provider value={{ lang, t, pick, date, setLang }}>{children}</Context.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(Context);
  if (!value) throw new Error('useI18n outside LanguageProvider');
  return value;
}
