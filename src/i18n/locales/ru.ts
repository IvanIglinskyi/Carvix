// Default language (CLAUDE.md). Source of truth for translation keys.
// uk.ts and en.ts are typed against this shape, so a missing key is a compile error.
export const ru = {
  tabs: {
    home: 'Главная',
    diagnostics: 'Диагностика',
    liveData: 'Данные',
    garage: 'Гараж',
    more: 'Ещё',
  },
  common: {
    retry: 'Повторить',
    demoBadge: 'DEMO / SIMULATOR',
    loadingDatabase: 'Загрузка данных…',
    databaseError: 'Не удалось открыть базу данных',
    databaseErrorBody: 'Попробуйте ещё раз. Если ошибка повторяется, перезапустите приложение.',
  },
  connection: {
    disconnectedTitle: 'Не подключено',
    disconnectedHint: 'Подключите адаптер OBD-II, чтобы получать данные автомобиля.',
    scanningTitle: 'Поиск адаптера',
    scanningHint: 'Ищем доступные адаптеры рядом.',
    connectingTitle: 'Подключение',
    connectedTitle: 'Подключено',
    unsupportedTitle: 'Не поддерживается',
    errorTitle: 'Ошибка подключения',
  },
  home: {
    title: 'AutoMind',
    noVehicleTitle: 'Автомобиль не выбран',
    noVehicleBody: 'Добавьте автомобиль в гараж, чтобы видеть его данные здесь.',
  },
  diagnostics: {
    title: 'Диагностика',
    notConnectedTitle: 'Адаптер не подключён',
    notConnectedBody:
      'Диагностика станет доступна после подключения адаптера. Сейчас данные автомобиля недоступны.',
  },
  liveData: {
    title: 'Живые данные',
    noSourceTitle: 'Нет источника данных',
    noSourceBody:
      'Значения появятся после подключения адаптера. Тестовые цифры не выдаются за реальные.',
  },
  garage: {
    title: 'Гараж',
    emptyTitle: 'Гараж пуст',
    emptyBody: 'Добавьте первый автомобиль, чтобы начать вести его историю.',
  },
  more: {
    title: 'Ещё',
    language: 'Язык',
    about: 'О приложении',
    version: 'Версия',
    simulator: 'Симулятор (только DEV)',
  },
  simulator: {
    title: 'Симулятор',
    body: 'Тестовые данные только для разработки. Они не являются данными автомобиля.',
    unavailable: 'Доступно только в режиме разработки',
  },
};

export type Messages = typeof ru;
