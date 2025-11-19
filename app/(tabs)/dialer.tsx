import { IconSymbol } from '@/components/ui/icon-symbol';
import { ActiveNumber, fetchActiveNumbers } from '@/services/api';
import { CallState, cleanupTwilio, endCall, initializeTwilio, makeCall } from '@/services/twilio';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// Type for available numbers with id
interface AvailableNumber extends ActiveNumber {
  id: string;
}

// Format phone number to readable format
const formatPhoneNumber = (num: string): string => {
  const cleaned = num.replace(/\D/g, '');
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 3) return cleaned;
  if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
  if (cleaned.length <= 10) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  return `+${cleaned.slice(0, cleaned.length - 10)} (${cleaned.slice(-10, -7)}) ${cleaned.slice(-7, -4)}-${cleaned.slice(-4)}`;
};

// Format call duration
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

// Get status text
const getStatusText = (callState: CallState): string => {
  switch (callState.status) {
    case 'connecting':
      return 'Connecting...';
    case 'connected':
      return 'Connected';
    case 'disconnected':
      return 'Call Ended';
    case 'error':
      return `Error: ${callState.error || 'Unknown error'}`;
    default:
      return 'Idle';
  }
};

// Get status color
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'connecting':
      return '#FFA500';
    case 'connected':
      return '#34C759';
    case 'disconnected':
      return '#999';
    case 'error':
      return '#FF3B30';
    default:
      return '#666';
  }
};

export default function DialerScreen() {
  const [dialedNumber, setDialedNumber] = useState('');
  const [availableNumbers, setAvailableNumbers] = useState<AvailableNumber[]>([]);
  const [selectedNumber, setSelectedNumber] = useState<AvailableNumber | null>(null);
  const [showNumberPicker, setShowNumberPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [callState, setCallState] = useState<CallState>({ status: 'idle', duration: 0 });
  const [isTwilioInitialized, setIsTwilioInitialized] = useState(false);

  // Fetch active numbers and initialize Twilio on component mount
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch active numbers first (this doesn't require Twilio)
        const numbers = await fetchActiveNumbers();
        const numbersWithId = numbers.map((num, index) => ({
          ...num,
          id: `${index}`,
        }));
        setAvailableNumbers(numbersWithId);
        if (numbersWithId.length > 0) {
          setSelectedNumber(numbersWithId[0]);
        }

        // Initialize Twilio (this may take a moment on iOS)
        try {
          await initializeTwilio();
          setIsTwilioInitialized(true);
          console.log('Twilio initialized successfully');
        } catch (twilioError) {
          // Log the error but don't block the UI
          console.log('Twilio initialization warning:', twilioError);
          const errorMessage = twilioError instanceof Error ? twilioError.message : 'Failed to initialize Twilio';
          
          // If it's a device token issue, show a helpful message
          if (errorMessage.includes('device token') || errorMessage.includes('pushkit')) {
            console.log('PushKit token not available yet. Calls may work after a moment.');
            // Set as initialized anyway - the SDK will register when token is available
            setIsTwilioInitialized(true);
          } else {
            setError(errorMessage);
            Alert.alert('Twilio Warning', `Voice calls may not work: ${errorMessage}\n\nPhone numbers are loaded successfully.`);
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load numbers';
        setError(errorMessage);
        Alert.alert('Error', `Failed to load numbers: ${errorMessage}`);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();

    // Cleanup on unmount
    return () => {
      cleanupTwilio();
    };
  }, []);

  const handleNumberPress = useCallback((num: string) => {
    setDialedNumber((prev) => prev + num);
  }, []);

  const handleBackspace = useCallback(() => {
    setDialedNumber((prev) => prev.slice(0, -1));
  }, []);

  const handleCall = useCallback(async () => {
    if (!dialedNumber.trim()) {
      Alert.alert('Error', 'Please enter a number to call');
      return;
    }

    if (!selectedNumber) {
      Alert.alert('Error', 'Please select a calling number');
      return;
    }

    if (!isTwilioInitialized) {
      Alert.alert('Error', 'Twilio is not initialized. Please wait.');
      return;
    }

    try {
      await makeCall(selectedNumber.phoneNumber, dialedNumber, setCallState);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to make call';
      Alert.alert('Call Error', errorMessage);
    }
  }, [dialedNumber, selectedNumber, isTwilioInitialized]);

  const handleSelectNumber = useCallback((number: AvailableNumber) => {
    setSelectedNumber(number);
    setShowNumberPicker(false);
  }, []);

  const handleEndCall = useCallback(() => {
    endCall();
    setCallState({ status: 'idle', duration: 0 });
    setDialedNumber('');
  }, []);

  const dialPadLayout = useMemo(
    () => [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['*', '0', '#'],
    ],
    []
  );

  const renderDialPad = useMemo(() => {
    return (
      <View style={styles.dialPadContainer}>
        {dialPadLayout.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.dialPadRow}>
            {row.map((num) => (
              <TouchableOpacity
                key={num}
                style={styles.dialPadButton}
                onPress={() => handleNumberPress(num)}
                activeOpacity={0.6}
              >
                <Text style={styles.dialPadButtonText}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  }, [dialPadLayout, handleNumberPress]);

  const renderNumberPicker = () => {
    return (
      <Modal
        visible={showNumberPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNumberPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Calling Number</Text>
              <TouchableOpacity onPress={() => setShowNumberPicker(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={availableNumbers}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.numberOption,
                    selectedNumber?.id === item.id && styles.numberOptionSelected,
                  ]}
                  onPress={() => handleSelectNumber(item)}
                >
                  <View style={styles.numberOptionContent}>
                    <Text style={styles.numberOptionLabel}>{item.friendlyName}</Text>
                    <Text style={styles.numberOptionNumber}>{item.phoneNumber}</Text>
                  </View>
                  {selectedNumber?.id === item.id && (
                    <IconSymbol name="checkmark.circle.fill" size={24} color="#007AFF" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header} />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Dialed Number Display */}
          <View style={styles.displayArea}>
            <Text style={styles.dialedNumberLabel}>To:</Text>
            <View style={styles.dialedNumberDisplay}>
              <Text style={styles.dialedNumber}>
                {dialedNumber ? formatPhoneNumber(dialedNumber) : 'Enter number'}
              </Text>
              {dialedNumber && (
                <TouchableOpacity onPress={handleBackspace} style={styles.deleteXButton}>
                  <Text style={styles.deleteXButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Call Status Display - Inline */}
          <View style={styles.callStatusContainer}>
            {callState.status !== 'idle' && (
              <Text style={[styles.statusText, { color: getStatusColor(callState.status) }]}>
                {callState.status === 'connected'
                  ? formatDuration(callState.duration)
                  : getStatusText(callState)
                }
              </Text>
            )}
          </View>

          {/* Dial Pad */}
          {renderDialPad}

          {/* Calling From Section */}
          <View style={styles.callingFromSection}>
            <Text style={styles.callingFromLabel}>Calling From:</Text>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Loading numbers...</Text>
              </View>
            ) : error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load numbers</Text>
              </View>
            ) : selectedNumber ? (
              <TouchableOpacity
                style={styles.callingFromButton}
                onPress={() => setShowNumberPicker(true)}
              >
                <View style={styles.callingFromContent}>
                  <IconSymbol name="phone" size={20} color="#007AFF" />
                  <View style={styles.callingFromText}>
                    <Text style={styles.callingFromTitle}>{selectedNumber.friendlyName}</Text>
                    <Text style={styles.callingFromNumber}>{selectedNumber.phoneNumber}</Text>
                  </View>
                </View>
                <IconSymbol name="chevron.down" size={20} color="#007AFF" />
              </TouchableOpacity>
            ) : (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>No numbers available</Text>
              </View>
            )}
          </View>

          {/* Call/End Call Button */}
          {callState.status === 'idle' ? (
            <TouchableOpacity
              style={[styles.callButton, !dialedNumber && styles.callButtonDisabled]}
              onPress={handleCall}
              disabled={!dialedNumber}
            >
              <IconSymbol name="phone.fill" size={28} color="#fff" />
              <Text style={styles.callButtonText}>Call</Text>
            </TouchableOpacity>
          ) : (callState.status === 'connecting' || callState.status === 'connected') && (
            <TouchableOpacity
              style={styles.endCallButton}
              onPress={handleEndCall}
            >
              <IconSymbol name="phone.down.fill" size={28} color="#fff" />
              <Text style={styles.endCallButtonText}>End Call</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {renderNumberPicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#007AFF',
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  displayArea: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  dialedNumberLabel: {
    fontSize: 13,
    color: '#999',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  deleteXButton: {
    padding: 8,
    marginLeft: 8,
  },
  deleteXButtonText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FF3B30',
    lineHeight: 28,
  },
  dialedNumberDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  dialedNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    letterSpacing: 1,
  },
  dialPadContainer: {
    marginBottom: 24,
    gap: 8,
    paddingHorizontal: 40,
  },
  dialPadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  dialPadButton: {
    flex: 1,
    aspectRatio: 1.2,
    backgroundColor: 'transparent',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
  },
  dialPadButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#003366',
  },
  callingFromSection: {
    marginBottom: 20,
  },
  callingFromLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  callingFromButton: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  callingFromContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  callingFromText: {
    flex: 1,
  },
  callingFromTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  callingFromNumber: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  callButton: {
    height: 56,
    backgroundColor: '#34C759',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  callButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  callButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  numberOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  numberOptionSelected: {
    backgroundColor: '#f0f7ff',
  },
  numberOptionContent: {
    flex: 1,
  },
  numberOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  numberOptionNumber: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: '500',
  },
  callStatusContainer: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  endCallButton: {
    height: 56,
    backgroundColor: '#FF3B30',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  endCallButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
});

