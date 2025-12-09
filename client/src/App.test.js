import { render, screen } from '@testing-library/react';
import App from './App';
import axios from 'axios';

jest.mock('axios');

test('shows the album creation flow', async () => {
  axios.mockResolvedValue({ data: 0 });

  render(<App />);

  expect(
    await screen.findByRole('heading', { name: /welcome/i })
  ).toBeInTheDocument();
});
