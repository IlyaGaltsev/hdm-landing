/** All visitor-facing copy. Legal pages keep the previous wording. */

const applePrivacy = "https://www.apple.com/legal/privacy/";

export const copy = {
  en: {
    htmlLang: "en",
    locale: "en_US",
    skip: "Skip to content",
    langLabel: "Language",
    pagesLabel: "Pages",
    privacy: "Privacy",
    support: "Support",
    download: "Download",
    footApp: "App",
    home: "Home",
    soon: "Coming soon to the App Store",
    storeAlt: "Download on the App Store",
    requires: "Requires iOS 26.1 or later. iPhone and iPad.",
    developerLine: "Developer",
    footerNote: "However Digital Music",
    notFoundTitle: "Page not found — HDM",
    notFoundH1: "Page not found",
    notFoundLede: "That address is not on this site.",
    notFoundHome: "Home",
    homeMeta: {
      title: "HDM — Free Offline Music Player for iPhone & iPad",
      description:
        "HDM is a free offline music player for iPhone and iPad. Play your own MP3, M4A, WAV and AIFF files with no subscription, no ads and no account.",
      keywords:
        "offline music player iPhone, mp3 player for iOS, iPad music player offline, play local audio files iPhone, AAC WAV AIFF player iOS",
    },
    hero: {
      title: "A player for your own music.",
      lede: "HDM plays audio files you already have, on iPhone and iPad, for free. No subscription, no streaming, no ads, and no account. The music stays on the device.",
      shotAlt:
        "HDM on iPhone: Favorites at the top, the track list, and a mini player along the bottom.",
    },
    featuresTitle: "What HDM does",
    features: [
      {
        wide: true,
        title: "Source folder",
        body: "Choose a folder once. The next time HDM opens, new files are added on their own, and a notification tells you how many. Duplicates are skipped.",
      },
      {
        title: "Import from Files",
        body: "Bring in one track or a whole folder from the Files app. MP3, M4A/AAC, WAV and AIFF.",
      },
      {
        title: "Open in HDM",
        body: "Another app can hand an audio file straight to the library.",
      },
      {
        wide: true,
        title: "Player",
        body: "Scrub along the waveform. Repeat one track, or shuffle favorites. Playback continues in the background, with controls on the lock screen.",
      },
      {
        title: "Library",
        body: "Sort by date, title, artist or length. Favorites and Artists are their own sections. Search matches a title or an artist.",
      },
      {
        title: "Cover art",
        body: "HDM requests artwork from Apple’s iTunes Search, using the track’s title and artist.",
      },
      {
        title: "Tidy titles",
        body: "Latin transliteration is turned back into Cyrillic, and tags such as “(Remix)” are removed from the title.",
      },
      {
        title: "Share",
        body: "Pass a track to another app in one tap.",
      },
    ],
    galleryTitle: "On the iPhone",
    galleryLabel: "iPhone screenshots",
    shots: [
      {
        id: "iphone-home",
        caption: "Home",
        alt: "iPhone home screen in HDM, with Favorites, the full track list, and a mini player.",
      },
      {
        id: "iphone-player",
        caption: "Player",
        alt: "iPhone now-playing screen in HDM, with a waveform, transport controls, repeat, share, and favorite.",
      },
      {
        id: "iphone-library",
        caption: "Library",
        alt: "iPhone library in HDM, listing Favorites, Artists, and Add music.",
      },
      {
        id: "iphone-account",
        caption: "On this iPhone",
        alt: "iPhone account sheet in HDM: a local profile, library counts, and the source-folder control.",
      },
      {
        id: "iphone-search",
        caption: "Search",
        alt: "iPhone search in HDM, with a field for a track or an artist.",
      },
    ],
    ipadTitle: "The same library on iPad",
    ipadLede:
      "HDM is for iPhone and iPad. The library, the player, and the source folder are the same on the larger screen.",
    ipadLabel: "iPad screenshots",
    ipad: [
      {
        id: "ipad-home",
        caption: "Home",
        alt: "iPad home screen in HDM, with Favorites and the track list in a wider layout.",
      },
      {
        id: "ipad-player",
        caption: "Player",
        alt: "iPad now-playing screen in HDM, with the waveform across the wider display.",
      },
      {
        id: "ipad-account",
        caption: "On this iPad",
        alt: "iPad account sheet in HDM, open over the library, with the local profile and library counts.",
      },
    ],
    privacyTitle: "On the device",
    privacyStatement: "Your files stay on the device.",
    privacyBody:
      "HDM does not collect personal data. There is no account, no analytics, and no advertising. The audio, the library, favorites, the profile name, and settings are not uploaded. The one request that leaves the phone is a cover lookup: the title and the artist go to Apple’s iTunes Search. The file itself does not, and neither does a device identifier.",
    privacyLink: "Privacy policy",
    faqTitle: "Questions",
    faq: [
      {
        q: "Is HDM free?",
        a: "Yes. There is no subscription, no advertising, and no account to create.",
      },
      {
        q: "Does playback need the internet?",
        a: "Files on the device play with no connection. Looking up cover art sends the track title and artist to Apple’s iTunes Search when a connection is available. The audio file is not uploaded.",
      },
      {
        q: "How do I add music?",
        a: "From the Files app, one track or a folder: MP3, M4A/AAC, WAV, or AIFF. Other apps can send a file with Open in HDM.",
      },
      {
        q: "What does the source folder do?",
        a: "You pick a folder once. Each time HDM launches, new files in that folder are added, and a notification says how many. Duplicates are skipped.",
      },
      {
        q: "Where are the files stored?",
        a: "On the device only. Deleting HDM removes the library, favorites, settings, and files the app stored. Files in your own folders, including the source folder, are not deleted.",
      },
      {
        q: "Which devices does it run on?",
        a: "iPhone and iPad, on iOS 26.1 or later. Playback continues in the background, with controls on the lock screen.",
      },
      {
        q: "Are there playlists?",
        a: "Not in version 1.0. Playlists are planned for a later version.",
      },
    ],
    scanTitle: "Scan to download HDM",
    qrAlt: "QR code that opens HDM on the App Store",
    ogAlt: "HDM, a free offline music player for iPhone and iPad: the app icon, the headline “A player for your own music.” and the HDM home screen.",
    breadcrumbHome: "HDM",
    privacyMeta: {
      title: "HDM Privacy Policy: No Data Collection, Music Stays on Device",
      description:
        "How HDM handles data: nothing is collected. Music stays on your iPhone or iPad. Cover art lookup uses Apple’s iTunes Search.",
    },
    privacyDoc: {
      h1: "Privacy Policy",
      kicker: "HDM — Music Player (However Digital Music)",
      date: "Effective date: 6 December 2026",
      dateTime: "2026-12-06",
      blocks: [
        { h: null, parts: [{ t: "This policy describes how the HDM app, developed by Ilya Galtsev, handles data." }] },
        { h: "What we do not do" },
        { parts: [{ t: "HDM does not collect, store on servers, or share any personal data with the developer. There are no accounts, sign-ups, ads, analytics or tracking." }] },
        { h: "What stays on your device" },
        { parts: [{ t: "Your audio files, library, favorites, profile name and settings stay only on your device. They are not uploaded to the developer’s servers and are deleted when you delete the app." }] },
        { h: "Artwork" },
        {
          parts: [
            { t: "To find cover art, the app sends a track’s title and artist name to Apple’s public iTunes Search API (" },
            { code: "itunes.apple.com" },
            { t: ") and downloads the artwork it finds. Nothing else is sent: the app does not transmit device or account identifiers, or the contents of your files. Those requests are governed by " },
            { a: applePrivacy, t: "Apple’s Privacy Policy" },
            { t: "." },
          ],
        },
        { h: "Notifications" },
        { parts: [{ t: "Local notifications are used only to report new tracks added from a source folder you have chosen." }] },
        { h: "Contact" },
        { parts: [{ t: "For questions about this policy, contact " }, { mail: true }] },
      ],
    },
    supportMeta: {
      title: "HDM Support: Import Music, Storage & Deleting Tracks",
      description: "Help for HDM, the free offline music player for iPhone and iPad: how to import MP3, M4A, WAV and AIFF files, where they are stored, and how to delete tracks.",
    },
    supportDoc: {
      h1: "Support",
      lede: "HDM (However Digital Music) is an offline player for audio files you own.",
      intro:
        "Import tracks or a folder from Files (MP3, M4A/AAC, WAV, AIFF) — HDM builds a library, finds artwork and plays in the background. You can use favorites, an artists section, search, a watch folder and sharing. There are no accounts, ads or streaming: your music stays on the device.",
      blocks: [
        {
          h: "How do I import music?",
          parts: [{ t: "Import individual tracks or a whole folder from the Files app. Supported formats are MP3, M4A/AAC, WAV and AIFF. You can also choose a source folder once: when you open HDM, new files are added automatically, and a notification tells you how many tracks were imported. Duplicates are skipped. You can also open audio files in HDM from other apps." }],
        },
        {
          h: "Where are files stored?",
          parts: [{ t: "Your music, library, favorites and settings stay only on your device. The developer does not receive or store your files on any server. The only network request is sending a track’s title and artist to Apple’s iTunes Search API to fetch artwork." }],
        },
        {
          h: "How do I delete all tracks?",
          parts: [{ t: "All app data — the library, favorites, settings and files stored by HDM — is removed when you delete the app from your device. Files in your own folders, including a source folder you chose, are not deleted." }],
        },
        {
          h: "Get in touch",
          parts: [{ t: "If you have a question, email " }, { mail: true }, { t: "." }],
        },
      ],
    },
  },
  ru: {
    htmlLang: "ru",
    locale: "ru_RU",
    skip: "К содержанию",
    langLabel: "Язык",
    pagesLabel: "Разделы",
    privacy: "Конфиденциальность",
    support: "Поддержка",
    download: "Скачать",
    footApp: "Приложение",
    home: "На главную",
    soon: "Скоро в App Store",
    storeAlt: "Загрузите в App Store",
    requires: "Нужна iOS 26.1 или новее. iPhone и iPad.",
    developerLine: "Разработчик",
    footerNote: "However Digital Music",
    notFoundTitle: "Страница не найдена — HDM",
    notFoundH1: "Страница не найдена",
    notFoundLede: "По этому адресу ничего нет.",
    notFoundHome: "На главную",
    homeMeta: {
      title: "HDM — бесплатный офлайн-плеер музыки для iPhone и iPad",
      description:
        "HDM — бесплатный офлайн-плеер для iPhone и iPad: слушайте свои файлы MP3, M4A, WAV и AIFF без интернета. Без подписки, рекламы и регистрации.",
      keywords:
        "плеер для iPhone без интернета, музыкальный плеер для своих файлов, mp3 плеер iOS, офлайн плеер iPhone, плеер для iPad",
    },
    hero: {
      title: "Плеер для вашей музыки.",
      lede: "HDM бесплатно играет аудиофайлы, которые у вас уже есть, на iPhone и iPad. Без подписки, стриминга, рекламы и регистрации. Музыка остаётся на устройстве.",
      shotAlt:
        "HDM на iPhone: избранное сверху, список треков и мини-плеер внизу.",
    },
    featuresTitle: "Что умеет HDM",
    features: [
      {
        wide: true,
        title: "Папка-источник",
        body: "Выберите папку один раз. При следующем запуске новые файлы добавятся сами, а уведомление скажет, сколько их. Дубликаты пропускаются.",
      },
      {
        title: "Импорт из «Файлов»",
        body: "Один трек или целая папка из приложения «Файлы». MP3, M4A/AAC, WAV и AIFF.",
      },
      {
        title: "Открыть в HDM",
        body: "Другое приложение может передать аудиофайл сразу в библиотеку.",
      },
      {
        wide: true,
        title: "Плеер",
        body: "Перемотка по волне. Повтор одного трека и перемешивание избранного. Воспроизведение продолжается в фоне, с управлением на экране блокировки.",
      },
      {
        title: "Библиотека",
        body: "Сортировка по дате, названию, исполнителю или длительности. У избранного и исполнителей свои разделы. Поиск по названию или исполнителю.",
      },
      {
        title: "Обложки",
        body: "HDM запрашивает обложку в поиске Apple iTunes по названию трека и исполнителю.",
      },
      {
        title: "Аккуратные названия",
        body: "Транслит с латиницы возвращается в кириллицу, а пометки вроде «(Remix)» убираются из названия.",
      },
      {
        title: "Поделиться",
        body: "Трек можно передать в другое приложение одним нажатием.",
      },
    ],
    galleryTitle: "На iPhone",
    galleryLabel: "Снимки экрана iPhone",
    shots: [
      {
        id: "iphone-home",
        caption: "Главная",
        alt: "Главный экран HDM на iPhone: избранное, список треков и мини-плеер.",
      },
      {
        id: "iphone-player",
        caption: "Плеер",
        alt: "Экран воспроизведения HDM на iPhone: волна, кнопки управления, повтор, отправка и избранное.",
      },
      {
        id: "iphone-library",
        caption: "Библиотека",
        alt: "Библиотека HDM на iPhone: избранное, исполнители и добавление музыки.",
      },
      {
        id: "iphone-account",
        caption: "На этом iPhone",
        alt: "Экран аккаунта HDM на iPhone: локальный профиль, счётчики библиотеки и выбор папки-источника.",
      },
      {
        id: "iphone-search",
        caption: "Поиск",
        alt: "Поиск HDM на iPhone: поле для названия трека или исполнителя.",
      },
    ],
    ipadTitle: "Та же библиотека на iPad",
    ipadLede:
      "HDM сделан для iPhone и iPad. Библиотека, плеер и папка-источник те же, на экране побольше.",
    ipadLabel: "Снимки экрана iPad",
    ipad: [
      {
        id: "ipad-home",
        caption: "Главная",
        alt: "Главный экран HDM на iPad: избранное и список треков на широком экране.",
      },
      {
        id: "ipad-player",
        caption: "Плеер",
        alt: "Экран воспроизведения HDM на iPad с волной на широком дисплее.",
      },
      {
        id: "ipad-account",
        caption: "На этом iPad",
        alt: "Окно аккаунта HDM на iPad поверх библиотеки: локальный профиль и счётчики.",
      },
    ],
    privacyTitle: "На устройстве",
    privacyStatement: "Файлы остаются на устройстве.",
    privacyBody:
      "HDM не собирает персональные данные. Нет регистрации, аналитики и рекламы. Аудио, библиотека, избранное, имя профиля и настройки никуда не загружаются. Единственный запрос с телефона — поиск обложки: название и исполнитель уходят в Apple iTunes Search. Сам файл не уходит, как и идентификатор устройства.",
    privacyLink: "Политика конфиденциальности",
    faqTitle: "Вопросы",
    faq: [
      {
        q: "HDM бесплатный?",
        a: "Да. Нет подписки, рекламы и регистрации.",
      },
      {
        q: "Нужен ли интернет, чтобы слушать?",
        a: "Файлы на устройстве играют без сети. Чтобы найти обложку, название трека и исполнитель отправляются в Apple iTunes Search, когда связь есть. Сам аудиофайл не загружается.",
      },
      {
        q: "Как добавить музыку?",
        a: "Из приложения «Файлы»: один трек или папка. Форматы — MP3, M4A/AAC, WAV и AIFF. Из других приложений файл можно открыть в HDM.",
      },
      {
        q: "Что делает папка-источник?",
        a: "Папку выбирают один раз. При каждом запуске HDM новые файлы из неё добавляются, а уведомление сообщает, сколько их. Дубликаты пропускаются.",
      },
      {
        q: "Где хранятся файлы?",
        a: "Только на устройстве. Удаление HDM стирает библиотеку, избранное, настройки и файлы, которые хранило приложение. Файлы в ваших папках, в том числе в папке-источнике, не удаляются.",
      },
      {
        q: "На чём работает?",
        a: "На iPhone и iPad с iOS 26.1 или новее. Воспроизведение продолжается в фоне, с экрана блокировки им можно управлять.",
      },
      {
        q: "Есть ли плейлисты?",
        a: "В версии 1.0 их нет. Плейлисты планируются в одной из следующих версий.",
      },
    ],
    scanTitle: "Отсканируйте, чтобы скачать HDM",
    qrAlt: "QR-код, который открывает HDM в App Store",
    ogAlt: "HDM, бесплатный офлайн-плеер для iPhone и iPad: иконка приложения, заголовок «Плеер для вашей музыки.» и главный экран HDM.",
    breadcrumbHome: "HDM",
    privacyMeta: {
      title: "Политика конфиденциальности HDM: без сбора данных",
      description:
        "Как HDM обращается с данными: приложение ничего не собирает. Музыка остаётся на iPhone или iPad. Обложки ищутся через Apple iTunes Search.",
    },
    privacyDoc: {
      h1: "Политика конфиденциальности",
      kicker: "HDM — музыкальный плеер (However Digital Music)",
      date: "Дата вступления в силу: 6 декабря 2026 г.",
      dateTime: "2026-12-06",
      blocks: [
        { parts: [{ t: "Эта политика описывает, как приложение HDM, разработанное Ilya Galtsev, обрабатывает данные." }] },
        { h: "Что мы не делаем" },
        { parts: [{ t: "HDM не собирает, не хранит на серверах и не передаёт разработчику никаких персональных данных. Регистрации, учётных записей, рекламы, аналитики и отслеживания нет." }] },
        { h: "Что хранится на устройстве" },
        { parts: [{ t: "Ваши аудиофайлы, библиотека, избранное, имя профиля и настройки хранятся только на вашем устройстве. Они не загружаются на серверы разработчика и удаляются вместе с приложением." }] },
        { h: "Обложки" },
        {
          parts: [
            { t: "Для поиска обложек приложение отправляет название трека и имя исполнителя в публичный сервис Apple iTunes Search API (" },
            { code: "itunes.apple.com" },
            { t: ") и загружает найденное изображение обложки. Другие данные при этом не передаются: идентификаторы устройства или аккаунта и содержимое файлов не отправляются. Обработка таких запросов регулируется " },
            { a: applePrivacy, t: "политикой конфиденциальности Apple" },
            { t: "." },
          ],
        },
        { h: "Уведомления" },
        { parts: [{ t: "Локальные уведомления используются только для сообщения о новых треках, добавленных из выбранной вами папки-источника." }] },
        { h: "Контакт" },
        { parts: [{ t: "По вопросам этой политики пишите на " }, { mail: true }, { t: "." }] },
      ],
    },
    supportMeta: {
      title: "Поддержка HDM: импорт музыки, хранение и удаление треков",
      description: "Помощь по HDM, бесплатному офлайн-плееру для iPhone и iPad: как добавить MP3, M4A, WAV и AIFF, где хранятся файлы и как удалить треки.",
    },
    supportDoc: {
      h1: "Поддержка",
      lede: "HDM (However Digital Music) — офлайн-плеер для ваших собственных аудиофайлов.",
      intro:
        "Добавьте треки или папку из «Файлов» (MP3, M4A/AAC, WAV, AIFF) — HDM соберёт библиотеку, подберёт обложки и будет играть в фоне. Есть избранное, раздел исполнителей, поиск, папка-источник и возможность поделиться треком. Регистрации, рекламы и стриминга нет: вся музыка остаётся на устройстве.",
      blocks: [
        {
          h: "Как добавить музыку?",
          parts: [{ t: "Импортируйте отдельные треки или целую папку из приложения «Файлы». Поддерживаются форматы MP3, M4A/AAC, WAV и AIFF. Можно выбрать папку-источник один раз: при запуске HDM новые файлы подтянутся сами, а уведомление подскажет, сколько треков добавлено. Дубликаты пропускаются. Также можно открывать аудиофайлы в HDM из других приложений." }],
        },
        {
          h: "Где хранятся файлы?",
          parts: [{ t: "Музыка, библиотека, избранное и настройки хранятся только на вашем устройстве. Разработчик не получает и не хранит ваши файлы на своих серверах. Единственное сетевое обращение — запрос названия трека и имени исполнителя в Apple iTunes Search API, чтобы подтянуть обложку." }],
        },
        {
          h: "Как удалить все треки?",
          parts: [{ t: "Все данные приложения — библиотека, избранное, настройки и файлы, которые хранит HDM, — удаляются вместе с приложением: удалите HDM с устройства. Файлы в ваших собственных папках, в том числе в выбранной папке-источнике, при этом не удаляются." }],
        },
        {
          h: "Связаться с нами",
          parts: [{ t: "Если остались вопросы, напишите на " }, { mail: true }, { t: "." }],
        },
      ],
    },
  },
};
