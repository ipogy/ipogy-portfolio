import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TerminalProvider } from '@/context/TerminalContext';
import TerminalLayout from '@/layouts/TerminalLayout';
import TerminalHome from '@/pages/TerminalHome';
import About from '@/pages/About';
import Services from '@/pages/Services';
import Contact from '@/pages/Contact';
import { Routes, Route } from 'react-router-dom';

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

  it('renders 4-monitor trading terminal and updates inspector when selecting heatmap or index items', async () => {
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

    expect(screen.getByLabelText('MON-01 チャートと指標パネル')).toBeInTheDocument();
    expect(screen.getByLabelText('MON-02 ポートフォリオ・ヒートマップ')).toBeInTheDocument();
    expect(screen.getByLabelText('MON-03 板情報と歩み値')).toBeInTheDocument();
    expect(screen.getByLabelText('MON-04 銘柄詳細とブログ')).toBeInTheDocument();

    // Click KazeMail in Heatmap
    const kzmlTile = screen.getByTitle(/KZML · KazeMail/);
    fireEvent.click(kzmlTile);
    expect(screen.getByRole('heading', { name: 'KazeMail' })).toBeInTheDocument();

    // Click Chinese HSK5 index card
    const zhCard = screen.getByRole('button', { name: /中国語 \(Chinese\)/i });
    fireEvent.click(zhCard);
    expect(screen.getByRole('heading', { name: '中国語 (Chinese)' })).toBeInTheDocument();

    // Toggle JP/Global market color convention
    const colorToggleBtn = screen.getByRole('button', { name: /JP 赤↑\/緑↓/i });
    fireEvent.click(colorToggleBtn);
    expect(document.documentElement.getAttribute('data-market-colors')).toBe('global');

    // Switch monitor layout to MON-02 only
    fireEvent.click(screen.getByRole('button', { name: 'MON-02' }));
    expect(screen.getByLabelText('MON-02 ポートフォリオ・ヒートマップ')).toBeInTheDocument();
    expect(screen.queryByLabelText('MON-01 チャートと指標パネル')).not.toBeInTheDocument();
  });

  it('renders ipogy.org parity pages (About, Services, Contact)', () => {
    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/about']}>
          <Routes>
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByRole('heading', { name: 'About Ipogy' })).toBeInTheDocument();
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
