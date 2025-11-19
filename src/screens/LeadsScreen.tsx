import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { IconSymbol } from '../../components/ui/icon';
import { fetchActiveNumbers } from '../../services/api';
import { makeCall, sendSMS } from '../../services/twilio';

// Mock data for leads
const LEADS_DATA = [
  {
    id: '1',
    name: 'Alice Cooper',
    company: 'Tech Solutions Inc',
    phone: '+1-555-0201',
    email: 'alice@techsolutions.com',
    status: 'hot',
    lastContact: '2 days ago',
  },
  {
    id: '2',
    name: 'Bob Wilson',
    company: 'Global Enterprises',
    phone: '+1-555-0202',
    email: 'bob@globalenterprises.com',
    status: 'warm',
    lastContact: '1 week ago',
  },
  {
    id: '3',
    name: 'Carol Davis',
    company: 'Innovation Labs',
    phone: '+1-555-0203',
    email: 'carol@innovationlabs.com',
    status: 'cold',
    lastContact: '2 weeks ago',
  },
  {
    id: '4',
    name: 'David Martinez',
    company: 'Future Corp',
    phone: '+1-555-0204',
    email: 'david@futurecorp.com',
    status: 'hot',
    lastContact: '1 day ago',
  },
  {
    id: '5',
    name: 'Emma Taylor',
    company: 'Digital Dynamics',
    phone: '+1-555-0205',
    email: 'emma@digitaldynamics.com',
    status: 'warm',
    lastContact: '3 days ago',
  },
];

export default function LeadsScreen() {
  const [searchText, setSearchText] = useState('');
  const [filteredLeads, setFilteredLeads] = useState(LEADS_DATA);
  const [availableNumbers, setAvailableNumbers] = useState<any[]>([]);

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

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredLeads(LEADS_DATA);
    } else {
      const filtered = LEADS_DATA.filter(
        (lead) =>
          lead.name.toLowerCase().includes(text.toLowerCase()) ||
          lead.company.toLowerCase().includes(text.toLowerCase()) ||
          lead.phone.includes(text)
      );
      setFilteredLeads(filtered);
    }
  };

  const handleCallLead = async (lead: typeof LEADS_DATA[0]) => {
    try {
      if (availableNumbers.length === 0) {
        Alert.alert('Error', 'No calling numbers available');
        return;
      }

      const fromNumber = availableNumbers[0].phoneNumber;
      
      Alert.alert(
        'Call Lead',
        `Call ${lead.name} at ${lead.phone}?`,
        [
          { text: 'Cancel', onPress: () => {}, style: 'cancel' },
          {
            text: 'Call',
            onPress: async () => {
              try {
                await makeCall(fromNumber, lead.phone, (state) => {
                  console.log('Call state:', state);
                });
                Alert.alert('Success', `Calling ${lead.name}...`);
              } catch (error) {
                Alert.alert('Error', `Failed to call ${lead.name}: ${error}`);
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', `Failed to initiate call: ${error}`);
    }
  };

  const handleEmailLead = async (lead: typeof LEADS_DATA[0]) => {
    Alert.alert(
      'Send SMS',
      `Send SMS to ${lead.phone}?`,
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Send',
          onPress: async () => {
            try {
              const message = `Hi ${lead.name}, this is a follow-up message from our CRM system.`;
              await sendSMS(lead.phone, message);
              Alert.alert('Success', `SMS sent to ${lead.name}`);
            } catch (error) {
              Alert.alert('Error', `Failed to send SMS: ${error}`);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'hot':
        return '#FF3B30';
      case 'warm':
        return '#FF9500';
      case 'cold':
        return '#007AFF';
      default:
        return '#999';
    }
  };

  const renderLeadItem = ({ item }: { item: typeof LEADS_DATA[0] }) => (
    <View style={styles.leadItem}>
      <View style={styles.leadHeader}>
        <View style={styles.leadInfo}>
          <Text style={styles.leadName}>{item.name}</Text>
          <Text style={styles.leadCompany}>{item.company}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.leadDetails}>
        <View style={styles.detailRow}>
          <IconSymbol name="phone" size={16} color="#007AFF" />
          <Text style={styles.detailText}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <IconSymbol name="envelope" size={16} color="#007AFF" />
          <Text style={styles.detailText}>{item.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <IconSymbol name="clock" size={16} color="#999" />
          <Text style={styles.detailText}>{item.lastContact}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleCallLead(item)}
        >
          <IconSymbol name="phone.fill" size={18} color="#34C759" />
          <Text style={styles.actionButtonText}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEmailLead(item)}
        >
          <IconSymbol name="message.fill" size={18} color="#007AFF" />
          <Text style={styles.actionButtonText}>SMS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leads</Text>
      </View>

      <View style={styles.searchContainer}>
        <IconSymbol name="magnifyingglass" size={18} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search leads..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={handleSearch}
        />
        {searchText !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <IconSymbol name="xmark.circle.fill" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredLeads}
        keyExtractor={(item) => item.id}
        renderItem={renderLeadItem}
        scrollEnabled={true}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="person.slash" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No leads found</Text>
          </View>
        }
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#000',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  leadItem: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leadInfo: {
    flex: 1,
  },
  leadName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  leadCompany: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  leadDetails: {
    gap: 8,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});

