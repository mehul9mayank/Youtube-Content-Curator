import React, { useState, useEffect } from 'react';
import PrioritySelector from './components/PrioritySelector';
import Signup from './components/Signup';
import Login from './components/Login';
import Navbar from './components/Navbar';
import YouTubeFeed from './components/YouTubeFeed';
import { supabase } from './supabaseClient';

function App() {
  const [view, setView] = useState('login');
  const [userEmail, setUserEmail] = useState(null);
  const [priorities, setPriorities] = useState([]);

  const handleLoginSuccess = (email) => {
    setUserEmail(email);
    setView('main');
  };

  const handleSignupSuccess = () => {
    setView('login');
  };

  const handleLogout = () => {
    setUserEmail(null);
    setPriorities([]);
    setView('login');
  };

  useEffect(() => {
    const fetchPriorities = async () => {
      if (!userEmail) return;
      const { data, error } = await supabase
        .from('preferences')
        .select('priority_list')
        .eq('user_email', userEmail)
        .single();

      if (data?.priority_list) {
        setPriorities(data.priority_list);
      }
    };

    fetchPriorities();
  }, [userEmail]);

  return (
    <div className="min-h-screen bg-gray-100">
      {view === 'main' && <Navbar userEmail={userEmail} onLogout={handleLogout} />}
      
      <div className="container mx-auto px-4 py-8">
        {view === 'main' ? (
          <>
            <PrioritySelector userEmail={userEmail} />
            <YouTubeFeed priorities={priorities} />
          </>
        ) : view === 'signup' ? (
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-center text-indigo-600 mb-8">yt_auto</h1>
            <Signup onSignupSuccess={handleSignupSuccess} />
            <p className="text-center mt-4 text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => setView('login')}
                className="text-blue-500 hover:text-blue-600"
              >
                Login here
              </button>
            </p>
          </div>
        ) : (
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-center text-indigo-600 mb-8">yt_auto</h1>
            <Login onLoginSuccess={handleLoginSuccess} />
            <p className="text-center mt-4 text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={() => setView('signup')}
                className="text-blue-500 hover:text-blue-600"
              >
                Sign up here
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
