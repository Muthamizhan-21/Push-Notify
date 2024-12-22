import OneSignal from 'react-onesignal';

export const initializeOneSignal = async () => {
  try {
    await OneSignal.init({
      appId: import.meta.env.VITE_ONESIGNAL_APP_ID,
      safari_web_id: import.meta.env.VITE_ONESIGNAL_SAFARI_WEB_ID,
      allowLocalhostAsSecureOrigin: true,
      notifyButton: {
        enable: false,
      }
    });
  } catch (error) {
    console.error('Failed to initialize OneSignal:', error);
  }
};