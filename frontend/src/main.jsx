import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { BenchmarkLabPage } from './pages/BenchmarkLabPage';
import { CodeExplorerPage } from './pages/CodeExplorerPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocsPage } from './pages/DocsPage';
import { MemberContributionPage } from './pages/MemberContributionPage';
import { OverviewPage } from './pages/OverviewPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { TeamPage } from './pages/TeamPage';
import { TreeOperationsPage } from './pages/TreeOperationsPage';
import { TreeVisualizerPage } from './pages/TreeVisualizerPage';
import { ValidationPage } from './pages/ValidationPage';
import './style.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/team/:slug" element={<MemberContributionPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/code-explorer" element={<CodeExplorerPage />} />
            <Route path="/operations" element={<TreeOperationsPage />} />
            <Route path="/validation" element={<ValidationPage />} />
            <Route path="/visualizer" element={<TreeVisualizerPage />} />
            <Route path="/bst" element={<Navigate to="/visualizer?tree=bst" replace />} />
            <Route path="/avl" element={<Navigate to="/visualizer?tree=avl" replace />} />
            <Route path="/rb" element={<Navigate to="/visualizer?tree=rb" replace />} />
            <Route path="/comparison" element={<ComparisonPage />} />
            <Route path="/benchmark" element={<BenchmarkLabPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
