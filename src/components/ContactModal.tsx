import { Modal, View, Text, TouchableOpacity, FlatList, Linking, StyleSheet } from 'react-native';
import { ParentContact } from '../types';

interface ContactModalProps {
  visible: boolean;
  contacts: ParentContact[];
  onClose: () => void;
}

export function ContactModal({ visible, contacts, onClose }: ContactModalProps) {
  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleSMS = (phone: string) => {
    Linking.openURL(`sms:${phone}`);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Parent Contacts</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.doneButton}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contacts List */}
        <FlatList
          data={contacts}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.contactItem}>
              <Text style={styles.contactName}>
                {item.name}
              </Text>
              {item.relationship && (
                <Text style={styles.relationship}>
                  {item.relationship.replace('_', ' ')}
                </Text>
              )}
              
              <View style={styles.actionsContainer}>
                {item.phone && (
                  <View style={styles.phoneActions}>
                    <TouchableOpacity
                      onPress={() => handleCall(item.phone)}
                      style={[styles.actionButton, styles.callButton]}
                    >
                      <Text style={styles.actionButtonText}>📞 Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleSMS(item.phone)}
                      style={[styles.actionButton, styles.textButton]}
                    >
                      <Text style={styles.actionButtonText}>💬 Text</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {item.email && (
                  <TouchableOpacity
                    onPress={() => handleEmail(item.email)}
                    style={[styles.actionButton, styles.emailButton]}
                  >
                    <Text style={styles.actionButtonText}>📧 Email</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
          style={styles.list}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 48,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  doneButton: {
    color: '#f97316',
    fontWeight: '600',
    fontSize: 18,
  },
  list: {
    flex: 1,
  },
  contactItem: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  relationship: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  actionsContainer: {
    gap: 8,
  },
  phoneActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    flexDirection: 'row',
  },
  callButton: {
    backgroundColor: '#10b981',
  },
  textButton: {
    backgroundColor: '#3b82f6',
  },
  emailButton: {
    backgroundColor: '#6b7280',
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});