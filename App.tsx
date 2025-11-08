
import React, { useState, useCallback } from 'react';
import { UserRole, View } from './types';
import Header from './components/Header';
import ConfigurationPanel from './components/ConfigurationPanel';
import SimulationDashboard from './components/SimulationDashboard';
import PerformanceMonitor from './components/PerformanceMonitor';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Simulation);
  const [userRole, setUserRole] = useState<UserRole>(UserRole.Strategist);

  const toggleUserRole = useCallback(() => {
    setUserRole(prevRole => 
      prevRole === UserRole.Admin ? UserRole.Strategist : UserRole.Admin
    );
  }, []);

  const renderView = () => {
    switch (currentView) {
      case View.Configuration:
        return <ConfigurationPanel userRole={userRole} />;
      case View.Simulation:
        return <SimulationDashboard />;
      case View.Monitoring:
        return <PerformanceMonitor />;
      default:
        return <SimulationDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-secondary-dark font-sans">
      <Header 
        currentView={currentView}
        setCurrentView={setCurrentView}
        userRole={userRole}
        toggleUserRole={toggleUserRole}
      />
      <main className="p-4 sm:p-6 lg:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
