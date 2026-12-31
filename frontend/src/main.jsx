import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { BenchmarkLabPage } from './pages/BenchmarkLabPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { DocsPage } from './pages/DocsPage';
import { OverviewPage } from './pages/OverviewPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { TreeVisualizerPage } from './pages/TreeVisualizerPage';
import './style.css';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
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
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
