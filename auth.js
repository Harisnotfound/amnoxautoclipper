(() => {
  'use strict';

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
  const navUserMenu = $('navUserMenu');
  const navSignOutBtn = $('navSignOutBtn');

  let authMode = 'signin';
  let isRecoveryMode = false;
  let isSubmitting = false;
  let oneTapPrompted = false;

  function openAuthModal(mode) {
    if (!isRecoveryMode && signedInView.hidden && (mode === 'signin' || mode === 'signup')) {
      setAuthMode(mode);
      showView('signedOut');
    }

    authModal.classList.add('open');
    authModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('auth-modal-open');

    // Close mobile nav drawer if open
    const navMenuBtn = $('menu');
    const navLinks = $('navlinks');
    if (navMenuBtn && navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      navMenuBtn.setAttribute('aria-expanded', 'false');
    }

    setTimeout(() => {
      if (!signedOutView.hidden) authEmail.focus();
      else if (!forgotForm.hidden) forgotEmail.focus();
      else if (!recoveryForm.hidden) recoveryPassword.focus();
    }, 60);
  }

  function closeAuthModal() {
    authModal.classList.remove('open');
    authModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('auth-modal-open');
  }

  function closeNavUserMenu() {
    if (!navUserMenu || !navUserPill) return;
    navUserMenu.hidden = true;
    navUserPill.setAttribute('aria-expanded', 'false');
  }

  document.querySelectorAll('[data-open-auth]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal(trigger.dataset.openAuth || 'signin');
    });
  });

  if (authModalClose) authModalClose.addEventListener('click', closeAuthModal);
  if (authModalBackdrop) authModalBackdrop.addEventListener('click', closeAuthModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (authModal.classList.contains('open')) closeAuthModal();
      closeNavUserMenu();
    }
  });

  if (navUserPill && navUserMenu) {
    navUserPill.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = navUserMenu.hidden;
      navUserMenu.hidden = !willOpen;
      navUserPill.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (e) => {
      if (navUserWrap && !navUserWrap.contains(e.target)) {
        closeNavUserMenu();
      }
    });
  }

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

  function renderNavUser(user) {
    if (!navUserWrap) return;
    if (!user) {
      navUserWrap.hidden = true;
      closeNavUserMenu();
      if (navGuestActions) navGuestActions.hidden = false;
      return;
    }

    const email = user.email || '';
    const meta = user.user_metadata || {};
    const fullName = meta.full_name || meta.name || '';
    const avatarUrl = meta.avatar_url || meta.picture || '';
    const fallbackChar = (fullName || email || 'A').trim().charAt(0).toUpperCase() || 'A';

    navUserEmail.textContent = email;
    navUserFallback.textContent = fallbackChar;

    if (avatarUrl) {
      navUserAvatar.src = avatarUrl;
      navUserAvatar.alt = fullName ? `${fullName} avatar` : 'Account avatar';
      navUserAvatar.hidden = false;
      navUserFallback.hidden = true;
      navUserAvatar.onerror = () => {
        navUserAvatar.hidden = true;
        navUserFallback.hidden = false;
      };
    } else {
      navUserAvatar.removeAttribute('src');
      navUserAvatar.hidden = true;
      navUserFallback.hidden = false;
    }

    navUserWrap.hidden = false;
    if (navGuestActions) navGuestActions.hidden = true;
  }

  function renderSignedIn(user) {
    const email = user.email || '';
    const meta = user.user_metadata || {};
    const fullName = meta.full_name || meta.name || '';
    const avatarUrl = meta.avatar_url || meta.picture || '';

    authUserEmail.textContent = email;
    if (fullName) {
      authUserName.textContent = fullName;
      authUserName.hidden = false;
    } else {
      authUserName.textContent = '';
      authUserName.hidden = true;
    }

    const fallbackChar = (fullName || email || 'A').trim().charAt(0).toUpperCase() || 'A';
    authAvatarFallback.textContent = fallbackChar;

    if (avatarUrl) {
      authAvatar.src = avatarUrl;
      authAvatar.alt = fullName ? `${fullName} avatar` : 'Account avatar';
      authAvatar.hidden = false;
      authAvatarFallback.hidden = true;
      authAvatar.onerror = () => {
        authAvatar.hidden = true;
        authAvatarFallback.hidden = false;
      };
    } else {
      authAvatar.removeAttribute('src');
      authAvatar.hidden = true;
      authAvatarFallback.hidden = false;
    }

    showView('signedIn');
  }

  function syncSessionUI(session) {
    if (isRecoveryMode) {
      renderNavUser(null);
      showView('recovery');
      return;
    }
    if (session && session.user) {
      renderNavUser(session.user);
      renderSignedIn(session.user);
    } else {
      renderNavUser(null);
      showView('signedOut');
    }
  }

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    showMessage('Authentication service could not load. Please refresh the page and try again.', 'error');
    return;
  }

  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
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
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + '/'
          }
        });

        if (error) {
          showMessage(error.message || 'Could not create your account.');
          return;
        }

        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          showMessage('An account with this email may already exist. Try signing in or resetting your password.', 'error');
          return;
        }

        if (data?.session) {
          showMessage('Account created! You are now signed in.', 'success');
          authForm.reset();
          updateSignUpValidation();
        } else {
          showMessage(
            'Account created! Please check your inbox (and spam folder) for a confirmation email from support@amnoxautoclipper.com.',
            'success'
          );
          authForm.reset();
          updateSignUpValidation();
        }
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
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        showMessage(error.message || 'Invalid email or password.');
        return;
      }
      authForm.reset();
      showMessage('');
      closeAuthModal();
    } catch (err) {
      showMessage('Network error while signing in. Please try again.');
    } finally {
      isSubmitting = false;
      setButtonLoading(authSubmitBtn, false, 'Signing in…', 'Sign In');
    }
  });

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
        'Password reset link sent! Check your inbox (and spam folder) for an email from support@amnoxautoclipper.com.',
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
        renderNavUser(data.user);
        renderSignedIn(data.user);
      }
    } catch (err) {
      showMessage('Network error while updating password. Please try again.');
    } finally {
      setButtonLoading(recoverySubmitBtn, false, 'Updating password…', 'Update Password');
    }
  });

  async function handleGoogleOneTap(response) {
    if (!response || !response.credential) return;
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
    if (oneTapPrompted || isRecoveryMode) return;

    const tryPrompt = (attemptsLeft) => {
      if (oneTapPrompted || isRecoveryMode) return;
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
    closeNavUserMenu();
    setButtonLoading(signOutBtn, true, 'Signing out…', 'Sign Out');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showMessage(error.message || 'Could not sign out.');
        return;
      }
      if (window.google?.accounts?.id?.disableAutoSelect) {
        window.google.accounts.id.disableAutoSelect();
      }
      isRecoveryMode = false;
      renderNavUser(null);
      showMessage('You have been signed out.', 'success');
      showView('signedOut');
    } catch (err) {
      showMessage('Network error while signing out. Please try again.');
    } finally {
      setButtonLoading(signOutBtn, false, 'Signing out…', 'Sign Out');
    }
  }

  signOutBtn.addEventListener('click', handleSignOut);
  if (navSignOutBtn) navSignOutBtn.addEventListener('click', handleSignOut);

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      isRecoveryMode = true;
      showMessage('Set a new password below to complete your recovery.', 'success');
      showView('recovery');
      openAuthModal();
      return;
    }

    if (event === 'SIGNED_OUT') {
      isRecoveryMode = false;
    }

    syncSessionUI(session);
  });

  supabase.auth.getSession().then(({ data, error }) => {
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
