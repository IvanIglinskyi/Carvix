import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { DuplicateVinError, type VehicleDraft } from '@/domain/vehicle';
import { VehicleForm } from './VehicleForm';

const noop = () => undefined;

describe('VehicleForm', () => {
  it('shows required errors and does not submit an empty form', async () => {
    const onSubmit = jest.fn(async (_draft: VehicleDraft) => undefined);
    await render(<VehicleForm initial={null} onSubmit={onSubmit} onCancel={noop} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText('Required')).toHaveLength(2);
  });

  it('submits normalized values when the form is valid', async () => {
    const onSubmit = jest.fn(async (_draft: VehicleDraft) => undefined);
    await render(<VehicleForm initial={null} onSubmit={onSubmit} onCancel={noop} />);

    await fireEvent.changeText(screen.getByLabelText('Make'), '  Toyota ');
    await fireEvent.changeText(screen.getByLabelText('Model'), 'Camry');
    await fireEvent.changeText(screen.getByLabelText('Model year'), '2019');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        make: 'Toyota',
        model: 'Camry',
        year: 2019,
        nickname: null,
        vin: null,
      }),
    );
  });

  it('shows a VIN-specific message when the repository reports a duplicate', async () => {
    const onSubmit = jest.fn(async () => {
      throw new DuplicateVinError();
    });
    await render(<VehicleForm initial={null} onSubmit={onSubmit} onCancel={noop} />);

    await fireEvent.changeText(screen.getByLabelText('Make'), 'Toyota');
    await fireEvent.changeText(screen.getByLabelText('Model'), 'Camry');
    await fireEvent.changeText(screen.getByLabelText('Model year'), '2019');
    await fireEvent.changeText(screen.getByLabelText('VIN'), '1HGCM82633A004352');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByText('A vehicle with this VIN is already in your garage'),
    ).toBeOnTheScreen();
  });

  it('prefills values when editing an existing vehicle', async () => {
    await render(
      <VehicleForm
        initial={{
          id: 'v1',
          make: 'Honda',
          model: 'Civic',
          year: 2014,
          nickname: 'Daily',
          vin: null,
          createdAt: 0,
          updatedAt: 0,
        }}
        onSubmit={async () => undefined}
        onCancel={noop}
      />,
    );

    expect(screen.getByLabelText('Make').props.value).toBe('Honda');
    expect(screen.getByLabelText('Model year').props.value).toBe('2014');
    expect(screen.getByLabelText('Nickname').props.value).toBe('Daily');
  });
});
