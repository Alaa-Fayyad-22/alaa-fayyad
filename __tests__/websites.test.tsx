import { render, screen, within, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import WorkPage from '../src/components/home/WorkPage';
import { projects } from '../src/data/portfolio';
import { logEvent } from '../src/lib/track';

jest.mock('next/router', () => ({
  useRouter: () => ({ push: jest.fn(), pathname: '/work/[slug]', asPath: '/work/websites' }),
}));
jest.mock('../src/lib/track', () => ({ logEvent: jest.fn(), logEventOnce: jest.fn() }));

// jsdom has no IntersectionObserver (row reveals).
class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = NoopIntersectionObserver;

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: { getItem: jest.fn(() => null), setItem: jest.fn() },
    writable: true,
  });
  (logEvent as jest.Mock).mockClear();
});

describe('/work/websites', () => {
  it('renders one row per project, in data order', () => {
    render(<WorkPage slug="websites" />);
    const rows = screen.getAllByTestId('websites-row');
    expect(rows).toHaveLength(projects.length);
    rows.forEach((row, i) => {
      expect(within(row).getByRole('heading', { level: 2 })).toHaveTextContent(projects[i].title);
    });
  });

  it('opens every live link in a new tab, safely', () => {
    render(<WorkPage slug="websites" />);
    const rows = screen.getAllByTestId('websites-row');
    rows.forEach((row, i) => {
      const live = within(row).getByText('Visit site ↗').closest('a') as HTMLAnchorElement;
      expect(live).toHaveAttribute('href', projects[i].live);
      expect(live).toHaveAttribute('target', '_blank');
      expect(live).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('logs which project link was opened', () => {
    render(<WorkPage slug="websites" />);
    const row = screen.getAllByTestId('websites-row')[0];
    const live = within(row).getByText('Visit site ↗').closest('a') as HTMLAnchorElement;
    live.addEventListener('click', (e) => e.preventDefault()); // keep jsdom from navigating
    fireEvent.click(live);
    expect(logEvent).toHaveBeenCalledWith('work_project_open', {
      slug: 'websites',
      project: projects[0].title,
      link: 'live',
    });
  });

  it('leaves the other rooms empty', () => {
    render(<WorkPage slug="apis" />);
    expect(screen.queryAllByTestId('websites-row')).toHaveLength(0);
    expect(screen.getByText('This room is empty for now.')).toBeInTheDocument();
  });
});
