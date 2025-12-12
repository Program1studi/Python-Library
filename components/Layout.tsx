import React from 'react';
import { ViewState } from '../types';
import { BookOpen, PlusCircle, LayoutDashboard, Menu, X, LogOut } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const NavItem = ({ view, label, icon: Icon }: { view: ViewState; label: string; icon: any }) => (
    <button
      onClick={() => {
        setView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-2 px-6 py-2.5 rounded-full transition-all duration-300 font-medium ${
        currentView === view
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Sticky Header - Dark Theme */}
      <header className="sticky top-0 z-50 bg-[#0F172A] border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center cursor-pointer group" onClick={() => setView('HOME')}>
              <div className="bg-indigo-600 p-2 rounded-xl mr-3 group-hover:rotate-12 transition-transform duration-300">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">EduShare</span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-2 items-center">
              <NavItem view="HOME" label="Browse" icon={BookOpen} />
              <NavItem view="BUILDER" label="Teach" icon={PlusCircle} />
              <NavItem view="DASHBOARD" label="Dashboard" icon={LayoutDashboard} />
              <div className="h-8 w-px bg-slate-700 mx-4"></div>
              <button
                onClick={onLogout}
                className="flex items-center space-x-2 px-5 py-2.5 text-slate-300 hover:text-white hover:bg-red-500/10 hover:text-red-400 rounded-full transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-300 hover:text-white focus:outline-none p-2 rounded-lg hover:bg-slate-800"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#0F172A] border-t border-slate-800 absolute w-full shadow-xl">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <button
                onClick={() => { setView('HOME'); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'HOME' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <BookOpen size={20} />
                <span>Browse Courses</span>
              </button>
              <button
                onClick={() => { setView('BUILDER'); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'BUILDER' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <PlusCircle size={20} />
                <span>Create Course</span>
              </button>
              <button
                onClick={() => { setView('DASHBOARD'); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'DASHBOARD' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <LayoutDashboard size={20} />
                <span>My Dashboard</span>
              </button>
              <div className="h-px bg-slate-800 my-2"></div>
              <button
                onClick={() => {
                  onLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start mb-4">
               <div className="bg-indigo-600 p-1.5 rounded-lg mr-2">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">EduShare</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs mx-auto md:mx-0">
              Democratizing education through open community sharing. Built with ❤️ and AI.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-white font-semibold mb-4">Platform</h4>
            <p className="hover:text-white cursor-pointer transition-colors">Browse Courses</p>
            <p className="hover:text-white cursor-pointer transition-colors">Become an Instructor</p>
            <p className="hover:text-white cursor-pointer transition-colors">Success Stories</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <p className="hover:text-white cursor-pointer transition-colors">Privacy Policy</p>
            <p className="hover:text-white cursor-pointer transition-colors">Terms of Service</p>
            <p className="hover:text-white cursor-pointer transition-colors">Cookie Policy</p>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-sm">
          <p>© {new Date().getFullYear()} EduShare OpenLearn Community. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};