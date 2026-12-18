import type { Messages } from './ru';

export const en: Messages = {
  tabs: {
    home: 'Home',
    diagnostics: 'Diagnostics',
    liveData: 'Live Data',
    garage: 'Garage',
    more: 'More',
  },
  common: {
    retry: 'Retry',
    demoBadge: 'DEMO / SIMULATOR',
    loadingDatabase: 'Loading data…',
    databaseError: 'Could not open the database',
    databaseErrorBody: 'Try again. If the problem continues, restart the app.',
  },
  connection: {
    disconnectedTitle: 'Not connected',
    disconnectedHint: 'Connect an OBD-II adapter to read vehicle data.',
    scanningTitle: 'Searching for adapter',
    scanningHint: 'Looking for nearby adapters.',
    connectingTitle: 'Connecting',
    connectedTitle: 'Connected',
    unsupportedTitle: 'Not supported',
    errorTitle: 'Connection error',
  },
  home: {
    title: 'AutoMind',
    noVehicleTitle: 'No vehicle selected',
    noVehicleBody: 'Add a vehicle to your garage to see its data here.',
  },
  diagnostics: {
    title: 'Diagnostics',
    notConnectedTitle: 'Adapter not connected',
    notConnectedBody:
      'Diagnostics become available once an adapter is connected. Vehicle data is currently unavailable.',
  },
  liveData: {
    title: 'Live Data',
    noSourceTitle: 'No data source',
    noSourceBody:
      'Values appear after an adapter is connected. Simulated numbers are never shown as real.',
  },
  garage: {
    title: 'Garage',
    emptyTitle: 'Your garage is empty',
    emptyBody: 'Add your first vehicle to start its history.',
  },
  more: {
    title: 'More',
    language: 'Language',
    about: 'About',
    version: 'Version',
    simulator: 'Simulator (DEV only)',
  },
  simulator: {
    title: 'Simulator',
    body: 'Test data for development only. It is not vehicle data.',
    unavailable: 'Available in development builds only',
  },
};
