import OneSignal from 'react-onesignal';

// Create and preload audio element for notification sound
// Firefox-specific type extension
interface FirefoxAudioElement extends HTMLAudioElement {
  mozAudioChannelType?: string;
}

let notificationSound: FirefoxAudioElement | null = null;
let isFirefox = typeof window !== 'undefined' && navigator.userAgent.toLowerCase().includes('firefox');

// Initialize audio with error handling
const initializeAudio = () => {
  try {
    // Get the base URL from the environment or window location
    const baseUrl = import.meta.env.DEV 
      ? '' 
      : '/assets/pushnotify/PushNotify';
    const audioPath = `${baseUrl}/notification.mp3`;
    console.log('Initializing audio with path:', audioPath);
    
    // Create new Audio element with Firefox-specific setup
    notificationSound = new Audio();
    if (isFirefox) {
      console.log('Firefox detected, using specific audio handling');
      // Set Firefox-specific properties
      notificationSound.mozAudioChannelType = 'notification';
      // Firefox needs a user interaction to play audio, so we'll preload it
      notificationSound.preload = 'auto';
      notificationSound.load();
    }
      
    // Set common audio properties
    notificationSound.volume = 1.0;
    notificationSound.src = audioPath;
    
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

      // Load the audio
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
          
          // Firefox-specific play handling
          if (isFirefox) {
            console.log('Using Firefox-specific play handling');
            try {
              // Firefox needs a more direct approach
              notificationSound.currentTime = 0;
              await notificationSound.play();
              console.log('Firefox audio playback successful');
            } catch (error) {
              console.error('Firefox audio playback failed:', error);
              // Try to reload and play again
              notificationSound.load();
              try {
                await notificationSound.play();
                console.log('Firefox audio playback successful on retry');
              } catch (retryError) {
                console.error('Firefox audio playback failed on retry:', retryError);
              }
            }
          } else {
            // Chrome and other browsers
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
        }
      } catch (error) {
        console.error('Failed to play notification sound:', error);
      }
    });
  } catch (error) {
    console.error('Failed to initialize OneSignal:', error);
  }
};
