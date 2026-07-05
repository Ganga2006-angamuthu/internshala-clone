import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, LoginAttempt, SupportedLanguage } from '../types';

const LOCAL_AUTH_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    title_signin: 'Sign in to Intern Area',
    title_signup: 'Create your Account',
    sub_signin: 'Welcome back! Enter your login details.',
    sub_signup: 'Join our career ecosystem today.',
    label_fullname: 'Full Name',
    label_email: 'Registered Email Address',
    label_phone: 'Mobile Phone',
    label_password: 'Password',
    btn_signin: 'Access Dashboard',
    btn_signup: 'Sign Up',
    link_signup: 'Need an account? Sign Up now',
    link_signin: 'Already have an account? Sign In',
    forgot_password: 'Forgot Password?',
    placeholder_email: 'e.g. angamuthuganga0@gmail.com',
    placeholder_name: 'e.g. Alex Rodriguez',
    placeholder_phone: 'e.g. 9876543210',
    otp_notice_chrome: 'Chrome users require OTP verification.',
    otp_notice_french: 'French language login requires OTP verification.',
    toggle_french_otp: 'French login with OTP model',
    credential_hint: 'Hint: Enter any registered email & password to test, or click register.',
    select_language: 'Language:',
    err_enter_credentials: 'Please enter both your email and password.',
    err_mobile_time_blocked: 'Access Blocked: Mobile login outside hours. Logins from mobile devices are strictly restricted to 10:00 AM - 1:00 PM IST. Current time is blocked.',
    err_already_registered: 'An account with this email or phone number is already registered.',
    err_incorrect_password: 'Incorrect password. Please verify your password or use Forgot Password to reset it.',
    otp_french_login: 'French Login OTP Verification for ',
    otp_chrome_login: 'Log in via Chrome for ',
    otp_lang_switch: 'Verify email for switching website language to French ('
  },
  es: {
    title_signin: 'Iniciar sesión en Intern Area',
    title_signup: 'Crear su cuenta',
    sub_signin: '¡Bienvenido de vuelta! Ingrese sus datos de inicio.',
    sub_signup: 'Únase a nuestro ecosistema profesional hoy.',
    label_fullname: 'Nombre completo',
    label_email: 'Dirección de correo electrónico registrada',
    label_phone: 'Teléfono móvil',
    label_password: 'Contraseña',
    btn_signin: 'Acceder al panel',
    btn_signup: 'Registrarse',
    link_signup: '¿Necesita una cuenta? Regístrese ahora',
    link_signin: '¿Ya tiene una cuenta? Iniciar sesión',
    forgot_password: '¿Olvidó su contraseña?',
    placeholder_email: 'ej. angamuthuganga0@gmail.com',
    placeholder_name: 'ej. Alex Rodriguez',
    placeholder_phone: 'ej. 9876543210',
    otp_notice_chrome: 'Los usuarios de Chrome requieren verificación OTP.',
    otp_notice_french: 'El inicio de sesión en francés requiere verificación OTP.',
    toggle_french_otp: 'Inicio de sesión francés con OTP',
    credential_hint: 'Sugerencia: Ingrese cualquier correo y contraseña, o regístrese.',
    select_language: 'Idioma:',
    err_enter_credentials: 'Por favor ingrese su correo electrónico y contraseña.',
    err_mobile_time_blocked: 'Acceso bloqueado: Inicio de sesión móvil fuera del horario. Los inicios de sesión desde dispositivos móviles están estrictamente restringidos de 10:00 AM a 1:00 PM IST. El tiempo actual está bloqueado.',
    err_already_registered: 'Ya existe una cuenta registrada con este correo o teléfono.',
    err_incorrect_password: 'Contraseña incorrecta. Verifique su contraseña o use la opción ¿Olvidó su contraseña?.',
    otp_french_login: 'Verificación OTP de inicio de sesión en francés para ',
    otp_chrome_login: 'Iniciar sesión a través de Chrome para ',
    otp_lang_switch: 'Verifique el correo electrónico para cambiar el idioma del sitio web a francés ('
  },
  hi: {
    title_signin: 'Intern Area में साइन इन करें',
    title_signup: 'अपना खाता बनाएं',
    sub_signin: 'वापसी पर स्वागत है! अपने लॉगिन विवरण दर्ज करें।',
    sub_signup: 'आज ही हमारे करियर पारिस्थितिकी तंत्र में शामिल हों।',
    label_fullname: 'पूरा नाम',
    label_email: 'पंजीकृत ईमेल पता',
    label_phone: 'मोबाइल फोन',
    label_password: 'पासवर्ड',
    btn_signin: 'डैशबोर्ड खोलें',
    btn_signup: 'साइन अप करें',
    link_signup: 'खाता चाहिए? अभी साइन अप करें',
    link_signin: 'पहले से ही खाता है? साइन इन करें',
    forgot_password: 'पासवर्ड भूल गए?',
    placeholder_email: 'जैसे: angamuthuganga0@gmail.com',
    placeholder_name: 'जैसे: Alex Rodriguez',
    placeholder_phone: 'जैसे: 9876543210',
    otp_notice_chrome: 'Chrome उपयोगकर्ताओं को OTP सत्यापन की आवश्यकता होती है।',
    otp_notice_french: 'फ्रांसीसी भाषा लॉगिन के लिए OTP सत्यापन की आवश्यकता होती है।',
    toggle_french_otp: 'OTP मॉडल के साथ फ्रेंच लॉगिन',
    credential_hint: 'संकेत: परीक्षण करने के लिए कोई भी ईमेल और पासवर्ड दर्ज करें, या रजिस्टर करें।',
    select_language: 'भाषा:',
    err_enter_credentials: 'कृपया अपना ईमेल और पासवर्ड दोनों दर्ज करें।',
    err_mobile_time_blocked: 'पहुंच अवरुद्ध: घंटों के बाहर मोबाइल लॉगिन। मोबाइल उपकरणों से लॉगिन सख्ती से 10:00 AM - 1:00 PM IST तक सीमित है। वर्तमान समय अवरुद्ध है।',
    err_already_registered: 'इस ईमेल या फोन नंबर के साथ एक खाता पहले से ही पंजीकृत है।',
    err_incorrect_password: 'गलत पासवर्ड। कृपया अपना पासवर्ड सत्यापित करें या इसे रीसेट करने के लिए पासवर्ड भूल गए का उपयोग करें।',
    otp_french_login: 'फ्रांसीसी लॉगिन ओटीपी सत्यापन इसके लिए ',
    otp_chrome_login: 'क्रोम के माध्यम से लॉगिन इसके लिए ',
    otp_lang_switch: 'वेबसाइट की भाषा को फ्रेंच में बदलने के लिए ईमेल सत्यापित करें ('
  },
  pt: {
    title_signin: 'Entrar no Intern Area',
    title_signup: 'Criar sua conta',
    sub_signin: 'Bem-vindo de volta! Insira seus dados de acesso.',
    sub_signup: 'Junte-se ao nosso ecossistema de carreiras hoje.',
    label_fullname: 'Nome Completo',
    label_email: 'Endereço de E-mail Registrado',
    label_phone: 'Telefone Celular',
    label_password: 'Senha',
    btn_signin: 'Acessar Painel',
    btn_signup: 'Cadastrar-se',
    link_signup: 'Precisa de uma conta? Cadastre-se agora',
    link_signin: 'Já tem uma conta? Entrar',
    forgot_password: 'Esqueceu a senha?',
    placeholder_email: 'ex. angamuthuganga0@gmail.com',
    placeholder_name: 'ex. Alex Rodriguez',
    placeholder_phone: 'ex. 9876543210',
    otp_notice_chrome: 'Usuários do Chrome exigem verificação por OTP.',
    otp_notice_french: 'O login em francês exige verificação por OTP.',
    toggle_french_otp: 'Login francês com modelo OTP',
    credential_hint: 'Dica: Digite qualquer email e senha cadastrados para testar, ou registre-se.',
    select_language: 'Idioma:',
    err_enter_credentials: 'Por favor, insira o seu e-mail e senha.',
    err_mobile_time_blocked: 'Acesso Bloqueado: Login móvel fora do horário permitido. Os logins de dispositivos móveis são estritamente restritos das 10h00 às 13h00 IST. O horário atual está bloqueado.',
    err_already_registered: 'Uma conta com este e-mail ou número de telefone já está registrada.',
    err_incorrect_password: 'Senha incorreta. Verifique sua senha ou use a opção Esqueci a senha para redefini-la.',
    otp_french_login: 'Verificação OTP de login em francês para ',
    otp_chrome_login: 'Login via Chrome para ',
    otp_lang_switch: 'Verifique o e-mail para alterar o idioma do site para francês ('
  },
  zh: {
    title_signin: '登录 Intern Area',
    title_signup: '创建您的账户',
    sub_signin: '欢迎回来！请输入您的登录信息。',
    sub_signup: '今天就加入我们的职业生态系统。',
    label_fullname: '姓名',
    label_email: '注册 e-mail 地址',
    label_phone: '手机号码',
    label_password: '密码',
    btn_signin: '访问仪表盘',
    btn_signup: '注册',
    link_signup: '需要账户？立即注册',
    link_signin: '已有账户？登录',
    forgot_password: '忘记密码？',
    placeholder_email: '例如: angamuthuganga0@gmail.com',
    placeholder_name: '例如: Alex Rodriguez',
    placeholder_phone: '例如: 9876543210',
    otp_notice_chrome: 'Chrome 用户需要 OTP 验证。',
    otp_notice_french: '法语登录需要 OTP 验证。',
    toggle_french_otp: '带 OTP 模型的法语登录',
    credential_hint: '提示：输入任何注册的邮箱和密码进行测试，或点击注册。',
    select_language: '语言:',
    err_enter_credentials: '请输入您的电子邮件和密码。',
    err_mobile_time_blocked: '访问受阻：手机登录不在时间段内。手机端登录严格限制在 10:00 AM - 1:00 PM IST 之间。当前时间已被锁定。',
    err_already_registered: '该邮箱或手机号已注册账号。',
    err_incorrect_password: '密码不正确。请核对密码或使用忘记密码进行重置。',
    otp_french_login: '法语登录 OTP 验证用于 ',
    otp_chrome_login: '通过 Chrome 登录用于 ',
    otp_lang_switch: '验证邮箱以将网站语言切换为法语（'
  },
  fr: {
    title_signin: 'Connectez-vous à Intern Area',
    title_signup: 'Créez votre compte',
    sub_signin: 'Bon retour ! Entrez vos informations de connexion.',
    sub_signup: 'Rejoignez notre écosystème de carrière aujourd\'hui.',
    label_fullname: 'Nom complet',
    label_email: 'Adresse e-mail enregistrée',
    label_phone: 'Téléphone portable',
    label_password: 'Mot de passe',
    btn_signin: 'Accéder au tableau de bord',
    btn_signup: 'S\'inscrire',
    link_signup: 'Besoin d\'un compte ? Inscrivez-vous maintenant',
    link_signin: 'Vous avez déjà un compte ? Se connecter',
    forgot_password: 'Mot de passe oublié ?',
    placeholder_email: 'ex. angamuthuganga0@gmail.com',
    placeholder_name: 'ex. Alex Rodriguez',
    placeholder_phone: 'ex. 9876543210',
    otp_notice_chrome: 'Les utilisateurs de Chrome ont besoin d\'une vérification OTP.',
    otp_notice_french: 'La connexion en français nécessite une vérification OTP.',
    toggle_french_otp: 'Connexion française avec modèle OTP',
    credential_hint: 'Astuce: Entrez un e-mail et mot de passe enregistrés pour tester, ou inscrivez-vous.',
    select_language: 'Langue:',
    err_enter_credentials: 'Veuillez saisir votre e-mail et votre mot de passe.',
    err_mobile_time_blocked: 'Accès bloqué: Connexion mobile hors des heures autorisées. Les connexions mobiles sont limitées de 10:00 à 13:00 IST. L\'heure actuelle est bloquée.',
    err_already_registered: 'Un compte avec cet e-mail ou numéro de téléphone est déjà enregistré.',
    err_incorrect_password: 'Mot de passe incorrect. Veuillez vérifier votre mot de passe ou utiliser Mot de passe oublié pour le réinitialiser.',
    otp_french_login: 'Vérification OTP de connexion en français pour ',
    otp_chrome_login: 'Connexion via Chrome pour ',
    otp_lang_switch: 'Vérifiez votre adresse e-mail pour changer la langue du site en français ('
  }
};

interface AuthModalProps {
  onLoginSuccess: (user: User) => void;
  onForgotPasswordClick: () => void;
  simulatedHour: number;
  deviceType: 'desktop' | 'laptop' | 'mobile';
  triggerOtpSim: (reason: string, onVerify: () => void, targetEmail?: string) => void;
  onLogAttempt: (attempt: Omit<LoginAttempt, 'id'>) => void;
}

export default function AuthModal({
  onLoginSuccess,
  onForgotPasswordClick,
  simulatedHour,
  deviceType,
  triggerOtpSim,
  onLogAttempt
}: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [forceFrenchOtp, setForceFrenchOtp] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const tAuth = (key: string): string => {
    const langDict = LOCAL_AUTH_TRANSLATIONS[currentLang] || LOCAL_AUTH_TRANSLATIONS['en'];
    return langDict[key] || LOCAL_AUTH_TRANSLATIONS['en'][key] || key;
  };

  // Simple browser detector
  const getBrowserName = (): string => {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('chrome') && !ua.includes('chromium') && !ua.includes('edge')) return 'Chrome';
    if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari';
    if (ua.includes('firefox')) return 'Firefox';
    return 'Chrome'; // Default/Fallback to mock Chrome for testing
  };

  const getOSName = (): string => {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('windows')) return 'Windows 11';
    if (ua.includes('macintosh')) return 'macOS Sonoma';
    if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS 17';
    if (ua.includes('android')) return 'Android 14';
    return 'Linux Mint';
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const activeBrowser = getBrowserName();
    const activeOS = getOSName();
    const mockIp = '192.168.1.' + Math.floor(Math.random() * 254 + 1);

    if (!email.trim() || !password.trim()) {
      setErrorMsg(tAuth('err_enter_credentials'));
      return;
    }

    // 1. Mobile Time Constraints Rule:
    // "users accessing from a mobile device should only be allowed to log in between 10:00 AM and 1:00 PM, with access blocked outside this window"
    // Valid simulatedHours are 10, 12, or 15. Only 10 and 12 are inside [10:00 AM - 1:00 PM].
    const isMobileBlocked = deviceType === 'mobile' && (simulatedHour < 10 || simulatedHour > 13);
    
    if (isMobileBlocked) {
      const blockReason = tAuth('err_mobile_time_blocked');
      setErrorMsg(blockReason);

      // Log the blocked attempt
      onLogAttempt({
        email: email.trim(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        browser: activeBrowser,
        os: activeOS,
        deviceType,
        ipAddress: mockIp,
        status: 'failed_mobile_time_window',
        reason: blockReason
      });
      return;
    }

    // Handle user registered list
    const savedUsers = localStorage.getItem('intern_registered_users');
    let usersList = [];
    const defaultUsers = [
      {
        email: 'angamuthuganga0@gmail.com',
        phone: '9876543210',
        fullName: 'Ganga Angamuthu',
        password: 'password123'
      }
    ];

    if (savedUsers) {
      try {
        usersList = JSON.parse(savedUsers);
      } catch (e) {
        usersList = defaultUsers;
      }
    } else {
      usersList = defaultUsers;
      localStorage.setItem('intern_registered_users', JSON.stringify(defaultUsers));
    }

    const emailLower = email.trim().toLowerCase();
    const phoneClean = phone.trim();

    // Prepare User Obj
    const userPayload: User = {
      email: email.trim(),
      phone: phone.trim() || '9876543210',
      fullName: fullName.trim() || email.split('@')[0],
      friendsCount: 12, // Default to a demo value that can be modified via simulation console
      plan: 'free',
      applicationsCountThisMonth: 0,
      resumeAttached: false,
      resumeData: null,
      resetPasswordRequestsToday: 0,
      lastResetPasswordDate: null
    };

    if (isRegister) {
      // Register validation
      const existing = usersList.find((u: any) => u.email.toLowerCase() === emailLower || (phoneClean && u.phone === phoneClean));
      if (existing) {
        setErrorMsg(tAuth('err_already_registered'));
        return;
      }

      // Add to registered list
      const newRegUser = {
        email: emailLower,
        phone: phoneClean || '9876543210',
        fullName: fullName.trim() || email.split('@')[0],
        password: password.trim()
      };
      usersList.push(newRegUser);
      localStorage.setItem('intern_registered_users', JSON.stringify(usersList));

      userPayload.fullName = newRegUser.fullName;
      userPayload.phone = newRegUser.phone;
    } else {
      // Sign In validation
      const existingUser = usersList.find((u: any) => u.email.toLowerCase() === emailLower || u.phone === emailLower);
      if (existingUser) {
        if (existingUser.password !== password.trim()) {
          setErrorMsg(tAuth('err_incorrect_password'));
          return;
        }
        userPayload.fullName = existingUser.fullName;
        userPayload.phone = existingUser.phone;
        userPayload.email = existingUser.email;
      } else {
        // Auto register on the fly for unrecognised credentials to ensure frictionless experience
        const newRegUser = {
          email: emailLower,
          phone: phoneClean || '9876543210',
          fullName: fullName.trim() || email.split('@')[0],
          password: password.trim()
        };
        usersList.push(newRegUser);
        localStorage.setItem('intern_registered_users', JSON.stringify(usersList));
      }
    }

    // French language mode or force French OTP checkbox
    const isFrenchMode = currentLang === 'fr' || forceFrenchOtp;

    // 2. Google Chrome OTP verification Rule or French language login OTP:
    // "users logging in via Google Chrome should gain access only after OTP verification sent to their registered email"
    if (activeBrowser === 'Chrome' || isFrenchMode) {
      const otpReason = isFrenchMode 
        ? `${tAuth('otp_french_login')}${email.trim()}`
        : `${tAuth('otp_chrome_login')}${email.trim()}`;

      triggerOtpSim(otpReason, () => {
        // Log successful login
        onLogAttempt({
          email: email.trim(),
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          browser: activeBrowser,
          os: activeOS,
          deviceType,
          ipAddress: mockIp,
          status: 'success'
        });

        onLoginSuccess(userPayload);
      }, email.trim());
    } else {
      // Standard browsers bypass OTP but still log
      onLogAttempt({
        email: email.trim(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        browser: activeBrowser,
        os: activeOS,
        deviceType,
        ipAddress: mockIp,
        status: 'success'
      });

      onLoginSuccess(userPayload);
    }
  };

  const handleLanguageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as SupportedLanguage;
    if (newLang === 'fr') {
      // Switch with OTP trigger
      triggerOtpSim(`${tAuth('otp_lang_switch')}${email || 'guest@example.com'})`, () => {
        i18n.changeLanguage('fr');
      }, email || undefined);
    } else {
      i18n.changeLanguage(newLang);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 mx-auto my-8 relative overflow-hidden transition-all hover:shadow-2xl">
      {/* Visual Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600"></div>

      {/* Language Switcher on Login Page */}
      <div className="flex justify-end items-center gap-2 mb-4">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{tAuth('select_language')}</span>
        <select
          value={currentLang}
          onChange={handleLanguageSelect}
          className="bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 rounded-full border border-slate-200 outline-none cursor-pointer transition-colors"
        >
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="hi">हिन्दी</option>
          <option value="pt">Português</option>
          <option value="zh">中文</option>
          <option value="fr">Français (OTP)</option>
        </select>
      </div>

      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center font-extrabold text-white text-xl mx-auto mb-3 shadow-md shadow-blue-500/20">
          I
        </div>
        <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">
          {isRegister ? tAuth('title_signup') : tAuth('title_signin')}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {isRegister ? tAuth('sub_signup') : tAuth('sub_signin')}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-[11px] font-semibold mb-4 leading-relaxed animate-fade-in">
          ⚠️ {errorMsg}
        </div>
      )}



      <form onSubmit={handleAuth} className="space-y-4">
        {isRegister && (
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
              {tAuth('label_fullname')}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={tAuth('placeholder_name')}
              className="w-full px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
            {tAuth('label_email')}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={tAuth('placeholder_email')}
            className="w-full px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
          />
        </div>

        {isRegister && (
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
              {tAuth('label_phone')}
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={tAuth('placeholder_phone')}
              className="w-full px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
            />
          </div>
        )}

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
              {tAuth('label_password')}
            </label>
            {!isRegister && (
              <button
                type="button"
                onClick={onForgotPasswordClick}
                className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors"
              >
                {tAuth('forgot_password')}
              </button>
            )}
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
          />
        </div>

        {/* French login / Chrome login dynamic alerts */}
        <div className="space-y-1.5 pt-1">
          {getBrowserName() === 'Chrome' && (
            <p className="text-[10px] text-blue-600 font-semibold bg-blue-50/50 border border-blue-100 px-2.5 py-1.5 rounded-lg">
              ℹ️ {tAuth('otp_notice_chrome')}
            </p>
          )}

          {currentLang === 'fr' && (
            <p className="text-[10px] text-purple-600 font-semibold bg-purple-50/50 border border-purple-100 px-2.5 py-1.5 rounded-lg">
              ℹ️ {tAuth('otp_notice_french')}
            </p>
          )}

          {/* Explicit French OTP check option */}
          {!isRegister && (
            <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={forceFrenchOtp}
                onChange={(e) => setForceFrenchOtp(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
              />
              <span className="text-[11px] font-bold text-slate-500 hover:text-slate-700 transition-colors">
                {tAuth('toggle_french_otp')}
              </span>
            </label>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer mt-2"
        >
          {isRegister ? tAuth('btn_signup') : tAuth('btn_signin')}
        </button>
      </form>

      {/* Account Switch Links */}
      <div className="mt-5 pt-4 border-t border-slate-100 text-center space-y-2">
        <button
          onClick={() => setIsRegister(!isRegister)}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
        >
          {isRegister ? tAuth('link_signin') : tAuth('link_signup')}
        </button>
        <p className="text-[10px] text-slate-400 font-semibold max-w-xs mx-auto">
          {tAuth('credential_hint')}
        </p>
      </div>
    </div>
  );
}
