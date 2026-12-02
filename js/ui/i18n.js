// Three languages: Roman Urdu (default), English, Urdu (RTL). Missing Urdu keys fall back to Roman Urdu.
const ru = {
  appName: 'Tandoor Tycoon',
  play: 'Khelo', next: 'Agla Level ▶', retry: 'Dobara', back: 'Wapas', close: 'Band karo', claim: 'Lo', claimed: 'Le liya ✓',
  collect: 'Jama karo', collect2x: '2× lo (Ad)', share: 'Share', restart: 'Restart', locked: 'Band 🔒', ok: 'Theek hai',
  chaiSort: 'Chai Sort', serveRush: 'Serve Rush', dhaba: 'Mera Dhaba', level: 'Level {n}', shift: 'Shift {n}',
  hard: 'Mushkil', boss: 'Boss', vip: 'VIP Table', wedding: 'Shaadi Shift Boss', recovery: 'Aasan',
  moves: 'Chaalein: {n}', undo: 'Undo', hint: 'Hint', extraKettle: 'Extra Kettle', shuffle: 'Shuffle', freeze: 'Freeze', time30: '+30 sec',
  deadEnd: 'Phans gaye! Restart tez hai 🔄', noMoves: 'Koi chaal nahi bachi — Undo ya Restart karo',
  sortWin: 'Shabash! Chai sort ho gayi', shiftWin: 'Shift khatam — zabardast!', shiftFail: 'Shift khatam',
  nearMiss: '{x} star se sirf {n} customer door!', stars: 'Stars', coins: 'Coins', gems: 'Gems',
  perfect: 'Perfect! ✨', good: 'Acha!', weak: 'Theek…', spill: 'Gir gayi! 💦', wrongChai: 'Ghalat chai!', left: 'Customer chala gaya 😞',
  combo: 'Combo ×2!', pourHold: 'Daba ke rakho — POUR', pickChai: 'Chai chuno', pickCustomer: 'Customer pe tap karo',
  sweet_kam: 'Kam cheeni', sweet_normal: 'Normal', sweet_zyada: 'Zyada cheeni',
  revive: '+30 sec lo (Ad)', timeLeft: '{n}s',
  ammiHelp2: 'Beta, Ammi ki madad: ek muft Hint le lo 💛', ammiHelp3: 'Ammi ne board thora aasan kar diya hai. Phir koshish karo! 💛',
  ammiHelpServe: 'Ammi ki madad: customers ab zyada sabar karenge 💛',
  tut1: 'Assalam-o-Alaikum beta! Main Ammi hoon. Glass pe tap karo, phir doosre glass pe — ek rang ki chai ek glass mein jama karo.',
  tut2: 'Shabash! Ab dhaba khulta hai — customer pe tap karo, sahi chai chuno, aur POUR daba ke sahi line pe chhoro.',
  tut3: 'Zabardast! Stars se apna dhaba banao — kettle upgrade karo.',
  tutDone: 'Bas yehi chakkar hai: Sort → Serve → Dhaba banao. Chalo!',
  upgrade: 'Upgrade', cost: '{n} ⭐', maxed: 'Mukammal ✓', notEnoughStars: 'Aur stars chahiye — level khelo!', zoneNext: 'Agla ilaqa', areaChest: 'Area Chest kholo 🎁',
  zoneDone: 'Ilaqa mukammal!', glowUp: 'Dhaba Glow-Up', comingSoon: 'Jald aa raha hai',
  zone_highway: 'Highway Dhaba', zone_station: 'Railway Station Stall', zone_foodStreet: 'Food Street',
  item_kettle: 'Kettle', item_tandoor: 'Tandoor', item_tables: 'Mezain', item_charpoy: 'Charpai', item_lights: 'Fairy Lights', item_truckArt: 'Truck Art',
  item_samovar: 'Samovar', item_tawa: 'Tawa', item_benches: 'Benches', item_clock: 'Station Ghari', item_radio: 'Radio', item_banners: 'Jhandiyan',
  item_grill: 'Seekh Grill', item_bigTandoor: 'Bara Tandoor', item_rooftop: 'Chhat ki baithak', item_lamps: 'Diye', item_stage: 'Qawwali Stage', item_rickshawArt: 'Rickshaw Art',
  kind_speed: 'Raftaar', kind_holding: 'Jagah', kind_decor: 'Sajawat',
  daily: 'Roz', calendar: 'Chai Calendar', day: 'Din {n}', streak: 'Streak: {n} din', streakPaused: 'Streak ruki hui hai (zero nahi hui) — aaj se phir chalao', freezes: 'Freeze: {n} (har hafte 1 muft)',
  freezeUsed: 'Freeze laga — streak bach gayi! 🧊', dailyChallenge: 'Daily Challenge', dailyChallengeDesc: 'Aaj ka board — sab ke liye ek jaisa', done: 'Ho gaya ✓',
  missions: 'Missions', dailyMissions: 'Aaj ke 3', weeklyMissions: 'Hafte ke 3',
  m_serve: '{g} chai serve karo', m_sortWin: '{g} sort level jeeto', m_perfect: '{g} Perfect Pour karo', m_shiftWin: '{g} shift jeeto', m_spin: 'Lucky Spin ghumao',
  m_earn: '{g} coins kamao', m_dailyChallenge: 'Daily Challenge {g} dafa karo', m_upgrade: '{g} dhaba upgrade karo',
  spin: 'Lucky Spin', spinFree: 'Muft ghumao', spinAd: 'Ad dekh ke ghumao ({n})', spinDone: 'Kal phir aana!', odds: 'Asli chances',
  album: 'Album', recipeBook: 'Recipe Book', truckAlbum: 'Truck-Art Album', setReward: 'Set pura = {g} gems + {b}% tips hamesha',
  set_chaiSet: 'Chai Set', set_nashtaSet: 'Nashta Set', set_iftarSet: 'Iftar Set', set_eidSet: 'Eid Set', set_winterSet: 'Sardi Set', set_truckClassic: 'Truck Classic', set_truckRoyal: 'Truck Royal',
  newCard: 'Naya card!', dupCard: 'Duplicate → +{n} coins',
  regulars: 'Regulars', storyLocked: '{n} dafa serve karo to kahani khulegi', newStory: 'Nayi kahani khuli!',
  streetside: 'Streetside', followers: '{n} followers', streetsideNote: 'Dhabe ka apna page (game ke andar, simulated)',
  league: 'Rush League', leagueNote: 'Practice league: rivals simulated hain. Online board baad mein.', beatPct: 'Is hafte ki practice league mein tum ne {n}% ko haraya',
  tier_bronze: 'Bronze', tier_silver: 'Silver', tier_gold: 'Gold', tier_platinum: 'Platinum', tier_diamond: 'Diamond', promoted: 'Promote ho gaye! ⬆️', top5: 'Top 5 agle tier mein jate hain',
  event: 'Event', eventPoints: '{n} points', eventDesc: 'Shift aur sort jeeto, points kamao, inaam lo',
  ev_chaiCup: 'Weekly Chai Cup', ev_ramzan: 'Ramzan Iftar Rush', ev_eidFitr: 'Chand Raat + Eid', ev_eidAdha: 'Eid-ul-Adha BBQ', ev_cricket: 'Cricket Night Rush',
  ev_independence: 'Azadi Rush', ev_monsoon: 'Barish ki Chai', ev_basant: 'Basant Patang', ev_shaadi: 'Shaadi Season', ev_winterFog: 'Dhund wali Sardi',
  shop: 'Dukaan', starterPack: "Ammi's Starter Pack", starterDesc: '1000 coins + 3 boosters + Mor truck-art', endsIn: 'Khatam: {t}',
  removeAds: 'Remove Ads', removeAdsDesc: 'Ek dafa, hamesha ke liye — majboori wale ads khatam. Inaam wale ads sirf tumhari marzi se.',
  gemsPack: '{n} Gems', cosmetics: 'Sajawat (sirf shakal, taqat nahi)', buy: 'Lo', owned: 'Tumhara ✓', equip: 'Lagao', equipped: 'Laga hua',
  demoPurchase: 'Demo purchase — asli payment abhi nahi lagi. Le lo?', boughtThanks: 'Shukriya! 💛',
  boostersShop: 'Boosters (coins se)',
  settings: 'Settings', language: 'Zuban', sound: 'Awaaz', haptics: 'Vibration', on: 'On', off: 'Off', resetProgress: 'Sab progress mitao', resetConfirm: 'Pakka? Sab mit jayega.',
  offlineTitle: 'Tumhari ghair-maujudgi mein…', offlineEarned: 'Dhabe ne {n} coins kamaye ({h} ghante)', offlineCap: '(8 ghante ki had puri — jaldi aao!)',
  welcomeBack: 'Welcome back! 🎉', welcomeDays: '{n} din baad aaye ho — ye tohfa tumhare liye. Streak bhi ruki hui hai, zero nahi hui.',
  chest: 'Chest! 🎁', chestEvery5: 'Har 5 level pe chest', reward: 'Inaam',
  adWatching: 'Ad chal raha hai… (demo)', adThanks: 'Inaam mil gaya!', adLimit: 'Aaj ke ads khatam (5/din)',
  interstitial: 'Ad break (demo) — {n}', bannerAd: 'Banner ad (demo)',
  radio: 'Dhaba Radio', shareCard: 'Share card', shareClip: 'Share Clip (15 sec)', shareFail: 'Share your fail', shareText: 'Tandoor Tycoon mein meri chai! Can you do better? ☕🔥',
  making: 'Clip ban rahi hai…', saved: 'Save ho gaya',
  you: 'Tum',
  minigames: 'Mini-games', minigamesDesc: '30 second ka khel — jeeto to booster main game ke liye', parathaFlip: 'Paratha Flip', kettleTap: 'Kettle Tap',
  parathaHelp: 'Paratha sunehra ho to PALTO dabao. Kacha ya jala = koi point nahi.', kettleHelp: 'Ubalti kettle pe tap karo, warna chai gir jayegi!',
  flip: 'PALTO! 🫓', raw: 'Kacha! 😬', burnt: 'Jal gaya! 🔥', miniDone: 'Khel khatam — {n} points', miniFree: 'Aaj ka muft khel',
  seasonPass: 'Season Pass', seasonEnds: '{n} din baqi', freeTrack: 'Muft', goldTrack: 'Golden', buyGold: 'Golden Pass lo', tierN: 'Tier {n}',
  goldDesc: 'Sirf sajawat + aasani. Level kabhi pass ke peeche band nahi.', xp: '{n} XP',
  pets: 'Pets', pet_billi: 'Billi (Mano)', pet_tota: 'Tota (Mithu)', petDesc_billi: 'Khush ho to har shift mein khud customers serve karti hai.', petDesc_tota: 'Khush ho to roz ek muft booster laata hai.',
  adopt: 'Ghar lao', feed: 'Khilao (40 🪙)', happy: 'Khush 😺', hungry: 'Bhooka 😿', billiServed: '🐈 Mano ne serve kiya!', totaGift: '🦜 Mithu tohfa laya!',
  challenge: 'Dost ka Challenge', challengeSort: 'Level {l} ko {t} ya kam chaalon mein solve karo', challengeServe: 'Shift {l} mein {t}+ coins kamao',
  challengeWin: 'Challenge jeet liya! 🏆', challengeLose: 'Thora reh gaya! Dobara try karo', challengeShare: 'Dost ko challenge bhejo',
  slot_glass: 'Glass', slot_outfit: 'Libaas', slot_truck: 'Truck ka rang', slot_cloth: 'Mez-posh', passOnly: '🎫 Season Pass',
};

const en = {
  play: 'Play', next: 'Next Level ▶', retry: 'Retry', back: 'Back', close: 'Close', claim: 'Claim', claimed: 'Claimed ✓',
  collect: 'Collect', collect2x: 'Collect 2× (Ad)', share: 'Share', restart: 'Restart', locked: 'Locked 🔒', ok: 'OK',
  dhaba: 'My Dhaba', hard: 'Hard', boss: 'Boss', vip: 'VIP Table', wedding: 'Wedding Shift Boss', recovery: 'Easy',
  moves: 'Moves: {n}', deadEnd: 'Stuck! Restart is quick 🔄', noMoves: 'No moves left — Undo or Restart',
  sortWin: 'Well done! Chai sorted', shiftWin: 'Shift over — amazing!', shiftFail: 'Shift over',
  nearMiss: 'Only {n} customers short of {x} stars!',
  perfect: 'Perfect! ✨', good: 'Good!', weak: 'Okay…', spill: 'Spilled! 💦', wrongChai: 'Wrong chai!', left: 'Customer left 😞',
  pourHold: 'Hold to POUR', pickChai: 'Pick a chai', pickCustomer: 'Tap a customer',
  sweet_kam: 'Less sugar', sweet_zyada: 'Extra sugar', revive: '+30 sec (Ad)',
  ammiHelp2: "Ammi's help: here's a free Hint 💛", ammiHelp3: 'Ammi made the board a little easier. Try again! 💛', ammiHelpServe: "Ammi's help: customers will be more patient now 💛",
  tut1: "Assalam-o-Alaikum! I'm Ammi. Tap a glass, then another — put each chai colour in its own glass.",
  tut2: 'Great! Now the dhaba opens — tap a customer, pick the right chai, hold POUR and release on the line.',
  tut3: 'Amazing! Use stars to build your dhaba — upgrade the kettle.',
  tutDone: "That's the loop: Sort → Serve → Build. Let's go!",
  notEnoughStars: 'Need more stars — play levels!', zoneNext: 'Next area', areaChest: 'Open Area Chest 🎁', zoneDone: 'Area complete!', comingSoon: 'Coming soon',
  item_tables: 'Tables', item_charpoy: 'Charpoy', item_clock: 'Station Clock', item_banners: 'Bunting', item_bigTandoor: 'Big Tandoor', item_rooftop: 'Rooftop seating', item_lamps: 'Lamps',
  kind_speed: 'Speed', kind_holding: 'Seating', kind_decor: 'Decor',
  daily: 'Daily', day: 'Day {n}', streak: 'Streak: {n} days', streakPaused: 'Streak paused (not reset) — continue today', freezes: 'Freezes: {n} (1 free weekly)',
  freezeUsed: 'Freeze used — streak saved! 🧊', dailyChallengeDesc: "Today's board — same for everyone", done: 'Done ✓',
  dailyMissions: "Today's 3", weeklyMissions: "This week's 3",
  m_serve: 'Serve {g} chai', m_sortWin: 'Win {g} sort levels', m_perfect: 'Make {g} Perfect Pours', m_shiftWin: 'Win {g} shifts', m_spin: 'Spin the Lucky Spin',
  m_earn: 'Earn {g} coins', m_dailyChallenge: 'Do the Daily Challenge {g}×', m_upgrade: 'Make {g} dhaba upgrades',
  spinFree: 'Free spin', spinAd: 'Spin with Ad ({n})', spinDone: 'Come back tomorrow!', odds: 'Real odds',
  setReward: 'Complete set = {g} gems + {b}% tips forever', set_winterSet: 'Winter Set',
  newCard: 'New card!', dupCard: 'Duplicate → +{n} coins',
  storyLocked: 'Serve {n} times to unlock the story', newStory: 'New story unlocked!',
  streetsideNote: "Your dhaba's own page (in-game, simulated)",
  leagueNote: 'Practice league: rivals are simulated. Online board later.', beatPct: "You beat {n}% of this week's practice league",
  promoted: 'Promoted! ⬆️', top5: 'Top 5 move up a tier',
  eventDesc: 'Win shifts and sorts, earn points, claim rewards',
  ev_eidFitr: 'Chand Raat + Eid', ev_cricket: 'Cricket Night Rush', ev_independence: 'Independence Rush', ev_monsoon: 'Monsoon Chai', ev_basant: 'Basant Kites', ev_shaadi: 'Wedding Season', ev_winterFog: 'Winter Fog',
  shop: 'Shop', starterDesc: '1000 coins + 3 boosters + Peacock truck-art', endsIn: 'Ends in {t}',
  removeAds: 'Remove Ads', removeAdsDesc: 'One time, forever — no forced ads. Reward ads stay optional.',
  cosmetics: 'Cosmetics (looks only, no power)', buy: 'Get', owned: 'Owned ✓', equip: 'Equip', equipped: 'Equipped',
  demoPurchase: 'Demo purchase — no real payment yet. Get it?', boughtThanks: 'Thank you! 💛', boostersShop: 'Boosters (for coins)',
  language: 'Language', sound: 'Sound', haptics: 'Vibration', resetProgress: 'Reset all progress', resetConfirm: 'Sure? Everything will be erased.',
  offlineTitle: 'While you were away…', offlineEarned: 'Your dhaba earned {n} coins ({h} hours)', offlineCap: '(8-hour cap reached — come back sooner!)',
  welcomeDays: "Back after {n} days — here's a gift. Your streak is paused, not reset.",
  chestEvery5: 'Chest every 5 levels', reward: 'Reward',
  adWatching: 'Ad playing… (demo)', adThanks: 'Reward received!', adLimit: "Today's ads are used up (5/day)",
  interstitial: 'Ad break (demo) — {n}', shareText: 'My chai in Tandoor Tycoon! Can you do better? ☕🔥', making: 'Making clip…', saved: 'Saved', you: 'You',
  minigamesDesc: '30-second games — win boosters for the main game', parathaHelp: 'Press FLIP when the paratha is golden. Raw or burnt = no point.', kettleHelp: 'Tap a boiling kettle before it spills!',
  flip: 'FLIP! 🫓', raw: 'Raw! 😬', burnt: 'Burnt! 🔥', miniDone: 'Game over — {n} points', miniFree: "Today's free game",
  seasonEnds: '{n} days left', freeTrack: 'Free', buyGold: 'Get Golden Pass', goldDesc: 'Cosmetics + convenience only. Levels are never locked behind the pass.',
  pet_billi: 'Cat (Mano)', pet_tota: 'Parrot (Mithu)', petDesc_billi: 'When happy, serves customers by itself in every shift.', petDesc_tota: 'When happy, brings a free booster every day.',
  adopt: 'Adopt', feed: 'Feed (40 🪙)', happy: 'Happy 😺', hungry: 'Hungry 😿', billiServed: '🐈 Mano served!', totaGift: '🦜 Mithu brought a gift!',
  challenge: "Friend's Challenge", challengeSort: 'Solve level {l} in {t} moves or fewer', challengeServe: 'Earn {t}+ coins in shift {l}',
  challengeWin: 'Challenge won! 🏆', challengeLose: 'So close! Try again', challengeShare: 'Challenge a friend',
  slot_outfit: 'Outfit', slot_truck: 'Truck paint', slot_cloth: 'Tablecloth',
};

const ur = {
  play: 'کھیلو', next: 'اگلا لیول ▶', retry: 'دوبارہ', back: 'واپس', close: 'بند کرو', claim: 'لو', collect: 'جمع کرو', share: 'شیئر', restart: 'ری اسٹارٹ',
  chaiSort: 'چائے سورٹ', serveRush: 'سرو رش', dhaba: 'میرا ڈھابہ', level: 'لیول {n}', shift: 'شفٹ {n}',
  sortWin: 'شاباش! چائے سورٹ ہو گئی', shiftWin: 'شفٹ ختم — زبردست!', shiftFail: 'شفٹ ختم', perfect: 'پرفیکٹ! ✨', spill: 'گر گئی! 💦',
  pourHold: 'دبا کے رکھو — ڈالو', pickChai: 'چائے چنو', pickCustomer: 'گاہک پر ٹیپ کرو',
  sweet_kam: 'کم چینی', sweet_normal: 'نارمل', sweet_zyada: 'زیادہ چینی',
  upgrade: 'اپگریڈ', daily: 'روز', calendar: 'چائے کیلنڈر', missions: 'مشن', spin: 'لکی اسپن', album: 'البم', regulars: 'ریگولرز',
  league: 'رش لیگ', event: 'ایونٹ', shop: 'دکان', settings: 'سیٹنگز', language: 'زبان', sound: 'آواز',
  tut1: 'السلام علیکم بیٹا! میں امی ہوں۔ ایک گلاس پر ٹیپ کرو، پھر دوسرے پر — ایک رنگ کی چائے ایک گلاس میں۔',
  tutDone: 'بس یہی چکر ہے: سورٹ ← سرو ← ڈھابہ بناؤ۔ چلو!',
  ammiHelp2: 'امی کی مدد: ایک مفت ہنٹ لے لو 💛', ammiHelp3: 'امی نے بورڈ تھوڑا آسان کر دیا ہے 💛',
  welcomeBack: 'خوش آمدید! 🎉', offlineTitle: 'تمہاری غیر موجودگی میں…', radio: 'ڈھابہ ریڈیو',
};

export const DICTS = { ru, en, ur };
export const LANGS = [
  { id: 'ru', label: 'Roman Urdu' },
  { id: 'en', label: 'English' },
  { id: 'ur', label: 'اردو' },
];

let current = 'ru';
export function setLang(l) {
  current = DICTS[l] ? l : 'ru';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current === 'en' ? 'en' : current === 'ur' ? 'ur' : 'ur-Latn';
    document.documentElement.dir = current === 'ur' ? 'rtl' : 'ltr';
  }
}
export function lang() {
  return current;
}

export function t(key, vars = {}) {
  const d = DICTS[current];
  let s = d[key] ?? (current === 'ur' ? ru[key] : undefined) ?? ru[key] ?? en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', v);
  return s;
}

// Chai names stay in Roman Urdu/Urdu on purpose — they are the flavour of the game.
export const CHAI_NAMES = {
  doodhPatti: ['Doodh Patti', 'دودھ پتی'], elaichi: ['Elaichi', 'الائچی'], adrak: ['Adrak', 'ادرک'], kesar: ['Kesar', 'کیسر'],
  kashmiri: ['Kashmiri Pink', 'کشمیری'], gur: ['Gur wali', 'گڑ والی'], roohAfza: ['Rooh Afza', 'روح افزا'], pudina: ['Pudina', 'پودینہ'], qehwa: ['Qehwa', 'قہوہ'],
  samosa: ['Samosa', 'سموسہ'], pakora: ['Pakora', 'پکوڑا'], paratha: ['Paratha', 'پراٹھا'], naan: ['Tandoori Naan', 'تندوری نان'], nihari: ['Nihari', 'نہاری'],
  haleem: ['Haleem', 'حلیم'], seekhKebab: ['Seekh Kebab', 'سیخ کباب'], shamiKebab: ['Shami Kebab', 'شامی کباب'], dahiBhalla: ['Dahi Bhalla', 'دہی بھلے'],
  sheerKhurma: ['Sheer Khurma', 'شیر خرمہ'], gajarHalwa: ['Gajar Halwa', 'گاجر کا حلوہ'], jalebi: ['Jalebi', 'جلیبی'],
  mor: ['Mor', 'مور'], phool: ['Phool', 'پھول'], chandTara: ['Chand Tara', 'چاند تارا'], aankh: ['Nazar Aankh', 'آنکھ'], machli: ['Machli', 'مچھلی'],
  parinda: ['Parinda', 'پرندہ'], sher: ['Sher (rare)', 'شیر'], dil: ['Dil', 'دل'],
};
export function itemName(id) {
  const n = CHAI_NAMES[id];
  if (!n) return id;
  return current === 'ur' ? n[1] : n[0];
}

export const REGULAR_TEXT = {
  sherKhan: { name: 'Ustad Sher Khan', role: ['Truck driver', 'Truck driver'], beats: [
    ['Peshawar se Karachi ka route hai beta. Chai garam ho, baat lambi nahi!', 'Peshawar to Karachi route, kid. Make the chai hot, keep the talk short!'],
    ['Mere truck pe mor bana hai — meri beti ne rang chuna tha.', 'There is a peacock on my truck — my daughter chose the colours.'],
    ['Is dafa route lamba hai. Tumhari chai yaad aayegi. Perfect pour ki tip pakki!', 'Long route this time. I will miss your chai. Perfect pour tip is guaranteed!'],
  ] },
  zara: { name: 'Zara', role: ['Student', 'Student'], beats: [
    ['Exam kal hai aur main dhabe pe hoon. Cutting chai, kam cheeni please!', 'Exam tomorrow and I am at the dhaba. Cutting chai, less sugar please!'],
    ['Paper acha gaya! Aaj elaichi wali, celebration hai.', 'The paper went well! Elaichi today, it is a celebration.'],
    ['Scholarship mil gayi! Pehli tankhwa pe poore dhabe ko chai meri taraf se.', 'Got the scholarship! First salary: chai for the whole dhaba, on me.'],
  ] },
  bashir: { name: 'Chacha Bashir', role: ['Rickshaw wala', 'Rickshaw driver'], beats: [
    ['Station ki taaza khabar? Woh main laata hoon, Radio baad mein bolta hai!', 'Fresh station news? I bring it, the Radio repeats it later!'],
    ['Aaj ek angrez ne rickshaw mein selfie li. Mashhoor ho gaye hum!', 'A tourist took a selfie in my rickshaw today. We are famous!'],
    ['Naya rickshaw liya, truck art tumhare dhabe jaisa karwaya hai.', 'Got a new rickshaw — painted it like your dhaba truck art.'],
  ] },
  nasreen: { name: 'Sister Nasreen', role: ['Nurse', 'Nurse'], beats: [
    ['Raat ki duty se aa rahi hoon. Bas ek doodh patti aur sukoon.', 'Coming off night duty. Just a doodh patti and some peace.'],
    ['Aaj ek baby paida hua, naam Chai rakhne ka socha… mazaq tha!', 'A baby was born today, thought of naming it Chai… just kidding!'],
    ['Hospital ke staff ke liye 20 chai ka order — tumhare siwa kis pe bharosa?', '20 chai for the hospital staff — who else would I trust?'],
  ] },
  siddiqui: { name: 'Professor Siddiqui', role: ['Professor', 'Professor'], beats: [
    ['Kesar wali chai — aur saath mein Iqbal ka ek sher.', 'Kesar chai — with a couplet of Iqbal on the side.'],
    ['Mere students yahan padhte hain? Acha hai, yahan ki chai dimagh kholti hai.', 'My students study here? Good — this chai opens minds.'],
    ['Retirement ke baad ye dhaba hi meri library hoga.', 'After retirement, this dhaba will be my library.'],
  ] },
  rubina: { name: 'Rubina', role: ['Mehndi artist', 'Henna artist'], beats: [
    ['Shaadi season shuru! Kashmiri chai, aur haath mat hilana.', 'Wedding season has begun! Kashmiri chai, and do not move your hands.'],
    ['Aaj teen dulhanon ki mehndi lagayi. Thak gayi, magar khush hoon.', 'Did henna for three brides today. Tired, but happy.'],
    ['Mehndi ka design tumhare truck art se liya — sab ne pasand kiya!', 'Took the henna design from your truck art — everyone loved it!'],
  ] },
  faizi: { name: 'Faizi', role: ['Kite maker', 'Kite maker'], beats: [
    ['Basant door hai magar patang abhi se ban rahi hai.', 'Basant is far but the kites are already being made.'],
    ['Ek patang tumhare dhabe ke naam ki — "Tandoor Tycoon"!', 'One kite named after your dhaba — "Tandoor Tycoon"!'],
    ['Meri sab se oonchi patang aaj kati… phir bhi chai meethi hai.', 'My highest kite got cut today… still, the chai is sweet.'],
  ] },
  pappu: { name: 'Pappu', role: ['Cricket fan', 'Cricket fan'], beats: [
    ['Match ke din ek saath 10 chai! Team ke liye.', '10 chai at once on match day! For the team.'],
    ['Last over, 6 chahiye the… aur light chali gayi. Chai do bhai.', 'Last over, needed 6… and the power went out. Chai please.'],
    ['Hum jeet gaye! Aaj sab ki chai meri taraf se!', 'We won! Chai for everyone on me today!'],
  ] },
};

export function regText(id) {
  const r = REGULAR_TEXT[id];
  const i = current === 'en' ? 1 : 0;
  return { name: r.name, role: r.role[i], beats: r.beats.map((b) => b[i]) };
}

export const RADIO_LINES = {
  ru: [
    'Chacha Bashir: "GT Road pe aaj rush hai — chai tayyar rakho!"',
    'Mausam: shaam ko thandi hawa — doodh patti ki maang barhegi.',
    'Khabar: shehar ke sab se tez chai-wale ka record abhi tak toota nahi.',
    'Ammi ki tip: Perfect Pour pe tip zyada milti hai — line pe chhoro!',
    'Mazaq: chai thandi ho gayi? Nahi bhai, woh qehwa hai!',
    'Station se: 4 baje wali train late hai — musafir dhabe aa rahe hain.',
  ],
  en: [
    'Chacha Bashir: "Rush on GT Road today — keep the chai ready!"',
    'Weather: cool breeze this evening — doodh patti demand will rise.',
    'News: the city\'s fastest chai-wala record still stands.',
    "Ammi's tip: Perfect Pours earn bigger tips — release on the line!",
    'Joke: your chai went cold? No bro, that is qehwa!',
    'From the station: the 4 o\'clock train is late — travellers are heading to the dhaba.',
  ],
};
export function radioLines() {
  return RADIO_LINES[current === 'en' ? 'en' : 'ru'];
}
