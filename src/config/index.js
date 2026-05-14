export const config = {
  env: import.meta.env.MODE,
  apiUrl: import.meta.env.VITE_API_URL,
  appName: 'ZYNTHERA',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};
