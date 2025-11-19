import { Call, Voice } from '@twilio/voice-react-native-sdk';
import { PermissionsAndroid, Platform } from 'react-native';

// Update this URL to your backend API URL
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://moved-griffon-previously.ngrok-free.app';

export interface CallState {
  status: 'idle' | 'connecting' | 'ringing' | 'connected' | 'disconnected' | 'error';
  duration: number; // in seconds
  error?: string;
}

let voiceInstance: Voice | null = null;
let activeCall: Call | null = null;
let callStartTime: number | null = null;
let durationInterval: ReturnType<typeof setInterval> | null = null;
let currentAccessToken: string | null = null;
let deviceToken: string | null = null;

/**
 * Request microphone permissions on Android
 */
const requestMicrophonePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'This app needs access to your microphone to make calls.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Error requesting microphone permission:', err);
      return false;
    }
  }
  return true; // iOS handles permissions through Info.plist
};

/**
 * Initialize Twilio Voice SDK and fetch access token
 */
export const initializeTwilio = async (): Promise<Voice> => {
  try {
    // Request microphone permission
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      throw new Error('Microphone permission not granted');
    }

    // Initialize Voice SDK if not already initialized
    if (!voiceInstance) {
      voiceInstance = new Voice();
      
      // Setup event listeners for Voice SDK
      voiceInstance.on(Voice.Event.Registered, () => {
        console.log('Twilio Voice SDK registered successfully');
      });

      voiceInstance.on(Voice.Event.Error, (error) => {
        console.error('Twilio Voice SDK error:', error);
      });
    }

    // Fetch token from backend
    const response = await fetch(`${API_URL}/token`);
    if (!response.ok) {
      throw new Error(`Failed to fetch token: ${response.status}`);
    }
    const data = await response.json();
    currentAccessToken = data.token;

    // Register the device with the access token
    if (!currentAccessToken) {
      throw new Error('Failed to get access token');
    }

    try {
      await voiceInstance.register(currentAccessToken);
      console.log('Twilio Voice SDK initialized and registered successfully');
    } catch (registerError: any) {
      // Handle the case where device token is required but not yet available
      if (registerError.message && registerError.message.includes('device token')) {
        console.log('Device token not ready yet, will register when available');
        // For iOS, the device token might not be available immediately
        // The SDK will automatically retry when the token becomes available
        if (Platform.OS === 'ios') {
          console.log('iOS device will register automatically when PushKit token is available');
        }
      } else {
        throw registerError;
      }
    }

    return voiceInstance;
  } catch (error) {
    console.error('Error initializing Twilio:', error);
    throw error;
  }
};

/**
 * Make an outbound call using Twilio Voice SDK
 */
export const makeCall = async (
  fromNumber: string,
  toNumber: string,
  onStatusChange: (state: CallState) => void
): Promise<void> => {
  try {
    if (!voiceInstance || !currentAccessToken) {
      throw new Error('Twilio Voice SDK not initialized. Call initializeTwilio() first.');
    }

    // Notify connecting
    onStatusChange({
      status: 'connecting',
      duration: 0,
    });

    // Connect the call with parameters
    activeCall = await voiceInstance.connect(currentAccessToken, {
      params: {
        To: toNumber,
        From: fromNumber,
      },
    });

    console.log('Call initiated:', activeCall);

    // Set up call event listeners
    setupCallEventListeners(activeCall, onStatusChange);

  } catch (error) {
    console.error('Error making call:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to make call';
    onStatusChange({
      status: 'error',
      duration: 0,
      error: errorMessage,
    });
    throw error;
  }
};

/**
 * Set up event listeners for the active call
 */
const setupCallEventListeners = (call: Call, onStatusChange: (state: CallState) => void): void => {
  // Call is ringing
  call.on(Call.Event.Ringing, (data: boolean) => {
    console.log('Call is ringing', data);
    onStatusChange({
      status: 'ringing',
      duration: 0,
    });
  });

  // Call connected
  call.on(Call.Event.Connected, () => {
    console.log('Call connected');
    callStartTime = Date.now();
    startCallDuration(onStatusChange);
    onStatusChange({
      status: 'connected',
      duration: 0,
    });
  });

  // Call disconnected
  call.on(Call.Event.Disconnected, (data) => {
    console.log('Call disconnected', data);
    clearCallDuration();
    onStatusChange({
      status: 'disconnected',
      duration: 0,
    });
    activeCall = null;
  });

  // Call failed
  call.on(Call.Event.ConnectFailure, (error) => {
    console.error('Call connection failed', error);
    clearCallDuration();
    onStatusChange({
      status: 'error',
      duration: 0,
      error: error.message || 'Call connection failed',
    });
    activeCall = null;
  });

  // Call quality warnings
  call.on(Call.Event.QualityWarningsChanged, (warnings) => {
    console.log('Call quality warnings:', warnings);
  });

  // Call reconnecting
  call.on(Call.Event.Reconnecting, (error) => {
    console.log('Call reconnecting', error);
  });

  // Call reconnected
  call.on(Call.Event.Reconnected, () => {
    console.log('Call reconnected');
  });
};

/**
 * End the active call
 */
export const endCall = (): void => {
  try {
    if (activeCall) {
      activeCall.disconnect();
      console.log('Call ended');
    }
    clearCallDuration();
    activeCall = null;
  } catch (error) {
    console.error('Error ending call:', error);
  }
};

/**
 * Start tracking call duration
 */
const startCallDuration = (onStatusChange: (state: CallState) => void): void => {
  if (durationInterval) {
    clearInterval(durationInterval);
  }

  durationInterval = setInterval(() => {
    if (callStartTime && activeCall) {
      const duration = Math.floor((Date.now() - callStartTime) / 1000);
      onStatusChange({
        status: 'connected',
        duration,
      });
    }
  }, 1000);
};

/**
 * Clear call duration tracking
 */
const clearCallDuration = (): void => {
  if (durationInterval) {
    clearInterval(durationInterval);
    durationInterval = null;
  }
  callStartTime = null;
};

/**
 * Check if there's an active call
 */
export const getCallActive = (): boolean => {
  return activeCall !== null;
};

// Send SMS using Twilio
export const sendSMS = async (
  toNumber: string,
  message: string,
  fromNumber?: string
): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        To: toNumber,
        Body: message,
        From: fromNumber,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send SMS: ${response.status}`);
    }

    const result = await response.json();
    console.log('SMS sent successfully:', result);
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
};

// Get call history
export const getCallHistory = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${API_URL}/call-history`);
    if (!response.ok) {
      throw new Error(`Failed to fetch call history: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching call history:', error);
    throw error;
  }
};

/**
 * Cleanup function to properly dispose of Twilio resources
 */
export const cleanupTwilio = async (): Promise<void> => {
  try {
    // End any active call
    if (activeCall) {
      activeCall.disconnect();
      activeCall = null;
    }

    // Clear duration tracking
    clearCallDuration();

    // Unregister the device
    if (voiceInstance) {
      await voiceInstance.unregister(currentAccessToken || '');
      voiceInstance = null;
    }

    currentAccessToken = null;
    console.log('Twilio resources cleaned up');
  } catch (error) {
    console.error('Error cleaning up Twilio:', error);
  }
};

