import { Modal, View, Text, TouchableOpacity, ScrollView, Linking, StyleSheet } from 'react-native';
import { SanityPlayer, ParentContact } from '../types';

interface PlayerDetailModalProps {
  visible: boolean;
  player: SanityPlayer | null;
  onClose: () => void;
}

export function PlayerDetailModal({ visible, player, onClose }: PlayerDetailModalProps) {
  if (!player) return null;

  const { firstName, lastName, position, jerseyNumber, parentContacts, email, phone } = player;
  const hasParentContacts = parentContacts && parentContacts.length > 0;

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = (emailAddress: string) => {
    Linking.openURL(`mailto:${emailAddress}`);
  };

  const handleSMS = (phoneNumber: string) => {
    Linking.openURL(`sms:${phoneNumber}`);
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
            <Text style={styles.headerTitle}>Player Details</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.doneButton}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollContainer}>
          {/* Player Profile Card */}
          <View style={styles.profileCard}>
            {/* Avatar and Basic Info */}
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {firstName?.[0] || 'N'}{lastName?.[0] || 'A'}
                </Text>
              </View>
              
              <Text style={styles.playerName}>
                {firstName || 'Unknown'} {lastName || 'Player'}
              </Text>
              
              <View style={styles.playerMeta}>
                {position && (
                  <Text style={styles.position}>
                    {position}
                  </Text>
                )}
                {jerseyNumber !== undefined && jerseyNumber !== null && (
                  <View style={styles.jerseyBadge}>
                    <Text style={styles.jerseyText}>#{jerseyNumber}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Player Direct Contact */}
            {(email || phone) && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    Direct Contact
                  </Text>
                </View>
                
                <View style={styles.contactList}>
                  {phone && (
                    <View style={styles.contactItem}>
                      <Text style={styles.contactLabel}>📱 {phone}</Text>
                      <View style={styles.contactButtons}>
                        <TouchableOpacity
                          onPress={() => handleCall(phone)}
                          style={[styles.actionButton, styles.callButton]}
                        >
                          <Text style={styles.actionButtonText}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleSMS(phone)}
                          style={[styles.actionButton, styles.smsButton]}
                        >
                          <Text style={styles.actionButtonText}>Text</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                  
                  {email && (
                    <View style={styles.contactItem}>
                      <Text style={styles.contactLabel}>📧 {email}</Text>
                      <TouchableOpacity
                        onPress={() => handleEmail(email)}
                        style={[styles.actionButton, styles.emailButton]}
                      >
                        <Text style={styles.actionButtonText}>Email</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Parent/Guardian Contacts */}
            {hasParentContacts && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Parent/Guardian Contacts
                </Text>
                
                <View style={styles.contactList}>
                  {parentContacts.map((contact, index) => (
                    <View key={`${contact.name}-${index}`} style={styles.parentContact}>
                      <View style={styles.parentHeader}>
                        <Text style={styles.parentName}>
                          {contact.name}
                        </Text>
                        {contact.isPrimary && (
                          <View style={styles.primaryBadge}>
                            <Text style={styles.primaryText}>PRIMARY</Text>
                          </View>
                        )}
                      </View>
                      
                      {contact.relationship && (
                        <Text style={styles.relationship}>
                          {contact.relationship.replace('_', ' ')}
                        </Text>
                      )}
                      
                      <View style={styles.contactList}>
                        {contact.phone && (
                          <View style={styles.contactItem}>
                            <Text style={styles.contactLabel}>📱 {contact.phone}</Text>
                            <View style={styles.contactButtons}>
                              <TouchableOpacity
                                onPress={() => handleCall(contact.phone)}
                                style={[styles.actionButton, styles.callButton]}
                              >
                                <Text style={styles.actionButtonText}>Call</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => handleSMS(contact.phone)}
                                style={[styles.actionButton, styles.smsButton]}
                              >
                                <Text style={styles.actionButtonText}>Text</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        )}
                        
                        {contact.email && (
                          <View style={styles.contactItem}>
                            <Text style={styles.contactLabel}>📧 {contact.email}</Text>
                            <TouchableOpacity
                              onPress={() => handleEmail(contact.email)}
                              style={[styles.actionButton, styles.emailButton]}
                            >
                              <Text style={styles.actionButtonText}>Email</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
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
  scrollContainer: {
    flex: 1,
  },
  profileCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    padding: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    backgroundColor: '#f97316',
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 36,
    fontWeight: 'bold',
  },
  playerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  playerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  position: {
    fontSize: 18,
    color: '#6b7280',
  },
  jerseyBadge: {
    backgroundColor: '#9333ea',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  jerseyText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  contactList: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contactLabel: {
    flex: 1,
    color: '#374151',
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  callButton: {
    backgroundColor: '#10b981',
  },
  smsButton: {
    backgroundColor: '#3b82f6',
  },
  emailButton: {
    backgroundColor: '#6b7280',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  parentContact: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 16,
  },
  parentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  parentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  primaryBadge: {
    backgroundColor: '#f97316',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  primaryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  relationship: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  bottomSpacer: {
    height: 32,
  },
});