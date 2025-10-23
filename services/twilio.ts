// Import Twilio Voice SDK only for web platform
let TwilioDevice: any = null;

// Dynamically import Twilio SDK only on web platform
if (typeof window !== 'undefined') {
  try {
    // Dynamic import for web platform only
    const TwilioVoice = eval('require("@twilio/voice-sdk")');
    TwilioDevice = TwilioVoice.Device;
  } catch (error) {
    console.warn('Twilio Voice SDK not available:', error);
  }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface CallState {
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
  duration: number; // in seconds
  error?: string;
}

let callStartTime: number | null = null;
let durationInterval: ReturnType<typeof setInterval> | null = null;
let isCallActive = false;
let twilioDevice: any = null;
let currentCall: any = null;

export const initializeTwilio = async (): Promise<string> => {
  try {
    // Fetch token from backend
    const response = await fetch(`${API_URL}/token`);
    if (!response.ok) {
      throw new Error(`Failed to fetch token: ${response.status}`);
    }
    const data = await response.json();
    const token = data.token;

    // Check if we're on web platform and Twilio SDK is available
    if (typeof window !== 'undefined' && TwilioDevice) {
      // Create Twilio Device for web platform
      twilioDevice = new TwilioDevice(token);

      // Set up device event listeners
      twilioDevice.on('ready', () => {
        console.log('Twilio Device is ready');
      });

      twilioDevice.on('error', (error: any) => {
        console.error('Twilio Device error:', error);
      });

      twilioDevice.on('incoming', (call: any) => {
        console.log('Incoming call:', call);
        // Handle incoming calls if needed
      });
    } else {
      // For mobile platforms, we'll use backend API approach
      console.log('Using backend API approach for mobile platform');
    }

    console.log('Twilio initialized successfully');
    return token;
  } catch (error) {
    console.error('Error initializing Twilio:', error);
    throw error;
  }
};

export const makeCall = async (
  fromNumber: string,
  toNumber: string,
  onStatusChange: (state: CallState) => void
): Promise<void> => {
  try {
    // Notify connecting
    onStatusChange({
      status: 'connecting',
      duration: 0,
    });

    // Check if we're on web platform and have Twilio Device
    if (typeof window !== 'undefined' && twilioDevice) {
      // Use Twilio Device for web platform
      currentCall = twilioDevice.connect({
        To: toNumber,
        From: fromNumber,
      });

      // Set up call event listeners
      currentCall.on('ringing', () => {
        console.log('Call is ringing');
        onStatusChange({
          status: 'connecting',
          duration: 0,
        });
      });

      currentCall.on('accept', () => {
        console.log('Call accepted');
        isCallActive = true;
        callStartTime = Date.now();
        startCallDuration(onStatusChange);
        onStatusChange({
          status: 'connected',
          duration: 0,
        });
      });

      currentCall.on('disconnect', () => {
        console.log('Call disconnected');
        isCallActive = false;
        clearCallDuration();
        onStatusChange({
          status: 'disconnected',
          duration: 0,
        });
      });

      currentCall.on('error', (error: any) => {
        console.error('Call error:', error);
        isCallActive = false;
        clearCallDuration();
        onStatusChange({
          status: 'error',
          duration: 0,
          error: error.message || 'Call error',
        });
      });
    } else {
      // Use backend API for mobile platforms
      const callResponse = await fetch(`${API_URL}/voice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          To: toNumber,
          From: fromNumber,
        }),
      });

      if (!callResponse.ok) {
        throw new Error(`Failed to initiate call: ${callResponse.status}`);
      }

      // Mark call as active
      isCallActive = true;
      callStartTime = Date.now();
      startCallDuration(onStatusChange);

      // Simulate call connected after a short delay
      setTimeout(() => {
        if (isCallActive) {
          console.log('Call connected');
          onStatusChange({
            status: 'connected',
            duration: 0,
          });
        }
      }, 2000);
    }

  } catch (error) {
    console.error('Error making call:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to make call';
    onStatusChange({
      status: 'error',
      duration: 0,
      error: errorMessage,
    });
    isCallActive = false;
    throw error;
  }
};

export const endCall = (): void => {
  try {
    if (currentCall) {
      currentCall.disconnect();
      currentCall = null;
    }
    isCallActive = false;
    clearCallDuration();
    console.log('Call ended');
  } catch (error) {
    console.error('Error ending call:', error);
  }
};

const startCallDuration = (onStatusChange: (state: CallState) => void): void => {
  if (durationInterval) {
    clearInterval(durationInterval);
  }

  durationInterval = setInterval(() => {
    if (callStartTime && isCallActive) {
      const duration = Math.floor((Date.now() - callStartTime) / 1000);
      onStatusChange({
        status: 'connected',
        duration,
      });
    }
  }, 1000);
};

const clearCallDuration = (): void => {
  if (durationInterval) {
    clearInterval(durationInterval);
    durationInterval = null;
  }
  callStartTime = null;
};

export const getCallActive = (): boolean => {
  return isCallActive;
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

// Cleanup function to properly dispose of Twilio resources
export const cleanupTwilio = (): void => {
  try {
    if (currentCall) {
      currentCall.disconnect();
      currentCall = null;
    }
    if (twilioDevice) {
      twilioDevice.destroy();
      twilioDevice = null;
    }
    isCallActive = false;
    clearCallDuration();
    console.log('Twilio resources cleaned up');
  } catch (error) {
    console.error('Error cleaning up Twilio:', error);
  }
};

