import { render, screen } from '@testing-library/react-native';

import { DiagnosticsScreen } from './DiagnosticsScreen';

describe('DiagnosticsScreen', () => {
  it('shows the disconnected state when no scan has been made', async () => {
    await render(<DiagnosticsScreen />);

    expect(screen.getByText('Adapter not connected')).toBeOnTheScreen();
  });

  it('lists stored and pending codes separately', async () => {
    await render(
      <DiagnosticsScreen
        scan={{ kind: 'ok', stored: ['P0133', 'C0210'], pending: ['P0301'], scannedAt: 0 }}
      />,
    );

    expect(screen.getByText('Stored codes')).toBeOnTheScreen();
    expect(screen.getByLabelText('P0133')).toBeOnTheScreen();
    expect(screen.getByLabelText('C0210')).toBeOnTheScreen();
    expect(screen.getByLabelText('P0301')).toBeOnTheScreen();
    expect(screen.getByText(/Code descriptions are not loaded yet/)).toBeOnTheScreen();
  });

  it('says clearly when there are no codes, rather than showing an empty list', async () => {
    await render(
      <DiagnosticsScreen scan={{ kind: 'ok', stored: [], pending: [], scannedAt: 0 }} />,
    );

    expect(screen.getByText('No stored codes')).toBeOnTheScreen();
    expect(screen.getByText('No pending codes')).toBeOnTheScreen();
  });

  it('shows a failed scan with the reason and no codes', async () => {
    await render(<DiagnosticsScreen scan={{ kind: 'error', reason: 'timeout' }} />);

    expect(screen.getByText('Could not read codes')).toBeOnTheScreen();
    expect(screen.getByText('Adapter did not respond')).toBeOnTheScreen();
    expect(screen.queryByText('Stored codes')).toBeNull();
  });

  it('explains a damaged multi-frame response', async () => {
    await render(<DiagnosticsScreen scan={{ kind: 'error', reason: 'multi-frame-error' }} />);

    expect(screen.getByText('The vehicle response was damaged')).toBeOnTheScreen();
  });
});
