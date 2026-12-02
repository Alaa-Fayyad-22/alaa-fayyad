import { render, screen, act, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import LampCord from '../src/components/home/LampCord';
import TopNav from '../src/components/home/TopNav';

// Count renders of components that call useTranslation (TopNav does; the
// memoized clock inside it does not).
const translationCalls = jest.fn();
jest.mock('../src/hooks/useTranslation', () => {
  const actual = jest.requireActual('../src/hooks/useTranslation');
  return {
    ...actual,
    useTranslation: () => {
      translationCalls();
      return actual.useTranslation();
    },
  };
});

jest.mock('next/router', () => ({
  useRouter: () => ({ push: jest.fn(), pathname: '/', asPath: '/' }),
}));

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: { getItem: jest.fn(() => null), setItem: jest.fn() },
    writable: true,
  });
});

describe('home startup work', () => {
  it('lamp cord starts no animation loop on mount', () => {
    jest.useFakeTimers();
    const raf = jest.spyOn(window, 'requestAnimationFrame');
    try {
      render(<LampCord />);
      expect(raf).not.toHaveBeenCalled();
      // ...but a keyboard tug wakes it (click with detail 0).
      fireEvent.click(screen.getByRole('button', { name: /cord/i }));
      expect(raf).toHaveBeenCalled();
    } finally {
      raf.mockRestore();
      jest.useRealTimers();
    }
  });

  it('clock ticks without re-rendering the whole header', () => {
    jest.useFakeTimers();
    try {
      render(<TopNav />);
      const time = document.querySelector('header b') as HTMLElement;
      act(() => {
        jest.advanceTimersByTime(0);
      });
      const t0 = time.textContent;
      translationCalls.mockClear();
      act(() => {
        jest.advanceTimersByTime(3000);
      });
      expect(t0).not.toBe('--:--');
      expect(time.textContent).not.toBe(t0); // the clock did tick...
      expect(translationCalls).not.toHaveBeenCalled(); // ...without TopNav rendering
    } finally {
      jest.useRealTimers();
    }
  });
});
