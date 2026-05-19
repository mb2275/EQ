import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { COMPANY_LOGO } from '../constants/index.js';

const CompanyLogo = ({ className = "w-8 h-8" }) => (
  <img src={COMPANY_LOGO} alt="Company Logo" className={className} />
);

export default function LoginPage() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const { loginError, setLoginError } = useUIStore();
  const login = useAppStore(s => s.login);

  const handleLogin = () => {
    if (!loginEmail || !loginPassword) {
      setLoginError('Please enter email and password.');
      return;
    }
    const success = login(loginEmail, loginPassword);
    if (!success) {
      setLoginError('Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-rose-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="flex justify-center mb-6"><CompanyLogo className="w-20 h-20" /></div>
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Equity Research Platform</h1>
        <p className="text-center text-gray-600 mb-8">Sign in to access your coverage</p>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Email</label>
            <input
              value={loginEmail}
              onChange={e => { setLoginEmail(e.target.value); setLoginError(''); }}
              type="email"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-gray-900"
              placeholder="you@research.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Password</label>
            <input
              value={loginPassword}
              onChange={e => { setLoginPassword(e.target.value); setLoginError(''); }}
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-gray-900"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            {loginError && (
              <p className="text-red-600 text-sm mt-2">{loginError}</p>
            )}
          </div>
          <button
            onClick={handleLogin}
            className="w-full bg-rose-900 text-white py-3 rounded-lg hover:bg-rose-950 font-semibold"
          >
            Sign In
          </button>
        </div>
        <p className="text-xs text-gray-500 text-center mt-6">
          Demo: mb@research.com/mb123, db@research.com/db123, rh@research.com/rh123
        </p>
      </div>
    </div>
  );
}
