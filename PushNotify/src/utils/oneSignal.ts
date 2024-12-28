import OneSignal from 'react-onesignal';

// Create and preload audio element for notification sound
let notificationSound: HTMLAudioElement | null = null;

// Initialize audio with error handling
const initializeAudio = () => {
  try {
    // Get the base URL from the environment or window location
    const baseUrl = import.meta.env.DEV 
      ? '' 
      : '/assets/pushnotify/PushNotify';
    const audioPath = `${baseUrl}/notification.mp3`;
    console.log('Initializing audio with path:', audioPath);
    
    notificationSound = new Audio(audioPath);
    
    // Add event listeners for audio debugging
    notificationSound.addEventListener('canplaythrough', () => {
      console.log('Audio file loaded successfully and ready to play');
    });
    
    notificationSound.addEventListener('error', (e) => {
      console.error('Audio loading error:', e);
      // Try alternative path if initial load fails
      if (notificationSound) {
        console.log('Initial audio path failed, trying alternative path...');
        const altPath = import.meta.env.DEV
          ? '/PushNotify/notification.mp3'
          : '/notification.mp3';
        console.log('Using alternative path:', altPath);
        notificationSound.src = altPath;
      }
    });
    
    // Set audio properties
    notificationSound.preload = 'auto';
    notificationSound.load();
    console.log('Audio initialization complete');
    
    return true;
  } catch (error) {
    console.error('Failed to initialize audio:', error);
    return false;
  }
};

// Initialize audio when module loads
initializeAudio();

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

    // Handle foreground notifications
    OneSignal.Notifications.addEventListener('foregroundWillDisplay', async (event) => {
      console.log('Foreground notification received:', event);
      
      try {
        console.log('Attempting to play notification sound...');
        
        // Check if audio is initialized
        if (!notificationSound) {
          console.log('Audio not initialized, attempting to initialize...');
          if (!initializeAudio()) {
            throw new Error('Failed to initialize audio');
          }
        }
        
        // Ensure audio exists and is ready
        if (notificationSound) {
          // Reset audio to beginning
          notificationSound.currentTime = 0;
          
          // Attempt to play with timeout
          const playPromise = notificationSound.play();
          if (playPromise !== undefined) {
            try {
              await Promise.race([
                playPromise,
                new Promise((_, reject) => 
                  setTimeout(() => reject(new Error('Audio playback timeout')), 3000)
                )
              ]);
              console.log('Audio playback successful');
            } catch (playError) {
              console.error('Audio playback failed:', playError);
              // Reinitialize audio for next attempt
              initializeAudio();
            }
          }
        }
      } catch (error) {
        console.error('Failed to play notification sound:', error);
      }
    });
  } catch (error) {
    console.error('Failed to initialize OneSignal:', error);
  }
};
