import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Modal,
  Alert
} from 'react-native';
import { 
  isDevelopmentMode, 
  DEV_USERS, 
  setActiveDevUser, 
  getActiveDevUserType 
} from '../lib/dev-mode';

export const DevUserToggle = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentUserType, setCurrentUserType] = useState<keyof typeof DEV_USERS>('player');
  
  useEffect(() => {
    if (isDevelopmentMode()) {
      loadCurrentUser();
    }
  }, []);

  const loadCurrentUser = async () => {
    try {
      const userType = await getActiveDevUserType();
      setCurrentUserType(userType);
    } catch (error) {
      console.warn('Failed to load current user type:', error);
    }
  };

  const handleUserSwitch = async (userType: keyof typeof DEV_USERS) => {
    try {
      await setActiveDevUser(userType);
      setCurrentUserType(userType);
      setIsVisible(false);
      
      // No longer need to restart - the app will update automatically!
      console.log(`✅ Successfully switched to ${userType}`);
    } catch (error) {
      console.error('Failed to switch user:', error);
      Alert.alert('Error', 'Failed to switch user');
    }
  };

  if (!isDevelopmentMode()) {
    return null;
  }

  return (
    <>
      <TouchableOpacity 
        style={styles.toggleButton}
        onPress={() => setIsVisible(true)}
      >
        <Text style={styles.toggleButtonText}>
          👤 {currentUserType}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Switch Dev User</Text>
            <Text style={styles.modalSubtitle}>Current: {currentUserType}</Text>
            
            {Object.entries(DEV_USERS).map(([type, id]) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.userOption,
                  currentUserType === type && styles.userOptionActive
                ]}
                onPress={() => handleUserSwitch(type as keyof typeof DEV_USERS)}
              >
                <Text style={[
                  styles.userOptionText,
                  currentUserType === type && styles.userOptionTextActive
                ]}>
                  {type === 'player' ? '🏀' : '👔'} {type}
                </Text>
                <Text style={styles.userIdText}>
                  {id.slice(0, 8)}...
                </Text>
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setIsVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  toggleButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#f97316',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 1000,
  },
  toggleButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 12,
    width: 280,
    maxWidth: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 20,
    textAlign: 'center',
  },
  userOption: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userOptionActive: {
    borderColor: '#f97316',
    backgroundColor: '#fef3c7',
  },
  userOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  userOptionTextActive: {
    color: '#f97316',
  },
  userIdText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6b7280',
  },
});