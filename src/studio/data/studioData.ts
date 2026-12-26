import type { StudioExperienceMeta } from '../types';

export const STUDIO_EXPERIENCES: StudioExperienceMeta[] = [
  {
    id: 'al-aqsa',
    order: '01',
    title: 'Al-Aqsa Explorer',
    arabicTitle: 'مستكشف المسجد الأقصى',
    tagline: 'A Journey Through Sacred History',
    description:
      'Explore a 360° architectural model of the entire Al-Masjid al-Aqsa compound in Jerusalem—including Al-Qibli Mosque, the Dome of the Rock, historic gates, minarets, and courtyards.',
    imagePath: '/src/assets/images/studio_alaqsa_explorer_1798117933739.jpg',
    highlights: ['Full 144-dunam sacred compound', 'Al-Qibli & Dome of the Rock', '12 historic hotspots & timeline'],
    disclaimer:
      'Illustrative architectural 3D model based on published plans of Al-Haram al-Sharif (approx. 144 dunams / 35 acres). Proportions and textures are simplified for interactive real-time learning and are not a surveyed CAD replica. No Prophets or prophetic events are depicted.',
    cameraPresets: [
      { id: 'overview', label: 'Full Compound', position: [27, 17, 29], target: [0, 2.2, 4.5] },
      { id: 'qibli', label: 'Al-Qibli Mosque', position: [11, 8.5, 7.5], target: [0, 3.2, 18.2] },
      { id: 'dome-rock', label: 'Dome of the Rock', position: [9.5, 6.2, 9.2], target: [-0.5, 3.8, -0.4] },
      { id: 'east-gate', label: 'Eastern Wall & Gate', position: [25, 9.5, -2.5], target: [10, 2.2, -3.5] },
      { id: 'aerial', label: 'Aerial Plan', position: [0.5, 48, 22], target: [0, 0.5, 0] },
    ],
    items: [
      {
        id: 'compound',
        title: 'Al-Masjid al-Aqsa (The Entire Compound)',
        arabic: 'المَسْجِد الأَقْصَى المُبَارَك',
        transliteration: 'Al-Masjid al-Aqsa al-Mubarak',
        category: 'Sacred Definition · 144 Dunams',
        summary:
          'Al-Masjid al-Aqsa refers to the entire walled sacred sanctuary (~144 dunams / 35 acres) in the Old City of Jerusalem—not solely the silver-domed Al-Qibli Mosque or the gold-domed Dome of the Rock.',
        details: [
          'Every open limestone courtyard, olive grove, subterranean hall, domed pavilion, and mosque standing inside the outer walls is part of Al-Masjid al-Aqsa.',
          'Also known historically as Al-Haram al-Sharif ("The Noble Sanctuary"), its trapezoidal esplanade stretches roughly 491 m along the west wall, 462 m on the east, 310 m on the north, and 281 m on the south.',
          'Toggle "Boundary" in the bottom controls to illuminate the perimeter of the sacred enclosure in the 3D view.',
        ],
        scholarlyNote:
          'Classical scholars and modern Jerusalem waqf guides alike emphasise distinguishing the full compound (Al-Masjid al-Aqsa) from the individual southern congregational hall (Al-Jami\' al-Qibli).',
        references: [
          { source: 'Surah Al-Isra', citation: 'Quran 17:1', note: 'Describes Al-Masjid al-Aqsa, "whose surroundings We have blessed".' },
          { source: 'Sahih al-Bukhari', citation: 'Book 20 (Virtues of Prayer in Makkah & Madinah), Hadith 1189', note: 'Named among the three mosques to which sacred travel is undertaken.' },
        ],
        timeline: [
          { era: '637 CE', title: 'Opening of Jerusalem', detail: 'Caliph \'Umar ibn al-Khattab (may Allah be pleased with him) cleared the southern sanctuary area and established a modest congregational prayer hall.' },
          { era: '691–715 CE', title: 'Umayyad Monumental Era', detail: 'Caliph \'Abd al-Malik built the Dome of the Rock (691 CE), and his son al-Walid I expanded Al-Qibli Mosque across the southern platform.' },
          { era: '1187 CE', title: 'Ayyubid Restoration', detail: 'Salah al-Din restored Al-Aqsa for Muslim worship and installed the famed carved wooden minbar commissioned by Nur al-Din.' },
        ],
      },
      {
        id: 'qibli',
        title: 'Al-Qibli Mosque (Silver-Grey Dome)',
        arabic: 'الجامِع القِبْلي',
        transliteration: 'Al-Jami\' al-Qibli',
        category: 'Southern Congregational Hall',
        summary:
          'Anchored against the southern Qibla wall facing Makkah, Al-Qibli Mosque is the primary covered congregational prayer hall of Al-Masjid al-Aqsa, immediately recognised by its distinctive silver-grey lead dome.',
        details: [
          'Features a basilical seven-aisle plan with a taller central nave lit by upper clerestory windows leading directly to the mihrab beneath the dome.',
          'Its northern facade presents a seven-bay pointed-arch portico facing straight across the Al-Kas fountain toward the Dome of the Rock.',
          'Rebuilt multiple times after medieval earthquakes (1033 CE Fatimid reconstruction, Ayyubid & Mamluk restorations, and 20th-century conservation), giving it layered architectural heritage.',
        ],
        uncertaintyNote:
          'The 3D model depicts the present exterior silhouette (silver-grey ribbed lead dome and seven-arch portico) using simplified procedural geometry; earlier Umayyad-era wooden roof phases differed in aisle width.',
        references: [
          { source: 'Architectural Survey', citation: 'Islamic Waqf / UNESCO Heritage Documentation', note: 'Documents the multi-phase Umayyad, Fatimid, Ayyubid, and Mamluk fabric of Al-Jami\' al-Qibli.' },
        ],
        relatedLinks: [{ label: 'Explore Islamic History', section: 'history' }],
      },
      {
        id: 'dome-of-rock',
        title: 'Dome of the Rock (Golden Dome)',
        arabic: 'قُبَّة الصَّخْرَة',
        transliteration: 'Qubbat al-Sakhrah',
        category: 'Octagonal Shrine · 691 CE',
        summary:
          'Standing at the centre of the elevated upper terrace (al-sahn), the Dome of the Rock is one of the earliest surviving monumental works of Islamic architecture, built under Umayyad Caliph \'Abd al-Malik ibn Marwan.',
        details: [
          'Its octagonal plan features two concentric ambulatories framing the central limestone outcrop beneath a high timber double-dome (~20 m diameter).',
          'Lower exterior marble panelling was paired in the 16th century under Ottoman Sultan Suleiman the Magnificent with iconic cobalt, turquoise, and gold Iznik ceramic tiles replacing weathered glass mosaics.',
          'The present gilded finish comes from the 1993–1994 restoration of the anodized aluminum/brass cladding sheets.',
        ],
        scholarlyNote:
          'The Dome of the Rock is a shrine and prayer space inside Al-Masjid al-Aqsa—not a separate rival mosque—and is distinct from the Al-Qibli Mosque south of it.',
        references: [
          { source: 'Epigraphic Inscription', citation: 'Inner octagonal arcade, dated 72 AH / 691–692 CE', note: 'One of the earliest dated monumental Quranic inscriptions in Islamic history.' },
        ],
      },
      {
        id: 'dome-of-chain',
        title: 'Dome of the Chain',
        arabic: 'قُبَّة السِّلْسِلَة',
        transliteration: 'Qubbat al-Silsilah',
        category: 'Open Pavilion · East of Rock',
        summary:
          'Located directly east of the Dome of the Rock, this delicate open-sided pavilion rests on slender columns in an unusual 11-sided outer arcade and inner hexagonal ring.',
        details: [
          'Built during the Umayyad period (ca. 691 CE) and restored under later Ayyubid, Mamluk, and Ottoman eras.',
          'Open arches allow natural light and sightlines across the entire central terrace.',
          'Traditional architectural historians note its geometric proportions may have informed early structural studies for the larger Dome of the Rock beside it.',
        ],
        uncertaintyNote:
          'Its exact original Umayyad function remains discussed among historians—theories include treasury vault, model pavilion, or prayer niche (mihrab) marking the courtyard centre.',
        references: [
          { source: 'Historical Sources', citation: 'Mujir al-Din, Al-Uns al-Jalil (15th c.)', note: 'Records the pavilion’s location and tiled Ottoman-era renewal.' },
        ],
      },
      {
        id: 'al-kas',
        title: 'Al-Kas Ablution Fountain',
        arabic: 'الكَأْس',
        transliteration: 'Al-Kas ("The Cup")',
        category: 'Ritual Purification',
        summary:
          'Positioned along the central axis between Al-Qibli Mosque and the southern Mawazin staircase, this carved limestone chalice provides running water for Wudu before congregational prayer.',
        details: [
          'Built originally under the Ayyubid governor al-Malik al-\'Adil in 1193 CE and rebuilt during the Mamluk period (1327 CE) under Governor Tankiz.',
          'Historically supplied by ancient aqueduct conduits carrying spring water from Solomon’s Pools south of Bethlehem.',
        ],
        references: [
          { source: 'Surah Al-Ma\'idah', citation: 'Quran 5:6', note: 'Obligation of ritual purification (Wudu) prior to Salah.' },
        ],
      },
      {
        id: 'mawazin',
        title: 'Upper Terrace & Mawazin Arcades',
        arabic: 'المَوازِين والصَّحْن',
        transliteration: 'Al-Mawazin wal-Sahn',
        category: 'Elevated Courtyard Platform',
        summary:
          'The central elevated limestone terrace lifts the Dome of the Rock above the lower esplanade, approached through eight stone staircases crowned with freestanding arched arcades known as Al-Mawazin ("The Scales").',
        details: [
          'Constructed sequentially between the Umayyad, Abbasid, Fatimid, Ayyubid, and Mamluk eras.',
          'Function structurally and visually as dignified thresholds framing views of the Dome of the Rock from all four cardinal directions.',
        ],
        references: [
          { source: 'Mamluk Epigraphy', citation: 'Dated inscriptions on South & West arcades (13th–15th c.)', note: 'Document phased patronage of the staircase portals.' },
        ],
      },
      {
        id: 'marwani',
        title: 'Al-Marwani Prayer Hall (Subterranean)',
        arabic: 'المُصَلّى المَرْوَاني',
        transliteration: 'Al-Musalla al-Marwani',
        category: 'Southeast Underground Vaults',
        summary:
          'Beneath the southeastern corner of the esplanade lies a vast vaulted subterranean prayer hall—built to level the sloping terrain—renovated and reopened as a public prayer space in the late 1990s.',
        details: [
          'Features massive stone piers supporting tall vaulted bays that keep temperatures cool in summer.',
          'The surface courtyard marker in this 3D scene illustrates the wide northern staircase entrance leading down into the underground hall.',
        ],
        uncertaintyNote:
          'Only the surface entrance plaza is modeled here; the extensive vaulted interior chambers sit beneath the compound floor.',
        references: [
          { source: 'Archaeological Surveys', citation: 'Jerusalem Waqf Conservation Records (1996–1999)', note: 'Documents restoration of the vaulted prayer space.' },
        ],
      },
      {
        id: 'golden-gate',
        title: 'Bab al-Rahmah & Al-Tawbah (Golden Gate)',
        arabic: 'باب الرَّحْمَة والتَّوْبَة',
        transliteration: 'Bab al-Rahmah wal-Tawbah',
        category: 'Eastern Wall · Twin Portal',
        summary:
          'Embedded in the eastern wall overlooking the Kidron Valley and Mount of Olives, this monumental double-arched gatehouse—comprising Bab al-Rahmah (Gate of Mercy) and Bab al-Tawbah (Gate of Repentance)—features two distinctive shallow domes.',
        details: [
          'Extant monumental masonry reflects early Islamic Umayyad construction built atop earlier monumental foundations.',
          'Its outer eastern opening has remained sealed for centuries; the interior hall was reopened as a prayer space in 2019.',
        ],
        references: [
          { source: 'Architectural History', citation: 'Oleg Grabar & classical surveys of Haram al-Sharif', note: 'Notes early Umayyad decorative stonework and twin-bay design.' },
        ],
      },
      {
        id: 'west-gates',
        title: 'Historic West & North Gates',
        arabic: 'الأَبْواب التارِيخِيَّة',
        transliteration: 'Al-Abwab al-Tarikhiyyah',
        category: 'Mamluk & Umayyad Entrances',
        summary:
          'The compound is entered through historic open gates positioned exclusively along the western and northern walls, including Bab al-Qattanin (Cotton Merchants\' Gate), Bab al-Silsilah (Gate of the Chain), Bab al-Magharibah, Bab Hittah, and Bab al-Asbat.',
        details: [
          'Bab al-Qattanin (1336 CE, Mamluk Governor Tankiz) stands out for its soaring recessed portal with alternating red-and-cream ablaq masonry and carved muqarnas vaulting.',
          'Bab al-Asbat (Gate of the Tribes) marks the northeastern entrance linking directly to historic neighborhoods inside the Old City.',
        ],
        references: [
          { source: 'Mamluk Jerusalem Archives', citation: 'Burgoyne, Mamluk Jerusalem (1987)', note: 'Detailed measured drawings of Bab al-Qattanin and adjoining markets.' },
        ],
      },
      {
        id: 'minarets',
        title: 'The Four Historic Minarets',
        arabic: 'المَآذِن الأَرْبَع',
        transliteration: 'Al-Ma\'adhin al-Arba\'',
        category: 'West & North Perimeter Only',
        summary:
          'Four historic minarets stand faithfully along the western and northern walls of the compound—there are no minarets on the eastern wall facing the Mount of Olives.',
        details: [
          'Al-Fakhriyya (SW corner, ~1278 CE): compact Mamluk square tower beside the Women\'s Mosque.',
          'Bab al-Silsilah (West wall, 1329 CE): rebuilt in Syrian square Mamluk style.',
          'Al-Ghawanima (NW corner, 1297 CE): the tallest minaret in the compound (~37 m), anchored into bedrock.',
          'Bab al-Asbat (North wall, 1367 CE): originally square Mamluk, rebuilt with a cylindrical Ottoman upper shaft and conical lead cap after the 1927 earthquake.',
        ],
        references: [
          { source: 'Waqf Architectural Inventory', citation: 'Jerusalem Old City Minarets Registry', note: 'Records heights, rebuild dates, and masonry inscriptions.' },
        ],
      },
      {
        id: 'courtyards',
        title: 'Lower Courtyards & Olive Groves',
        arabic: 'السّاحات وبَسَاتين الزَّيْتون',
        transliteration: 'As-Sahat wa-Basatin az-Zaytun',
        category: 'Open Sanctuary Grounds',
        summary:
          'Broad pale limestone plazas and tranquil gardens planted with olive and cypress trees frame the eastern, northern, and western expanses of Al-Masjid al-Aqsa, hosting tens of thousands of worshippers during Ramadan, Jumu\'ah, and Eid.',
        details: [
          'Ancient olive groves soften summer heat and echo Quranic imagery celebrating the blessed olive trees of the region.',
          'Subterranean cisterns beneath the limestone courtyard flagstones historically harvested winter rainwater for the compound.',
        ],
        references: [
          { source: 'Surah Al-Anbiya', citation: 'Quran 21:71', note: 'References "the land which We had blessed for the worlds".' },
        ],
      },
      {
        id: 'qibla-wall',
        title: 'Southern Qibla Wall & Orientation',
        arabic: 'السُّور الجَنُوبِيّ واتِّجاه القِبْلَة',
        transliteration: 'As-Sur al-Janubi',
        category: 'First Qibla · Makkah Axis',
        summary:
          'The southern wall of the compound aligns toward the Qibla direction (south-southeast from Jerusalem toward Al-Masjid al-Haram in Makkah). Historically, Muslims faced Jerusalem itself as their very first Qibla for approximately 16–17 months after the Hijrah.',
        details: [
          'Standing inside Al-Qibli Mosque or the courtyards facing +Z in this 3D scene orients you south toward Makkah.',
          'Lower exterior wall courses preserve massive dressed ashlar blocks supporting the southern platform against the steeply descending hillside.',
        ],
        references: [
          { source: 'Sahih al-Bukhari', citation: 'Book 8 (Prayers), Hadith 399', note: 'Records the period praying toward Bayt al-Maqdis before the Qibla turned toward the Kaaba.' },
          { source: 'Surah Al-Baqarah', citation: 'Quran 2:144', note: 'Command directing believers toward Al-Masjid al-Haram.' },
        ],
        relatedLinks: [{ label: 'Open Qibla Compass', section: 'deen' }],
      },
    ],
  },
  {
    id: 'hajj',
    order: '02',
    title: 'Hajj & Umrah Studio',
    arabicTitle: 'أستوديو الحج والعمرة',
    tagline: 'Masjid al-Haram, Kaaba & Ritual Walkthrough',
    description:
      'Explore a respectful, dignified 3D architectural layout of Masjid al-Haram, the Kaaba, Maqam Ibrahim, Hateem, and Safa–Marwa with step-by-step Umrah and Hajj guidance.',
    imagePath: '/src/assets/images/studio_hajj_umrah_1798116351000.jpg',
    highlights: ['Interactive Mataf & Kaaba', 'Step-by-step Umrah & Hajj flow', 'Safa–Marwa Mas\'a corridor'],
    disclaimer:
      'This 3D model is an educational orientation aid only and is not a substitute for authentic religious guidance or qualified Hajj/Umrah scholars. No human figures are depicted.',
    cameraPresets: [
      { id: 'overview', label: 'Haram Overview', position: [19, 17, 23], target: [0, 1.5, 0] },
      { id: 'kaaba', label: 'Kaaba & Mataf', position: [8.5, 6.2, 10.5], target: [0, 2.2, 0] },
      { id: 'maqam', label: 'Maqam & Hateem', position: [6.8, 4.2, -5.8], target: [0, 1.4, -1] },
      { id: 'masa', label: 'Safa & Marwa', position: [21, 9, 4], target: [13.5, 1.4, 0] },
    ],
    items: [
      {
        id: 'ihram',
        title: '1. Ihram & Niyyah',
        arabic: 'الإحرام والنيّة',
        transliteration: 'Al-Ihram wal-Niyyah',
        category: 'Preparation · Miqat',
        summary:
          'Pilgrims enter a state of sacred consecration (Ihram) before crossing their designated Miqat boundary, renewing sincere intention (Niyyah) and reciting the Talbiyah.',
        details: [
          'For men: two simple unstitched white garments symbolising humility and equality.',
          'For women: modest everyday attire covering appropriately without face veil (niqab) or gloves during Ihram.',
          'Recitation: Labbayk Allahumma Labbayk (Here I am, O Allah, here I am).',
        ],
        scholarlyNote:
          'Specific rules regarding the three types of Hajj (Ifrad, Qiran, Tamattu\') and Ihram restrictions should be reviewed with a trusted scholar prior to travel.',
        references: [
          { source: 'Sahih al-Bukhari', citation: 'Book 25 (Hajj), Hadith 1524–1530', note: 'Miqat boundaries established for pilgrims.' },
        ],
      },
      {
        id: 'kaaba',
        title: '2. The Noble Kaaba (Baytullah)',
        arabic: 'الكَعْبة المُشَرَّفة',
        transliteration: 'Al-Ka\'bah al-Musharrafah',
        category: 'Central Sanctuary',
        summary:
          'The cubic stone sanctuary at the heart of Masjid al-Haram, built as a house of monotheistic worship and serving as the Qibla direction toward which Muslims worldwide pray.',
        details: [
          'Draped in the black silk Kiswah embroidered with a gold calligraphic belt (Hizam).',
          'Muslims worship Allah alone—not the building itself—uniting hearts in one direction.',
          'Base surrounded by the sloped white marble Shadharwan.',
        ],
        references: [
          { source: 'Surah Al-Baqarah', citation: 'Quran 2:127', note: 'Prophet Ibrahim and Isma\'il raising the foundations of the House.' },
          { source: 'Surah Ali \'Imran', citation: 'Quran 3:96', note: 'First House of worship established for mankind.' },
        ],
      },
      {
        id: 'black-stone',
        title: '3. Hajar al-Aswad & Tawaf',
        arabic: 'الحَجَر الأسود والطَّواف',
        transliteration: 'Al-Hajar al-Aswad wat-Tawaf',
        category: 'Ritual · 7 Circuits',
        summary:
          'Pilgrims perform Tawaf by circling the Kaaba seven times counter-clockwise, beginning and ending aligned with the Black Stone (Hajar al-Aswad) corner.',
        details: [
          'Counter-clockwise motion keeps the Kaaba continuously on the pilgrim’s left.',
          'In crowded conditions, pointing toward the corner with the right hand and saying "Allahu Akbar" is sufficient—never push or harm others.',
          'Between the Yemeni Corner (Rukn al-Yamani) and Black Stone, recite: Rabbana atina fid-dunya hasanah... (Quran 2:201).',
        ],
        references: [
          { source: 'Surah Al-Hajj', citation: 'Quran 22:29', note: 'Command to perform Tawaf around the Ancient House.' },
          { source: 'Sahih Muslim', citation: 'Book 15, Hadith 1270', note: 'Guidance on istilam and gentle conduct during Tawaf.' },
        ],
      },
      {
        id: 'hateem',
        title: '4. Hijr Isma\'il (Al-Hateem)',
        arabic: 'حِجْر إسماعيل / الحَطيم',
        transliteration: 'Hijr Isma\'il (Al-Hateem)',
        category: 'Sacred Perimeter',
        summary:
          'The low semi-circular white marble wall adjacent to the northwest face of the Kaaba marks an area that originally formed part of the Kaaba’s foundations.',
        details: [
          'During Tawaf, pilgrims must walk around the outside of the Hateem wall—passing inside it does not complete a valid circuit of the Kaaba.',
          'Praying inside the Hateem outside Tawaf is prized as praying within the footprint of the Kaaba.',
        ],
        references: [
          { source: 'Sahih al-Bukhari', citation: 'Book 25 (Hajj), Hadith 1584', note: 'Prophet Muhammad ﷺ confirming part of Al-Hijr belongs to the House.' },
        ],
      },
      {
        id: 'maqam-ibrahim',
        title: '5. Maqam Ibrahim & Zamzam',
        arabic: 'مَقام إبراهيم وزَمْزَم',
        transliteration: 'Maqam Ibrahim wa Zamzam',
        category: 'Post-Tawaf Prayer',
        summary:
          'After completing seven circuits of Tawaf, pilgrims pray two rak\'ahs behind Maqam Ibrahim (if space allows without blocking others) and drink Zamzam water.',
        details: [
          'Maqam Ibrahim houses the stone associated with Prophet Ibrahim’s construction of the Kaaba.',
          'If crowded around Maqam Ibrahim, the two rak\'ahs may be prayed anywhere within Masjid al-Haram.',
        ],
        references: [
          { source: 'Surah Al-Baqarah', citation: 'Quran 2:125', note: 'Take from the standing place of Ibrahim a place of prayer.' },
        ],
      },
      {
        id: 'safa-marwa',
        title: '6. Sa\'i Between Safa & Marwa',
        arabic: 'السَّعي بين الصَّفا والمَرْوة',
        transliteration: 'As-Sa\'i bayn as-Safa wal-Marwah',
        category: 'Ritual · 7 Laps',
        summary:
          'Pilgrims walk seven laps along the Mas\'a corridor between the hills of Safa and Marwa, commemorating Hajar’s trust in Allah and perseverance in seeking water.',
        details: [
          'Begins at As-Safa and ends at Al-Marwa (Safa→Marwa counts as lap 1, Marwa→Safa as lap 2).',
          'Men walk briskly (ramal) between the green-lit markers when safe and unobstructed.',
          'Umrah concludes after Sa\'i with Halq (shaving) or Taqsir (trimming hair).',
        ],
        references: [
          { source: 'Surah Al-Baqarah', citation: 'Quran 2:158', note: 'As-Safa and Al-Marwa are among the symbols of Allah.' },
        ],
      },
      {
        id: 'hajj-days',
        title: '7. Days of Hajj (Mina, Arafat & Muzdalifah)',
        arabic: 'مِنى وعَرَفات ومُزْدَلِفة',
        transliteration: 'Mina, Arafat wa Muzdalifah',
        category: 'Hajj Extension · 8–13 Dhul Hijjah',
        summary:
          'Hajj extends beyond Umrah to the sacred plains surrounding Makkah over the days of Dhul Hijjah.',
        details: [
          '8 Dhul Hijjah (Yawm al-Tarwiyah): Rest and pray in Mina.',
          '9 Dhul Hijjah (Day of Arafat): The central pillar of Hajj—standing in supplication and mercy at Arafat until sunset, then departing to Muzdalifah.',
          '10–13 Dhul Hijjah: Symbolic stoning at Jamarat, sacrifice (Hady), shaving/trimming, Tawaf al-Ifadah, and farewell Tawaf.',
        ],
        references: [
          { source: 'Sunan an-Nasa\'i', citation: 'Hadith 3016', note: '"Hajj is Arafat" — highlighting the pivotal standing on 9 Dhul Hijjah.' },
        ],
      },
    ],
  },
  {
    id: 'world',
    order: '03',
    title: 'Islamic World Explorer',
    arabicTitle: 'مستكشف العالم الإسلامي',
    tagline: 'Interactive 3D Globe & Historical Cities',
    description:
      'Rotate and zoom a geographically accurate 3D Earth highlighting 12 pivotal cities across the Arabian Peninsula, Levant, North Africa, Al-Andalus, Central Asia, and South Asia.',
    imagePath: '/src/assets/images/studio_world_explorer_1798116350600.jpg',
    highlights: ['True lat/lon city plotting', 'Great-circle Qibla arcs to Makkah', 'Historical era filters'],
    cameraPresets: [
      { id: 'mecca', label: 'Heartlands (Arabia)', position: [-4.5, 4.2, -9.8], target: [0, 0, 0] },
      { id: 'mediterranean', label: 'Mediterranean & Andalus', position: [-9.2, 6.2, -3.5], target: [0, 0, 0] },
      { id: 'asia', label: 'Persia, Central & South Asia', position: [3.2, 4.8, -9.8], target: [0, 0, 0] },
      { id: 'global', label: 'Full Globe Overview', position: [-5, 6.5, -13.5], target: [0, 0, 0] },
    ],
    items: [
      {
        id: 'makkah',
        title: 'Makkah al-Mukarramah',
        arabic: 'مكّة المُكرّمة',
        category: '21.4225° N, 39.8262° E · Hijaz',
        summary:
          'Spiritual centre of Islam, location of Al-Masjid al-Haram and the Kaaba, and the birthplace of Prophet Muhammad ﷺ.',
        details: ['Early revelation began here in 610 CE.', 'Focal point of daily Qibla direction and the annual Hajj pilgrimage.'],
        timeline: [{ era: '610 CE', title: 'First Revelation', detail: 'Opening verses of Surah Al-\'Alaq revealed in the Cave of Hira.' }],
        references: [{ source: 'Surah Al-Fath', citation: 'Quran 48:24', note: 'Reference to the valley of Makkah.' }],
      },
      {
        id: 'madinah',
        title: 'Al-Madinah al-Munawwarah',
        arabic: 'المدينة المنوّرة',
        category: '24.4672° N, 39.6112° E · Hijaz',
        summary:
          'City of the Prophet ﷺ after the Hijrah (622 CE), where the first Muslim civic community was established and the Hijri calendar begins.',
        details: ['Home to Al-Masjid an-Nabawi and Masjid Quba, the first mosque built in Islam.', 'Constitution of Madinah established pluralistic civic duties and mutual defence.'],
        timeline: [{ era: '622 CE (1 AH)', title: 'The Hijrah', detail: 'Migration to Madinah marks Year 1 of the Islamic lunar calendar.' }],
        references: [{ source: 'Surah At-Tawbah', citation: 'Quran 9:108', note: 'Praise for a mosque founded on taqwa from the first day.' }],
      },
      {
        id: 'jerusalem',
        title: 'Al-Quds (Jerusalem)',
        arabic: 'القُدْس / بيت المقدس',
        category: '31.7767° N, 35.2345° E · Levant',
        summary:
          'Home to Al-Masjid al-Aqsa, the first Qibla of Muslims and the third holiest sanctuary in Islam, honoured by the Isra\' wal-Mi\'raj.',
        details: ['Associated across centuries with the Prophets Ibrahim, Dawud, Sulayman, and \'Isa (peace be upon them).', 'Dome of the Rock completed in 691 CE stands within the Haram al-Sharif compound.'],
        references: [{ source: 'Surah Al-Isra', citation: 'Quran 17:1', note: 'The Night Journey from Al-Masjid al-Haram to Al-Masjid al-Aqsa.' }],
      },
      {
        id: 'damascus',
        title: 'Damascus',
        arabic: 'دِمَشْق',
        category: '33.5138° N, 36.2765° E · Levant',
        summary:
          'Capital of the Umayyad Caliphate (661–750 CE) and enduring centre of classical jurisprudence, calligraphy, and glass-and-stone mosque craft.',
        details: ['The Great Mosque of Damascus (completed 715 CE) pioneered monumental courtyard mosque design.'],
        references: [{ source: 'Historical Geography', citation: 'Umayyad Era (661–750 CE)' }],
      },
      {
        id: 'baghdad',
        title: 'Baghdad',
        arabic: 'بَغْداد',
        category: '33.3152° N, 44.3661° E · Iraq',
        summary:
          'Founded in 762 CE by Abbasid Caliph al-Mansur as Madinat al-Salam ("City of Peace"), flourishing as the intellectual hub of Bayt al-Hikma.',
        details: ['Scholars translated, critiqued, and expanded works in algebra, astronomy, optics, and medicine.', 'Original Round City plan is reconstructed from historical accounts; little survives above ground.'],
        references: [{ source: 'Historical Chronology', citation: 'Abbasid Golden Age (750–1258 CE)' }],
      },
      {
        id: 'cairo',
        title: 'Cairo (Al-Qahirah)',
        arabic: 'القاهرة',
        category: '30.0444° N, 31.2357° E · Egypt',
        summary:
          'Home to Al-Azhar Mosque and University (founded 970 CE), Sultan Hassan complex, and centuries of renowned Mamluk stone architecture.',
        details: ['Continuous scholarly centre for Arabic grammar, tafsir, hadith, and classical jurisprudence for over a millennium.'],
        references: [{ source: 'Institutional Heritage', citation: 'Founded 970 CE (359 AH)' }],
      },
      {
        id: 'cordoba',
        title: 'Cordoba (Qurtubah)',
        arabic: 'قُرْطُبة',
        category: '37.8882° N, 4.7794° W · Al-Andalus',
        summary:
          'Cultural capital of Umayyad Al-Andalus, celebrated for its vast hypostyle Great Mosque, libraries, paved lit streets, and surgical pioneer Al-Zahrawi.',
        details: ['Famous red-and-white double-tiered horseshoe arches engineered for height and light.', 'Intellectual bridge between Mediterranean classical scholarship and later European learning.'],
        references: [{ source: 'Architectural History', citation: 'Construction begun 784 CE' }],
      },
      {
        id: 'istanbul',
        title: 'Istanbul (Constantinople)',
        arabic: 'إسطنبول',
        category: '41.0082° N, 28.9784° E · Anatolia',
        summary:
          'Imperial capital spanning two continents, home to master architect Mimar Sinan’s Suleymaniye and Selimiye era dome innovations.',
        details: ['Perfected cascading semi-dome geometry and monumental pencil minarets.'],
        references: [{ source: 'Ottoman Era', citation: '1453–1922 CE' }],
      },
      {
        id: 'samarkand',
        title: 'Samarkand',
        arabic: 'سمرقند',
        category: '39.6542° N, 66.9597° E · Central Asia',
        summary:
          'Jewel of the Silk Road, famed for turquoise tilework, madrasas of the Registan, and Ulugh Beg’s 15th-century precision astronomical observatory.',
        details: ['Ulugh Beg measured the sidereal year with remarkable accuracy using a massive subterranean sextant.'],
        references: [{ source: 'History of Astronomy', citation: 'Zij-i-Sultani (c. 1437 CE)' }],
      },
      {
        id: 'timbuktu',
        title: 'Timbuktu',
        arabic: 'تمبكتو',
        category: '16.7666° N, 3.0026° W · West Africa',
        summary:
          'Renowned Saharan scholarly centre housing the Sankore Madrasa and hundreds of thousands of preserved Arabic and Ajami manuscripts.',
        details: ['Demonstrates deep West African traditions in astronomy, law, poetry, and peaceful trade networks.'],
        references: [{ source: 'West African Scholarship', citation: '14th–17th Century CE' }],
      },
      {
        id: 'granada',
        title: 'Granada (Gharnatah)',
        arabic: 'غَرْناطة',
        category: '37.1773° N, 3.5986° W · Al-Andalus',
        summary:
          'Site of the Nasrid Alhambra palace complex—a masterpiece of acoustic water channels, stucco muqarnas, and poetic courtyard proportion.',
        details: ['Integrated light, carved geometry, and reflective pools into serene architectural compositions.'],
        references: [{ source: 'Nasrid Heritage', citation: '13th–15th Century CE' }],
      },
      {
        id: 'delhi',
        title: 'Delhi & Northern India',
        arabic: 'دلهي',
        category: '28.6139° N, 77.2090° E · South Asia',
        summary:
          'Major South Asian centre of Islamic learning, Indo-Islamic sandstone and marble architecture, and centuries of Sufi scholarship and poetry.',
        details: ['Exemplified by Qutb complex, Jama Masjid (1656 CE), and vibrant regional traditions extending down to Tamil Nadu and Kerala.'],
        references: [{ source: 'South Asian Heritage', citation: '12th–19th Century CE' }],
      },
    ],
  },
  {
    id: 'history',
    order: '04',
    title: 'Islamic History Studio',
    arabicTitle: 'أستوديو التاريخ والحضارة',
    tagline: 'House of Wisdom, Science & Civilisation',
    description:
      'Step inside an artistic architectural reconstruction inspired by classical courtyard libraries, exploring brass astronomical instruments and documented Muslim scholarly contributions.',
    imagePath: '/src/assets/images/studio_history_house_wisdom_1798116352656.jpg',
    highlights: ['Armillary sphere & astrolabe', 'Pioneers of science & optics', 'Fact vs reconstruction notes'],
    disclaimer:
      'Because original Abbasid Bayt al-Hikma structures in Baghdad did not survive intact, this 3D courtyard is clearly presented as an artistic architectural reconstruction. No Prophets or living figures are depicted.',
    cameraPresets: [
      { id: 'courtyard', label: 'Pavilion Overview', position: [14, 10, 16], target: [0, 2.5, 0] },
      { id: 'armillary', label: 'Armillary Sphere', position: [4.2, 4.1, 4.6], target: [0, 2.7, 0] },
      { id: 'astrolabe', label: 'Astrolabe Stand', position: [-6.5, 3.2, 5.2], target: [-3.8, 1.8, 1.5] },
      { id: 'library', label: 'Manuscript Iwan', position: [2, 3.5, 8], target: [0, 2.6, -5.5] },
    ],
    items: [
      {
        id: 'armillary',
        title: 'Al-Khwarizmi & Algebra',
        arabic: 'الخَوارِزْمي والجَبْر',
        transliteration: 'Al-Khwarizmi (c. 780–850 CE)',
        category: 'Mathematics · Baghdad',
        summary:
          'Head scholar associated with the House of Wisdom whose treatise Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabala gave algebra its name and systematic methods.',
        details: [
          'Introduced systematic solution methods for linear and quadratic equations.',
          'The Latinised rendering of his name gave rise to the modern word "algorithm".',
        ],
        uncertaintyNote: 'Exact floorplans of the historical Bayt al-Hikma are lost; the 3D courtyard is an informed artistic synthesis.',
        references: [{ source: 'Historical Treatise', citation: 'Al-Jabr wal-Muqabala (c. 820 CE)' }],
      },
      {
        id: 'astrolabe',
        title: 'Mariam al-Ijliya & The Astrolabe',
        arabic: 'الأَسْطُرْلاب',
        transliteration: 'Al-Asturlab',
        category: 'Astronomy · 10th Century Aleppo',
        summary:
          'A precision brass analog computer used to determine prayer times, Qibla bearings, star altitudes, latitude, and sunrise/sunset across the Islamic world.',
        details: [
          'Mariam al-Ijliya (al-Asturlabi) was documented by Ibn al-Nadim for crafting refined astrolabes in the court of Sayf al-Dawla in Aleppo.',
          'Stacked engraved plates (tympans) calibrated instruments for specific latitudes.',
        ],
        uncertaintyNote: 'Biographical details of Mariam al-Ijliya are brief in surviving texts; avoid legend beyond Ibn al-Nadim’s Al-Fihrist.',
        references: [{ source: 'Ibn al-Nadim', citation: 'Al-Fihrist (10th Century CE)' }],
      },
      {
        id: 'optics',
        title: 'Ibn al-Haytham & Experimental Optics',
        arabic: 'الحَسن ابن الهَيْثَم',
        transliteration: 'Ibn al-Haytham (965–1040 CE)',
        category: 'Physics & Scientific Method',
        summary:
          'Authored the landmark seven-volume Kitab al-Manazir (Book of Optics), demonstrating that vision occurs when light enters the eye rather than exiting it.',
        details: [
          'Conducted controlled darkroom camera obscura experiments.',
          'Emphasised testing hypotheses against repeatable empirical observation.',
        ],
        references: [{ source: 'Kitab al-Manazir', citation: 'Composed c. 1011–1021 CE, Cairo' }],
      },
      {
        id: 'medicine',
        title: 'Ibn Sina & The Canon of Medicine',
        arabic: 'ابن سينا · القانون في الطِّب',
        transliteration: 'Ibn Sina (980–1037 CE)',
        category: 'Medicine & Philosophy',
        summary:
          'His encyclopedic Al-Qanun fi al-Tibb organised clinical observation, pharmacology, quarantine principles, and medical ethics used for centuries across Eurasia.',
        details: ['Classified contagious transmission and introduced systematic testing of medicinal remedies.'],
        references: [{ source: 'Al-Qanun fi al-Tibb', citation: 'Completed c. 1025 CE' }],
      },
      {
        id: 'library',
        title: 'Fatima al-Fihri & Al-Qarawiyyin',
        arabic: 'فاطِمة الفِهْرِيّة · القَرَوِيّين',
        transliteration: 'Jami\'at al-Qarawiyyin (859 CE)',
        category: 'Education & Endowment (Waqf)',
        summary:
          'Established in Fez, Morocco in 859 CE as a mosque and teaching centre, Al-Qarawiyyin evolved into one of the oldest continuously operating institutions of higher learning in the world.',
        details: ['Financed through charitable endowment (waqf), preserving thousands of priceless manuscripts.'],
        references: [{ source: 'Historical Annals', citation: 'Ibn Abi Zar\', Rawd al-Qirtas (14th c.)' }],
      },
      {
        id: 'engineering',
        title: 'Al-Jazari & Precision Automata',
        arabic: 'الجَزَري',
        transliteration: 'Isma\'il al-Jazari (1136–1206 CE)',
        category: 'Mechanical Engineering',
        summary:
          'Documented water clocks, crankshaft mechanisms, recessed valves, and automated lifting pumps in his illustrated compendium of ingenious mechanical devices.',
        details: ['Integrated astronomical hour indicators inside decorative architectural clocks.'],
        references: [{ source: 'Kitab fi Ma\'rifat al-Hiyal', citation: 'Completed 1206 CE, Diyarbakir' }],
      },
    ],
  },
  {
    id: 'wudu-salah',
    order: '05',
    title: 'Wudu & Salah Studio',
    arabicTitle: 'أستوديو الوضوء والصلاة',
    tagline: 'Purification & Prayer Step-by-Step',
    description:
      'Explore an ablution pavilion and woven prayer sanctuary with non-figurative kinetic guides illustrating Wudu sequence, Salah postures, Arabic terms, and school differences.',
    imagePath: '/src/assets/images/studio_wudu_salah_1798116351653.jpg',
    highlights: ['Separate Wudu & Salah modes', 'Articulated posture guide', 'Hanafi & Shafi\'i notes'],
    disclaimer:
      'Designed as a respectful non-figurative educational aid (no realistic human figures or Prophets depicted). Established madhhabs share the core pillars while differing in select Sunnah/obligatory details.',
    cameraPresets: [
      { id: 'overview', label: 'Sanctuary View', position: [7.5, 5.2, 8.5], target: [0, 1.5, 0] },
      { id: 'salah', label: 'Prayer Mat View', position: [4.2, 2.8, 3.6], target: [-1.4, 1.2, -0.2] },
      { id: 'wudu', label: 'Ablution Basin', position: [5.4, 2.9, 3.8], target: [2.8, 1.1, 0] },
      { id: 'qibla', label: 'Mihrab Axis', position: [-1.4, 3.1, 5.8], target: [-1.4, 1.4, -2.5] },
    ],
    items: [
      // Wudu steps (id prefixed with wudu-)
      {
        id: 'wudu-niyyah',
        title: 'Wudu 1 · Intention (Niyyah) & Bismillah',
        arabic: 'النِّيَّة وبسم الله',
        transliteration: 'Niyyah & Bismillah',
        category: 'Wudu · Opening',
        summary: 'Form sincere intention in the heart to perform Wudu for the sake of Allah and begin with "Bismillah".',
        details: ['Intention resides in the heart; uttering it aloud is not required.'],
        scholarlyNote: 'Niyyah is an obligatory pillar (Fard) in the Shafi\'i, Maliki, and Hanbali schools, and a strongly emphasised Sunnah in the Hanafi school.',
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 1, Hadith 1', note: '"Actions are judged by intentions."' }],
      },
      {
        id: 'wudu-hands',
        title: 'Wudu 2 · Wash Hands to Wrists (×3)',
        arabic: 'غَسل اليدين إلى الرُّسغين',
        transliteration: 'Ghasl al-Yadayn',
        category: 'Wudu · Sunnah',
        summary: 'Wash both hands thoroughly up to the wrists three times, ensuring water passes between the fingers.',
        details: ['Begin with the right hand followed by the left.'],
        commonMistake: 'Leaving dry spaces under rings or watches.',
        correction: 'Shift or remove rings/watches so water reaches every part of the skin.',
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 4, Hadith 159', note: 'Narrated description of the Prophet’s ﷺ ablution.' }],
      },
      {
        id: 'wudu-mouth-nose',
        title: 'Wudu 3 · Rinse Mouth & Nose (×3)',
        arabic: 'المَضْمَضة والاسْتِنْشاق',
        transliteration: 'Madmadah & Istinshaq',
        category: 'Wudu · Sunnah / Fard',
        summary: 'Rinse the mouth thoroughly (Madmadah) and gently draw water into the nostrils (Istinshaq), expelling it with the left hand.',
        details: ['When fasting, avoid drawing water deeply into the throat or upper nose.'],
        scholarlyNote: 'Considered obligatory (Fard) in the Hanbali school and emphasised Sunnah in Hanafi, Shafi\'i, and Maliki schools.',
        references: [{ source: 'Sahih Muslim', citation: 'Book 2, Hadith 226' }],
      },
      {
        id: 'wudu-face',
        title: 'Wudu 4 · Wash Entire Face (×3)',
        arabic: 'غَسْل الوَجْه',
        transliteration: 'Ghasl al-Wajh',
        category: 'Wudu · Fard (Obligatory)',
        summary: 'Wash the entire face from the hairline down to beneath the chin, and from earlobe to earlobe three times.',
        details: ['One of the four Quranic pillars of Wudu agreed upon by all Sunni schools.'],
        commonMistake: 'Splashing only the centre of the face while missing the jaw edge or near the ears.',
        correction: 'Cup water with both hands and sweep evenly across forehead, cheeks, jaw, and chin.',
        references: [{ source: 'Surah Al-Ma\'idah', citation: 'Quran 5:6' }],
      },
      {
        id: 'wudu-arms',
        title: 'Wudu 5 · Wash Arms Including Elbows (×3)',
        arabic: 'غَسْل اليدين إلى المِرْفَقين',
        transliteration: 'Ghasl al-Yadayn ila al-Mirfaqayn',
        category: 'Wudu · Fard (Obligatory)',
        summary: 'Wash the right arm from fingertips including the elbow three times, then repeat with the left arm.',
        details: ['All schools agree the elbows themselves must be thoroughly washed.'],
        commonMistake: 'Stopping just below the elbow joint.',
        correction: 'Roll sleeves cleanly past the elbows and wash well above the joint crease.',
        references: [{ source: 'Surah Al-Ma\'idah', citation: 'Quran 5:6' }],
      },
      {
        id: 'wudu-head',
        title: 'Wudu 6 · Wipe Head (Masah) & Ears (×1)',
        arabic: 'مَسْح الرَّأس والأُذُنين',
        transliteration: 'Masah ar-Ra\'s wal-Udhunayn',
        category: 'Wudu · Fard (Head) / Sunnah (Ears)',
        summary: 'Wet hands and wipe over the head once, followed by wiping the inner folds and backs of the ears.',
        scholarlyNote: 'Maliki and Hanbali schools require wiping the whole head; Hanafi requires at least one-fourth of the head; Shafi\'i counts even a small portion as minimally valid while recommending the entire head as Sunnah.',
        references: [{ source: 'Surah Al-Ma\'idah', citation: 'Quran 5:6' }],
      },
      {
        id: 'wudu-feet',
        title: 'Wudu 7 · Wash Feet Including Ankles (×3)',
        arabic: 'غَسْل الرِّجلين إلى الكَعْبَين',
        transliteration: 'Ghasl ar-Rijlayn ila al-Ka\'bayn',
        category: 'Wudu · Fard (Obligatory)',
        summary: 'Wash the right foot including the ankle bones and between the toes three times, then repeat with the left foot.',
        commonMistake: 'Rushing over heels or backs of ankles.',
        correction: 'Ensure heels and ankle bones are fully wetted; conclude with the Shahadah dua.',
        references: [{ source: 'Sahih Muslim', citation: 'Book 2, Hadith 234', note: 'Dua after completing Wudu.' }],
      },
      // Salah steps (id prefixed with salah-)
      {
        id: 'salah-qiyam',
        title: 'Salah 1 · Qiyam & Takbirat al-Ihram',
        arabic: 'القِيام وتَكبيرة الإحرام',
        transliteration: 'Al-Qiyam',
        category: 'Salah · Pillar (Rukn)',
        summary: 'Stand upright facing the Qibla with calm presence (khushu\'), raise hands to say "Allahu Akbar", fold hands, and recite Surah Al-Fatihah.',
        scholarlyNote: 'Hand placement varies validly across schools: Hanafi generally below the navel, Shafi\'i above the navel/below the chest, Maliki at the sides (sadl) or folded.',
        references: [
          { source: 'Sahih al-Bukhari', citation: 'Book 10, Hadith 756', note: '"There is no prayer for the one who does not recite the Opening of the Book (Al-Fatihah)."' },
        ],
      },
      {
        id: 'salah-ruku',
        title: 'Salah 2 · Ruku (Bowing)',
        arabic: 'الرُّكوع',
        transliteration: 'Ar-Ruku\'',
        category: 'Salah · Pillar (Rukn)',
        summary: 'Bow with a straight level back, hands resting firmly on the knees, saying "Subhana Rabbiyal-Azim" (Glory be to my Lord, the Most Great) three times.',
        commonMistake: 'Drooping the head too low or arching the back.',
        correction: 'Keep spine flat and parallel to the floor with gaze downward and calm stillness (tuma\'ninah).',
        references: [{ source: 'Sahih Muslim', citation: 'Book 4, Hadith 772' }],
      },
      {
        id: 'salah-itidal',
        title: 'Salah 3 · I\'tidal (Rising Straight)',
        arabic: 'الاعْتِدال',
        transliteration: 'Al-I\'tidal',
        category: 'Salah · Pillar (Rukn)',
        summary: 'Rise completely upright saying "Sami\'Allahu liman hamidah" and pause briefly saying "Rabbana walakal-hamd".',
        commonMistake: 'Dropping straight into prostration before standing still.',
        correction: 'Wait until every joint settles upright (tuma\'ninah) before moving down to Sujud.',
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 10, Hadith 793' }],
      },
      {
        id: 'salah-sujud',
        title: 'Salah 4 · Sujud (Prostration)',
        arabic: 'السُّجود',
        transliteration: 'As-Sujud',
        category: 'Salah · Pillar (Rukn)',
        summary: 'Prostrate with seven points touching the ground: forehead with nose, both palms, both knees, and toes of both feet. Say "Subhana Rabbiyal-A\'la" three times.',
        commonMistake: 'Lifting feet or resting elbows flat against the ground.',
        correction: 'Keep toes facing the Qibla, elbows raised off the floor, and palms planted beside the ears/shoulders.',
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 10, Hadith 812', note: 'Hadith of the seven bones of prostration.' }],
      },
      {
        id: 'salah-jalsah',
        title: 'Salah 5 · Jalsah (Sitting Between Prostrations)',
        arabic: 'الجَلسة بين السَّجدتين',
        transliteration: 'Al-Jalsah',
        category: 'Salah · Pillar (Rukn)',
        summary: 'Sit upright calmly between the two prostrations, asking Allah for forgiveness ("Rabbighfir li").',
        details: ['Followed by the second Sujud of the rak\'ah with equal composure.'],
        references: [{ source: 'Sunan Abi Dawud', citation: 'Hadith 850' }],
      },
      {
        id: 'salah-tashahhud',
        title: 'Salah 6 · Tashahhud & Salawat',
        arabic: 'التَّشَهُّد والصلاة الإبراهيمية',
        transliteration: 'At-Tashahhud',
        category: 'Salah · Sitting',
        summary: 'Recite At-Tahiyyat bearing witness to Allah’s Oneness and the messengership of Muhammad ﷺ, followed in the final sitting by salutations upon the Prophet ﷺ and his family.',
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 10, Hadith 831' }],
      },
      {
        id: 'salah-taslim',
        title: 'Salah 7 · Taslim (Concluding Salutation)',
        arabic: 'التَّسليم',
        transliteration: 'At-Taslim',
        category: 'Salah · Conclusion',
        summary: 'Turn the head calmly to the right saying "Assalamu alaikum wa rahmatullah", then to the left, concluding the prayer.',
        references: [{ source: 'Sahih Muslim', citation: 'Book 4, Hadith 582' }],
      },
    ],
  },
  {
    id: 'astronomy',
    order: '06',
    title: 'Islamic Astronomy Studio',
    arabicTitle: 'أستوديو الفلك الإسلامي',
    tagline: 'Lunar Phases, Hilal & the Hijri Calendar',
    description:
      'Manipulate the Earth–Moon–Sun geometry day by day across the 29.53-day synodic lunar cycle, inspect the realistic solar terminator on a cratered 3D Moon, and study crescent sighting.',
    imagePath: '/src/assets/images/studio_astronomy_moon_1798116353141.jpg',
    highlights: ['Interactive 29.53-day phase slider', 'Realistic solar terminator lighting', 'Calculation vs moon sighting guide'],
    disclaimer:
      'Astronomical geometry calculates lunar conjunction and elongation scientifically; formal Islamic month beginnings remain subject to religious sighting (ru\'yah) or approved council criteria followed by your local community.',
    cameraPresets: [
      { id: 'moon', label: 'Close Lunar View', position: [0.6, 1.2, 7.6], target: [0, 0, 0] },
      { id: 'orbit', label: 'Earth–Moon System', position: [10, 9.5, 14], target: [0, 0, 0] },
      { id: 'top', label: 'Orbital Plane (Top)', position: [0, 21, 0.5], target: [0, 0, 0] },
    ],
    items: [
      {
        id: 'new-moon',
        title: 'Conjunction (New Moon · Day 0)',
        arabic: 'الاقْتِران / المُحاق',
        transliteration: 'Al-Iqtiran',
        category: 'Astronomical Phase · 0% Lit',
        summary:
          'When the Moon lies directly between Earth and the Sun, its illuminated hemisphere faces away from Earth. It cannot yet be seen by the naked eye.',
        details: [
          'The synodic lunar cycle averages 29.53059 days, which is why Hijri months are always either 29 or 30 days.',
          'Astronomical conjunction marks the birth of a new cycle, not yet a visible crescent (hilal).',
        ],
        references: [{ source: 'Surah Yunus', citation: 'Quran 10:5', note: 'Allah appointed phases (manazil) for the moon so humanity may know the reckoning of years.' }],
      },
      {
        id: 'hilal',
        title: 'First Crescent (Al-Hilal · Day 1.5–2)',
        arabic: 'الهِلال',
        transliteration: 'Al-Hilal',
        category: 'Hijri Month Beginning · ~3–7% Lit',
        summary:
          'Following conjunction, once the Moon moves far enough east of the Sun (sufficient elongation and altitude after sunset), a slender illuminated arc becomes visible near the western horizon.',
        details: [
          'Physical factors governing visibility include angular elongation, Moon altitude at sunset, lag time after sunset, sky clarity, and observer elevation.',
          'Classical jurisprudence honours verified physical sighting (ru\'yah) while contemporary communities differ on local vs global sighting and calculation methods.',
        ],
        scholarlyNote: 'Follow the established moon-sighting authority or masjid council recognised in your region for Ramadan, Eid al-Fitr, and Eid al-Adha.',
        references: [{ source: 'Surah Al-Baqarah', citation: 'Quran 2:189', note: '"They ask you about the crescent moons. Say: They are measurements of time for the people and for Hajj."' }],
      },
      {
        id: 'first-quarter',
        title: 'First Quarter (Tarbi\' Awwal · Day 7.4)',
        arabic: 'التَّرْبيع الأوّل',
        transliteration: 'At-Tarbi\' al-Awwal',
        category: 'Lunar Phase · 50% Lit',
        summary:
          'One quarter through the synodic month, the Earth–Moon–Sun angle reaches 90°, illuminating the right half of the lunar disc from the Northern Hemisphere perspective.',
        details: ['Clearly reveals crater rims and shadows along the crisp solar terminator line.'],
        references: [{ source: 'Surah Ya-Sin', citation: 'Quran 36:39', note: 'Measured mansions (manazil) ordained for the moon.' }],
      },
      {
        id: 'full-moon',
        title: 'Full Moon (Al-Badr · Days 13–15)',
        arabic: 'البَدْر وأيّام البيض',
        transliteration: 'Al-Badr (Ayyam al-Bid)',
        category: 'Lunar Phase · ~100% Lit',
        summary:
          'Positioned opposite the Sun relative to Earth, the entire near side is brightly lit—marking the recommended Sunnah fasting days of the 13th, 14th, and 15th (Ayyam al-Bid).',
        details: ['"Ayyam al-Bid" translates to "The White Days" because the moon lights the whole night sky.'],
        references: [{ source: 'Sahih al-Bukhari', citation: 'Book 30 (Fasting), Hadith 1981', note: 'Recommendation to fast three days each lunar month.' }],
      },
      {
        id: 'waning',
        title: 'Last Quarter & Waning Arc (Days 22–28)',
        arabic: 'التَّرْبيع الثاني / العُرْجون القَديم',
        transliteration: 'Al-\'Urjun al-Qadim',
        category: 'Lunar Cycle · Returning to Conjunction',
        summary:
          'The lit fraction narrows steadily until the moon returns as a delicate curved waning crescent visible before Fajr dawn.',
        details: ['The Quran compares this slender curved arc to "an old date-stalk" (Surah Ya-Sin 36:39).'],
        references: [{ source: 'Surah Ya-Sin', citation: 'Quran 36:39' }],
      },
      {
        id: 'hijri-months',
        title: 'The 12 Hijri Lunar Months',
        arabic: 'الشُّهور الهِجْرِيّة',
        transliteration: 'Ash-Shuhur al-Hijriyyah',
        category: 'Islamic Calendar',
        summary:
          'A complete lunar year lasts ~354.37 days—about 10–11 days shorter than the solar Gregorian year—causing Ramadan and Hajj to gradually cycle through every season.',
        details: [
          '1. Muharram (Sacred) · 2. Safar · 3. Rabi\' al-Awwal · 4. Rabi\' al-Thani',
          '5. Jumada al-Ula · 6. Jumada al-Akhirah · 7. Rajab (Sacred) · 8. Sha\'ban',
          '9. Ramadan · 10. Shawwal · 11. Dhul Qi\'dah (Sacred) · 12. Dhul Hijjah (Sacred)',
        ],
        references: [{ source: 'Surah At-Tawbah', citation: 'Quran 9:36', note: 'Twelve months decreed by Allah, four of them sacred.' }],
        relatedLinks: [{ label: 'View Live Hijri Calendar', section: 'deen' }],
      },
    ],
  },
  {
    id: 'madinah',
    order: '07',
    title: 'Madinah Explorer',
    arabicTitle: 'المدينة المنورة',
    tagline: 'A Journey Through the City of Prophet Muhammad ﷺ',
    description:
      'Explore an interactive 3D panorama of Al-Madinah al-Munawwarah—featuring Al-Masjid an-Nabawi, the Green Dome, Rawdah ash-Sharifah, Jannat al-Baqi, Masjid Quba, Mount Uhud, and Masjid al-Qiblatayn.',
    imagePath: '/src/assets/images/madinah_explorer_1798215186856.jpg',
    highlights: ['7 interactive sacred landmarks', 'Daylight & Sunset 3D ambience', 'Chronological Madinan timeline'],
    disclaimer:
      'This 3D scene is an educational, artistically scale-compressed panorama showing seven historic Madinah sites together in compass relation; it is not a literal survey replica. Allah and Prophet Muhammad ﷺ are never visually depicted.',
    cameraPresets: [
      { id: 'overview', label: 'Aerial Overview', position: [-28, 29, 44], target: [0, 2.5, 1] },
      { id: 'green-dome', label: 'Green Dome', position: [17, 13.5, 19.5], target: [6.8, 6.2, 5.8] },
      { id: 'rawdah', label: 'Rawdah', position: [4.5, 12.5, 18.0], target: [2.8, 4.2, 6.0] },
      { id: 'baqi', label: 'Jannat al-Baqi', position: [44, 15.5, 19.5], target: [30.5, 1.0, 3.2] },
      { id: 'quba', label: 'Masjid Quba', position: [15, 14.5, 62], target: [-1.0, 2.2, 44.5] },
      { id: 'uhud', label: 'Mount Uhud', position: [-14, 19.5, -18], target: [2, 6.0, -54] },
      { id: 'qiblatayn', label: 'Qiblatayn', position: [-21, 13.0, -10], target: [-37, 2.5, -25] },
    ],
    items: [
      {
        id: 'masjid-nabawi',
        title: 'Al-Masjid an-Nabawi',
        arabic: 'المَسْجِدُ النَّبَوِيُّ الشَّرِيف',
        transliteration: 'Al-Masjid an-Nabawi',
        category: 'Sacred Sanctuary · Founded 622 CE (1 AH)',
        summary:
          'Established by the Prophet Muhammad ﷺ immediately upon arriving in Madinah, Al-Masjid an-Nabawi is Islam’s second holiest mosque and the enduring heart of the Prophet’s ﷺ community, worship, and teaching.',
        details: [
          'Initially built with sun-dried mudbrick walls, palm-trunk columns, and palm-frond roofing on land purchased fairly from two orphaned boys (Sahl and Suhayl).',
          'Expanded successively under the Prophet ﷺ (7 AH), Caliph \'Umar, Caliph \'Uthman, the Umayyads (al-Walid I), Mamluk patrons, Ottoman Sultan \'Abd al-Majid, and major modern expansions to welcome over a million worshippers.',
          'Its outer marble piazzas feature architectural retractable shade umbrellas and ten slender minarets framing the sunlit courtyards.',
        ],
        scholarlyNote:
          'One prayer offered in Al-Masjid an-Nabawi carries exceptional reward—better than a thousand prayers elsewhere, except in Al-Masjid al-Haram.',
        references: [
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 20, Hadith 1190 · Sahih Muslim 1394',
            note: '"One prayer in this mosque of mine is better than one thousand prayers in any other mosque, except Al-Masjid al-Haram."',
          },
          {
            source: 'Surah At-Tawbah',
            citation: 'Quran 9:108',
            note: 'References a mosque founded upon piety (taqwa) from the first day (scholars note both Quba and Al-Masjid an-Nabawi).',
          },
        ],
        timeline: [
          { era: '622 CE (1 AH)', title: 'Original Founding', detail: 'Simple mudbrick courtyard mosque with shaded Suffah veranda.' },
          { era: '707–710 CE', title: 'Umayyad Reconstruction', detail: 'Stone colonnades, mosaics, and first corner minarets added.' },
          { era: '1849–1861 CE', title: 'Ottoman Renovation', detail: 'Extensive red-stone vaults and calligraphic inscriptions.' },
          { era: '1984–1994 CE', title: 'Modern Piazza Expansion', detail: 'Expansive white marble courtyard, sliding roof domes, and shade umbrellas.' },
        ],
      },
      {
        id: 'green-dome',
        title: 'The Green Dome',
        arabic: 'القُبَّةُ الخَضْرَاء',
        transliteration: 'Al-Qubbah al-Khadra',
        category: 'Historic Landmark · Built 1279 CE (Green Paint 1837 CE)',
        summary:
          'Rising above the southeastern corner of Al-Masjid an-Nabawi, the Green Dome shelters the historic chamber where Prophet Muhammad ﷺ passed away and was buried alongside Abu Bakr as-Siddiq and \'Umar ibn al-Khattab (may Allah be pleased with them).',
        details: [
          'During the Prophet’s ﷺ lifetime and the early caliphates, there was no dome over the chamber of \'Aishah (may Allah be pleased with her).',
          'The first wooden dome above the sacred chamber was constructed in 1279 CE (678 AH) under Mamluk Sultan al-Mansur Qalawun.',
          'Rebuilt in stone in 1818 CE under Ottoman Sultan Mahmud II and painted its iconic green colour in 1837 CE during Sultan \'Abd al-Majid’s restoration.',
        ],
        scholarlyNote:
          'Distinguishing periods matters historically: the Prophet ﷺ was buried in the simple modest room of \'Aishah (RA); the soaring Green Dome is a later medieval architectural structure marking that location.',
        uncertaintyNote:
          'The 3D model depicts the recognizable exterior silhouette respectfully and does not fabricate any interior depiction of the sacred chamber.',
        references: [
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 23, Hadith 1388',
            note: 'Prophets are buried where they pass away—confirming the burial within \'Aishah’s (RA) chamber adjacent to the mosque.',
          },
          {
            source: 'Historical Record',
            citation: 'Mamluk & Ottoman Chronologies (678 AH / 1818–1837 CE)',
            note: 'Documents the dome’s construction, stone rebuild, and eventual green coating.',
          },
        ],
      },
      {
        id: 'rawdah',
        title: 'Rawdah ash-Sharifah',
        arabic: 'الرَّوْضَةُ الشَّرِيفَة',
        transliteration: 'Ar-Rawdah ash-Sharifah',
        category: 'Blessed Sanctuary Space · Inside Southern Hall',
        summary:
          'The revered area lying between the site of the Prophet’s ﷺ house (chamber) and his pulpit (minbar) inside Al-Masjid an-Nabawi, traditionally described as a garden from the gardens of Paradise.',
        details: [
          'Geographically situated immediately west of the Green Dome inside the historic southern prayer hall of the mosque.',
          'Traditionally distinguished inside the mosque by calm green carpeting contrasting with the red carpets across surrounding prayer rows.',
          'In this 3D aerial view, a subtle emerald-and-gold architectural marker indicates the historic location from above.',
        ],
        references: [
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 20, Hadith 1196 · Sahih Muslim 1391',
            note: '"Between my house and my pulpit is a garden (rawdah) from the gardens of Paradise."',
          },
        ],
      },
      {
        id: 'jannat-al-baqi',
        title: 'Jannat al-Baqi',
        arabic: 'جَنَّةُ البَقِيع / بَقِيعُ الغَرْقَد',
        transliteration: 'Baqi\' al-Gharqad',
        category: 'Historic Cemetery · East of Al-Masjid an-Nabawi',
        summary:
          'Madinah’s primary resting ground since the era of Prophet Muhammad ﷺ, situated directly east of Al-Masjid an-Nabawi. Thousands of Companions and members of the Prophet’s ﷺ family rest here.',
        details: [
          'Among the notable personalities buried here are Caliph \'Uthman ibn \'Affan, Fatimah az-Zahra, \'Aishah and several other Mothers of the Believers, Hasan ibn \'Ali, Imam Malik ibn Anas, and many Muhajirun and Ansar (may Allah be pleased with them all).',
          'In keeping with established historic Madinan practice, resting places in Al-Baqi are marked simply by natural unornamented stones without tall domes or mausoleums.',
        ],
        references: [
          {
            source: 'Sahih Muslim',
            citation: 'Book 11, Hadith 974',
            note: 'Records the Prophet’s ﷺ peaceful night visits praying for forgiveness for the inhabitants of Baqi\' al-Gharqad.',
          },
        ],
      },
      {
        id: 'masjid-quba',
        title: 'Masjid Quba',
        arabic: 'مَسْجِدُ قُبَاء',
        transliteration: 'Masjid Quba',
        category: 'First Mosque in Islam · Founded 622 CE (1 AH)',
        summary:
          'Located south of Al-Masjid an-Nabawi amidst historic date-palm orchards, Masjid Quba is widely recognised as the very first congregational mosque built in Islam when the Prophet ﷺ paused in Quba during the Hijrah.',
        details: [
          'The Prophet ﷺ personally assisted in laying the foundation stones alongside the earliest Companions.',
          'The Prophet ﷺ would regularly visit Masjid Quba on Saturdays, either riding or walking.',
          'Its modern crisp white architecture features four slender minarets and six bright ivory domes echoing its peaceful oasis setting.',
        ],
        references: [
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 20, Hadith 1193–1194',
            note: 'Documents the Prophet’s ﷺ regular Saturday visits to Masjid Quba.',
          },
          {
            source: 'Jami\' at-Tirmidhi',
            citation: 'Hadith 324 · Sunan Ibn Majah 1412',
            note: 'Performing ablution at home and offering two units of prayer in Masjid Quba carries reward comparable to an \'Umrah.',
          },
          {
            source: 'Surah At-Tawbah',
            citation: 'Quran 9:108',
            note: '"A mosque founded on righteousness from the first day is more worthy for you to stand in."',
          },
        ],
      },
      {
        id: 'mount-uhud',
        title: 'Mount Uhud',
        arabic: 'جَبَلُ أُحُد',
        transliteration: 'Jabal Uhud',
        category: 'Natural & Historic Landmark · North of Madinah',
        summary:
          'A dramatic reddish-brown volcanic mountain range rising north of Madinah, forever remembered as the site of the Battle of Uhud (Shawwal 3 AH / 625 CE) and a mountain cherished in prophetic tradition.',
        details: [
          'Adjacent to its southern flank stands Jabal ar-Rumah (Archers’ Hill), where fifty archers were stationed during the battle to guard the rear pass.',
          'Seventy Companions were martyred at Uhud—including the Prophet’s ﷺ uncle Hamzah ibn \'Abd al-Muttalib and Mus\'ab ibn \'Umayr (may Allah be pleased with them).',
          'Classical history highlights core lessons of consultation, obedience to principled guidance, patience after setback, and mercy.',
        ],
        references: [
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 64, Hadith 4083 · Sahih Muslim 1392',
            note: '"Uhud is a mountain that loves us and we love it."',
          },
          {
            source: 'Surah Ali \'Imran',
            citation: 'Quran 3:139–140',
            note: '"So do not weaken and do not grieve, and you will be superior if you are truly believers."',
          },
        ],
      },
      {
        id: 'masjid-qiblatayn',
        title: 'Masjid al-Qiblatayn',
        arabic: 'مَسْجِدُ الْقِبْلَتَيْن',
        transliteration: 'Masjid al-Qiblatayn',
        category: 'Historic Mosque · Northwest Madinah (2 AH / 624 CE)',
        summary:
          'Known as the "Mosque of the Two Qiblahs," it commemorates the pivotal revelation in 2 AH redirecting Muslim prayer from Bayt al-Maqdis (Al-Aqsa in Jerusalem) toward the Kaaba in Makkah.',
        details: [
          'For roughly 16–17 months after the Hijrah, believers in Madinah prayed facing north toward Jerusalem.',
          'Upon receiving Quran 2:144, worshippers turned permanently southward toward Al-Masjid al-Haram in Makkah.',
          'Its modern twin white domes symbolically recall the unique chapter of facing both sacred sanctuaries.',
        ],
        scholarlyNote:
          'While traditional accounts place the mid-prayer turn inside this Banu Salimah mosque, scholars note some early reports situate the initial revelation at the Prophet’s ﷺ main prayer space or Zuhr/Asr Salah—both attest to the historical Qiblah shift in Rajab/Sha\'ban 2 AH.',
        references: [
          {
            source: 'Surah Al-Baqarah',
            citation: 'Quran 2:144',
            note: '"So turn your face toward Al-Masjid al-Haram. And wherever you are, turn your faces toward it."',
          },
          {
            source: 'Sahih al-Bukhari',
            citation: 'Book 8, Hadith 399 · Book 65, Hadith 4486',
            note: 'Authentic narration recording the change of Qiblah toward the Kaaba.',
          },
        ],
      },
    ],
  },
];

export const STUDIO_MAP = Object.fromEntries(
  STUDIO_EXPERIENCES.map((e) => [e.id, e])
) as Record<StudioExperienceMeta['id'], StudioExperienceMeta>;
