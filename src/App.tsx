import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Job, Internship, Post, User, LoginAttempt, SupportedLanguage, Invoice, ResumeData } from './types';
import { INITIAL_JOBS, INITIAL_INTERNSHIPS, INITIAL_POSTS, INITIAL_LOGIN_ATTEMPTS, TRANSLATIONS } from './data';

// Subcomponents
import SimulatorPanel from './components/SimulatorPanel';
import ForgotReset from './components/ForgotReset';
import SubscriptionView from './components/SubscriptionView';
import ResumeBuilderView from './components/ResumeBuilderView';
import PublicSpaceView from './components/PublicSpaceView';
import LoginHistoryView from './components/LoginHistoryView';
import AuthModal from './components/AuthModal';

export default function App() {
  // 1. Core Persistent State
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('intern_user');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    // Requiring login by default to block access as requested
    return null;
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('intern_posts');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return INITIAL_POSTS;
  });

  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('intern_login_attempts');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return INITIAL_LOGIN_ATTEMPTS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('intern_invoices');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return [
      {
        id: 'INV-3849',
        planName: 'Gold Plan',
        amount: 1000,
        date: '2026-07-02 10:41:00',
        billingEmail: 'angamuthuganga0@gmail.com',
        status: 'Paid'
      }
    ];
  });

  // 2. Navigation / App State
  const [currentView, setCurrentView] = useState<'home' | 'internships' | 'jobs' | 'resume-builder' | 'subscription' | 'public-space' | 'login-history' | 'forgot-password' | 'login'>('home');
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedInternships, setAppliedInternships] = useState<string[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<string[]>([]);

  // 3. Simulated Settings Panel Values
  const [simulatedHour, setSimulatedHour] = useState<number>(10); // Default to 10:30 AM (Payments Open / Mobile OK)
  const [deviceType, setDeviceType] = useState<'desktop' | 'laptop' | 'mobile'>('desktop');
  const [friendsCount, setFriendsCount] = useState<number>(12); // Default to 12

  // Function to automatically/manually add friends
  const handleAddFriend = (amount: number = 1) => {
    setFriendsCount((prev) => {
      const nextCount = prev + amount;
      if (user) {
        setUser((u) => u ? { ...u, friendsCount: nextCount } : null);
      }
      return nextCount;
    });
  };

  // 4. Reusable OTP Verification Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpTargetCode, setOtpTargetCode] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpReason, setOtpReason] = useState('');
  const [otpCallback, setOtpCallback] = useState<(() => void) | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  // 5. Saved Forgot password success notification
  const [resetPasswordSuccess, setResetPasswordSuccess] = useState<string | null>(null);

  // Sync state values on user update
  useEffect(() => {
    if (user) {
      setFriendsCount(user.friendsCount);
    }
  }, [user]);

  // Sync state with localstorage
  useEffect(() => {
    localStorage.setItem('intern_user', user ? JSON.stringify(user) : '');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('intern_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('intern_login_attempts', JSON.stringify(loginAttempts));
  }, [loginAttempts]);

  useEffect(() => {
    localStorage.setItem('intern_invoices', JSON.stringify(invoices));
  }, [invoices]);

  // 6. Filter States for Jobs/Internships
  const [filterCategory, setFilterCategory] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterExperience, setFilterExperience] = useState('');
  const [filterWorkFromHome, setFilterWorkFromHome] = useState(false);
  const [filterPartTime, setFilterPartTime] = useState(false);
  const [filterStipendRange, setFilterStipendRange] = useState<number>(50000); // Up to 100k
  const [filterSalaryRange, setFilterSalaryRange] = useState<number>(50); // Up to 100L

  // OTP Generator & trigger simulation helper
  const triggerOtpSim = async (reason: string, onVerify: () => void, targetEmail?: string) => {
    const emailToVerify = targetEmail || user?.email || 'angamuthuganga0@gmail.com';
    setOtpReason(reason);
    setOtpInput('');
    setOtpError(null);
    setOtpModalOpen(true);

    try {
      const response = await fetch('/api/otp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: emailToVerify }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      if (data.success) {
        if (data.mode === 'sandbox') {
          setOtpTargetCode(data.otpBypass);
        } else {
          setOtpTargetCode(''); // Real mode
        }
        setOtpCallback(() => onVerify);
      } else {
        throw new Error(data.error || "Failed to trigger OTP");
      }
    } catch (err: any) {
      console.error("OTP send error:", err);
      setOtpError(`Failed to send email OTP: ${err.message}`);
    }
  };

  const verifyOtpInput = async () => {
    const emailToVerify = user?.email || 'angamuthuganga0@gmail.com';
    setOtpError(null);

    try {
      const response = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: emailToVerify, code: otpInput }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Invalid verification code");
      }

      const data = await response.json();
      if (data.success) {
        setOtpModalOpen(false);
        if (otpCallback) otpCallback();
        setOtpTargetCode('');
        setOtpReason('');
      } else {
        throw new Error(data.error || "Verification failed");
      }
    } catch (err: any) {
      setOtpError(err.message || 'Incorrect verification OTP. Please try again.');
    }
  };

  // Language verification French OTP Requirement:
  // "Additionally, if a user switches the website language to French, the system must verify the user’s email by sending an OTP before applying the language change"
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as SupportedLanguage;

    if (newLang === 'fr') {
      const emailToVerify = user?.email || 'guest@example.com';
      triggerOtpSim(`Verify email for switching website language to French (${emailToVerify})`, () => {
        i18n.changeLanguage('fr');
      });
    } else {
      i18n.changeLanguage(newLang);
    }
  };

  const handleUpdatePlan = (newPlan: 'free' | 'bronze' | 'silver' | 'gold', price: number) => {
    if (!user) return;

    const newInvoice: Invoice = {
      id: 'INV-' + Math.floor(1000 + Math.random() * 9000),
      planName: `${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)} Plan`,
      amount: price,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      billingEmail: user.email,
      status: 'Paid'
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        plan: newPlan,
        applicationsCountThisMonth: 0 // Reset usage counter
      };
    });
  };

  const handleSaveResume = (resume: ResumeData) => {
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        resumeAttached: true,
        resumeData: resume
      };
    });
  };

  // Internship application logic matching quotas
  const handleApplyInternship = (internshipId: string) => {
    if (!user) {
      setCurrentView('login');
      return;
    }

    // Free: 1 application/month
    // Bronze: 3 applications/month
    // Silver: 5 applications/month
    // Gold: unlimited
    let applicationLimit = 1;
    if (user.plan === 'bronze') applicationLimit = 3;
    else if (user.plan === 'silver') applicationLimit = 5;
    else if (user.plan === 'gold') applicationLimit = Infinity;

    if (user.applicationsCountThisMonth >= applicationLimit && applicationLimit !== Infinity) {
      alert(`Application quota exceeded. Under the ${user.plan.toUpperCase()} plan, you can only apply for ${applicationLimit} internship(s) per month. Please upgrade your subscription!`);
      return;
    }

    setAppliedInternships((prev) => [...prev, internshipId]);
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        applicationsCountThisMonth: prev.applicationsCountThisMonth + 1
      };
    });
  };

  const handleApplyJob = (jobId: string) => {
    if (!user) {
      setCurrentView('login');
      return;
    }
    setAppliedJobs((prev) => [...prev, jobId]);
  };

  // Community creation logic
  const handleCreatePost = (content: string, mediaUrl?: string, mediaType?: 'image' | 'video') => {
    if (!user) return;

    const newPost: Post = {
      id: 'post-' + Date.now(),
      authorEmail: user.email,
      authorName: user.fullName,
      authorAvatar: '👨‍🎓',
      content,
      mediaUrl,
      mediaType,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };

    setPosts((prev) => [newPost, ...prev]);
  };

  const handleLikePost = (postId: string) => {
    if (!user) return;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          const alreadyLiked = post.likes.includes(user.email);
          const newLikes = alreadyLiked
            ? post.likes.filter((email) => email !== user.email)
            : [...post.likes, user.email];
          return { ...post, likes: newLikes };
        }
        return post;
      })
    );
  };

  const handleCommentPost = (postId: string, commentContent: string) => {
    if (!user) return;
    const newComment = {
      id: 'c-' + Date.now(),
      authorName: user.fullName,
      authorEmail: user.email,
      content: commentContent,
      createdAt: new Date().toISOString()
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return { ...p, comments: [...p.comments, newComment] };
        }
        return p;
      })
    );
  };

  // Logging attempts to memory
  const handleLogAttempt = (attempt: Omit<LoginAttempt, 'id'>) => {
    const newLog: LoginAttempt = {
      ...attempt,
      id: 'log-' + Date.now()
    };
    setLoginAttempts((prev) => [newLog, ...prev]);
  };

  // Simulated Carousel Sliders
  const carouselBanners = [
    { 
      title: "Grow Your Skills", 
      subtitle: "Join top-tier certification courses with direct placement support", 
      isCheckered: true,
      bg: "bg-purple-600"
    },
    { 
      title: "Start Your Career Journey", 
      subtitle: "Find verified internship opportunities with top tech brands", 
      bg: "bg-gradient-to-r from-blue-600 to-indigo-700" 
    },
    { 
      title: "Unlock Your Premium Potential", 
      subtitle: "Craft professional resumes and apply unlimitedly with Gold tier", 
      bg: "bg-gradient-to-r from-violet-600 to-fuchsia-700" 
    }
  ];
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % carouselBanners.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Top Header Navigation */}
      <header id="app-header" className="sticky top-0 bg-white border-b border-slate-200 z-40 shadow-xs h-20 flex items-center justify-between px-8">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <svg className="w-10 h-10 transition-transform group-hover:scale-105" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Circle containing the student icon */}
              <circle cx="50" cy="50" r="44" stroke="#1E40AF" strokeWidth="4" fill="#F8FAFC" />
              {/* Person shoulders */}
              <path d="M28 76C28 64 37 57 50 57C63 57 72 64 72 76" stroke="#1E40AF" strokeWidth="4.5" strokeLinecap="round" />
              {/* Person head */}
              <circle cx="50" cy="46" r="10" fill="#F8FAFC" stroke="#1E40AF" strokeWidth="4.5" />
              {/* Graduation Cap */}
              <path d="M50 20L78 31.5L50 43L22 31.5L50 20Z" fill="#1E40AF" stroke="#1E40AF" strokeWidth="1" strokeLinejoin="round" />
              {/* Cap Capband */}
              <path d="M35 36V45C35 45 41 49 50 49C59 49 65 45 65 45V36" stroke="#1E40AF" strokeWidth="3" strokeLinecap="round" />
              {/* Tassel */}
              <path d="M68 33.5V44" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="68" cy="45" r="2" fill="#1E40AF" />
            </svg>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-blue-800 leading-none">Intern Area</span>
              <div className="h-0.5 w-12 bg-blue-500 mt-1 rounded-full"></div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              onClick={() => setCurrentView('internships')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'internships' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_internships')}
            </button>
            <button
              onClick={() => setCurrentView('jobs')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'jobs' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_jobs')}
            </button>
            <button
              onClick={() => setCurrentView('resume-builder')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'resume-builder' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_resume')}
            </button>
            <button
              onClick={() => setCurrentView('subscription')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'subscription' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_subscription')}
            </button>
            <button
              onClick={() => setCurrentView('public-space')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'public-space' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_public')}
            </button>
            <button
              onClick={() => setCurrentView('login-history')}
              className={`hover:text-blue-600 transition-colors cursor-pointer pb-1 ${currentView === 'login-history' ? 'text-blue-600 border-b-2 border-blue-600 mt-0.5' : ''}`}
            >
              {t('nav_login_history')}
            </button>
          </nav>
        </div>

        {/* Global Opportunities Search & Language & Account Panel */}
        <div className="flex items-center gap-6">
          {/* Multi-language Selector */}
          <div className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-full border border-slate-200 transition-all text-xs font-bold text-slate-600 shadow-sm">
            <span>{t('Lang')}:</span>
            <select
              value={i18n.language}
              onChange={handleLanguageChange}
              className="bg-transparent outline-none cursor-pointer text-slate-700 font-bold"
            >
              <option value="en">{t('English')}</option>
              <option value="es">{t('Español')}</option>
              <option value="hi">{t('हिन्दी')}</option>
              <option value="pt">{t('Português')}</option>
              <option value="zh">{t('中文')}</option>
              <option value="fr">{t('Français (OTP)')}</option>
            </select>
          </div>

          {/* Search bar */}
          <div className="hidden lg:flex items-center bg-slate-50 border border-slate-200 hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white px-3.5 py-1.5 rounded-full transition-all w-60 shadow-inner">
            <span className="text-slate-400 text-xs mr-2">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('search_placeholder')}
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none w-full placeholder-slate-400"
            />
          </div>

          {user ? (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end text-right leading-none">
                <span className="text-xs font-bold text-slate-800">{user.fullName}</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  {t('Plan')}: {t(user.plan.toUpperCase())}
                </span>
              </div>
              <div
                onClick={() => setCurrentView('login-history')}
                className="w-9 h-9 rounded-full bg-pink-500 hover:bg-pink-600 flex items-center justify-center font-extrabold text-white cursor-pointer shadow-sm text-sm transition-all hover:scale-105 active:scale-95"
              >
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={() => {
                  setUser(null);
                  setResetPasswordSuccess(null);
                  setCurrentView('home');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors py-1 cursor-pointer"
              >
                {t('logout')}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setCurrentView('login')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer transition-colors shadow-sm uppercase tracking-wider"
            >
              {t('Sign In')}
            </button>
          )}
        </div>
      </header>

      {/* Mobile navigation tray */}
      <div className="xl:hidden bg-slate-900 text-white border-t border-slate-800 px-4 py-2 flex items-center justify-around text-[10px] font-bold uppercase tracking-wider overflow-x-auto gap-3">
        <button onClick={() => setCurrentView('home')} className={currentView === 'home' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_home')}</button>
        <button onClick={() => setCurrentView('internships')} className={currentView === 'internships' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_internships')}</button>
        <button onClick={() => setCurrentView('jobs')} className={currentView === 'jobs' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_jobs')}</button>
        <button onClick={() => setCurrentView('resume-builder')} className={currentView === 'resume-builder' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_resume')}</button>
        <button onClick={() => setCurrentView('subscription')} className={currentView === 'subscription' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_subscription')}</button>
        <button onClick={() => setCurrentView('public-space')} className={currentView === 'public-space' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_public')}</button>
        <button onClick={() => setCurrentView('login-history')} className={currentView === 'login-history' ? 'text-blue-400' : 'text-slate-400'}>{t('nav_login_history')}</button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {currentView === 'forgot-password' ? (
          <ForgotReset
            onBackToLogin={() => setCurrentView('login')}
            onResetSuccess={(newPass) => setResetPasswordSuccess(newPass)}
            resetAttemptsToday={user ? user.resetPasswordRequestsToday : 0}
            incrementResetAttempts={() => {
              if (user) {
                setUser((prev) => prev ? { ...prev, resetPasswordRequestsToday: prev.resetPasswordRequestsToday + 1 } : null);
              }
            }}
          />
        ) : !user ? (
          <AuthModal
            onLoginSuccess={(usr) => {
              setUser(usr);
              setCurrentView('home');
            }}
            onForgotPasswordClick={() => setCurrentView('forgot-password')}
            simulatedHour={simulatedHour}
            deviceType={deviceType}
            triggerOtpSim={triggerOtpSim}
            onLogAttempt={handleLogAttempt}
          />
        ) : currentView === 'home' || currentView === 'login' ? (
          // HOME PAGE
          <div className="space-y-12">
            {/* Title & Slogan */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">{t('trending_title')}</h1>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">{t('trending_subtitle')}</p>
            </div>

             {/* Rotating Hero slider */}
            <div 
              className={`rounded-3xl ${carouselBanners[carouselIndex].isCheckered ? '' : carouselBanners[carouselIndex].bg} p-8 md:p-12 text-white shadow-xl min-h-[220px] flex flex-col justify-center transition-all duration-700 relative overflow-hidden`}
              style={carouselBanners[carouselIndex].isCheckered ? {
                backgroundColor: '#7c3aed', // Purple-600
                backgroundImage: `
                  linear-gradient(45deg, #8b5cf6 25%, transparent 25%), 
                  linear-gradient(-45deg, #8b5cf6 25%, transparent 25%), 
                  linear-gradient(45deg, transparent 75%, #8b5cf6 75%), 
                  linear-gradient(-45deg, transparent 75%, #8b5cf6 75%)
                `,
                backgroundSize: '40px 40px',
                backgroundPosition: '0 0, 0 20px, 20px -20px, -20px 0px'
              } : undefined}
            >
              <div className="max-w-xl space-y-3 z-10">
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/20 px-2.5 py-1 rounded-full border border-white/10">
                  {t('Featured Announcement')}
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{t(carouselBanners[carouselIndex].title)}</h2>
                <p className="text-xs md:text-sm text-white/80 font-medium">{t(carouselBanners[carouselIndex].subtitle)}</p>
                <div className="pt-2">
                  <button
                    onClick={() => setCurrentView('internships')}
                    className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs py-2 px-5 rounded-lg shadow-md cursor-pointer uppercase tracking-wider"
                  >
                    {t('Browse Now')}
                  </button>
                </div>
              </div>

              {/* Slider Left/Right Arrows */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setCarouselIndex((prev) => (prev - 1 + carouselBanners.length) % carouselBanners.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center font-bold text-white cursor-pointer select-none transition-colors"
              >
                &lt;
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setCarouselIndex((prev) => (prev + 1) % carouselBanners.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center font-bold text-white cursor-pointer select-none transition-colors"
              >
                &gt;
              </button>

              {/* Slider Dots */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {carouselBanners.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    onClick={() => setCarouselIndex(dotIdx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${carouselIndex === dotIdx ? 'bg-white w-6' : 'bg-white/30 hover:bg-white/60'}`}
                  />
                ))}
              </div>
            </div>

            {/* Categories Shortcuts */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('Popular Categories')}</p>
              <div className="flex flex-wrap gap-2">
                {['Big Brands', 'Work From Home', 'Part-time', 'MBA', 'Engineering', 'Media', 'Design', 'Data Science'].map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      if (category === 'Part-time') setFilterPartTime(true);
                      else if (category === 'Work From Home') setFilterWorkFromHome(true);
                      else setFilterCategory(category);
                      setCurrentView('internships');
                    }}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors shadow-xs cursor-pointer"
                  >
                    {t(category)}
                  </button>
                ))}
              </div>
            </div>

             {/* Stat Cards Row */}
            <div className="bg-white border border-slate-200/80 rounded-3xl py-8 px-6 shadow-xs grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
              {[
                { count: "300K+", label: t("stats_companies") },
                { count: "10K+", label: t("stats_openings") },
                { count: "21Mn+", label: t("stats_students") },
                { count: "600K+", label: t("stats_learners") }
              ].map((stat, sIdx) => (
                <div key={sIdx} className="pt-4 lg:pt-0 lg:px-4 space-y-1">
                  <span className="text-3xl md:text-4xl font-extrabold text-blue-600 block tracking-tight">{stat.count}</span>
                  <span className="text-xs font-semibold text-slate-500 block">{stat.label}</span>
                </div>
              ))}
            </div>

            {/* Quick Listing Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Latest Internships previews */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-sm">{t('latest_internships')}</h3>
                  <button onClick={() => setCurrentView('internships')} className="text-xs text-blue-600 hover:underline font-bold">{t('See All →')}</button>
                </div>
                <div className="space-y-4">
                  {INITIAL_INTERNSHIPS.slice(0, 2).map((item) => (
                    <div key={item.id} className="bg-white border border-slate-200 p-5 rounded-2xl flex gap-4 shadow-xs items-start">
                      <span className="text-3xl">{item.logo}</span>
                      <div className="flex-1 space-y-1">
                        <h4 className="font-bold text-slate-900 text-xs">{t(item.title)}</h4>
                        <p className="text-[11px] text-slate-500 font-medium">{t(item.company)} • {t(item.location)}</p>
                        <p className="text-[10px] text-emerald-600 font-bold">{t('Stipend')}: ₹{item.stipend}/{t('mo')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Jobs previews */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-sm">{t('latest_jobs')}</h3>
                  <button onClick={() => setCurrentView('jobs')} className="text-xs text-blue-600 hover:underline font-bold">{t('See All →')}</button>
                </div>
                <div className="space-y-4">
                  {INITIAL_JOBS.slice(0, 2).map((item) => (
                    <div key={item.id} className="bg-white border border-slate-200 p-5 rounded-2xl flex gap-4 shadow-xs items-start">
                      <span className="text-3xl">{item.logo}</span>
                      <div className="flex-1 space-y-1">
                        <h4 className="font-bold text-slate-900 text-xs">{t(item.title)}</h4>
                        <p className="text-[11px] text-slate-500 font-medium">{t(item.company)} • {t(item.location)}</p>
                        <p className="text-[10px] text-blue-600 font-bold">{t('Salary')}: ₹{item.salary} {t('Lakhs/annum')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : currentView === 'internships' ? (
          // INTERNSHIPS VIEW with Sidebar filters
          <div className="grid grid-cols-12 gap-8">
            {/* Filters Sidebar */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-950 text-xs uppercase tracking-wider">⚡ {t('filters')}</h3>
                  <button
                    onClick={() => {
                      setFilterCategory('');
                      setFilterLocation('');
                      setFilterExperience('');
                      setFilterWorkFromHome(false);
                      setFilterPartTime(false);
                      setFilterStipendRange(50000);
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {t('clear_all')}
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Category select input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('category')}</label>
                    <input
                      type="text"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      placeholder={t('e.g. Marketing Intern')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Location select input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('location')}</label>
                    <input
                      type="text"
                      value={filterLocation}
                      onChange={(e) => setFilterLocation(e.target.value)}
                      placeholder={t('e.g. Mumbai')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Experience */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('experience')}</label>
                    <input
                      type="text"
                      value={filterExperience}
                      onChange={(e) => setFilterExperience(e.target.value)}
                      placeholder={t('e.g. 0-2 years')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Checkboxes for WFH and Part-time */}
                  <div className="space-y-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterWorkFromHome}
                        onChange={(e) => setFilterWorkFromHome(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-slate-300"
                      />
                      <span className="text-xs font-semibold text-slate-700">{t('work_from_home')}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterPartTime}
                        onChange={(e) => setFilterPartTime(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-slate-300"
                      />
                      <span className="text-xs font-semibold text-slate-700">{t('part_time')}</span>
                    </label>
                  </div>

                  {/* Range Slider for Stipend */}
                  <div className="pt-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                      <span>{t('Monthly Stipend')}</span>
                      <span className="text-blue-600">₹{filterStipendRange.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100000"
                      step="5000"
                      value={filterStipendRange}
                      onChange={(e) => setFilterStipendRange(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1 uppercase">
                      <span>₹0</span>
                      <span>₹50K</span>
                      <span>₹100K</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Results */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {/* Filter logic */}
              {(() => {
                const filtered = INITIAL_INTERNSHIPS.filter((item) => {
                  if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && !item.company.toLowerCase().includes(searchQuery.toLowerCase())) return false;
                  if (filterCategory && !item.category.toLowerCase().includes(filterCategory.toLowerCase())) return false;
                  if (filterLocation && !item.location.toLowerCase().includes(filterLocation.toLowerCase())) return false;
                  if (filterWorkFromHome && !item.workFromHome) return false;
                  if (filterPartTime && item.type !== 'Part-time') return false;
                  if (item.stipend > filterStipendRange) return false;
                  return true;
                });

                return (
                  <>
                    <div className="bg-white border border-slate-200 px-6 py-4 rounded-xl shadow-xs">
                      <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        🎯 {filtered.length} {t('Internship(s) Found')}
                      </p>
                    </div>

                    {filtered.length === 0 ? (
                      <div className="bg-white border border-slate-200 p-12 text-center rounded-2xl shadow-xs">
                        <span className="text-4xl block mb-4">🔍</span>
                        <p className="text-xs text-slate-400 font-semibold italic">{t('0 Internships found matching your criteria.')}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6">
                        {filtered.map((intern) => {
                          const hasApplied = appliedInternships.includes(intern.id);
                          return (
                            <div key={intern.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:border-slate-300 transition-all space-y-4">
                              <div className="flex gap-4 items-start justify-between">
                                <div className="flex gap-4">
                                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-3xl">
                                    {intern.logo}
                                  </div>
                                  <div>
                                    <h3 className="font-extrabold text-slate-900 text-sm">{t(intern.title)}</h3>
                                    <p className="text-xs text-slate-500 font-medium">{t(intern.company)} • {t(intern.location)}</p>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                  ₹{intern.stipend.toLocaleString()}/{t('mo')}
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                {t(intern.description)}
                              </p>

                              <div className="flex flex-wrap items-center gap-3 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                <span className="bg-slate-50 px-2 py-1 rounded border border-slate-100">{t(intern.type)}</span>
                                {intern.workFromHome && <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">{t('Work From Home')}</span>}
                                <span className="bg-slate-50 px-2 py-1 rounded border border-slate-100">{t('Category')}: {t(intern.category)}</span>
                              </div>

                              <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                                  {hasApplied ? t('Status: Under Review') : t('Active applications open')}
                                </span>
                                <button
                                  onClick={() => handleApplyInternship(intern.id)}
                                  disabled={hasApplied}
                                  className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-xs cursor-pointer ${
                                    hasApplied
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed font-extrabold'
                                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                                  }`}
                                >
                                  {hasApplied ? `✓ ${t('Applied')}` : t('Apply Now')}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        ) : currentView === 'jobs' ? (
          // JOBS VIEW with Sidebar filters
          <div className="grid grid-cols-12 gap-8">
            {/* Filters Sidebar */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-950 text-xs uppercase tracking-wider">⚡ {t('filters')}</h3>
                  <button
                    onClick={() => {
                      setFilterCategory('');
                      setFilterLocation('');
                      setFilterExperience('');
                      setFilterWorkFromHome(false);
                      setFilterPartTime(false);
                      setFilterSalaryRange(50);
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {t('clear_all')}
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Category select input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('category')}</label>
                    <input
                      type="text"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      placeholder={t('e.g. Marketing')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Location select input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('location')}</label>
                    <input
                      type="text"
                      value={filterLocation}
                      onChange={(e) => setFilterLocation(e.target.value)}
                      placeholder={t('e.g. Bangalore')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Experience select input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">{t('experience')}</label>
                    <input
                      type="text"
                      value={filterExperience}
                      onChange={(e) => setFilterExperience(e.target.value)}
                      placeholder={t('e.g. 3-5 years')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    />
                  </div>

                  {/* Checkboxes */}
                  <div className="space-y-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterWorkFromHome}
                        onChange={(e) => setFilterWorkFromHome(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-slate-300"
                      />
                      <span className="text-xs font-semibold text-slate-700">{t('work_from_home')}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterPartTime}
                        onChange={(e) => setFilterPartTime(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-slate-300"
                      />
                      <span className="text-xs font-semibold text-slate-700">{t('part_time')}</span>
                    </label>
                  </div>

                  {/* Range Slider for Salary */}
                  <div className="pt-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                      <span>{t('Annual Salary')}</span>
                      <span className="text-blue-600">₹{filterSalaryRange}L</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={filterSalaryRange}
                      onChange={(e) => setFilterSalaryRange(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1 uppercase">
                      <span>₹0L</span>
                      <span>₹50L</span>
                      <span>₹100L</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Results */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {(() => {
                const filtered = INITIAL_JOBS.filter((item) => {
                  if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && !item.company.toLowerCase().includes(searchQuery.toLowerCase())) return false;
                  if (filterCategory && !item.category.toLowerCase().includes(filterCategory.toLowerCase())) return false;
                  if (filterLocation && !item.location.toLowerCase().includes(filterLocation.toLowerCase())) return false;
                  if (filterExperience && !item.experience.toLowerCase().includes(filterExperience.toLowerCase())) return false;
                  if (filterWorkFromHome && !item.workFromHome) return false;
                  if (filterPartTime && item.type !== 'Part-time') return false;
                  if (item.salary > filterSalaryRange) return false;
                  return true;
                });

                return (
                  <>
                    <div className="bg-white border border-slate-200 px-6 py-4 rounded-xl shadow-xs">
                      <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        🎯 {filtered.length} {t('Job(s) Found')}
                      </p>
                    </div>

                    {filtered.length === 0 ? (
                      <div className="bg-white border border-slate-200 p-12 text-center rounded-2xl shadow-xs">
                        <span className="text-4xl block mb-4">🔍</span>
                        <p className="text-xs text-slate-400 font-semibold italic">{t('0 Jobs found matching your criteria.')}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6">
                        {filtered.map((job) => {
                          const hasApplied = appliedJobs.includes(job.id);
                          return (
                            <div key={job.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:border-slate-300 transition-all space-y-4">
                              <div className="flex gap-4 items-start justify-between">
                                <div className="flex gap-4">
                                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-3xl">
                                    {job.logo}
                                  </div>
                                  <div>
                                    <h3 className="font-extrabold text-slate-900 text-sm">{t(job.title)}</h3>
                                    <p className="text-xs text-slate-500 font-medium">{t(job.company)} • {t(job.location)}</p>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                  ₹{job.salary} {t('Lakhs/annum')}
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                {t(job.description)}
                              </p>

                              <div className="flex flex-wrap items-center gap-3 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                <span className="bg-slate-50 px-2 py-1 rounded border border-slate-100">{t(job.type)}</span>
                                {job.workFromHome && <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">{t('Work From Home')}</span>}
                                <span className="bg-slate-50 px-2 py-1 rounded border border-slate-100">{t('Exp')}: {t(job.experience)}</span>
                                <span className="bg-slate-50 px-2 py-1 rounded border border-slate-100">{t('Category')}: {t(job.category)}</span>
                              </div>

                              <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                                  {hasApplied ? t('Status: Interview Scheduled') : t('Active applications open')}
                                </span>
                                <button
                                  onClick={() => handleApplyJob(job.id)}
                                  disabled={hasApplied}
                                  className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-xs cursor-pointer ${
                                    hasApplied
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed font-extrabold'
                                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                                  }`}
                                >
                                  {hasApplied ? `✓ ${t('Applied')}` : t('Apply Now')}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        ) : currentView === 'resume-builder' ? (
          <ResumeBuilderView
            user={user}
            onSaveResume={handleSaveResume}
            triggerOtpSim={triggerOtpSim}
            simulatedHour={simulatedHour}
          />
        ) : currentView === 'subscription' ? (
          <SubscriptionView
            currentPlan={user?.plan || 'free'}
            onUpdatePlan={handleUpdatePlan}
            simulatedHour={simulatedHour}
            invoices={invoices}
            userEmail={user?.email || 'guest@example.com'}
            triggerOtpSim={triggerOtpSim}
          />
        ) : currentView === 'public-space' ? (
          <PublicSpaceView
            user={user}
            posts={posts}
            onCreatePost={handleCreatePost}
            onLikePost={handleLikePost}
            onCommentPost={handleCommentPost}
            friendsCount={friendsCount}
            t={t}
            onAddFriend={handleAddFriend}
          />
        ) : (
          <LoginHistoryView attempts={loginAttempts} />
        )}
      </main>

      {/* Footer Element */}
      <footer id="app-footer" className="bg-slate-950 text-slate-400 pt-16 pb-8 px-6 border-t border-slate-900 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 border-b border-slate-900 pb-12">
          {/* Places */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">{t('Internship by places')}</h4>
            <ul className="text-xs space-y-2 font-medium">
              {['New York', 'Los Angeles', 'Chicago', 'San Francisco', 'Miami', 'Seattle'].map((place) => (
                <li key={place} className="hover:text-white cursor-pointer transition-colors" onClick={() => { setFilterLocation(place); setCurrentView('internships'); }}>
                  {t(place)}
                </li>
              ))}
            </ul>
          </div>

          {/* Stream */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">{t('Internship by stream')}</h4>
            <ul className="text-xs space-y-2 font-medium">
              {['About us', 'Careers', 'Press', 'News', 'Media kit', 'Contact'].map((item) => (
                <li key={item} className="hover:text-white cursor-pointer transition-colors">{t(item)}</li>
              ))}
            </ul>
          </div>

          {/* Job Places */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">{t('Job Places')}</h4>
            <ul className="text-xs space-y-2 font-medium">
              {['Blog', 'Newsletter', 'Events', 'Help center', 'Tutorials', 'Supports'].map((item) => (
                <li key={item} className="hover:text-white cursor-pointer transition-colors">{t(item)}</li>
              ))}
            </ul>
          </div>

          {/* Streams */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">{t('Jobs by streams')}</h4>
            <ul className="text-xs space-y-2 font-medium">
              {['Startups', 'Enterprise', 'Government', 'SaaS', 'Marketplaces', 'Ecommerce'].map((item) => (
                <li key={item} className="hover:text-white cursor-pointer transition-colors" onClick={() => { setFilterCategory(item); setCurrentView('jobs'); }}>
                  {t(item)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Lower layout footer */}
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex gap-6 items-center flex-wrap justify-center sm:justify-start">
            <button className="bg-transparent border border-slate-800 text-white font-bold hover:bg-slate-900 transition-all text-xs px-4 py-2 rounded-lg cursor-pointer">
              {t('Get Android App')}
            </button>
            <div className="flex gap-4 text-sm">
              <span className="hover:text-white cursor-pointer">🌐 {t('Facebook')}</span>
              <span className="hover:text-white cursor-pointer">🐦 {t('Twitter')}</span>
              <span className="hover:text-white cursor-pointer">📸 {t('Instagram')}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-600 font-bold uppercase tracking-wider">
            © {t('Copyright 2026. All Rights Reserved.')}
          </p>
        </div>
      </footer>

      {/* REUSABLE OTP SIMULATION OVERLAY MODAL */}
      {otpModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-6">
            <div className="text-center">
              <span className="text-3xl block mb-2">✉️</span>
              <h4 className="text-base font-extrabold text-slate-900">{t('Email Verification OTP Required')}</h4>
              <p className="text-xs text-slate-500 mt-1">
                {t('A secure login authorization request is pending for:')}
              </p>
              <p className="text-xs font-bold text-slate-800 mt-1 italic break-all">
                {t(otpReason)}
              </p>
            </div>

            {otpError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium text-center">
                ⚠️ {t(otpError)}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 text-center">
                  {t('Enter 6-digit Verification Code')}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder={t('e.g. 123456')}
                  className="w-full text-center tracking-widest text-lg font-black px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Dev notice showing OTP */}
              <div className="bg-blue-50/50 p-2.5 rounded-lg border border-blue-100 text-[10px] text-center text-blue-800">
                💡 <span className="font-bold">{t('Developer Notice:')}</span> {t('Find the code inside the')}{' '}
                <span className="underline font-bold">{t('Simulated Message Box')}</span> {t('at the bottom of the page!')}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setOtpModalOpen(false);
                    // Reset language back to English if we canceled a French transition
                    i18n.changeLanguage('en');
                  }}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-700 cursor-pointer"
                >
                  {t('Cancel')}
                </button>
                <button
                  onClick={verifyOtpInput}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {t('Verify OTP')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Simulator Control Console in bottom margin */}
      <SimulatorPanel
        simulatedHour={simulatedHour}
        setSimulatedHour={setSimulatedHour}
        deviceType={deviceType}
        setDeviceType={setDeviceType}
        friendsCount={friendsCount}
        setFriendsCount={(count) => {
          setFriendsCount(count);
          if (user) {
            setUser((prev) => prev ? { ...prev, friendsCount: count } : null);
          }
        }}
        lastSentOtp={otpTargetCode || null}
        otpReason={otpReason || null}
        resetPasswordSuccess={resetPasswordSuccess}
      />
    </div>
  );
}
