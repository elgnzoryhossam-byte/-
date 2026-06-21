
import React, { useState, useEffect } from 'react';
import { User } from './types';
import AuthPage from './components/AuthPage';
import ProposalForm from './components/ProposalForm';
import AdminDashboard from './components/AdminDashboard';
import Navbar from './components/Navbar';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<'submit' | 'view'>('submit');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Basic session persistence simulation
    const savedUser = localStorage.getItem('warehouse_current_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('warehouse_current_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('warehouse_current_user');
  };

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center">جاري التحميل...</div>;
  }

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onNavigate={setCurrentPage} 
        currentPage={currentPage} 
      />
      
      <main className="py-8">
        {currentPage === 'submit' ? (
          <ProposalForm />
        ) : (
          <AdminDashboard user={user} />
        )}
      </main>
      
      <footer className="py-8 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} نظام تقديم مقترحات مخازن الإنتاج التام
      </footer>
    </div>
  );
};

export default App;
