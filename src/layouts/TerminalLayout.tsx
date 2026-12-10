import React from 'react';
import { Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useTerminal } from '@/context/TerminalContext';
import TerminalHeader from '@/components/TerminalHeader';
import TerminalFooter from '@/components/TerminalFooter';
import { StockDetailModal } from '@/components/StockInspector';
import styles from './TerminalLayout.module.css';

const TerminalLayout: React.FC = () => {
  const { theme } = useTerminal();

  return (
    <div className={styles.shell}>
      <TerminalHeader />
      <main className={styles.main}>
        <Outlet />
      </main>
      <TerminalFooter />
      <StockDetailModal />
      <ToastContainer
        position="bottom-right"
        autoClose={2500}
        theme={theme === 'dark' ? 'dark' : 'light'}
      />
    </div>
  );
};

export default TerminalLayout;
