import Constants from 'expo-constants';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

export interface ActiveNumber {
  phoneNumber: string;
  friendlyName: string;
}

export const fetchActiveNumbers = async (): Promise<ActiveNumber[]> => {
  try {
    const response = await fetch(`${API_URL}/active-numbers`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching active numbers:', error);
    throw error;
  }
};

