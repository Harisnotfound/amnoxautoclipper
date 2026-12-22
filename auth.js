/* ============================================================
   Amnox Auto Clipper — Supabase Auth, 6-Digit Email OTP,
   Google One Tap Direct Sign-In, & SaaS Profile Drawer

   Supabase Custom SMTP & OTP Setup Notes:
   - SMTP Host: smtp.resend.com | Port: 465 (SSL)
   - Sender Email: verify@amnoxautoclipper.com | Username: resend
   - Auth -> Email Templates -> "Confirm signup":
     Include {{ .Token }} in the template body so users receive
     a 6-digit verification code for in-modal verifyOtp().
   ============================================================ */
(() => {
  'use strict';

  if (window.__amnoxAuthInitialized) return;
  window.__amnoxAuthInitialized = true;

  const SUPABASE_URL = 'https://nleoikunnzvlhkfxsnff.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_ugQi89tXPf2NRxonoOAPEA_6ArwY9K9';
  const GOOGLE_CLIENT_ID = '315103655527-hspelvk496hte7vllt9fbhgbdct2kuij.apps.googleusercontent.com';

  const $ = (id) => document.getElementById(id);

  const authModal = $('authModal');
  const authModalClose = $('authModalClose');
  const authModalBackdrop = $('authModalBackdrop');
  const authSlot = $('auth-slot');
  const messageEl = $('authMessage');
  const signedOutView = $('authSignedOut');
  const otpForm = $('authOtpForm');
  const forgotForm = $('authForgotForm');
  const recoveryForm = $('authRecoveryForm');
  const signedInView = $('authSignedIn');

  if (!authModal || !authSlot || !signedOutView || !signedInView) return;

  const tabSignIn = $('tabSignIn');
  const tabSignUp = $('tabSignUp');
  const authForm = $('authForm');
  const authEmail = $('authEmail');
  const authPassword = $('authPassword');
  const authConfirmField = $('authConfirmField');
  const authConfirmPassword = $('authConfirmPassword');
  const authConfirmError = $('authConfirmError');
  const authPasswordChecklist = $('authPasswordChecklist');
  const authSubmitBtn = $('authSubmitBtn');
  const forgotPasswordBtn = $('forgotPasswordBtn');
  const googleAuthBtn = $('googleAuthBtn');

  const authOtpEmailDisplay = $('authOtpEmailDisplay');
  const authOtpInput = $('authOtpInput');
  const authOtpSubmitBtn = $('authOtpSubmitBtn');
  const authOtpResendBtn = $('authOtpResendBtn');
  const authOtpBackBtn = $('authOtpBackBtn');

  const forgotEmail = $('forgotEmail');
  const forgotSubmitBtn = $('forgotSubmitBtn');
  const forgotBackBtn = $('forgotBackBtn');

  const recoveryPassword = $('recoveryPassword');
  const recoveryPasswordConfirm = $('recoveryPasswordConfirm');
  const recoverySubmitBtn = $('recoverySubmitBtn');

  const authAvatar = $('authAvatar');
  const authAvatarFallback = $('authAvatarFallback');
  const authUserName = $('authUserName');
  const authUserEmail = $('authUserEmail');
  const signOutBtn = $('signOutBtn');

  const navGuestActions = $('navGuestActions');
  const navUserWrap = $('navUserWrap');
  const navUserPill = $('navUserPill');
  const navUserAvatar = $('navUserAvatar');
  const navUserFallback = $('navUserFallback');
  const navUserEmail = $('navUserEmail');

  // Profile Drawer elements
  const profileDrawer = $('profileDrawer');
  const profileDrawerBackdrop = $('profileDrawerBackdrop');
  const profileDrawerClose = $('profileDrawerClose');
  const profileMessage = $('profileMessage');
  const drawerAvatar = $('drawerAvatar');
  const drawerAvatarFallback = $('drawerAvatarFallback');
  const drawerHeroName = $('drawerHeroName');
  const drawerHeroEmail = $('drawerHeroEmail');
  const drawerVerifyBadge = $('drawerVerifyBadge');
  const drawerProviderBadge = $('drawerProviderBadge');
  const profileNameForm = $('profileNameForm');
  const profileDisplayName = $('profileDisplayName');
  const profileSaveNameBtn = $('profileSaveNameBtn');
  const profileFramingCtl = $('profileFramingCtl');
  const profileCaptionCtl = $('profileCaptionCtl');
  const profileResetPasswordBtn = $('profileResetPasswordBtn');
  const profileViewPricingLink = $('profileViewPricingLink');
  const drawerSignOutBtn = $('drawerSignOutBtn');

  let authMode = 'signin';
  let isRecoveryMode = false;
  let isSubmitting = false;
  let oneTapPrompted = false;
  let initialSessionResolved = false;
  let currentUser = null;
  let pendingOtpEmail = '';
  let resendTimer = null;
  let resendSecondsLeft = 0;

  function getUserDisplayName(user) {
    if (!user) return '';
    const meta = user.user_metadata || {};
    return (meta.full_name || meta.name || user.email || '').trim();
  }

  function getUserAvatarUrl(user) {
    if (!user) return '';
    const meta = user.user_metadata || {};
    return meta.avatar_url || meta.picture || '';
  }

  function openAuthModal(mode) {
    if (!isRecoveryMode && signedInView.hidden && (mode === 'signin' || mode === 'signup')) {
      setAuthMode(mode);
      showView('signedOut');
    }

    authModal.classList.add('open');
    authModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('auth-modal-open');

    const navMenuBtn = $('menu');
    const navLinks = $('navlinks');
    if (navMenuBtn && navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      navMenuBtn.setAttribute('aria-expanded', 'false');
    }

    setTimeout(() => {
      if (!signedOutView.hidden) authEmail.focus();
      else if (otpForm && !otpForm.hidden) authOtpInput.focus();
      else if (!forgotForm.hidden) forgotEmail.focus();
      else if (!recoveryForm.hidden) recoveryPassword.focus();
    }, 60);
  }

  function closeAuthModal() {
    authModal.classList.remove('open');
    authModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('auth-modal-open');
  }

  function openProfileDrawer() {
    if (!profileDrawer || !currentUser) return;
    showProfileMessage('');
    profileDrawer.classList.add('open');
    profileDrawer.setAttribute('aria-hidden', 'false');
    if (navUserPill) navUserPill.setAttribute('aria-expanded', 'true');
    document.body.classList.add('auth-modal-open');
  }

  function closeProfileDrawer() {
    if (!profileDrawer) return;
    profileDrawer.classList.remove('open');
    profileDrawer.setAttribute('aria-hidden', 'true');
    if (navUserPill) navUserPill.setAttribute('aria-expanded', 'false');
    if (!authModal.classList.contains('open')) {
      document.body.classList.remove('auth-modal-open');
    }
  }

  document.querySelectorAll('[data-open-auth]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal(trigger.dataset.openAuth || 'signin');
    });
  });

  if (authModalClose) authModalClose.addEventListener('click', closeAuthModal);
  if (authModalBackdrop) authModalBackdrop.addEventListener('click', closeAuthModal);

  if (navUserPill) {
    navUserPill.addEventListener('click', () => {
      if (profileDrawer && profileDrawer.classList.contains('open')) {
        closeProfileDrawer();
      } else {
        openProfileDrawer();
      }
    });
  }
  if (profileDrawerClose) profileDrawerClose.addEventListener('click', closeProfileDrawer);
  if (profileDrawerBackdrop) profileDrawerBackdrop.addEventListener('click', closeProfileDrawer);
  if (profileViewPricingLink) {
    profileViewPricingLink.addEventListener('click', () => closeProfileDrawer());
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (authModal.classList.contains('open')) closeAuthModal();
      if (profileDrawer && profileDrawer.classList.contains('open')) closeProfileDrawer();
    }
  });

  // Show / Hide password eye-icon toggles
  document.querySelectorAll('.auth-eye-btn[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.target);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      const eyeOpen = btn.querySelector('.eye-open');
      const eyeClosed = btn.querySelector('.eye-closed');
      if (eyeOpen) eyeOpen.hidden = !showing;
      if (eyeClosed) eyeClosed.hidden = showing;
    });
  });

  function showMessage(text, type = 'error') {
    if (!messageEl) return;
    if (!text) {
      messageEl.textContent = '';
      messageEl.className = 'auth-msg';
      messageEl.hidden = true;
      return;
    }
    messageEl.textContent = text;
    messageEl.className = `auth-msg ${type === 'success' ? 'is-success' : 'is-error'}`;
    messageEl.hidden = false;
  }

  function showProfileMessage(text, type = 'error') {
    if (!profileMessage) return;
    if (!text) {
      profileMessage.textContent = '';
      profileMessage.className = 'auth-msg';
      profileMessage.hidden = true;
      return;
    }
    profileMessage.textContent = text;
    profileMessage.className = `auth-msg ${type === 'success' ? 'is-success' : 'is-error'}`;
    profileMessage.hidden = false;
  }

  function setButtonLoading(btn, isLoading, loadingText, defaultText) {
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('is-loading', isLoading);
    const label = btn.querySelector('b');
    if (label) {
      label.textContent = isLoading ? loadingText : defaultText;
    }
  }

  function showView(view) {
    signedOutView.hidden = view !== 'signedOut';
    if (otpForm) otpForm.hidden = view !== 'otp';
    forgotForm.hidden = view !== 'forgot';
    recoveryForm.hidden = view !== 'recovery';
    signedInView.hidden = view !== 'signedIn';
  }

  function getPasswordChecks(password) {
    return {
      minLen: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password)
    };
  }

  function validatePassword(password) {
    const c = getPasswordChecks(password);
    if (!c.minLen) return 'Password must be at least 8 characters long.';
    if (!c.upper) return 'Password must include at least one uppercase letter.';
    if (!c.lower) return 'Password must include at least one lowercase letter.';
    if (!c.number) return 'Password must include at least one number.';
    if (!c.symbol) return 'Password must include at least one symbol.';
    return '';
  }

  function updateSignUpValidation() {
    if (authMode !== 'signup') {
      if (!isSubmitting) authSubmitBtn.disabled = false;
      return;
    }

    const emailVal = authEmail.value.trim();
    const pw = authPassword.value;
    const confirmPw = authConfirmPassword.value;
    const checks = getPasswordChecks(pw);
    const allChecksMet = Object.values(checks).every(Boolean);

    if (authPasswordChecklist) {
      authPasswordChecklist.querySelectorAll('li[data-rule]').forEach((item) => {
        const rule = item.dataset.rule;
        item.classList.toggle('is-met', Boolean(checks[rule]));
      });
    }

    const mismatch = confirmPw.length > 0 && confirmPw !== pw;
    if (authConfirmError) {
      authConfirmError.hidden = !mismatch;
    }
    authConfirmPassword.classList.toggle('is-invalid', mismatch);

    const canSubmit = Boolean(emailVal) && allChecksMet && confirmPw.length > 0 && confirmPw === pw;
    if (!isSubmitting) {
      authSubmitBtn.disabled = !canSubmit;
    }
  }

  function setAuthMode(mode) {
    authMode = mode === 'signup' ? 'signup' : 'signin';
    const isSignUp = authMode === 'signup';

    tabSignIn.classList.toggle('on', !isSignUp);
    tabSignIn.setAttribute('aria-selected', String(!isSignUp));
    tabSignUp.classList.toggle('on', isSignUp);
    tabSignUp.setAttribute('aria-selected', String(isSignUp));

    authPassword.setAttribute('autocomplete', isSignUp ? 'new-password' : 'current-password');
    authConfirmField.hidden = !isSignUp;
    authConfirmPassword.required = isSignUp;
    authPasswordChecklist.hidden = !isSignUp;
    forgotPasswordBtn.hidden = isSignUp;
    authSubmitBtn.querySelector('b').textContent = isSignUp ? 'Create Account' : 'Sign In';

    if (!isSignUp) {
      authConfirmPassword.value = '';
      if (authConfirmError) authConfirmError.hidden = true;
      authConfirmPassword.classList.remove('is-invalid');
    }

    showMessage('');
    updateSignUpValidation();
  }

  function startResendCooldown(seconds = 60) {
    if (!authOtpResendBtn) return;
    if (resendTimer) clearInterval(resendTimer);
    resendSecondsLeft = seconds;
    const render = () => {
      if (resendSecondsLeft <= 0) {
        clearInterval(resendTimer);
        resendTimer = null;
        authOtpResendBtn.disabled = false;
        authOtpResendBtn.textContent = 'Resend code';
      } else {
        authOtpResendBtn.disabled = true;
        authOtpResendBtn.textContent = `Resend code (${resendSecondsLeft}s)`;
        resendSecondsLeft -= 1;
      }
    };
    render();
    resendTimer = setInterval(render, 1000);
  }

  function applyAvatar(imgEl, fallbackEl, avatarUrl, displayName, email) {
    const fallbackChar = (displayName || email || 'A').trim().charAt(0).toUpperCase() || 'A';
    if (fallbackEl) fallbackEl.textContent = fallbackChar;
    if (imgEl && avatarUrl) {
      imgEl.src = avatarUrl;
      imgEl.alt = displayName ? `${displayName} avatar` : 'Account avatar';
      imgEl.hidden = false;
      if (fallbackEl) fallbackEl.hidden = true;
      imgEl.onerror = () => {
        imgEl.hidden = true;
        if (fallbackEl) fallbackEl.hidden = false;
      };
    } else if (imgEl) {
      imgEl.removeAttribute('src');
      imgEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
    }
  }

  function loadUserPrefs(user) {
    const defaults = { framing: '9:16', caption: 'clean' };
    if (!user) return defaults;
    const meta = user.user_metadata || {};
    let stored = {};
    try {
      const raw = window.localStorage.getItem(`amnox_prefs_${user.id}`);
      if (raw) stored = JSON.parse(raw);
    } catch (e) {}
    return {
      framing: stored.framing || meta.default_framing || defaults.framing,
      caption: stored.caption || meta.default_caption || defaults.caption
    };
  }

  function saveUserPrefs(user, patch) {
    if (!user) return;
    const next = Object.assign(loadUserPrefs(user), patch);
    try {
      window.localStorage.setItem(`amnox_prefs_${user.id}`, JSON.stringify(next));
    } catch (e) {}
    supabase.auth.updateUser({
      data: { default_framing: next.framing, default_caption: next.caption }
    }).catch(() => {});
  }

  function renderNavUser(user) {
    if (!navUserWrap) return;
    if (!user) {
      navUserWrap.hidden = true;
      closeProfileDrawer();
      if (navGuestActions) navGuestActions.hidden = false;
      return;
    }

    const displayName = getUserDisplayName(user);
    const avatarUrl = getUserAvatarUrl(user);

    navUserEmail.textContent = displayName;
    applyAvatar(navUserAvatar, navUserFallback, avatarUrl, displayName, user.email);

    navUserWrap.hidden = false;
    if (navGuestActions) navGuestActions.hidden = true;
  }

  function renderProfileDrawer(user) {
    if (!profileDrawer || !user) return;
    const email = user.email || '';
    const displayName = getUserDisplayName(user);
    const avatarUrl = getUserAvatarUrl(user);
    const isGoogle = user.app_metadata?.provider === 'google' ||
      (Array.isArray(user.identities) && user.identities.some((id) => id.provider === 'google'));
    const isVerified = Boolean(user.email_confirmed_at || user.confirmed_at || isGoogle);

    applyAvatar(drawerAvatar, drawerAvatarFallback, avatarUrl, displayName, email);
    if (drawerHeroName) drawerHeroName.textContent = displayName;
    if (drawerHeroEmail) drawerHeroEmail.textContent = email;
    if (profileDisplayName) {
      const meta = user.user_metadata || {};
      profileDisplayName.value = meta.full_name || meta.name || '';
    }
    if (drawerVerifyBadge) {
      drawerVerifyBadge.textContent = isVerified ? 'Verified' : 'Pending verification';
      drawerVerifyBadge.classList.toggle('is-verified', isVerified);
    }
    if (drawerProviderBadge) {
      drawerProviderBadge.textContent = isGoogle ? 'Google Connected' : 'Email & Password';
    }

    const prefs = loadUserPrefs(user);
    if (profileFramingCtl) {
      profileFramingCtl.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('on', b.dataset.framing === prefs.framing);
      });
    }
    if (profileCaptionCtl) {
      profileCaptionCtl.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('on', b.dataset.caption === prefs.caption);
      });
    }
  }

  function renderSignedIn(user) {
    const email = user.email || '';
    const meta = user.user_metadata || {};
    const fullName = meta.full_name || meta.name || '';
    const avatarUrl = getUserAvatarUrl(user);

    authUserEmail.textContent = email;
    if (fullName) {
      authUserName.textContent = fullName;
      authUserName.hidden = false;
    } else {
      authUserName.textContent = '';
      authUserName.hidden = true;
    }

    applyAvatar(authAvatar, authAvatarFallback, avatarUrl, fullName, email);
    showView('signedIn');
  }

  function syncSessionUI(session) {
    currentUser = session && session.user ? session.user : null;

    if (isRecoveryMode) {
      renderNavUser(null);
      showView('recovery');
      return;
    }

    if (currentUser) {
      renderNavUser(currentUser);
      renderProfileDrawer(currentUser);
      renderSignedIn(currentUser);
    } else {
      renderNavUser(null);
      showView('signedOut');
    }
  }

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    showMessage('Authentication service could not load. Please refresh the page and try again.', 'error');
    return;
  }

  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage
    }
  });
  window.amnoxSupabase = supabase;

  if (window.location.hash.includes('type=recovery') || window.location.search.includes('type=recovery')) {
    isRecoveryMode = true;
    showView('recovery');
    openAuthModal();
  }

  tabSignIn.addEventListener('click', () => setAuthMode('signin'));
  tabSignUp.addEventListener('click', () => setAuthMode('signup'));

  [authEmail, authPassword, authConfirmPassword].forEach((input) => {
    input.addEventListener('input', updateSignUpValidation);
  });

  forgotPasswordBtn.addEventListener('click', () => {
    showMessage('');
    if (authEmail.value.trim()) {
      forgotEmail.value = authEmail.value.trim();
    }
    showView('forgot');
    forgotEmail.focus();
  });

  forgotBackBtn.addEventListener('click', () => {
    showMessage('');
    showView('signedOut');
    authEmail.focus();
  });

  if (authOtpBackBtn) {
    authOtpBackBtn.addEventListener('click', () => {
      showMessage('');
      setAuthMode('signup');
      showView('signedOut');
      authEmail.focus();
    });
  }

  if (authOtpInput) {
    authOtpInput.addEventListener('input', () => {
      authOtpInput.value = authOtpInput.value.replace(/\D/g, '').slice(0, 6);
    });
  }

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('');

    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Please enter a valid email address.');
      authEmail.focus();
      return;
    }

    if (!password) {
      showMessage('Please enter your password.');
      authPassword.focus();
      return;
    }

    if (authMode === 'signup') {
      const pwError = validatePassword(password);
      if (pwError) {
        showMessage(pwError);
        authPassword.focus();
        return;
      }

      if (authConfirmPassword.value !== password) {
        if (authConfirmError) authConfirmError.hidden = false;
        showMessage('Passwords do not match.');
        authConfirmPassword.focus();
        return;
      }

      isSubmitting = true;
      setButtonLoading(authSubmitBtn, true, 'Creating account…', 'Create Account');
      try {
        const { data, error } = await supabase.auth.signUp({ email, password });

        if (error) {
          showMessage(error.message || 'Could not create your account.');
          return;
        }

        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          showMessage('An account with this email may already exist. Try signing in or resetting your password.', 'error');
          return;
        }

        if (data?.session) {
          authForm.reset();
          updateSignUpValidation();
          syncSessionUI(data.session);
          closeAuthModal();
          return;
        }

        pendingOtpEmail = email;
        if (authOtpEmailDisplay) authOtpEmailDisplay.textContent = email;
        if (authOtpInput) authOtpInput.value = '';
        authForm.reset();
        updateSignUpValidation();
        showView('otp');
        startResendCooldown(60);
        showMessage(
          `We sent a 6-digit verification code from verify@amnoxautoclipper.com to ${email}.`,
          'success'
        );
        if (authOtpInput) authOtpInput.focus();
      } catch (err) {
        showMessage('Network error while creating your account. Please try again.');
      } finally {
        isSubmitting = false;
        setButtonLoading(authSubmitBtn, false, 'Creating account…', 'Create Account');
        updateSignUpValidation();
      }
      return;
    }

    isSubmitting = true;
    setButtonLoading(authSubmitBtn, true, 'Signing in…', 'Sign In');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        showMessage(error.message || 'Invalid email or password.');
        return;
      }
      authForm.reset();
      showMessage('');
      if (data?.session) syncSessionUI(data.session);
      closeAuthModal();
    } catch (err) {
      showMessage('Network error while signing in. Please try again.');
    } finally {
      isSubmitting = false;
      setButtonLoading(authSubmitBtn, false, 'Signing in…', 'Sign In');
    }
  });

  if (otpForm) {
    otpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showMessage('');

      const token = (authOtpInput?.value || '').trim();
      if (!/^\d{6}$/.test(token)) {
        showMessage('Please enter the 6-digit code from your email.');
        authOtpInput?.focus();
        return;
      }

      if (!pendingOtpEmail) {
        showMessage('Session expired. Please sign up again.', 'error');
        showView('signedOut');
        return;
      }

      setButtonLoading(authOtpSubmitBtn, true, 'Verifying code…', 'Verify & Create Account');
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: pendingOtpEmail,
          token,
          type: 'signup'
        });

        if (error) {
          showMessage(error.message || 'Invalid or expired verification code.');
          return;
        }

        pendingOtpEmail = '';
        if (resendTimer) {
          clearInterval(resendTimer);
          resendTimer = null;
        }
        otpForm.reset();
        showMessage('');
        if (data?.session) {
          syncSessionUI(data.session);
        }
        closeAuthModal();
      } catch (err) {
        showMessage('Network error while verifying code. Please try again.');
      } finally {
        setButtonLoading(authOtpSubmitBtn, false, 'Verifying code…', 'Verify & Create Account');
      }
    });
  }

  if (authOtpResendBtn) {
    authOtpResendBtn.addEventListener('click', async () => {
      if (!pendingOtpEmail || resendSecondsLeft > 0) return;
      showMessage('');
      authOtpResendBtn.disabled = true;
      try {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: pendingOtpEmail
        });
        if (error) {
          authOtpResendBtn.disabled = false;
          showMessage(error.message || 'Could not resend verification code.');
          return;
        }
        startResendCooldown(60);
        showMessage(`A new 6-digit code was sent to ${pendingOtpEmail}.`, 'success');
      } catch (err) {
        authOtpResendBtn.disabled = false;
        showMessage('Network error while resending code. Please try again.');
      }
    });
  }

  googleAuthBtn.addEventListener('click', async () => {
    showMessage('');
    setButtonLoading(googleAuthBtn, true, 'Redirecting to Google…', 'Continue with Google');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/'
        }
      });
      if (error) {
        showMessage(error.message || 'Could not start Google sign-in.');
        setButtonLoading(googleAuthBtn, false, 'Redirecting to Google…', 'Continue with Google');
      }
    } catch (err) {
      showMessage('Network error while connecting to Google. Please try again.');
      setButtonLoading(googleAuthBtn, false, 'Redirecting to Google…', 'Continue with Google');
    }
  });

  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('');

    const email = forgotEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Please enter a valid email address.');
      forgotEmail.focus();
      return;
    }

    setButtonLoading(forgotSubmitBtn, true, 'Sending reset link…', 'Send Reset Link');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/'
      });
      if (error) {
        showMessage(error.message || 'Could not send reset email.');
        return;
      }
      showMessage(
        'Password reset link sent! Check your inbox (and spam folder) for an email from verify@amnoxautoclipper.com.',
        'success'
      );
    } catch (err) {
      showMessage('Network error while sending reset link. Please try again.');
    } finally {
      setButtonLoading(forgotSubmitBtn, false, 'Sending reset link…', 'Send Reset Link');
    }
  });

  recoveryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('');

    const newPassword = recoveryPassword.value;
    const confirmPassword = recoveryPasswordConfirm.value;

    const pwError = validatePassword(newPassword);
    if (pwError) {
      showMessage(pwError);
      recoveryPassword.focus();
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage('Passwords do not match.');
      recoveryPasswordConfirm.focus();
      return;
    }

    setButtonLoading(recoverySubmitBtn, true, 'Updating password…', 'Update Password');
    try {
      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        showMessage(error.message || 'Could not update password.');
        return;
      }
      isRecoveryMode = false;
      recoveryForm.reset();
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      showMessage('Password updated! You are now signed in.', 'success');
      if (data?.user) {
        currentUser = data.user;
        renderNavUser(data.user);
        renderProfileDrawer(data.user);
        renderSignedIn(data.user);
      }
    } catch (err) {
      showMessage('Network error while updating password. Please try again.');
    } finally {
      setButtonLoading(recoverySubmitBtn, false, 'Updating password…', 'Update Password');
    }
  });

  // Profile Drawer interactions
  if (profileNameForm) {
    profileNameForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      showProfileMessage('');
      const nextName = (profileDisplayName?.value || '').trim();
      if (!nextName) {
        showProfileMessage('Please enter a display name.');
        profileDisplayName?.focus();
        return;
      }

      setButtonLoading(profileSaveNameBtn, true, 'Saving…', 'Save');
      try {
        const { data, error } = await supabase.auth.updateUser({
          data: { full_name: nextName }
        });
        if (error) {
          showProfileMessage(error.message || 'Could not update display name.');
          return;
        }
        // Optional profiles table sync (fails silently if table/RLS is absent)
        try {
          await supabase.from('profiles').upsert({
            id: currentUser.id,
            full_name: nextName,
            updated_at: new Date().toISOString()
          });
        } catch (profileErr) {}

        if (data?.user) {
          currentUser = data.user;
          renderNavUser(currentUser);
          renderProfileDrawer(currentUser);
          renderSignedIn(currentUser);
        }
        showProfileMessage('Display name updated.', 'success');
      } catch (err) {
        showProfileMessage('Network error while saving display name.');
      } finally {
        setButtonLoading(profileSaveNameBtn, false, 'Saving…', 'Save');
      }
    });
  }

  if (profileFramingCtl) {
    profileFramingCtl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-framing]');
      if (!btn || !currentUser) return;
      profileFramingCtl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn));
      saveUserPrefs(currentUser, { framing: btn.dataset.framing });
      showProfileMessage(`Default framing set to ${btn.dataset.framing}.`, 'success');
    });
  }

  if (profileCaptionCtl) {
    profileCaptionCtl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-caption]');
      if (!btn || !currentUser) return;
      profileCaptionCtl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn));
      saveUserPrefs(currentUser, { caption: btn.dataset.caption });
      showProfileMessage(`Default caption preset set to ${btn.textContent}.`, 'success');
    });
  }

  if (profileResetPasswordBtn) {
    profileResetPasswordBtn.addEventListener('click', async () => {
      if (!currentUser?.email) return;
      showProfileMessage('');
      setButtonLoading(profileResetPasswordBtn, true, 'Sending reset email…', 'Send Password Reset Email');
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(currentUser.email, {
          redirectTo: window.location.origin + '/'
        });
        if (error) {
          showProfileMessage(error.message || 'Could not send password reset email.');
          return;
        }
        showProfileMessage(`Password reset email sent to ${currentUser.email}.`, 'success');
      } catch (err) {
        showProfileMessage('Network error while sending reset email.');
      } finally {
        setButtonLoading(profileResetPasswordBtn, false, 'Sending reset email…', 'Send Password Reset Email');
      }
    });
  }

  async function handleGoogleOneTap(response) {
    if (!response || !response.credential) return;
    if (authModal.classList.contains('open')) {
      showMessage('Signing in with Google…', 'success');
    }
    try {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: response.credential
      });
      if (error) {
        showMessage(error.message || 'Google One Tap sign-in failed.', 'error');
        openAuthModal('signin');
        return;
      }
      if (data?.session) {
        syncSessionUI(data.session);
        if (authModal.classList.contains('open')) {
          closeAuthModal();
        }
      }
    } catch (err) {
      showMessage('Network error during Google One Tap sign-in. Please try again.', 'error');
      openAuthModal('signin');
    }
  }

  window.handleGoogleOneTap = handleGoogleOneTap;

  function initGoogleOneTap() {
    if (oneTapPrompted || isRecoveryMode || currentUser) return;

    const tryPrompt = (attemptsLeft) => {
      if (oneTapPrompted || isRecoveryMode || currentUser) return;
      if (window.google && window.google.accounts && window.google.accounts.id) {
        oneTapPrompted = true;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleOneTap
        });
        window.google.accounts.id.prompt();
        return;
      }
      if (attemptsLeft > 0) {
        setTimeout(() => tryPrompt(attemptsLeft - 1), 150);
      }
    };

    tryPrompt(40);
  }

  async function handleSignOut() {
    showMessage('');
    showProfileMessage('');
    setButtonLoading(signOutBtn, true, 'Signing out…', 'Sign Out');
    setButtonLoading(drawerSignOutBtn, true, 'Signing out…', 'Sign Out');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showMessage(error.message || 'Could not sign out.');
        showProfileMessage(error.message || 'Could not sign out.');
        return;
      }
      if (window.google?.accounts?.id?.disableAutoSelect) {
        window.google.accounts.id.disableAutoSelect();
      }
      isRecoveryMode = false;
      currentUser = null;
      closeProfileDrawer();
      renderNavUser(null);
      showMessage('You have been signed out.', 'success');
      showView('signedOut');
    } catch (err) {
      showMessage('Network error while signing out. Please try again.');
      showProfileMessage('Network error while signing out. Please try again.');
    } finally {
      setButtonLoading(signOutBtn, false, 'Signing out…', 'Sign Out');
      setButtonLoading(drawerSignOutBtn, false, 'Signing out…', 'Sign Out');
    }
  }

  signOutBtn.addEventListener('click', handleSignOut);
  if (drawerSignOutBtn) drawerSignOutBtn.addEventListener('click', handleSignOut);

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      isRecoveryMode = true;
      showMessage('Set a new password below to complete your recovery.', 'success');
      showView('recovery');
      openAuthModal();
      return;
    }

    // Guard: ignore transient INITIAL_SESSION or null events before getSession() resolves
    if (event === 'INITIAL_SESSION' || (!initialSessionResolved && !session)) {
      return;
    }

    if (event === 'SIGNED_OUT') {
      isRecoveryMode = false;
      syncSessionUI(null);
      return;
    }

    if (session && session.user) {
      syncSessionUI(session);
    }
  });

  supabase.auth.getSession().then(({ data, error }) => {
    initialSessionResolved = true;
    if (error) {
      showMessage(error.message || 'Could not check your session.');
      syncSessionUI(null);
      return;
    }
    const session = data?.session || null;
    syncSessionUI(session);
    if (!session) {
      initGoogleOneTap();
    }
  });
})();
