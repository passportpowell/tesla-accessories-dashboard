import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect } from 'vitest';
import { Provider } from '../src/lib/store';
import { ProfileView } from '../src/features/Settings';
afterEach(() => {
  cleanup();
  localStorage.clear();
});
it('reactively updates compatibility feedback when the processor is changed', () => {
  render(
    <Provider>
      <ProfileView />
    </Provider>,
  );
  const select = screen.getByLabelText('Infotainment processor');
  fireEvent.change(select, { target: { value: 'Intel' } });
  expect(screen.getByText('Circular BSM indicators')).toBeVisible();
  expect(select).toHaveValue('Intel');
});
