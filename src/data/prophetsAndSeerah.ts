export interface ProphetProfile {
  id: string;
  order: number;
  name: string;
  arabicName: string;
  title: string;
  isUlulAzm: boolean;
  eraSummary: string;
  community: string;
  quranMentions: string;
  mainCause: string;
  historyAndContext: string;
  summary: string;
  keyEvents: string[];
  majorUlulAzmHistory?: Array<{ phase: string; detail: string }>;
  lessons: string[];
  quranReferences: Array<{ reference: string; highlight: string }>;
}

export const PROPHETIC_KNOWLEDGE_NOTES = {
  namedInQuran: {
    figure: '25',
    title: 'Prophets Mentioned by Name in the Quran',
    detail:
      'Twenty-five Prophets and Messengers are explicitly named in the Noble Quran, from Prophet Adam (عليه السلام) to the Seal of the Prophets, Muhammad ﷺ.',
  },
  reportedTotal: {
    figure: '124,000',
    title: 'Reported Total in Islamic Narrations',
    detail:
      'A figure of 124,000 prophets (including 313 or 315 messengers) appears in narrations recorded in Musnad Ahmad and Sahih Ibn Hibban; however, Hadith scholars note the chain of narration for this specific count is disputed and not definitively established.',
  },
  ululAzm: {
    figure: '5',
    title: 'Ulul Azm (Messengers of Great Determination)',
    detail:
      'Five Messengers distinguished for extraordinary steadfastness through severe trials (Quran 46:35 & 33:7): Nuh (عليه السلام), Ibrahim (عليه السلام), Musa (عليه السلام), Isa (عليه السلام), and Muhammad ﷺ.',
  },
};

export const PROPHETS_LIBRARY: ProphetProfile[] = [
  {
    id: 'adam',
    order: 1,
    name: 'Adam (عليه السلام)',
    arabicName: 'آدَم',
    title: 'First Human & Prophet of Allah',
    isUlulAzm: false,
    eraSummary: 'Beginning of Human History',
    community: 'First Human Family',
    quranMentions: 'Mentioned 25 times in the Quran',
    mainCause:
      'Establishing human stewardship (Khilafah) on Earth, recognizing the Oneness of Allah, and teaching sincere repentance (Tawbah).',
    historyAndContext:
      'Created directly by Allah from clay and honoured above the angels with knowledge of names. After slipping out of forgetfulness in the Garden, Adam and Hawwa turned immediately to Allah in repentance and began human civilization on Earth.',
    summary:
      'Created directly by Allah and honoured with knowledge of the names of all things. His story establishes human dignity, moral accountability, and the pathway of sincere repentance.',
    keyEvents: [
      'Honoured by Allah above the angels through knowledge.',
      'Placed in the Garden alongside Hawwa with clear guidance.',
      'Slipped due to forgetfulness and turned immediately to Allah in repentance.',
      'Appointed as Khalifah (steward) on Earth.',
    ],
    lessons: [
      'True nobility comes from knowledge, humility, and moral stewardship.',
      'Repentance (Tawbah) restores dignity when one acknowledges mistakes.',
      'Despair is from Shaytan; returning to Allah is the Prophetic way.',
    ],
    quranReferences: [
      { reference: 'Quran 2:30–37', highlight: 'Creation, knowledge, and receiving words of repentance from Allah.' },
      { reference: 'Quran 7:23', highlight: 'The prayer of repentance: "Our Lord, we have wronged ourselves..."' },
    ],
  },
  {
    id: 'idris',
    order: 2,
    name: 'Idris (عليه السلام)',
    arabicName: 'إِدْرِيس',
    title: 'The Truthful Prophet Raised High',
    isUlulAzm: false,
    eraSummary: 'Early Antiquity (between Adam and Nuh)',
    community: 'Early descendants of Adam',
    quranMentions: 'Mentioned 2 times (Surah Maryam & Al-Anbiya)',
    mainCause:
      'Calling humanity to truthfulness, contemplation, and devotion to Allah; traditionally associated in classical works with early writing and craftsmanship.',
    historyAndContext:
      'Described in Surah Maryam (19:56–57) as a Siddiq (man of truth) and a Prophet whom Allah raised to an exalted station. Classical historians note his devotion to teaching wisdom and discipline.',
    summary:
      'Praised in the Quran for truthfulness and patience, and elevated by Allah to a high station.',
    keyEvents: [
      'Proclaimed upright worship and moral truthfulness in early human history.',
      'Honoured by Allah as a Siddiq (truthful) and Nabi.',
      'Raised to an exalted station (Makan Aliyy) as stated in Quran 19:57.',
    ],
    lessons: [
      'Truthfulness (Sidq) and patience elevate a believer in rank with Allah.',
      'Wisdom and craftsmanship serve faith when anchored in devotion.',
    ],
    quranReferences: [
      { reference: 'Quran 19:56–57', highlight: '"Indeed, he was a man of truth and a prophet. And We raised him to a high station."' },
      { reference: 'Quran 21:85–86', highlight: 'Counted among the patient and righteous admitted into Allah\'s mercy.' },
    ],
  },
  {
    id: 'nuh',
    order: 3,
    name: 'Nuh (عليه السلام)',
    arabicName: 'نُوح',
    title: 'First of the Ulul Azm · Messenger of Steadfastness',
    isUlulAzm: true,
    eraSummary: 'Ancient Mesopotamia / Early Antiquity',
    community: 'People of Nuh (earliest idol-worshipping nation)',
    quranMentions: 'Mentioned 43 times; Surah 71 is named Nuh',
    mainCause:
      'Calling humanity back from the earliest emergence of idolatry (Wadd, Suwa, Yaghuth, Ya\'uq, Nasr) to pure Tawhid (worship of Allah alone) for 950 years.',
    historyAndContext:
      'Sent when pious ancestors were venerated as idols. Nuh called his people day and night, publicly and privately, enduring centuries of mockery from elite leaders until Allah commanded him to build the Ark and saved the believers from the Great Flood.',
    summary:
      'One of the five Ulul Azm Messengers. Called his people for 950 years with tireless compassion and built the Ark under divine command.',
    keyEvents: [
      '950 years of patient calling toward Tawhid (Quran 29:14).',
      'Endured rejection by wealthy elites who dismissed his humble followers.',
      'Constructed the Ark inland under divine revelation despite ridicule.',
      'Saved with the believers and pairs of creatures during the Great Flood.',
    ],
    majorUlulAzmHistory: [
      {
        phase: 'Rise of Idolatry & 950-Year Mission',
        detail:
          'When people turned memorials of righteous forebears into idols, Nuh became the first Messenger sent to confront systemic polytheism, preaching persistently for 950 years (Quran 29:14; 71:5–9).',
      },
      {
        phase: 'Social Rejection & Building the Ark',
        detail:
          'Arrogant elites demanded he dismiss the poor believers before they would listen—a demand Nuh firmly refused (Quran 11:27–31). Commanded by Allah, he built the Ark far from open waters while passersby mocked him.',
      },
      {
        phase: 'The Great Flood & Trial of Family',
        detail:
          'When waters gushed forth and waves rose like mountains, Nuh pleaded for his disbelieving son, learning that spiritual kinship and righteousness supersede blood ties alone (Quran 11:42–46).',
      },
      {
        phase: 'Renewal of Righteous Humanity',
        detail:
          'The Ark came to rest upon Mount Judi, and Allah greeted Nuh with peace and blessings for future generations (Quran 11:44–48).',
      },
    ],
    lessons: [
      'Success in calling to truth is measured by faithfulness, not immediate numbers.',
      'Never compromise the dignity of humble believers for elite approval.',
      'Steady perseverance over centuries defines Ulul Azm resolve.',
    ],
    quranReferences: [
      { reference: 'Quran 71:1–28', highlight: 'Nuh\'s sustained, compassionate invitation to his people.' },
      { reference: 'Quran 11:36–48', highlight: 'Building the Ark, the Great Flood, and resting on Mount Judi.' },
    ],
  },
  {
    id: 'hud',
    order: 4,
    name: 'Hud (عليه السلام)',
    arabicName: 'هُود',
    title: 'Messenger to the People of \'Ad',
    isUlulAzm: false,
    eraSummary: 'Al-Ahqaf (Southern Arabia)',
    community: 'The Tribe of \'Ad',
    quranMentions: 'Mentioned 7 times; Surah 11 is named Hud',
    mainCause:
      'Warning the physically mighty and architecturally proud civilization of \'Ad against arrogance, tyranny, and idol worship.',
    historyAndContext:
      '\'Ad built monumental lofty pillars in Al-Ahqaf and boasted "Who is stronger than us?" Hud called them to humility, gratitude to Allah, and justice, before a fierce seven-night wind destroyed the arrogant while saving Hud and the believers.',
    summary:
      'Sent to his kinsmen of \'Ad to dismantle arrogance and remind them that true strength belongs to Allah alone.',
    keyEvents: [
      'Confronted the monuments and boastful might of \'Ad with calm tawakkul.',
      'Defied threats from idol worshippers, placing complete trust in Allah (Quran 11:54–56).',
      'Believers were saved while a furious wind swept away the arrogant.',
    ],
    lessons: [
      'Material power and architectural grandeur do not shield a society from moral collapse.',
      'Unshakeable trust in Allah removes fear of human intimidation.',
    ],
    quranReferences: [
      { reference: 'Quran 11:50–60', highlight: 'Hud\'s fearless declaration of reliance upon Allah.' },
      { reference: 'Quran 26:123–140', highlight: 'Warning \'Ad against building monuments in vanity and oppressing others.' },
    ],
  },
  {
    id: 'salih',
    order: 5,
    name: 'Salih (عليه السلام)',
    arabicName: 'صَالِح',
    title: 'Messenger to the People of Thamud',
    isUlulAzm: false,
    eraSummary: 'Al-Hijr / Mada\'in Salih (Northern Arabia)',
    community: 'The Tribe of Thamud',
    quranMentions: 'Mentioned 9 times in the Quran',
    mainCause:
      'Calling Thamud to abandon idolatry, stop spreading corruption in the land, and honour the miraculous She-Camel (Naqat Allah) as a test of obedience.',
    historyAndContext:
      'Thamud carved grand homes into mountains after \'Ad. They demanded a clear sign, and Allah brought forth a miraculous she-camel with shared water rights. Nine corrupt leaders plotted to hamstring her, leading to the thunderous blast (Sayhah) that ended Thamud.',
    summary:
      'Sent to Thamud with the clear sign of the She-Camel, calling for moral restraint and reverence for Allah\'s boundaries.',
    keyEvents: [
      'Reminded Thamud of their blessings in fertile valleys and mountain dwellings.',
      'Presented the miraculous She-Camel with alternating water-drinking days.',
      'Saved with the believers when Thamud defied the sign and slew the camel.',
    ],
    lessons: [
      'Demanding miracles without sincere humility hardens hearts further.',
      'Sharing vital resources fairly is a moral test from Allah.',
    ],
    quranReferences: [
      { reference: 'Quran 7:73–79', highlight: 'The sign of the She-Camel and consequence of arrogance.' },
      { reference: 'Quran 27:45–53', highlight: 'The plot of the nine corrupt figures in the city.' },
    ],
  },
  {
    id: 'ibrahim',
    order: 6,
    name: 'Ibrahim (عليه السلام)',
    arabicName: 'إِبْرَاهِيم',
    title: 'Ulul Azm · Khalilullah (Friend of Allah)',
    isUlulAzm: true,
    eraSummary: 'Mesopotamia, Levant, Egypt & Makkah',
    community: 'People of Ur / Babylon & Patriarch of Monotheism',
    quranMentions: 'Mentioned 69 times; Surah 14 is named Ibrahim',
    mainCause:
      'Championing pure monotheism (Millat Ibrahim) through reasoned inquiry, uncompromising sacrifice, and establishing the Sacred House (Ka\'bah) in Makkah.',
    historyAndContext:
      'Challenged both household and royal idolatry in Mesopotamia, survived being thrown into a blazing fire by Allah\'s miracle, migrated across the Levant and Egypt, settled Hajar and Ismail in barren Makkah, endured the test of sacrificing his son, and raised the foundations of the Ka\'bah.',
    summary:
      'Second of the Ulul Azm Messengers and spiritual patriarch of monotheism, honoured as Khalilullah (Intimate Friend of Allah).',
    keyEvents: [
      'Reasoned from stars, moon, and sun to the Eternal Creator.',
      'Protected in the blazing fire ("O fire, be coolness and safety for Ibrahim").',
      'Settled Hajar and Ismail in Makkah; emergence of Zamzam.',
      'Passed the ultimate test of willingness to sacrifice Ismail and rebuilt the Ka\'bah.',
    ],
    majorUlulAzmHistory: [
      {
        phase: 'Reasoned Debate & Confrontation with Tyranny',
        detail:
          'Ibrahim broke the idols except the largest one to expose their helplessness (Quran 21:57–63), and debated the tyrant king on life, death, and the rising of the sun (Quran 2:258).',
      },
      {
        phase: 'The Blazing Fire & Migration (Hijrah)',
        detail:
          'Cast into an immense furnace, Allah commanded: "O fire, be coolness and peace upon Ibrahim" (Quran 21:69). He then migrated across the Levant in devotion to Allah.',
      },
      {
        phase: 'Trial of Makkah, Zamzam & Ultimate Sacrifice',
        detail:
          'Leaving Hajar and infant Ismail in the arid valley of Makkah with trust in Allah led to the spring of Zamzam. Later, both father and son submitted willingly to Allah\'s command in a dream before Allah ransomed Ismail with a great sacrifice (Quran 37:102–107).',
      },
      {
        phase: 'Building the Ka\'bah & Praying for a Final Messenger',
        detail:
          'Together with Ismail, Ibrahim raised the foundations of Al-Ka\'bah and prayed for a Messenger from their descendants—a prayer answered in Prophet Muhammad ﷺ (Quran 2:127–129).',
      },
    ],
    lessons: [
      'Faith and sound reason walk together when seeking truth.',
      'Total submission and sacrifice open generations of spiritual blessing.',
    ],
    quranReferences: [
      { reference: 'Quran 6:74–83', highlight: 'Ibrahim\'s reflective dialogue leading to pure monotheism.' },
      { reference: 'Quran 2:124–129', highlight: 'Raising the Ka\'bah and praying for Makkah and future generations.' },
    ],
  },
  {
    id: 'lut',
    order: 7,
    name: 'Lut (عليه السلام)',
    arabicName: 'لُوط',
    title: 'Messenger of Moral Purity',
    isUlulAzm: false,
    eraSummary: 'Contemporaneous with Ibrahim · Cities of the Plain (Sodom)',
    community: 'People of Sodom and Gomorrah',
    quranMentions: 'Mentioned 27 times in the Quran',
    mainCause:
      'Calling his city away from grave moral corruption, highway robbery, and violation of guests toward dignity and righteousness.',
    historyAndContext:
      'Nephew of Prophet Ibrahim who migrated with him and was sent to the cities near the Dead Sea. Despite years of warning, the townspeople mocked purity and threatened him; angels came as guests and led Lut and his faithful family out before dawn.',
    summary:
      'Sent to warn a city consumed by moral transgression and hostility toward travellers and purity.',
    keyEvents: [
      'Stood virtually alone defending ethical purity and hospitality.',
      'Hosted angelic messengers disguised as travellers.',
      'Departed by night with his believing family before the town was overturned.',
    ],
    lessons: [
      'Courageous moral integrity stands firm even when society normalizes wrongdoing.',
      'Truth cannot be suppressed by mocking the righteous.',
    ],
    quranReferences: [
      { reference: 'Quran 11:77–83', highlight: 'Arrival of the angelic guests and departure before dawn.' },
      { reference: 'Quran 26:160–175', highlight: 'Lut\'s earnest appeal to his community.' },
    ],
  },
  {
    id: 'ismail',
    order: 8,
    name: 'Ismail (عليه السلام)',
    arabicName: 'إِسْمَاعِيل',
    title: 'The Forbearing Son & Keeper of Covenant',
    isUlulAzm: false,
    eraSummary: 'Makkah (Hijaz)',
    community: 'Early Settlers of Makkah & Jurhum',
    quranMentions: 'Mentioned 12 times in the Quran',
    mainCause:
      'Upholding complete submission to Allah, truthfulness to promises (Sadiq al-Wa\'d), establishing Salah and Zakat in his household, and co-building the Ka\'bah.',
    historyAndContext:
      'Firstborn son of Ibrahim and Hajar, raised beside the spring of Zamzam in Makkah. Celebrated in Surah As-Saffat for calmly submitting to Allah\'s command in his father\'s vision and assisting Ibrahim in raising the walls of Al-Ka\'bah.',
    summary:
      'Model of filial devotion, patience, and keeping covenants; ancestor of Prophet Muhammad ﷺ.',
    keyEvents: [
      'Brought up in Makkah beside the spring of Zamzam.',
      'Submitted willingly to the divine test alongside his father Ibrahim.',
      'Raised the foundations of the Sacred House (Al-Ka\'bah) with Ibrahim.',
    ],
    lessons: [
      'Fulfilling promises and encouraging family prayer are marks of true nobility.',
      'Patience under divine command brings eternal honour.',
    ],
    quranReferences: [
      { reference: 'Quran 19:54–55', highlight: '"Indeed, he was true to his promise, and he was a messenger and a prophet."' },
      { reference: 'Quran 37:102', highlight: '"O my father, do as you are commanded. You will find me, if Allah wills, of the steadfast."' },
    ],
  },
  {
    id: 'ishaq',
    order: 9,
    name: 'Ishaq (عليه السلام)',
    arabicName: 'إِسْحَاق',
    title: 'Blessed Son of Glad Tidings',
    isUlulAzm: false,
    eraSummary: 'Canaan / Levant',
    community: 'Household of Ibrahim in Canaan',
    quranMentions: 'Mentioned 17 times in the Quran',
    mainCause:
      'Continuing the prophetic covenant of monotheism and righteous leadership across the Levant.',
    historyAndContext:
      'Born to Ibrahim and Sarah in old age as miraculous glad tidings announced by angels (Quran 11:71). Father of Ya\'qub and grandfather of Yusuf, carrying forward the line of Banu Isra\'il Prophets.',
    summary:
      'Miraculously granted to Ibrahim and Sarah in advanced age, blessed with wisdom and righteous progeny.',
    keyEvents: [
      'Birth foretold by angels bringing glad tidings to Sarah and Ibrahim.',
      'Guided as a righteous leader inspiring goodness and regular prayer.',
    ],
    lessons: [
      'Allah\'s power transcends age and human expectation.',
      'Faithful legacy passes across generations through prayer and upright example.',
    ],
    quranReferences: [
      { reference: 'Quran 11:71–73', highlight: 'Glad tidings of Ishaq and after him Ya\'qub.' },
      { reference: 'Quran 38:45–47', highlight: 'Honoured among the possessors of strength and vision.' },
    ],
  },
  {
    id: 'yaqub',
    order: 10,
    name: 'Yaqub (عليه السلام)',
    arabicName: 'يَعْقُوب',
    title: 'Isra\'il · Exemplar of Beautiful Patience',
    isUlulAzm: false,
    eraSummary: 'Canaan & Egypt',
    community: 'Twelve Tribes of Banu Isra\'il',
    quranMentions: 'Mentioned 16 times in the Quran',
    mainCause:
      'Preserving pure monotheism across his twelve sons and demonstrating Sabr Jamil (beautiful patience) and unshakeable hope in Allah\'s mercy.',
    historyAndContext:
      'Son of Ishaq and father of Yusuf. Even after losing sight from years of grief over Yusuf\'s disappearance, he never despaired of Allah\'s relief and urged his sons on his deathbed to die only in submission to the One God (Quran 2:133).',
    summary:
      'Patriarch of the Twelve Tribes who taught that grieving with faith never turns into despair of Allah.',
    keyEvents: [
      'Endured decades of separation from Yusuf with "beautiful patience" (Sabr Jamil).',
      'Advised his sons against despair: "Never despair of relief from Allah" (Quran 12:87).',
      'Reunited with Yusuf in Egypt and gathered his family in gratitude.',
    ],
    lessons: [
      'Deep grief and unwavering hope in Allah can coexist in a believer\'s heart.',
      'A parent\'s greatest bequest to children is steadfast faith.',
    ],
    quranReferences: [
      { reference: 'Quran 12:83–87', highlight: 'Sabr Jamil and trusting Allah\'s mercy during prolonged loss.' },
      { reference: 'Quran 2:132–133', highlight: 'Deathbed testament confirming pure monotheism.' },
    ],
  },
  {
    id: 'yusuf',
    order: 11,
    name: 'Yusuf (عليه السلام)',
    arabicName: 'يُوسُف',
    title: 'Prophet of Integrity, Wisdom & Forgiveness',
    isUlulAzm: false,
    eraSummary: 'Canaan & Egypt',
    community: 'Household of Egypt & Tribes of Yaqub',
    quranMentions: 'Mentioned 27 times; Surah 12 (Ahsan al-Qasas)',
    mainCause:
      'Upholding chastity, moral integrity in adversity, wise economic stewardship during famine, and complete forgiveness when empowered.',
    historyAndContext:
      'Cast into a well by jealous brothers, sold in Egypt, falsely imprisoned after refusing moral temptation, and later appointed steward of Egypt\'s granaries after interpreting the king\'s dream. When his brothers stood helpless before him, he forgave them completely.',
    summary:
      'His complete narrative occupies Surah Yusuf—honoured as "the best of stories" for illustrating integrity and mercy.',
    keyEvents: [
      'Prophetic dream in youth and separation from his father Yaqub.',
      'Refusal of moral compromise and unjust imprisonment.',
      'Interpretation of the king\'s dream and stewardship during seven years of famine.',
      'Reunion with his family and full forgiveness of his brothers.',
    ],
    lessons: [
      'Moral integrity in private preserves honour over time.',
      'Forgiveness when holding power reflects true spiritual strength.',
    ],
    quranReferences: [
      { reference: 'Quran 12:90–92', highlight: '"No blame will there be upon you today. May Allah forgive you."' },
      { reference: 'Quran 12:101', highlight: 'Yusuf\'s prayer: "Cause me to die a Muslim and join me with the righteous."' },
    ],
  },
  {
    id: 'ayyub',
    order: 12,
    name: 'Ayyub (عليه السلام)',
    arabicName: 'أَيُّوب',
    title: 'Symbol of Steadfastness in Trial',
    isUlulAzm: false,
    eraSummary: 'Levant / Region of Hawran',
    community: 'His family and regional followers',
    quranMentions: 'Mentioned 4 times in the Quran',
    mainCause:
      'Demonstrating gratitude in prosperity and dignified, uncomplaining patience during severe physical illness and loss.',
    historyAndContext:
      'Blessed with wealth and family, Ayyub endured prolonged illness and bereavement without losing faith. When he called softly upon Allah ("Harm has touched me, and You are the Most Merciful of the merciful"), Allah commanded him to strike the earth for a cool healing spring and restored his family twofold.',
    summary:
      'Celebrated across the Quran as an exemplary servant ("What an excellent servant! Indeed, he was one repeatedly turning back to Allah").',
    keyEvents: [
      'Endured prolonged affliction of health and loss with steadfast gratitude.',
      'Made a humble, tender supplication without bitterness.',
      'Healed by a cool spring and blessed with restored family and mercy.',
    ],
    lessons: [
      'Turning to Allah gently in pain preserves spiritual serenity.',
      'True patience is measured during sudden loss, not only comfort.',
    ],
    quranReferences: [
      { reference: 'Quran 21:83–84', highlight: 'Ayyub\'s supplication and Allah\'s immediate mercy.' },
      { reference: 'Quran 38:41–44', highlight: 'The healing spring and divine praise for his steadfastness.' },
    ],
  },
  {
    id: 'shuayb',
    order: 13,
    name: 'Shu\'ayb (عليه السلام)',
    arabicName: 'شُعَيْب',
    title: 'Orator of the Prophets · Messenger to Madyan',
    isUlulAzm: false,
    eraSummary: 'Madyan (Northwestern Arabia / Sinai border)',
    community: 'People of Madyan & Companions of the Wood (Al-Aykah)',
    quranMentions: 'Mentioned 11 times in the Quran',
    mainCause:
      'Calling Madyan to worship Allah alone and championing economic justice—ending short-measuring, cheating in weights, and highway exploitation.',
    historyAndContext:
      'Known classically as Khatib al-Anbiya (Eloquent Speaker of the Prophets). His people mocked him by asking if his prayers really dictated how they used their wealth; after rejecting reform, they were overtaken by a trembling earthquake and day of shadow.',
    summary:
      'Connected spiritual worship directly with commercial honesty, fair weights, and social ethics.',
    keyEvents: [
      'Preached fair trade: "Give full measure and weight in justice" (Quran 11:85).',
      'Declared that his sole aim was reform to the best of his ability (Quran 11:88).',
      'Saved with believers before the Earthquake overtook corrupt Madyan.',
    ],
    lessons: [
      'Islamic worship is inseparable from ethical business and fair dealings.',
      'Reform begins with sincere intention and reliance on Allah.',
    ],
    quranReferences: [
      { reference: 'Quran 11:84–95', highlight: 'Shu\'ayb\'s eloquent defence of commercial integrity and reform.' },
      { reference: 'Quran 7:85–93', highlight: 'Warning against blocking paths and defrauding people.' },
    ],
  },
  {
    id: 'musa',
    order: 14,
    name: 'Musa (عليه السلام)',
    arabicName: 'مُوسَى',
    title: 'Ulul Azm · Kalimullah (Spoken to by Allah)',
    isUlulAzm: true,
    eraSummary: 'Egypt & Sinai Peninsula',
    community: 'Pharaoh\'s Court & Banu Isra\'il',
    quranMentions: 'Mentioned 136 times — most frequently mentioned Prophet in the Quran',
    mainCause:
      'Confronting Pharaoh\'s tyranny, liberating the enslaved Children of Israel, receiving the Tawrat (Torah), and guiding a newly freed nation toward monotheistic law.',
    historyAndContext:
      'Protected in the Nile as an infant and raised inside Pharaoh\'s palace, Musa fled to Madyan, received prophethood at Mount Tur, returned with his brother Harun to confront Pharaoh with nine clear signs, led Banu Isra\'il through the parted sea, and received the revealed Tablets at Sinai.',
    summary:
      'Third of the Ulul Azm Messengers and the Prophet most frequently narrated in the Quran, exemplifying courage against oppression and patience in community leadership.',
    keyEvents: [
      'Saved as an infant in the Nile and raised in Pharaoh\'s household.',
      'Spoken to directly by Allah at the sacred valley of Tuwa.',
      'Delivered the Children of Israel across the parted sea.',
      'Received the Torah (Tawrat) at Mount Sinai.',
    ],
    majorUlulAzmHistory: [
      {
        phase: 'Survival in the Nile & Exile in Madyan',
        detail:
          'When Pharaoh ordered newborn boys killed, Allah inspired Musa\'s mother to place him in the river, returning him to her care inside the palace (Quran 28:7–13). Later, ten years in Madyan prepared him for leadership.',
      },
      {
        phase: 'The Call at Mount Tur & Confronting Pharaoh',
        detail:
          'Spoken to directly by Allah and given the miracles of the staff and shining hand, Musa and Harun were instructed to speak gently to Pharaoh first so he might reflect (Quran 20:43–44).',
      },
      {
        phase: 'Nine Signs, Exodus & Parting of the Sea',
        detail:
          'Following the magicians\' immediate faith and nine clear signs, Musa led Banu Isra\'il out by night. Trapped before the sea, he declared: "No! Indeed, with me is my Lord; He will guide me," and the sea parted (Quran 26:62–66).',
      },
      {
        phase: 'Sinai Revelation & Leadership Trials',
        detail:
          'Musa received divine law (Alwah) on Mount Sinai, confronted the golden calf crisis with firm discipline, and trained a generation to stand in dignity and faith.',
      },
    ],
    lessons: [
      'Speak truth to injustice with composure and gentle clarity first (Quran 20:44).',
      'Even when cornered, certainty in Allah\'s guidance opens a path forward.',
    ],
    quranReferences: [
      { reference: 'Quran 20:9–48', highlight: 'The call of prophethood and instructions on speaking gently to Pharaoh.' },
      { reference: 'Quran 26:61–66', highlight: 'Confidence in Allah when trapped between Pharaoh\'s army and the sea.' },
    ],
  },
  {
    id: 'harun',
    order: 15,
    name: 'Harun (عليه السلام)',
    arabicName: 'هَارُون',
    title: 'Prophet-Partner & Spokesperson',
    isUlulAzm: false,
    eraSummary: 'Egypt & Sinai',
    community: 'Pharaoh\'s Court & Banu Isra\'il',
    quranMentions: 'Mentioned 20 times in the Quran',
    mainCause:
      'Supporting Musa with articulate speech, preserving unity among Banu Isra\'il during the Exodus, and opposing idolatry.',
    historyAndContext:
      'Appointed as Prophet at Musa\'s heartfelt prayer ("Appoint for me a minister from my family, Harun my brother," Quran 20:29–30). He stood faithfully beside Musa before Pharaoh and strove to prevent division during the crisis of the golden calf.',
    summary:
      'Honoured partner in prophethood whose eloquence and mildness complemented Musa\'s mission.',
    keyEvents: [
      'Appointed Prophet in answer to Musa\'s prayer for support.',
      'Accompanied Musa into Pharaoh\'s court without fear.',
      'Guarded community unity while Musa ascended Mount Sinai.',
    ],
    lessons: [
      'Righteous teamwork multiplies strength in serving truth.',
      'Preserving community unity while resisting falsehood requires deep wisdom.',
    ],
    quranReferences: [
      { reference: 'Quran 20:29–36', highlight: 'Musa\'s prayer and Allah granting Harun as his ministerial partner.' },
      { reference: 'Quran 20:90–94', highlight: 'Harun\'s warning against the calf and concern for community unity.' },
    ],
  },
  {
    id: 'dhul-kifl',
    order: 16,
    name: 'Dhul-Kifl (عليه السلام)',
    arabicName: 'ذُو الْكِفْل',
    title: 'The Steadfast Keeper of Responsibility',
    isUlulAzm: false,
    eraSummary: 'Ancient Levant / Mesopotamia',
    community: 'Successors of earlier prophets',
    quranMentions: 'Mentioned 2 times (Quran 21:85 & 38:48)',
    mainCause:
      'Exemplifying extraordinary patience, moral restraint under provocation, and faithfulness to a weighty pledge of upright judgement.',
    historyAndContext:
      'Named in the Quran alongside Ismail, Idris, and Al-Yasa among "the patient" and "the righteous" admitted into Allah\'s mercy. Classical commentators report he upheld a vow to judge fairly by day and worship by night without yielding to anger.',
    summary:
      'Praised twice in the Quran as one of the patient, righteous, and chosen servants of Allah.',
    keyEvents: [
      'Maintained unshakeable composure and fairness under repeated tests.',
      'Honoured in Surah Al-Anbiya and Surah Sad among the patient and best of people.',
    ],
    lessons: [
      'Fulfilling promises and controlling anger are marks of prophetic character.',
      'Quiet consistency in duty earns honour with Allah.',
    ],
    quranReferences: [
      { reference: 'Quran 21:85–86', highlight: '"And Ismail and Idris and Dhul-Kifl; all were of the patient."' },
      { reference: 'Quran 38:48', highlight: '"And remember Ismail, Al-Yasa, and Dhul-Kifl, and all are among the outstanding."' },
    ],
  },
  {
    id: 'dawud',
    order: 17,
    name: 'Dawud (عليه السلام)',
    arabicName: 'دَاوُد',
    title: 'Prophet-King & Recipient of the Zabur',
    isUlulAzm: false,
    eraSummary: 'Jerusalem & Kingdom of Israel',
    community: 'Children of Israel',
    quranMentions: 'Mentioned 16 times in the Quran',
    mainCause:
      'Establishing just governance, courageous defence of truth against tyranny (Jalut/Goliath), and heartfelt praise of Allah in the Zabur (Psalms).',
    historyAndContext:
      'As a young believer in Talut\'s army, Dawud defeated Jalut by Allah\'s permission. Later granted kingship, wisdom, and the Zabur, mountains and birds echoed his glorification of Allah, and iron was made pliable in his hands for protective craftsmanship.',
    summary:
      'Combined spiritual devotion, repentance, craftsmanship, and fair governance as a Prophet-King.',
    keyEvents: [
      'Defeated Jalut (Goliath) through faith rather than superior armour.',
      'Revealed the Zabur; mountains and birds echoed his hymns of praise.',
      'Judged disputes equitably and earned his livelihood crafting armour.',
    ],
    lessons: [
      'Governance is a trust requiring fairness and frequent repentance to Allah.',
      'Worship and honest daily work harmonize cleanly.',
    ],
    quranReferences: [
      { reference: 'Quran 2:251', highlight: 'Dawud defeating Jalut and receiving kingship and wisdom.' },
      { reference: 'Quran 38:17–26', highlight: 'His strength in worship, wisdom in judgement, and turning back to Allah.' },
    ],
  },
  {
    id: 'sulayman',
    order: 18,
    name: 'Sulayman (عليه السلام)',
    arabicName: 'سُلَيْمَان',
    title: 'Prophet-King of Wisdom & Gratitude',
    isUlulAzm: false,
    eraSummary: 'Jerusalem & Sheba (Saba\')',
    community: 'Kingdom of Israel & Queen of Sheba',
    quranMentions: 'Mentioned 17 times in the Quran',
    mainCause:
      'Demonstrating that vast authority, intellect, and mastery over natural forces remain humble instruments of gratitude and monotheistic invitation.',
    historyAndContext:
      'Inherited prophethood and kingship from Dawud. Granted understanding of the speech of birds and ants, command over wind, and upright diplomacy that guided Queen Bilqis of Sheba to recognize the One Creator.',
    summary:
      'Despite unprecedented worldly dominion, Sulayman\'s defining characteristic in the Quran was gratitude and attentiveness.',
    keyEvents: [
      'Smiled and prayed in gratitude upon hearing an ant warn its colony (Quran 27:19).',
      'Evaluated the report of the hoopoe bird and invited Queen Bilqis to monotheism.',
      'Attributed every blessing to Allah\'s favour as a test of gratitude.',
    ],
    lessons: [
      'Power and wealth are tests of gratitude, not entitlements.',
      'True wisdom listens attentively even to the smallest creatures.',
    ],
    quranReferences: [
      { reference: 'Quran 27:15–44', highlight: 'Sulayman\'s prayer of gratitude and correspondence with Queen Bilqis.' },
      { reference: 'Quran 38:30–40', highlight: 'Praised as "an excellent servant, repeatedly turning back to Allah."' },
    ],
  },
  {
    id: 'ilyas',
    order: 19,
    name: 'Ilyas (عليه السلام)',
    arabicName: 'إِلْيَاس',
    title: 'Defender of Pure Worship against Ba\'l',
    isUlulAzm: false,
    eraSummary: 'Northern Levant (Baalbek / Samaria)',
    community: 'Israelites who turned to worshipping Ba\'l',
    quranMentions: 'Mentioned 3 times in the Quran',
    mainCause:
      'Calling his people back from worshipping the idol Ba\'l to Allah, "the Best of Creators."',
    historyAndContext:
      'Sent during a period of widespread Ba\'l idolatry among Israelites in the Levant. He challenged idol worship directly and earned lasting praise across generations ("Peace be upon Ilyasin," Quran 37:130).',
    summary:
      'Fearlessly confronted Ba\'l idolatry and called his community back to the Creator of their ancestors.',
    keyEvents: [
      'Rebuked idol worship of Ba\'l and reminded his people of the Best of Creators.',
      'Honoured with enduring peace and praise among later generations.',
    ],
    lessons: [
      'True faith resists cultural pressure to normalize idolatry.',
      'Integrity leaves a legacy of peace honoured across ages.',
    ],
    quranReferences: [
      { reference: 'Quran 37:123–132', highlight: 'Ilyas confronting the worship of Ba\'l and receiving divine peace.' },
      { reference: 'Quran 6:85', highlight: 'Counted among the righteous Prophets alongside Zakariya, Yahya, and Isa.' },
    ],
  },
  {
    id: 'al-yasa',
    order: 20,
    name: 'Al-Yasa (عليه السلام)',
    arabicName: 'الْيَسَع',
    title: 'Successor to Ilyas · Guide of Righteousness',
    isUlulAzm: false,
    eraSummary: 'Levant',
    community: 'Children of Israel after Ilyas',
    quranMentions: 'Mentioned 2 times (Quran 6:86 & 38:48)',
    mainCause:
      'Sustaining the prophetic call of monotheism, law, and moral guidance after Prophet Ilyas.',
    historyAndContext:
      'Student and prophetic successor to Ilyas, continuing guidance among the Israelites during turbulent reigns. The Quran ranks him among the most outstanding and favoured servants above the worlds.',
    summary:
      'Honoured in the Quran among the chosen, upright Prophets who preserved faith after Ilyas.',
    keyEvents: [
      'Carried forward Ilyas\'s monotheistic mission with constancy.',
      'Named in Quran 6:86 and 38:48 among the chosen righteous leaders.',
    ],
    lessons: [
      'Mentorship and continuity preserve truth across generations.',
      'Quiet fidelity in leadership is deeply valued by Allah.',
    ],
    quranReferences: [
      { reference: 'Quran 6:86', highlight: 'Preferred above the worlds alongside Ismail, Yunus, and Lut.' },
      { reference: 'Quran 38:48', highlight: 'Counted among "the best / outstanding" (Al-Akhyar).' },
    ],
  },
  {
    id: 'yunus',
    order: 21,
    name: 'Yunus (عليه السلام)',
    arabicName: 'يُونُس',
    title: 'Dhun-Nun · Messenger to Nineveh',
    isUlulAzm: false,
    eraSummary: 'Nineveh (Mosul, Mesopotamia)',
    community: 'People of Nineveh (over 100,000 inhabitants)',
    quranMentions: 'Mentioned 4 times; Surah 10 is named Yunus',
    mainCause:
      'Calling the vast city of Nineveh to repentance and showing that sincere Tawbah from within the deepest darkness is heard by Allah.',
    historyAndContext:
      'Departed Nineveh prematurely when his people resisted, boarded a crowded ship, was cast into the sea after lots were drawn, and swallowed by a great fish. Calling upon Allah from triple darkness ("La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin"), he was forgiven and returned to find over 100,000 people of Nineveh had repented and believed.',
    summary:
      'Teaches both the discipline of patience in calling others and the boundless power of sincere repentance.',
    keyEvents: [
      'Left Nineveh before receiving permission to depart.',
      'Swallowed by a great fish and praised Allah in the depths of the sea.',
      'Returned to witness the entire city of over 100,000 believe and receive mercy.',
    ],
    lessons: [
      'Never underestimate the power of sincere repentance in moments of isolation.',
      'One must remain patient while awaiting Allah\'s timing.',
    ],
    quranReferences: [
      { reference: 'Quran 21:87–88', highlight: 'Yunus\'s transformative supplication in darkness.' },
      { reference: 'Quran 37:139–148', highlight: 'Delivered to shore and sent to over 100,000 who believed.' },
    ],
  },
  {
    id: 'zakariya',
    order: 22,
    name: 'Zakariya (عليه السلام)',
    arabicName: 'زَكَرِيَّا',
    title: 'Guardian of Maryam & Prophet of Hopeful Prayer',
    isUlulAzm: false,
    eraSummary: 'Jerusalem (Al-Bayt al-Muqaddas)',
    community: 'Priests and worshippers of Jerusalem',
    quranMentions: 'Mentioned 7 times in the Quran',
    mainCause:
      'Serving as guardian of the sanctuary and Maryam (peace be upon her), preserving faithful worship, and modelling quiet, hopeful du\'a.',
    historyAndContext:
      'An elderly caretaker of Maryam in the temple sanctuary. Seeing Allah miraculously provide out-of-season provision to Maryam stirred him to whisper a heartfelt prayer in old age for a righteous heir—answered with the glad tidings of Prophet Yahya.',
    summary:
      'Model of tender, persistent du\'a and selfless guardianship of the righteous.',
    keyEvents: [
      'Entrusted with the care and upbringing of Maryam in the Mihrab.',
      'Whispered a humble prayer in old age for a righteous prophetic heir.',
      'Blessed with the miracle of Yahya despite old age and barrenness.',
    ],
    lessons: [
      'Witnessing Allah\'s blessings upon others should inspire hopeful du\'a, never envy.',
      'No sincere prayer is ever too late for Allah\'s power.',
    ],
    quranReferences: [
      { reference: 'Quran 19:2–11', highlight: 'Zakariya\'s whispered prayer and glad tidings of Yahya.' },
      { reference: 'Quran 3:37–41', highlight: 'Caring for Maryam in the sanctuary.' },
    ],
  },
  {
    id: 'yahya',
    order: 23,
    name: 'Yahya (عليه السلام)',
    arabicName: 'يَحْيَى',
    title: 'The Pure & Compassionate Witness',
    isUlulAzm: false,
    eraSummary: 'Jerusalem & Jordan Valley',
    community: 'Children of Israel prior to Isa\'s ministry',
    quranMentions: 'Mentioned 5 times in the Quran',
    mainCause:
      'Holding fast to revealed scripture with wisdom from youth, nurturing purity and filial devotion, and heralding the coming of Isa (عليه السلام).',
    historyAndContext:
      'Miraculously born to elderly Zakariya and given a unique name never bestowed before. Commanded to hold fast to the Book with strength, gifted wisdom in childhood, tenderness of heart (Hanan), purity, and dutifulness to parents.',
    summary:
      'Honoured with divine peace on the day of his birth, his passing, and the day he is raised alive.',
    keyEvents: [
      'Given wisdom, compassion, and purity from early youth.',
      'Confirmed the Word from Allah (Prophet Isa) and led people to repentance.',
    ],
    lessons: [
      'Youthful knowledge paired with tenderness and respect for parents is true strength.',
      'Inner purity shapes fearless moral witness.',
    ],
    quranReferences: [
      { reference: 'Quran 19:12–15', highlight: '"O Yahya, take the Scripture with determination." And peace upon him.' },
      { reference: 'Quran 3:39', highlight: 'Foretold as noble, chaste, and confirming a Word from Allah.' },
    ],
  },
  {
    id: 'isa',
    order: 24,
    name: 'Isa (عليه السلام)',
    arabicName: 'عِيسَى',
    title: 'Ulul Azm · Al-Masih, Word & Mercy from Allah',
    isUlulAzm: true,
    eraSummary: 'Jerusalem, Bethlehem & Galilee',
    community: 'Children of Israel',
    quranMentions: 'Mentioned 25 times; Surah 19 is named Maryam',
    mainCause:
      'Confirming the Torah, bringing the Injil (Gospel) with compassion and spiritual renewal, clarifying lawful matters, and heralding the coming of Prophet Ahmad (Muhammad ﷺ).',
    historyAndContext:
      'Born miraculously without a father to the virgin Maryam (peace be upon her), Isa spoke from the cradle to vindicate his mother and declare himself Allah\'s servant and Prophet. Empowered by Allah\'s leave to heal the blind, leprous, and raise the dead, he called people to pure monotheism and was raised by Allah when plotted against.',
    summary:
      'Fourth of the Ulul Azm Messengers; revered in Islam as the Messiah, born miraculously, and honoured as a servant and Messenger of Allah.',
    keyEvents: [
      'Miraculous birth to the righteous Maryam.',
      'Spoke from the cradle declaring servitude to Allah and kindness to his mother.',
      'Performed miracles strictly by Allah\'s permission and revealed the Injil.',
      'Raised up by Allah when opponents plotted his harm (Quran 4:157–158).',
    ],
    majorUlulAzmHistory: [
      {
        phase: 'Miraculous Conception & Speaking from the Cradle',
        detail:
          'Conceived by Allah\'s creative word "Be!" (Kun) to Maryam, infant Isa spoke clearly in her defence: "Indeed, I am the servant of Allah. He has given me the Scripture and made me a prophet" (Quran 19:30).',
      },
      {
        phase: 'The Injil & Miracles by Allah\'s Leave',
        detail:
          'Confirming the Torah while easing certain burdens, Isa breathed life into clay birds, healed the blind and lepers, and revived the dead—explicitly "by Allah\'s permission" (Bi-idhnillah, Quran 3:49; 5:110).',
      },
      {
        phase: 'The Disciples (Hawariyyun) & Foretelling Ahmad ﷺ',
        detail:
          'Supported by faithful disciples ("We are helpers of Allah"), Isa also announced glad tidings of a Messenger to come after him whose name is Ahmad (Quran 61:6).',
      },
      {
        phase: 'Divine Protection & Elevation',
        detail:
          'When adversaries plotted against his life, the Quran affirms he was neither killed nor crucified, but rather Allah raised him unto Himself (Quran 4:157–158).',
      },
    ],
    lessons: [
      'Every miracle occurs strictly by Allah\'s permission and manifests divine mercy.',
      'Humility, mercy, and devotion to one\'s mother define prophetic nobility.',
    ],
    quranReferences: [
      { reference: 'Quran 19:29–34', highlight: 'Isa speaking from the cradle with wisdom and humility.' },
      { reference: 'Quran 3:45–55 & 61:6', highlight: 'His miracles by Allah\'s leave and glad tidings of Ahmad ﷺ.' },
    ],
  },
  {
    id: 'muhammad',
    order: 25,
    name: 'Muhammad ﷺ',
    arabicName: 'مُحَمَّد',
    title: 'Ulul Azm · Khatam an-Nabiyyin (Seal of the Prophets)',
    isUlulAzm: true,
    eraSummary: '570–632 CE · Makkah & Madinah',
    community: 'Mercy to All Worlds (Al-Alamin)',
    quranMentions: 'Named 4 times directly (Muhammad) & 1 time (Ahmad); central addressee of the Quran',
    mainCause:
      'Delivering the final preserved revelation (Al-Quran), completing the universal message of pure monotheism for all humanity, and embodying mercy, justice, and ethical perfection.',
    historyAndContext:
      'Born in Makkah (570 CE) and known as Al-Sadiq Al-Amin before revelation at age 40 in Cave Hira (610 CE). Endured 13 years of persecution and boycott in Makkah, migrated to Madinah (622 CE) establishing a just pluralistic civic charter, led the community through defensive trials and peaceful treaties, entered Makkah in merciful amnesty (630 CE), and delivered the Farewell Sermon affirming universal human equality.',
    summary:
      'Fifth and final of the Ulul Azm Messengers, Seal of the Prophets, and Mercy to the Worlds (Quran 21:107).',
    keyEvents: [
      'First Revelation of the Quran in Cave Hira (610 CE).',
      'Al-Isra wal-Mi\'raj and the gift of five daily prayers.',
      'Hijrah to Madinah (622 CE) & Constitution of Madinah.',
      'Treaty of Hudaybiyyah, Conquest of Makkah with general amnesty, and Farewell Sermon.',
    ],
    majorUlulAzmHistory: [
      {
        phase: 'Makkah Years: Revelation, Perseverance & Boycott (610–622 CE)',
        detail:
          'Starting with "Iqra" in Cave Hira, Muhammad ﷺ taught pure Tawhid and dignity of the vulnerable. Over 13 years, he and his companions endured social boycott in Shi\'b Abi Talib, personal bereavement in the Year of Sorrow, and rejection at Ta\'if—where he still prayed for future generations\' guidance.',
      },
      {
        phase: 'Al-Isra wal-Mi\'raj & Hijrah to Madinah (620–622 CE)',
        detail:
          'Honoured with the Night Journey to Al-Masjid al-Aqsa and Ascension where Salah was gifted, he later migrated with Abu Bakr to Madinah, inaugurating the Hijri calendar and drafting the Constitution of Madinah.',
      },
      {
        phase: 'Treaty of Hudaybiyyah & Merciful Conquest of Makkah (628–630 CE)',
        detail:
          'Accepting strategic peace terms at Hudaybiyyah sparked rapid peaceful growth of Islam. Entering Makkah with 10,000 companions without bloodshed, he forgave lifelong persecutors: "No blame upon you today."',
      },
      {
        phase: 'Completion of Revelation & The Farewell Sermon (632 CE)',
        detail:
          'At Mount Arafah, he proclaimed universal human equality across race and tribe, sanctity of life and property, and left humanity the preserved Quran and his living Sunnah.',
      },
    ],
    lessons: [
      'Mercy and forgiveness at the height of power heal generational wounds.',
      'Integrity, patience, and service to humanity lie at the heart of the final message.',
    ],
    quranReferences: [
      { reference: 'Quran 21:107', highlight: '"And We have not sent you, [O Muhammad], except as a mercy to the worlds."' },
      { reference: 'Quran 33:21 & 33:40', highlight: 'The finest moral exemplar and Seal of the Prophets.' },
    ],
  },
];

export interface SeerahStage {
  id: string;
  year: string;
  title: string;
  location: string;
  summary: string;
  teachings: string[];
  reference: string;
}

export const SEERAH_TIMELINE: SeerahStage[] = [
  {
    id: 's1',
    year: '570 CE',
    title: 'Birth & Early Trustworthiness in Makkah',
    location: 'Makkah',
    summary: 'Muhammad ﷺ was born into the Banu Hashim clan of Quraysh. Raised as an orphan by his grandfather Abd al-Muttalib and uncle Abu Talib, he became renowned throughout Makkah as Al-Sadiq Al-Amin (The Truthful, The Trustworthy).',
    teachings: ['Integrity in trade and personal conduct precedes public leadership.', 'Care for orphans and travellers defined his early character.'],
    reference: 'Sirah Ibn Hisham · Quran 93:6–8',
  },
  {
    id: 's2',
    year: '610 CE',
    title: 'First Revelation in the Cave of Hira',
    location: 'Mount al-Nour, Makkah',
    summary: 'At age 40, during contemplative solitude in Hira, Angel Jibril conveyed the opening verses of Surah Al-Alaq ("Iqra — Read in the name of your Lord who created"). Khadijah (may Allah be pleased with her) comforted him and affirmed his moral character.',
    teachings: ['Revelation began with reading, reflection, and knowledge.', 'Supportive family bonds sustain spiritual calling.'],
    reference: 'Sahih al-Bukhari 3 · Quran 96:1–5',
  },
  {
    id: 's3',
    year: '613–620 CE',
    title: 'Perseverance, Boycott & Al-Isra wal-Mi\'raj',
    location: 'Makkah & Jerusalem',
    summary: 'Early Muslims endured social boycott and hardship. Following the passing of Khadijah and Abu Talib (Year of Sorrow), Allah honoured the Prophet ﷺ with the Night Journey to Al-Masjid al-Aqsa and Ascension, where the five daily prayers were gifted.',
    teachings: ['Salah was gifted directly during the Ascension as a daily anchor for believers.', 'Hardship does not equate to abandonment by Allah.'],
    reference: 'Quran 17:1 · Sahih al-Bukhari 349',
  },
  {
    id: 's4',
    year: '622 CE (1 AH)',
    title: 'The Hijrah & Constitution of Madinah',
    location: 'Madinah al-Munawwarah',
    summary: 'The migration to Madinah marks Year 1 of the Islamic Hijri calendar. The Prophet ﷺ established Al-Masjid al-Nabawi, united the Muhajirun and Ansar in brotherhood, and drafted the Sahifah of Madinah defining mutual civic rights and religious freedom.',
    teachings: ['Islamic civilization began with a mosque, social brotherhood, and a written civic charter.', 'Trust in Allah goes hand-in-hand with careful planning.'],
    reference: 'Quran 9:40 · Sahih al-Bukhari 3905',
  },
  {
    id: 's5',
    year: '628–630 CE (6–8 AH)',
    title: 'Treaty of Hudaybiyyah & Conquest of Makkah',
    location: 'Hudaybiyyah & Makkah',
    summary: 'Choosing peace over conflict at Hudaybiyyah opened hearts across Arabia. Two years later, entering Makkah without vengeance, the Prophet ﷺ proclaimed general amnesty, echoing Prophet Yusuf\'s words: "No blame upon you today."',
    teachings: ['Strategic peace creates space for hearts to reflect.', 'Mercy at the moment of triumph transforms former adversaries into brothers.'],
    reference: 'Quran 48:1 · Sahih Muslim 1780',
  },
  {
    id: 's6',
    year: '632 CE (10–11 AH)',
    title: 'The Farewell Sermon (Khutbah al-Wada\')',
    location: 'Mount Arafah, Makkah',
    summary: 'Addressing over a hundred thousand pilgrims, Prophet Muhammad ﷺ affirmed human equality regardless of race or lineage, dignity of life and property, mutual kindness in marriage, and holding fast to the Quran and Sunnah.',
    teachings: ['"An Arab has no superiority over a non-Arab... except by piety and good action."', 'Ethical accountability and dignity belong to every human being.'],
    reference: 'Musnad Ahmad 23489 · Sahih Muslim 1218',
  },
];
