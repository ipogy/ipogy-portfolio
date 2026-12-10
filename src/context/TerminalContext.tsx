import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { holdingsData, indicesData } from '@/data/terminalData';
import type { Locale } from '@/i18n/translations';
import type { HoldingItem, IndexItem } from '@/types/portfolio';

export type ThemeMode = 'dark' | 'light';
export type MarketColorConvention = 'jp' | 'global';
export type MonitorLayout = 'quad' | 'mon1' | 'mon2' | 'mon3' | 'mon4';
export type InspectorSubject =
  | { kind: 'holding'; item: HoldingItem }
  | { kind: 'index'; item: IndexItem };

interface SelectOptions {
  silent?: boolean;
}

interface TerminalContextValue {
  locale: Locale;
  toggleLocale: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  colorConvention: MarketColorConvention;
  toggleColorConvention: () => void;
  monitorLayout: MonitorLayout;
  setMonitorLayout: (layout: MonitorLayout) => void;
  selectedSubject: InspectorSubject;
  selectionSeq: number;
  lastSelectionSource: 'manual' | 'auto';
  manualHoldUntil: number;
  clearManualHold: () => void;
  selectHolding: (ticker: string, openModal?: boolean, options?: SelectOptions) => void;
  selectIndex: (symbol: string, openModal?: boolean) => void;
  isDetailModalOpen: boolean;
  closeDetailModal: () => void;
  openDetailModal: () => void;
  isBooting: boolean;
}

const TerminalContext = createContext<TerminalContextValue | null>(null);

const THEME_STORAGE_KEY = 'ipogy_portfolio_theme';
const COLOR_STORAGE_KEY = 'ipogy_portfolio_color_convention';
const LOCALE_STORAGE_KEY = 'ipogy_portfolio_locale';
const MANUAL_HOLD_MS = 10000;
const BOOT_DURATION_MS = 720;

let hasCompletedInitialBoot = false;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const TerminalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'ja';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [colorConvention, setColorConvention] = useState<MarketColorConvention>(() => {
    const saved = localStorage.getItem(COLOR_STORAGE_KEY);
    return saved === 'global' ? 'global' : 'jp';
  });

  const [monitorLayout, setMonitorLayout] = useState<MonitorLayout>('quad');
  const [selectedSubject, setSelectedSubject] = useState<InspectorSubject>({
    kind: 'holding',
    item: holdingsData[0],
  });
  const [selectionSeq, setSelectionSeq] = useState(0);
  const [lastSelectionSource, setLastSelectionSource] = useState<'manual' | 'auto'>('manual');
  const [manualHoldUntil, setManualHoldUntil] = useState(0);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBooting, setIsBooting] = useState<boolean>(
    () => !hasCompletedInitialBoot && !prefersReducedMotion()
  );

  useEffect(() => {
    if (!isBooting) {
      hasCompletedInitialBoot = true;
      return;
    }
    const id = window.setTimeout(() => {
      hasCompletedInitialBoot = true;
      setIsBooting(false);
    }, BOOT_DURATION_MS);
    return () => window.clearTimeout(id);
  }, [isBooting]);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-market-colors', colorConvention);
    localStorage.setItem(COLOR_STORAGE_KEY, colorConvention);
  }, [colorConvention]);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === 'ja' ? 'en' : 'ja'));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleColorConvention = useCallback(() => {
    setColorConvention((prev) => (prev === 'jp' ? 'global' : 'jp'));
  }, []);

  const clearManualHold = useCallback(() => {
    setManualHoldUntil(0);
  }, []);

  const selectHolding = useCallback(
    (ticker: string, openModal = false, options?: SelectOptions) => {
      const found = holdingsData.find((h) => h.ticker === ticker);
      if (!found) return;
      const isAuto = Boolean(options?.silent);
      setSelectedSubject({ kind: 'holding', item: found });
      setSelectionSeq((prev) => prev + 1);
      setLastSelectionSource(isAuto ? 'auto' : 'manual');
      if (!isAuto) {
        setManualHoldUntil(Date.now() + MANUAL_HOLD_MS);
      }
      if (openModal) {
        setIsDetailModalOpen(true);
      }
    },
    []
  );

  const selectIndex = useCallback((symbol: string, openModal = false) => {
    const found = indicesData.find((idx) => idx.symbol === symbol);
    if (!found) return;
    setSelectedSubject({ kind: 'index', item: found });
    setSelectionSeq((prev) => prev + 1);
    setLastSelectionSource('manual');
    setManualHoldUntil(Date.now() + MANUAL_HOLD_MS);
    if (openModal) {
      setIsDetailModalOpen(true);
    }
  }, []);

  const closeDetailModal = useCallback(() => setIsDetailModalOpen(false), []);
  const openDetailModal = useCallback(() => setIsDetailModalOpen(true), []);

  return (
    <TerminalContext.Provider
      value={{
        locale,
        toggleLocale,
        theme,
        toggleTheme,
        colorConvention,
        toggleColorConvention,
        monitorLayout,
        setMonitorLayout,
        selectedSubject,
        selectionSeq,
        lastSelectionSource,
        manualHoldUntil,
        clearManualHold,
        selectHolding,
        selectIndex,
        isDetailModalOpen,
        closeDetailModal,
        openDetailModal,
        isBooting,
      }}
    >
      {children}
    </TerminalContext.Provider>
  );
};

/* eslint-disable react-refresh/only-export-components */
export function useTerminal(): TerminalContextValue {
  const ctx = useContext(TerminalContext);
  if (!ctx) {
    throw new Error('useTerminal must be used inside TerminalProvider');
  }
  return ctx;
}
