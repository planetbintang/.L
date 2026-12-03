(() => {
  'use strict';
  const button = document.getElementById('pbGithubAuthButton');
  const meta = document.querySelector('meta[name="pb-auth-api"]');
  if (!button) return;
  const apiBase = (meta?.content || '').trim().replace(/\/+$/, '');
  if (!apiBase || !/^https:\/\//i.test(apiBase) || apiBase.includes('YOUR_API_HOST')) {
    button.disabled = true;
    button.textContent = 'GitHub Login · API belum disetel';
    button.title = 'Isi meta pb-auth-api dengan URL HTTPS backend PLANETBINTANG.';
    return;
  }

  let currentUser = null;
  const endpoint = (path) => apiBase + path;
  async function refresh() {
    try {
      const response = await fetch(endpoint('/auth/github/me.php'), {
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();
      currentUser = response.ok && data.authenticated ? data : null;
    } catch (_) {
      currentUser = null;
    }
    button.disabled = false;
    button.textContent = currentUser
      ? '@' + currentUser.user.login + ' · Keluar'
      : 'Masuk dengan GitHub';
    button.title = currentUser
      ? 'Keluar dari sesi PLANETBINTANG'
      : 'Masuk menggunakan GitHub OAuth';
  }

  button.addEventListener('click', async () => {
    if (!currentUser) {
      window.location.assign(endpoint('/auth/github/login.php'));
      return;
    }
    button.disabled = true;
    try {
      const response = await fetch(endpoint('/auth/github/me.php'), {
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();
      if (!response.ok || !data.csrfToken) throw new Error('Sesi tidak valid.');
      const logout = await fetch(endpoint('/auth/github/logout.php'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-Token': data.csrfToken
        }
      });
      if (!logout.ok) throw new Error('Logout gagal.');
      currentUser = null;
      await refresh();
    } catch (error) {
      button.disabled = false;
      button.title = error.message || 'Permintaan autentikasi gagal.';
    }
  });

  refresh();
})();
