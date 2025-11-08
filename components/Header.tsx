
import React from 'react';
import { UserRole, View } from '../types';
import { Button } from './ui/Button';
import { UsersIcon, SettingsIcon, ChartBarIcon, EyeIcon } from './icons/Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  userRole: UserRole;
  toggleUserRole: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, userRole, toggleUserRole }) => {
  const navItems = [
    { id: View.Configuration, label: 'Configuration', icon: <SettingsIcon /> },
    { id: View.Simulation, label: 'Simulation', icon: <ChartBarIcon /> },
    { id: View.Monitoring, label: 'Monitoring', icon: <EyeIcon /> },
  ];

  return (
    <header className="bg-surface shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-primary-dark">
              Channel Mix Intelligence
            </h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? 'solid' : 'ghost'}
                onClick={() => setCurrentView(item.id)}
                className="flex items-center space-x-2"
              >
                {item.icon}
                <span>{item.label}</span>
              </Button>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-secondary-light px-3 py-1.5 rounded-full text-sm">
              <UsersIcon />
              <span className="font-medium text-secondary-dark">{userRole}</span>
            </div>
            <Button variant="outline" onClick={toggleUserRole} size="sm">
              Switch Role
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex justify-center items-center py-2 border-t border-gray-200">
            <div className="flex space-x-1">
                {navItems.map((item) => (
                <Button
                    key={item.id}
                    variant={currentView === item.id ? 'solid' : 'ghost'}
                    onClick={() => setCurrentView(item.id)}
                    className="flex-1 flex flex-col h-16 justify-center items-center text-xs space-y-1"
                >
                    {item.icon}
                    <span>{item.label}</span>
                </Button>
                ))}
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
