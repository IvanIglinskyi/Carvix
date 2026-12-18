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
    cancel: 'Отмена',
    saveError: 'Не удалось сохранить. Попробуйте ещё раз.',
    save: 'Сохранить',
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
    noVehicleBody: 'Выберите автомобиль в гараже, чтобы видеть его данные здесь.',
    openGarage: 'Открыть гараж',
    currentVehicle: 'Текущий автомобиль',
    liveUnavailableTitle: 'Живые данные недоступны',
    liveUnavailableBody:
      'Адаптер не подключён. Показания не выводятся, пока автомобиль не передаёт данные.',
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
    add: 'Добавить автомобиль',
    select: 'Выбрать',
    selected: 'Выбран',
    edit: 'Изменить',
    delete: 'Удалить',
    deleteTitle: 'Удалить автомобиль?',
    deleteBody: 'Профиль автомобиля будет удалён. Действие нельзя отменить.',
    loadError: 'Не удалось загрузить гараж',
    notFound: 'Автомобиль не найден',
  },
  vehicle: {
    newTitle: 'Новый автомобиль',
    editTitle: 'Редактирование',
    make: 'Марка',
    model: 'Модель',
    year: 'Год выпуска',
    nickname: 'Название',
    nicknameHint: 'Необязательно, например «Рабочая»',
    vin: 'VIN',
    vinHint: '17 символов, без I, O и Q. Необязательно.',
  },
  validation: {
    required: 'Обязательное поле',
    tooLong: 'Не более 40 символов',
    yearInvalid: 'Укажите год из четырёх цифр',
    vinInvalid: 'VIN должен содержать 17 допустимых символов',
    vinDuplicate: 'Автомобиль с таким VIN уже есть в гараже',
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
