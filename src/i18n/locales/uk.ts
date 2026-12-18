import type { Messages } from './ru';

export const uk: Messages = {
  tabs: {
    home: 'Головна',
    diagnostics: 'Діагностика',
    liveData: 'Дані',
    garage: 'Гараж',
    more: 'Ще',
  },
  common: {
    retry: 'Повторити',
    demoBadge: 'DEMO / SIMULATOR',
    loadingDatabase: 'Завантаження даних…',
    databaseError: 'Не вдалося відкрити базу даних',
    databaseErrorBody: 'Спробуйте ще раз. Якщо помилка повторюється, перезапустіть застосунок.',
  },
  connection: {
    disconnectedTitle: 'Не підключено',
    disconnectedHint: 'Підключіть адаптер OBD-II, щоб отримувати дані автомобіля.',
    scanningTitle: 'Пошук адаптера',
    scanningHint: 'Шукаємо доступні адаптери поруч.',
    connectingTitle: 'Підключення',
    connectedTitle: 'Підключено',
    unsupportedTitle: 'Не підтримується',
    errorTitle: 'Помилка підключення',
  },
  home: {
    title: 'AutoMind',
    noVehicleTitle: 'Автомобіль не обрано',
    noVehicleBody: 'Додайте автомобіль до гаража, щоб бачити його дані тут.',
  },
  diagnostics: {
    title: 'Діагностика',
    notConnectedTitle: 'Адаптер не підключено',
    notConnectedBody:
      'Діагностика стане доступна після підключення адаптера. Наразі дані автомобіля недоступні.',
  },
  liveData: {
    title: 'Живі дані',
    noSourceTitle: 'Немає джерела даних',
    noSourceBody:
      'Значення з’являться після підключення адаптера. Тестові цифри не видаються за реальні.',
  },
  garage: {
    title: 'Гараж',
    emptyTitle: 'Гараж порожній',
    emptyBody: 'Додайте перший автомобіль, щоб почати вести його історію.',
  },
  more: {
    title: 'Ще',
    language: 'Мова',
    about: 'Про застосунок',
    version: 'Версія',
    simulator: 'Симулятор (лише DEV)',
  },
  simulator: {
    title: 'Симулятор',
    body: 'Тестові дані лише для розробки. Вони не є даними автомобіля.',
    unavailable: 'Доступно лише в режимі розробки',
  },
};
