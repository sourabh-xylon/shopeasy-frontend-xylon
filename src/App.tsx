import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from './store/index'

// Page imports
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'
import OnboardingStep1 from './pages/OnboardingStep1'
import OnboardingStep2 from './pages/OnboardingStep2'
import OnboardingStep3 from './pages/OnboardingStep3'
import OnboardingStep4 from './pages/OnboardingStep4'
import OnboardingStep5 from './pages/OnboardingStep5'
import OnboardingStep6 from './pages/OnboardingStep6'
import OnboardingStep7 from './pages/OnboardingStep7'
import OnboardingStep8 from './pages/OnboardingStep8'

// Dashboard imports
import DashboardLayout from './components/DashboardLayout'
import DashboardHome from './pages/DashboardHome'
import Simulate from './pages/Simulate'
import GoLive from './pages/GoLive'
import BrandPage from './pages/BrandPage'
import DataTraining from './pages/DataTraining'
import Leads from './pages/Leads'
import BusinessSettings from './pages/BusinessSettings'
import ConversationHistory from './pages/ConversationHistory'
import Management from './pages/Management'
import BrandingSettings from './pages/ProductBranding'
import TeamManagement from './pages/TeamManagement' // ADD THIS
import RequireAuth from './components/auth/RequireAuth'

// Inline placeholders for new sections
const SectionCard: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div className='p-4'>
    <div className='bg-white border rounded-lg shadow p-6'>
      <h2 className='text-lg font-semibold'>{title}</h2>
      <p className='text-sm text-gray-500 mt-1'>{subtitle}</p>
      <div className='mt-4 text-gray-700'>Coming soon.</div>
    </div>
  </div>
);

// Loading component for PersistGate
const LoadingComponent: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
      <p className="text-gray-600 text-sm">Loading...</p>
    </div>
  </div>
);

// Main App Routes Component
const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Login/>} />
      <Route path="/login" element={<Login/>} />
      <Route path="/signup" element={<Signup/>} />
      
      {/* Protected Onboarding flow */}
      <Route element={<RequireAuth/>}>
        <Route path="/welcome" element={<Welcome/>} />
        <Route path="/onboarding/step-1" element={<OnboardingStep1/>} />
        <Route path="/onboarding/step-2" element={<OnboardingStep2/>} />
        <Route path="/onboarding/step-3" element={<OnboardingStep3/>} />
        <Route path="/onboarding/step-4" element={<OnboardingStep4/>} />
        <Route path="/onboarding/step-5" element={<OnboardingStep5/>} />
        <Route path="/onboarding/step-6" element={<OnboardingStep6/>} />
        <Route path="/onboarding/step-7" element={<OnboardingStep7/>} />
        <Route path="/onboarding/step-8" element={<OnboardingStep8/>} />
      </Route>
      
      {/* Protected dashboard area with layout */}
      <Route element={<RequireAuth/>}>
        <Route path="/app" element={<DashboardLayout/>}>
          <Route index element={<DashboardHome/>} />
          <Route path="go-live" element={<GoLive/>} />
          <Route path="simulate" element={<Simulate/>} />
          
          {/* Core sections aligned with sidebar */}
          <Route path="leads" element={<Leads/>} /> 
          <Route path="conversations" element={<ConversationHistory/>} />
          <Route path="management" element={<Management/>} />
          <Route path="product-catalog" element={<SectionCard title="Product Catalog" subtitle="Upload and manage your product catalog."/>} />
          
          {/* Brand and Data Training */}
          <Route path="brand" element={<BrandPage/>} />
          <Route path="data-training" element={<DataTraining/>} />
          <Route path="branding" element={<BrandingSettings/>} />
          
          {/* Team Management - ADD THIS */}
          <Route path="team-management" element={<TeamManagement/>} />
          
          {/* Settings with nested routes */}
          <Route path="settings">
            <Route index element={<Navigate to="/app/settings/business" replace />} />
            <Route path="business" element={<BusinessSettings/>} />
            <Route path="billing" element={<SectionCard title="Billing Settings" subtitle="Manage your subscription and billing information."/>} />
            <Route path="team" element={<SectionCard title="Team Management" subtitle="Manage team members and permissions."/>} />
          </Route>
          
          {/* Legacy/Coming soon sections */}
          <Route path="quiz" element={<SectionCard title="Quiz" subtitle="Create interactive product quizzes."/>} />
          <Route path="product-bundling" element={<SectionCard title="Product Bundling" subtitle="Create and manage product bundles."/>} />
          <Route path="integration" element={<SectionCard title="Integration" subtitle="Connect with third-party platforms."/>} />
        </Route>
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Main App Component with Redux Provider and Persist
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingComponent />} persistor={persistor}>
        <div className="App">
          <AppRoutes />
        </div>
      </PersistGate>
    </Provider>
  );
};

export default App;
