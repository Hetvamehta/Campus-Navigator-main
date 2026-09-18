import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else {
        const userRole = loggedInUser?.role?.toLowerCase();
        if (userRole === 'admin') {
          navigate('/admin', { replace: true });
        } else if (userRole === 'maintenance') {
          navigate('/maintenance', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('1234');
  };

  return (
    <div className="max-w-md mx-auto py-10 animate-fadeIn pb-16">
      <div className="bg-white dark:bg-slate-800/95 rounded-3xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white p-7 text-center space-y-2">
          <div className="mx-auto bg-white/10 p-3 rounded-2xl w-fit border border-white/20">
            <Lock className="h-6 w-6 text-blue-200" />
          </div>
          <h3 className="font-extrabold text-xl tracking-tight">Staff Access Portal</h3>
          <p className="text-xs text-blue-200/90 font-medium">
            Verify credentials for Faculty, Admin, or Maintenance roles.
          </p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {/* Demo Roles Helper */}
          <div className="bg-blue-50/70 dark:bg-slate-900/60 border border-blue-150 dark:border-slate-700/60 rounded-2xl p-4 text-xs text-blue-900 dark:text-blue-200 flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-2 w-full">
              <span className="font-bold block">Demo Credentials</span>
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Click any role below to pre-fill credentials (Password: <strong>1234</strong>):
              </p>
              <div className="space-y-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleFillDemo('admin@saffrony.edu.in')}
                  className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 border border-blue-200/60 dark:border-slate-700 hover:border-blue-400 font-mono text-[11px] flex justify-between items-center transition-colors cursor-pointer"
                >
                  <span><strong>Admin:</strong> admin@saffrony.edu.in</span>
                  <ArrowRight className="h-3 w-3 text-blue-500" />
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('faculty@saffrony.edu.in')}
                  className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 border border-blue-200/60 dark:border-slate-700 hover:border-blue-400 font-mono text-[11px] flex justify-between items-center transition-colors cursor-pointer"
                >
                  <span><strong>Faculty:</strong> faculty@saffrony.edu.in</span>
                  <ArrowRight className="h-3 w-3 text-blue-500" />
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('maintenance@saffrony.edu.in')}
                  className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 border border-blue-200/60 dark:border-slate-700 hover:border-blue-400 font-mono text-[11px] flex justify-between items-center transition-colors cursor-pointer"
                >
                  <span><strong>Maintenance:</strong> maintenance@saffrony.edu.in</span>
                  <ArrowRight className="h-3 w-3 text-blue-500" />
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-300 uppercase tracking-wider">
                College Email
              </label>
              <input 
                type="email"
                placeholder="staff@saffrony.edu.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-medium placeholder-slate-400 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <input 
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-medium placeholder-slate-400 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                required
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50">
                {error}
              </p>
            )}

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full text-center py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              {submitting ? 'Authenticating...' : 'Authenticate Access'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
