const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.237:5000';

export interface CallState {
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
  duration: number; // in seconds
  error?: string;
}

let callStartTime: number | null = null;
let durationInterval: ReturnType<typeof setInterval> | null = null;
let isCallActive = false;

export const initializeTwilio = async (): Promise<string> => {
  try {
    // Fetch token from backend
    const response = await fetch(`${API_URL}/token`);
    if (!response.ok) {
      throw new Error(`Failed to fetch token: ${response.status}`);
    }
    const data = await response.json();
    const token = data.token;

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

    // Make the call via backend API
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
    }, 1000);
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
    isCallActive = false;
    clearCallDuration();
    console.log('Twilio resources cleaned up');
  } catch (error) {
    console.error('Error cleaning up Twilio:', error);
  }
};

