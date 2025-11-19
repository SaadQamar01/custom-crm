import React from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { IconSymbol } from '../../components/ui/icon';
import { fetchActiveNumbers } from '../../services/api';
import { makeCall } from '../../services/twilio';

// Mock data for recent calls
const RECENT_CALLS = [
  {
    id: '1',
    name: 'John Doe',
    number: '+1-555-0101',
    time: '2 mins ago',
    type: 'outgoing',
    duration: '5m 23s',
  },
  {
    id: '2',
    name: 'Jane Smith',
    number: '+1-555-0102',
    time: '15 mins ago',
    type: 'incoming',
    duration: '12m 45s',
  },
  {
    id: '3',
    name: 'Mike Johnson',
    number: '+1-555-0103',
    time: '1 hour ago',
    type: 'outgoing',
    duration: '3m 10s',
  },
  {
    id: '4',
    name: 'Sarah Williams',
    number: '+1-555-0104',
    time: '3 hours ago',
    type: 'missed',
    duration: '0s',
  },
  {
    id: '5',
    name: 'Tom Brown',
    number: '+1-555-0105',
    time: 'Yesterday',
    type: 'incoming',
    duration: '8m 30s',
  },
];

export default function RecentCallsScreen() {
  const [availableNumbers, setAvailableNumbers] = React.useState<any[]>([]);

  // Load available numbers on component mount
  React.useEffect(() => {
    const loadNumbers = async () => {
      try {
        const numbers = await fetchActiveNumbers();
        setAvailableNumbers(numbers);
      } catch (error) {
        console.error('Failed to load available numbers:', error);
      }
    };
    loadNumbers();
  }, []);

  const handleCallPress = async (call: typeof RECENT_CALLS[0]) => {
    try {
      if (availableNumbers.length === 0) {
        Alert.alert('Error', 'No calling numbers available');
        return;
      }

      const fromNumber = availableNumbers[0].phoneNumber;
      
      Alert.alert(
        'Call',
        `Call ${call.name} (${call.number})?`,
        [
          { text: 'Cancel', onPress: () => {}, style: 'cancel' },
          {
            text: 'Call',
            onPress: async () => {
              try {
                await makeCall(fromNumber, call.number, (state) => {
                  console.log('Call state:', state);
                });
                Alert.alert('Success', `Calling ${call.name}...`);
              } catch (error) {
                Alert.alert('Error', `Failed to call ${call.name}: ${error}`);
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', `Failed to initiate call: ${error}`);
    }
  };

  const handleDeletePress = (call: typeof RECENT_CALLS[0]) => {
    Alert.alert(
      'Delete',
      `Delete call from ${call.name}?`,
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Delete',
          onPress: () => {
            Alert.alert('Deleted', `Call from ${call.name} has been deleted`);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const getCallTypeIcon = (type: string) => {
    switch (type) {
      case 'outgoing':
        return <IconSymbol name="arrow.up.right" size={16} color="#34C759" />;
      case 'incoming':
        return <IconSymbol name="arrow.down.left" size={16} color="#34C759" />;
      case 'missed':
        return <IconSymbol name="phone.down" size={16} color="#FF3B30" />;
      default:
        return null;
    }
  };

  const renderCallItem = ({ item }: { item: typeof RECENT_CALLS[0] }) => (
    <View style={styles.callItem}>
      <View style={styles.callTypeIcon}>
        {getCallTypeIcon(item.type)}
      </View>

      <TouchableOpacity
        style={styles.callInfo}
        onPress={() => handleCallPress(item)}
      >
        <View>
          <Text style={styles.callName}>{item.name}</Text>
          <Text style={styles.callNumber}>{item.number}</Text>
        </View>
        <View style={styles.callDetails}>
          <Text style={styles.callTime}>{item.time}</Text>
          <Text style={styles.callDuration}>{item.duration}</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeletePress(item)}
      >
        <IconSymbol name="trash" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recent Calls</Text>
      </View>

      <FlatList
        data={RECENT_CALLS}
        keyExtractor={(item) => item.id}
        renderItem={renderCallItem}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  callItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 5,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  callTypeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  callInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  callName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  callNumber: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  callDetails: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  callTime: {
    fontSize: 12,
    color: '#999',
  },
  callDuration: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 10,
  },
});

