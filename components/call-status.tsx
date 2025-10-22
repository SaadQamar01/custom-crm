import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CallState } from '@/services/twilio';

interface CallStatusProps {
  callState: CallState;
  onEndCall: () => void;
  toNumber: string;
  fromNumber: string;
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export default function CallStatus({
  callState,
  onEndCall,
  toNumber,
  fromNumber,
}: CallStatusProps) {
  const statusText = useMemo(() => {
    switch (callState.status) {
      case 'connecting':
        return 'Connecting...';
      case 'connected':
        return formatDuration(callState.duration);
      case 'disconnected':
        return 'Call Ended';
      case 'error':
        return `Error: ${callState.error || 'Unknown error'}`;
      default:
        return 'Idle';
    }
  }, [callState]);

  const statusColor = useMemo(() => {
    switch (callState.status) {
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
  }, [callState.status]);

  const isCallActive = callState.status === 'connecting' || callState.status === 'connected';

  return (
    <View style={styles.container}>
      <View style={styles.callInfo}>
        <Text style={styles.label}>From:</Text>
        <Text style={styles.number}>{fromNumber}</Text>
      </View>

      <View style={styles.callInfo}>
        <Text style={styles.label}>To:</Text>
        <Text style={styles.number}>{toNumber}</Text>
      </View>

      <View style={[styles.statusContainer, { borderColor: statusColor }]}>
        <View style={[styles.statusIndicator, { backgroundColor: statusColor }]} />
        <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
      </View>

      {isCallActive && (
        <TouchableOpacity style={styles.endCallButton} onPress={onEndCall}>
          <IconSymbol name="phone.down.fill" size={28} color="#fff" />
          <Text style={styles.endCallButtonText}>End Call</Text>
        </TouchableOpacity>
      )}

      {callState.status === 'disconnected' && (
        <TouchableOpacity style={styles.closeButton} onPress={onEndCall}>
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      )}

      {callState.status === 'error' && (
        <TouchableOpacity style={styles.closeButton} onPress={onEndCall}>
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  callInfo: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  number: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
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
  closeButton: {
    height: 48,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

