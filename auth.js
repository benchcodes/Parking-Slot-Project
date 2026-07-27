(() => {
  const ACCOUNT_KEY = 'parkingbm.userAccount';
  const SESSION_KEY = 'parkingbm.userSession';
  const LOGIN_PAGE = 'login.html';
  const DASHBOARD_PAGE = 'dashboard.html';
  const PUBLIC_PAGES = new Set(['login.html', 'admin-login.html']);

  function getPageName() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || 'index.html';
  }

  function safeParse(value) {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  function getStoredAccount() {
    return safeParse(localStorage.getItem(ACCOUNT_KEY));
  }

  function getSession() {
    return safeParse(localStorage.getItem(SESSION_KEY));
  }

  function setSession(account) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: account.email }));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getRedirectTarget() {
    return DASHBOARD_PAGE;
  }

  function showMessage(message) {
    const messageBox = document.getElementById('authMessage');
    if (!messageBox) {
      return;
    }

    messageBox.textContent = message;
    messageBox.hidden = false;
  }

  function hideMessage() {
    const messageBox = document.getElementById('authMessage');
    if (!messageBox) {
      return;
    }

    messageBox.hidden = true;
    messageBox.textContent = '';
  }

  function handleAuthSubmit(event) {
    event.preventDefault();
    hideMessage();

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
    const password = passwordInput ? passwordInput.value : '';

    if (!email || !password) {
      showMessage('Enter your email and password to continue.');
      return;
    }

    const storedAccount = getStoredAccount();

    if (!storedAccount) {
      const newAccount = { email, password };
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(newAccount));
      setSession(newAccount);
      window.location.href = getRedirectTarget();
      return;
    }

    if (storedAccount.email !== email || storedAccount.password !== password) {
      showMessage('Invalid email or password.');
      return;
    }

    setSession(storedAccount);
    window.location.href = getRedirectTarget();
  }

  function insertLogoutButton() {
    if (document.getElementById('logoutButton')) {
      return;
    }

    const button = document.createElement('button');
    button.id = 'logoutButton';
    button.type = 'button';
    button.textContent = 'Logout';
    button.setAttribute(
      'style',
      'position:fixed;right:1.25rem;bottom:1.25rem;z-index:2000;padding:0.8rem 1.1rem;border:0;border-radius:999px;background:linear-gradient(135deg,#2563eb,#0ea5e9);color:#fff;font:600 0.95rem Montserrat, sans-serif;box-shadow:0 10px 24px rgba(14,165,233,0.28);cursor:pointer;'
    );
    button.addEventListener('click', () => {
      clearSession();
      window.location.href = LOGIN_PAGE;
    });

    document.body.appendChild(button);
  }

  function enforceAuth() {
    const pageName = getPageName();

    if (pageName === LOGIN_PAGE) {
      const session = getSession();
      if (session) {
        window.location.href = getRedirectTarget();
        return;
      }

      const form = document.getElementById('authForm');
      if (form) {
        form.addEventListener('submit', handleAuthSubmit);
      }

      const passwordInput = document.getElementById('password');
      if (passwordInput) {
        passwordInput.addEventListener('input', hideMessage);
      }

      return;
    }

    if (PUBLIC_PAGES.has(pageName)) {
      return;
    }

    if (!getSession()) {
      window.location.href = LOGIN_PAGE;
      return;
    }

    if (pageName !== DASHBOARD_PAGE) {
      insertLogoutButton();
    }
  }

  window.ParkHubAuth = {
    getSession,
    clearSession,
    logout() {
      clearSession();
      window.location.href = LOGIN_PAGE;
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enforceAuth);
  } else {
    enforceAuth();
  }
})();