import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import DashboardPage from '@/pages/DashboardPage';
import WorkflowsPage from '@/pages/WorkflowsPage';
import WorkflowBuilderPage from '@/pages/WorkflowBuilderPage';
import ExecutionsPage from '@/pages/ExecutionsPage';
import TemplatesPage from '@/pages/TemplatesPage';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* App Routes */}
        <Route
          path="/dashboard"
          element={
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/workflows"
          element={
            <DashboardLayout>
              <WorkflowsPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/workflows/:id"
          element={
            <DashboardLayout>
              <WorkflowBuilderPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/executions"
          element={
            <DashboardLayout>
              <ExecutionsPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/templates"
          element={
            <DashboardLayout>
              <TemplatesPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <DashboardLayout>
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <h2 className="text-xl font-semibold">Settings</h2>
                <p>Organization and user settings will appear here.</p>
              </div>
            </DashboardLayout>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-right" />
    </Router>
  );
}
