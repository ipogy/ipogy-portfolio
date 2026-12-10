import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { TerminalProvider } from '@/context/TerminalContext';
import TerminalLayout from '@/layouts/TerminalLayout';
import TerminalHome from '@/pages/TerminalHome';
import About from '@/pages/About';
import Services from '@/pages/Services';
import Contact from '@/pages/Contact';
import { holdingsData } from '@/data/terminalData';

describe('IPOGY Trading Terminal', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal('__API_BASE_URL__', '/api');
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
  });

  it('renders 4-monitor trading terminal with images on every heatmap tile and interactive inspector', async () => {
    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<TerminalLayout />}>
              <Route path="/" element={<TerminalHome />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );

    const heatmapGrid = screen.getByRole('grid', { name: 'ポートフォリオ・ヒートマップ' });
    const tileButtons = within(heatmapGrid).getAllByRole('button');
    expect(tileButtons).toHaveLength(holdingsData.length);
    for (const tile of tileButtons) {
      const imgs = within(tile).getAllByRole('img', { hidden: true });
      expect(imgs.length).toBeGreaterThanOrEqual(1);
      expect(imgs[0].getAttribute('src')).toBeTruthy();
    }

    // Click KazeMail in Heatmap
    const kzmlTile = screen.getByTitle(/KZML · KazeMail/);
    fireEvent.click(kzmlTile);
    expect(screen.getByRole('heading', { name: 'KazeMail' })).toBeInTheDocument();

    // Click Chinese HSK6 index card
    const zhCard = screen.getByRole('button', { name: /中国語 \(HSK 6級 \/ HSKK高級\)/i });
    fireEvent.click(zhCard);
    expect(screen.getByRole('heading', { name: '中国語 (HSK 6級 / HSKK高級)' })).toBeInTheDocument();

    // Filter Market Indices to CERT group
    fireEvent.click(screen.getByRole('button', { name: '資格' }));
    expect(screen.getByRole('button', { name: /一種外務員/i })).toBeInTheDocument();

    // Open Credentials tab in MON-04 Inspector
    fireEvent.click(screen.getByRole('button', { name: '保有資格' }));
    expect(screen.getByText('一種証券外務員資格')).toBeInTheDocument();
    expect(screen.getByText('基本情報技術者試験')).toBeInTheDocument();

    // Toggle JP/Global market color convention
    const colorToggleBtn = screen.getByRole('button', { name: /JP 赤↑\/緑↓/i });
    fireEvent.click(colorToggleBtn);
    expect(document.documentElement.getAttribute('data-market-colors')).toBe('global');

    // Switch monitor layout to MON-02 only
    fireEvent.click(screen.getByRole('button', { name: 'MON-02' }));
    expect(screen.getByLabelText('MON-02 ポートフォリオ・ヒートマップ')).toBeInTheDocument();
    expect(screen.queryByLabelText('MON-01 チャートと指標パネル')).not.toBeInTheDocument();
  });

  it('renders ipogy.org parity pages (About with credentials, Services, Contact)', () => {
    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/about']}>
          <Routes>
            <Route path="/about" element={<About />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByRole('heading', { name: 'About Ipogy' })).toBeInTheDocument();
    expect(screen.getByText('一種証券外務員資格')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Session ID/i })).toBeInTheDocument();

    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/services']}>
          <Routes>
            <Route path="/services" element={<Services />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByText('ツクルバコ（Webツール集）')).toBeInTheDocument();
    expect(screen.getByText('グルーヴ鍛錬所')).toBeInTheDocument();

    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/contact']}>
          <Routes>
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByRole('button', { name: '送信する' })).toBeInTheDocument();
  });
});
