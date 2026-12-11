import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { TerminalProvider } from '@/context/TerminalContext';
import TerminalLayout from '@/layouts/TerminalLayout';
import TerminalHome from '@/pages/TerminalHome';
import About from '@/pages/About';
import Services from '@/pages/Services';
import Contact from '@/pages/Contact';
import NotFound from '@/pages/NotFound';
import RequireAdminAuth from '@/components/RequireAdminAuth';
import AdminLayout from '@/layouts/AdminLayout';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminDashboard from '@/pages/admin/AdminDashboard';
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

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders 4-monitor trading terminal, supports JA/EN toggle, and shows images on every tile', async () => {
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

    const heatmapGrid = screen.getByRole('grid', { name: 'ヒートマップ' });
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

    const mon1 = screen.getByRole('region', { name: 'モチベーション' });
    const mon4 = screen.getByRole('region', { name: '銘柄詳細' });

    // Click Chinese index card in Market Indices
    const zhCard = within(mon1).getByRole('button', { name: /ZH\/HSK6/i });
    fireEvent.click(zhCard);
    expect(screen.getByRole('heading', { name: /^中国語/ })).toBeInTheDocument();

    // Filter Market Indices to CERT group
    fireEvent.click(within(mon1).getByRole('button', { name: '資格' }));
    const finCard = within(mon1).getByRole('button', { name: /FIN\/LIC/i });
    expect(finCard).toHaveTextContent('金融');
    expect(finCard).toHaveTextContent('一種証券外務員 · FP3 · 簿記3');
    const feCard = within(mon1).getByRole('button', { name: /CS\/FE/i });
    expect(feCard).toHaveTextContent('情報');
    expect(feCard).toHaveTextContent('基本情報技術者試験（IPA）');

    // Open Credentials tab in MON-04 Inspector
    fireEvent.click(within(mon4).getByRole('button', { name: '資格' }));
    expect(screen.getByText('一種証券外務員資格')).toBeInTheDocument();

    // Select Detail tab back (or click tile) and switch language JA -> EN
    fireEvent.click(within(mon4).getByRole('button', { name: /^詳細/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByRole('heading', { name: 'Portfolio Heatmap' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Chinese/ })).toBeInTheDocument();

    // Switch back EN -> JA
    fireEvent.click(screen.getByRole('button', { name: '日本語に切替' }));
    expect(document.documentElement.lang).toBe('ja');

    // Toggle JP/Global market color convention
    const colorToggleBtn = screen.getByRole('button', { name: /赤↑緑↓/i });
    fireEvent.click(colorToggleBtn);
    expect(document.documentElement.getAttribute('data-market-colors')).toBe('global');

    // Removed top-bar monitor switcher & MON-01..MON-04 pane prefixes
    expect(screen.queryByText('4画面')).not.toBeInTheDocument();
    expect(screen.queryByText('MON-01')).not.toBeInTheDocument();
    expect(screen.queryByText('MON-02')).not.toBeInTheDocument();

    // Switch monitor layout via pane zoom button to ヒートマップ only
    fireEvent.click(screen.getByRole('button', { name: 'Toggle ヒートマップ' }));
    expect(screen.getByRole('region', { name: 'ヒートマップ' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'モチベーション' })).not.toBeInTheDocument();
  });

  it('auto-scrolls tape and syncs StockInspector detail while keeping top-layer labels concise', () => {
    vi.useFakeTimers();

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

    expect(screen.getByRole('heading', { name: 'IPOGY' })).toBeInTheDocument();
    expect(screen.getByText('CS × 語学')).toBeInTheDocument();
    expect(screen.queryByText(/4枚モニター監視室/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '時限トレード' })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1150);
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('heading', { name: /Ipogy\.org/ })).toBeInTheDocument();
  });

  it('renders ipogy.org parity pages cleanly in active language', () => {
    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/about']}>
          <Routes>
            <Route path="/about" element={<About />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByRole('heading', { name: 'Ipogy について' })).toBeInTheDocument();
    expect(screen.getByText(/復旦大学留学/)).toBeInTheDocument();
    expect(screen.getByText('一種証券外務員資格')).toBeInTheDocument();

    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/services']}>
          <Routes>
            <Route path="/services" element={<Services />} />
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByText('ツクルバコ')).toBeInTheDocument();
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

  it('renders 404 page and enforces Admin auth guard & login/dashboard routes', async () => {
    const notFoundView = render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/non-existent-route']}>
          <Routes>
            <Route element={<TerminalLayout />}>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByText('指定されたページは見つかりませんでした。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '監視室へ戻る' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(screen.getByText('The requested page was not found.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Terminal' })).toBeInTheDocument();
    notFoundView.unmount();

    // Unauthenticated /admin redirects to /admin/login
    const unauthRender = render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/*" element={<RequireAdminAuth />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '管理画面 ログイン' })).toBeInTheDocument();
    });
    unauthRender.unmount();

    // Valid token renders AdminDashboard inside AdminLayout
    localStorage.setItem('adminToken', 'test-jwt-token');
    render(
      <TerminalProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/*" element={<RequireAdminAuth />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </TerminalProvider>
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '管理ダッシュボード' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: '記事一覧へ →' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: '新しく記事を書く →' })).toBeInTheDocument();
    });
  });
});
