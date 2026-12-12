import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { WorkerDiscoveryView } from './views/WorkerDiscoveryView';
import { ListingDetailView } from './views/ListingDetailView';
import { WorkerDashboardView } from './views/WorkerDashboardView';
import { ProviderOverviewView } from './views/ProviderOverviewView';
import { ProviderPostingWizard } from './views/ProviderPostingWizard';
import { ProviderListingManagerView } from './views/ProviderListingManagerView';
import { AdminModerationView } from './views/AdminModerationView';
import type { Listing, UserRole } from './types';

const MainApp: React.FC = () => {
  const { activeRole } = useAuth();

  // Navigation views
  const [currentView, setCurrentView] = useState<string>(
    activeRole === 'provider' ? 'provider_overview' : 'worker_discovery'
  );
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | undefined>(undefined);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Listing selection handler
  const handleSelectListing = (listing: Listing) => {
    setSelectedListing(listing);
    setCurrentView('listing_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleManageListing = (listing: Listing) => {
    setSelectedListing(listing);
    setCurrentView('provider_listing_manager');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditListing = (listing: Listing) => {
    setEditingListing(listing);
    setCurrentView('provider_post_wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostSuccess = (listing: Listing) => {
    setEditingListing(undefined);
    setSelectedListing(listing);
    setCurrentView('provider_listing_manager');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#1c2826] flex flex-col font-sans selection:bg-lime-300 selection:text-emerald-950">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={(view) => {
          setSelectedListing(null);
          setEditingListing(undefined);
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {/* WORKER VIEWS */}
        {currentView === 'worker_discovery' && (
          <WorkerDiscoveryView onSelectListing={handleSelectListing} />
        )}

        {currentView === 'listing_detail' && selectedListing && (
          <ListingDetailView
            listing={selectedListing}
            onBack={() => setCurrentView(activeRole === 'provider' ? 'provider_overview' : 'worker_discovery')}
            onNavigateToMyWork={() => setCurrentView('worker_dashboard')}
          />
        )}

        {currentView === 'worker_dashboard' && (
          <WorkerDashboardView
            onSelectListing={handleSelectListing}
            onExploreMore={() => {
              setSelectedListing(null);
              setCurrentView('worker_discovery');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* PROVIDER VIEWS */}
        {currentView === 'provider_overview' && (
          <ProviderOverviewView
            onSelectListing={handleSelectListing}
            onPostNewListing={() => {
              setEditingListing(undefined);
              setCurrentView('provider_post_wizard');
            }}
            onManageListing={handleManageListing}
          />
        )}

        {currentView === 'provider_post_wizard' && (
          <ProviderPostingWizard
            editingListing={editingListing}
            onCancel={() => {
              setEditingListing(undefined);
              setCurrentView('provider_overview');
            }}
            onSuccess={handlePostSuccess}
          />
        )}

        {currentView === 'provider_listing_manager' && selectedListing && (
          <ProviderListingManagerView
            listing={selectedListing}
            onBack={() => setCurrentView('provider_overview')}
            onEditListing={handleEditListing}
          />
        )}

        {/* MODERATOR / ADMIN VIEW */}
        {currentView === 'moderator_view' && <AdminModerationView />}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        currentView={currentView}
        setCurrentView={(view) => {
          setSelectedListing(null);
          setEditingListing(undefined);
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      {/* Global Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccessRole={(role: UserRole) => {
          if (role === 'worker') setCurrentView('worker_discovery');
          else if (role === 'provider') setCurrentView('provider_overview');
          else setCurrentView('moderator_view');
        }}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ToastProvider>
          <MainApp />
        </ToastProvider>
      </DataProvider>
    </AuthProvider>
  );
}
