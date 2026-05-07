import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { CompanyCrawl } from './pages/CompanyCrawl';
import { Filter } from './pages/Filter';
import { Tracking } from './pages/Tracking';
import './index.css';

// 有效的页面路径列表
const validPages = ['dashboard', 'company', 'filter', 'tracking'];

function AppContent() {
  const location = useLocation();
  
  // 根据URL路径确定初始页面
  const getInitialPage = () => {
    const path = location.pathname.replace('/', '');
    return validPages.includes(path) ? path : 'dashboard';
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage);

  useEffect(() => {
    // 监听URL变化
    const handlePopState = () => {
      const path = window.location.pathname.replace('/', '');
      const newPage = validPages.includes(path) ? path : 'dashboard';
      setCurrentPage(newPage);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    // 当location变化时更新页面
    const path = location.pathname.replace('/', '');
    if (validPages.includes(path) && path !== currentPage) {
      setCurrentPage(path);
    }
  }, [location.pathname]);

  const handlePageChange = (page: string) => {
    if (validPages.includes(page) && page !== currentPage) {
      setCurrentPage(page);
      window.history.pushState({}, '', `/${page}`);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={handlePageChange} />;
      case 'company':
        return <CompanyCrawl />;
      case 'filter':
        return <Filter />;
      case 'tracking':
        return <Tracking />;
      default:
        return <Dashboard onNavigate={handlePageChange} />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={handlePageChange}>
      {renderPage()}
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);