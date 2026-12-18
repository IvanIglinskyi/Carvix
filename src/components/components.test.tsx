import { fireEvent, render, screen } from '@testing-library/react-native';

import { ConnectionStatusCard } from './ConnectionStatusCard';
import { ErrorState } from './ErrorState';
import { ModeBanner } from './ModeBanner';
import { type ConnectionState, initialConnectionState } from '@/domain/connection';

describe('ConnectionStatusCard', () => {
  it('shows the disconnected state with an explanation', async () => {
    await render(<ConnectionStatusCard state={initialConnectionState} />);

    expect(screen.getByText('Not connected')).toBeOnTheScreen();
    expect(screen.getByText('Connect an OBD-II adapter to read vehicle data.')).toBeOnTheScreen();
  });

  it('renders every connection state without throwing', async () => {
    const states: ConnectionState[] = [
      { kind: 'disconnected' },
      { kind: 'scanning' },
      { kind: 'connecting', deviceLabel: 'ELM327' },
      { kind: 'connected', deviceLabel: 'ELM327' },
      { kind: 'unsupported', reason: 'BLE not supported' },
      { kind: 'error', reason: 'Timeout' },
    ];

    for (const state of states) {
      const view = await render(<ConnectionStatusCard state={state} />);
      await view.unmount();
    }
  });
});

describe('ModeBanner', () => {
  it('labels simulator data clearly', async () => {
    await render(<ModeBanner />);

    expect(screen.getByLabelText('DEMO / SIMULATOR')).toBeOnTheScreen();
  });
});

describe('ErrorState', () => {
  it('offers a retry action that calls the handler', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState title="Broken" message="Try again." onRetry={onRetry} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('omits the retry action when no recovery is possible', async () => {
    await render(<ErrorState title="Broken" message="Nothing to do." />);

    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });
});
