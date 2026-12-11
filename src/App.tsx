import React from 'react';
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
import RequireAdminAuth from '@/components/RequireAdminAuth';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminLayout from '@/layouts/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminArticleList from '@/pages/admin/AdminArticleList';
import AdminArticleCreate from '@/pages/admin/AdminArticleCreate';
import AdminArticleEdit from '@/pages/admin/AdminArticleEdit';

const App: React.FC = () => {
  const routerBase = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

  return (
    <TerminalProvider>
      <Router basename={routerBase}>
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
      </Router>
    </TerminalProvider>
  );
};

export default App;
