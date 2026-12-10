import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TerminalProvider } from '@/context/TerminalContext';
import TerminalLayout from '@/layouts/TerminalLayout';
import TerminalHome from '@/pages/TerminalHome';
import About from '@/pages/About';
import Services from '@/pages/Services';
import Blog from '@/pages/Blog';
import BlogPost from '@/pages/BlogPost';
import Contact from '@/pages/Contact';
import TermsOfService from '@/pages/TermsOfService';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import NotFound from '@/pages/NotFound';

const RequireAdminAuth = lazy(() => import('@/components/RequireAdminAuth'));
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminArticleList = lazy(() => import('@/pages/admin/AdminArticleList'));
const AdminArticleCreate = lazy(() => import('@/pages/admin/AdminArticleCreate'));
const AdminArticleEdit = lazy(() => import('@/pages/admin/AdminArticleEdit'));

const App: React.FC = () => {
  const routerBase = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

  return (
    <TerminalProvider>
      <Router basename={routerBase}>
        <Suspense fallback={<div className="page-container">TERMINAL LOADING...</div>}>
          <Routes>
            <Route element={<TerminalLayout />}>
              <Route path="/" element={<TerminalHome />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/admin/login" element={<AdminLogin />} />

              <Route path="/admin/*" element={<RequireAdminAuth />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="articles" element={<AdminArticleList />} />
                  <Route path="articles/new" element={<AdminArticleCreate />} />
                  <Route path="articles/:slug/edit" element={<AdminArticleEdit />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </TerminalProvider>
  );
};

export default App;
