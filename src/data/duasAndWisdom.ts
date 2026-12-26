export interface DuaItem {
  id: string;
  category: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  repetition?: string;
}

export const DUA_CATEGORIES = [
  'All',
  'Morning and Evening',
  'Before Sleeping',
  'Travelling',
  'Eating',
  'Forgiveness',
  'Protection',
  'Anxiety and Distress',
  'Gratitude',
  'Parents',
  'Knowledge',
  'Guidance',
] as const;

export const DUAS_LIBRARY: DuaItem[] = [
  {
    id: 'morning-1',
    category: 'Morning and Evening',
    title: 'Upon Entering the Morning',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'Asbahna wa asbahal-mulku lillahi, wal-hamdu lillahi, la ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa ala kulli shay\'in Qadir.',
    translation: 'We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    source: 'Sahih Muslim 2723',
    repetition: '1x Morning',
  },
  {
    id: 'evening-1',
    category: 'Morning and Evening',
    title: 'Remembrance of Sufficiency (Sayyid al-Istighfar / Protection)',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'Hasbiyallahu la ilaha illa Huwa, alayhi tawakkaltu, wa Huwa Rabbul-Arshil-Azim.',
    translation: 'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    source: 'Quran 9:129 · Sunan Abi Dawud 5081',
    repetition: '7x Morning & Evening',
  },
  {
    id: 'sleep-1',
    category: 'Before Sleeping',
    title: 'Before Resting for Sleep',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    translation: 'In Your name, O Allah, I die and I live.',
    source: 'Sahih al-Bukhari 6324',
    repetition: '1x Before Sleep',
  },
  {
    id: 'sleep-2',
    category: 'Before Sleeping',
    title: 'Entrusting the Soul to Allah',
    arabic: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
    transliteration: 'Bismika Rabbi wada\'tu janbi wa bika arfa\'uhu, in amsakta nafsi farhamha, wa in arsaltaha fahfazha bima tahfazu bihi ibadakas-salihin.',
    translation: 'In Your name, my Lord, I lie down and in Your name I rise. If You should take my soul then have mercy upon it, and if You should return it then protect it as You protect Your righteous servants.',
    source: 'Sahih al-Bukhari 6320 · Sahih Muslim 2714',
  },
  {
    id: 'travel-1',
    category: 'Travelling',
    title: 'Supplication Upon Starting a Journey',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    transliteration: 'Subhanalladhi sakh-khara lana hadha wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun.',
    translation: 'Exalted is He who has subjected this to us, and we could not have [otherwise] subdued it. And indeed we, to our Lord, will [surely] return.',
    source: 'Quran 43:13–14 · Sahih Muslim 1342',
  },
  {
    id: 'eating-1',
    category: 'Eating',
    title: 'Before Eating',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah.',
    translation: 'In the name of Allah.',
    source: 'Sahih al-Bukhari 5376 · Sahih Muslim 2022',
  },
  {
    id: 'eating-2',
    category: 'Eating',
    title: 'After Finishing a Meal',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    transliteration: 'Alhamdu lillahilladhi at\'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.',
    translation: 'All praise is due to Allah who fed me this and provided it for me without any might or power from myself.',
    source: 'Sunan Abi Dawud 4023 · Jami at-Tirmidhi 3458',
  },
  {
    id: 'forgiveness-1',
    category: 'Forgiveness',
    title: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration: 'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka, wa ana ala ahdika wa wa\'dika mastata\'tu, a\'udhu bika min sharri ma sana\'tu, abu\'u laka bini\'matika alayya, wa abu\'u bidhanbi faghfir li fa\'innahu la yaghfirudh-dhunuba illa Anta.',
    translation: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
    source: 'Sahih al-Bukhari 6306',
  },
  {
    id: 'protection-1',
    category: 'Protection',
    title: 'Seeking Complete Protection',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahilladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\'i wa Huwas-Sami\'ul-Alim.',
    translation: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    source: 'Sunan Abi Dawud 5088 · Jami at-Tirmidhi 3388',
    repetition: '3x Morning & Evening',
  },
  {
    id: 'anxiety-1',
    category: 'Anxiety and Distress',
    title: 'Prophetic Dua for Anxiety and Grief',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-hammi wal-hazan, wal-ajzi wal-kasal, wal-bukhli wal-jubn, wa dala\'id-dayni wa ghalabatir-rijal.',
    translation: 'O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debts and being overpowered by people.',
    source: 'Sahih al-Bukhari 6369',
  },
  {
    id: 'anxiety-2',
    category: 'Anxiety and Distress',
    title: 'Supplication of Prophet Yunus عليه السلام',
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin.',
    translation: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    source: 'Quran 21:87 · Jami at-Tirmidhi 3505',
  },
  {
    id: 'gratitude-1',
    category: 'Gratitude',
    title: 'Seeking Help in Remembrance and Gratitude',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    transliteration: 'Allahumma a\'inni ala dhikrika, wa shukrika, wa husni ibadatika.',
    translation: 'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
    source: 'Sunan Abi Dawud 1522 · Sunan an-Nasa\'i 1303',
  },
  {
    id: 'parents-1',
    category: 'Parents',
    title: 'Quranic Dua for One\'s Parents',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: 'Rabbir-hamhuma kama rabbayani saghira.',
    translation: 'My Lord, have mercy upon them as they brought me up [when I was] small.',
    source: 'Quran 17:24',
  },
  {
    id: 'knowledge-1',
    category: 'Knowledge',
    title: 'Asking for Increase in Knowledge',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni ilma.',
    translation: 'My Lord, increase me in knowledge.',
    source: 'Quran 20:114',
  },
  {
    id: 'knowledge-2',
    category: 'Knowledge',
    title: 'Beneficial Knowledge and Pure Provision',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration: 'Allahumma inni as\'aluka ilman nafi\'an, wa rizqan tayyiban, wa amalan mutaqabbalan.',
    translation: 'O Allah, indeed I ask You for beneficial knowledge, goodly provision, and accepted deeds.',
    source: 'Sunan Ibn Majah 925',
  },
  {
    id: 'guidance-1',
    category: 'Guidance',
    title: 'Guidance, Piety, Chastity and Contentment',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    transliteration: 'Allahumma inni as\'alukal-huda wat-tuqa wal-afafa wal-ghina.',
    translation: 'O Allah, I ask You for guidance, piety, self-restraint, and richness of the soul.',
    source: 'Sahih Muslim 2721',
  },
];

export interface WisdomAyah {
  id: string;
  category: string;
  surahName: string;
  reference: string;
  arabic: string;
  translation: string;
  context: string;
}

export const WISDOM_CATEGORIES = [
  'All',
  'Patience during hardship',
  'Hope during sadness',
  'Gratitude',
  'Fear and uncertainty',
  'Forgiveness',
  'Trust in Allah',
  'Guidance',
  'Loneliness',
  'Strength during difficulties',
] as const;

export const AYAH_FOR_EVERY_MOMENT: WisdomAyah[] = [
  {
    id: 'w-patience',
    category: 'Patience during hardship',
    surahName: 'Al-Baqarah',
    reference: 'Quran 2:153',
    arabic: 'يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ',
    translation: 'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.',
    context: 'Patience (Sabr) in the Quran is active steadiness paired with Salah. The verse reminds believers of Allah\'s supportive presence alongside perseverance.',
  },
  {
    id: 'w-hope',
    category: 'Hope during sadness',
    surahName: 'Ad-Duha',
    reference: 'Quran 93:3–5',
    arabic: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَلْـَٔاخِرَةُ خَيْرٌۭ لَّكَ مِنَ ٱلْأُولَىٰ',
    translation: 'Your Lord has not taken leave of you, [O Muhammad], nor has He detested [you]. And the Hereafter is better for you than the first [life].',
    context: 'Revealed during a pause in revelation that deeply saddened the Prophet ﷺ, Surah Ad-Duha anchors hope in Allah\'s enduring care rather than fleeting circumstances.',
  },
  {
    id: 'w-gratitude',
    category: 'Gratitude',
    surahName: 'Ibrahim',
    reference: 'Quran 14:7',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    translation: 'If you are grateful, I will surely increase you [in favour].',
    context: 'Spoken in the narrative of Prophet Musa عليه السلام, highlighting that recognition of blessings nurtures spiritual resilience and continued growth.',
  },
  {
    id: 'w-fear',
    category: 'Fear and uncertainty',
    surahName: 'At-Talaq',
    reference: 'Quran 65:2–3',
    arabic: 'وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُۥ مَخْرَجًۭا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    translation: 'And whoever fears Allah — He will make for him a way out, and will provide for him from where he does not expect.',
    context: 'This verse connects God-consciousness (Taqwa) with moral clarity when navigating uncertain transitions, reminding the heart that provision comes from avenues unseen.',
  },
  {
    id: 'w-forgiveness',
    category: 'Forgiveness',
    surahName: 'Az-Zumar',
    reference: 'Quran 39:53',
    arabic: 'قُلْ يَـٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا',
    translation: 'Say, "O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins."',
    context: 'Widely cited by classical scholars as one of the most hope-filled verses regarding sincere repentance (Tawbah), addressing people who feel weighed down by past mistakes.',
  },
  {
    id: 'w-trust',
    category: 'Trust in Allah',
    surahName: 'Ali Imran',
    reference: 'Quran 3:173',
    arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    translation: 'Sufficient for us is Allah, and [He is] the best Disposer of affairs.',
    context: 'Recited by the early companions when facing overwhelming odds; Tawakkul combines practical preparation with inner reliance on Allah\'s wisdom.',
  },
  {
    id: 'w-guidance',
    category: 'Guidance',
    surahName: 'Al-Fatihah',
    reference: 'Quran 1:6',
    arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ',
    translation: 'Guide us to the straight path.',
    context: 'Recited in every unit of Salah, teaching that guidance is not a one-time attainment but a continuous daily request for clarity, integrity, and steadiness.',
  },
  {
    id: 'w-loneliness',
    category: 'Loneliness',
    surahName: 'Al-Baqarah',
    reference: 'Quran 2:186',
    arabic: 'وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ',
    translation: 'And when My servants ask you, [O Muhammad], concerning Me — indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.',
    context: 'Notice that Allah answers directly ("Indeed I am near") without an intermediary verb "Say", reflecting immediate nearness to the person calling out in solitude.',
  },
  {
    id: 'w-strength',
    category: 'Strength during difficulties',
    surahName: 'Al-Baqarah',
    reference: 'Quran 2:286',
    arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    translation: 'Allah does not charge a soul except [with that within] its capacity.',
    context: 'A foundational Quranic principle affirming divine justice and mercy: every responsibility and trial falls within the measure of strength Allah knows a soul can carry.',
  },
];
