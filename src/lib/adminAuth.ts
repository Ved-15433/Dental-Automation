const ADMIN_SESSION_KEY = 'lumina-admin-session';

export const temporaryAdminCredentials = {
  username: 'admin',
  password: 'Dental@123',
};

export function isAdminAuthenticated() {
  return window.localStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
}

export function loginAdmin(username: string, password: string) {
  const isValid =
    username === temporaryAdminCredentials.username &&
    password === temporaryAdminCredentials.password;

  if (isValid) {
    window.localStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
  }

  return isValid;
}

export function logoutAdmin() {
  window.localStorage.removeItem(ADMIN_SESSION_KEY);
}
