import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  
  const { signInWithMagicLink, signInWithOTP } = useAuth();

  const handleAuth = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      if (method === 'email') {
        if (!email.trim()) {
          Alert.alert('Error', 'Please enter your email address');
          return;
        }
        await signInWithMagicLink(email);
        Alert.alert('Success', 'Magic link sent! Check your email and click the link to sign in.');
      } else {
        if (!phone.trim()) {
          Alert.alert('Error', 'Please enter your phone number');
          return;
        }
        await signInWithOTP(phone);
        Alert.alert('Success', 'Verification code sent! Check your phone for the code.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>🏀</Text>
      </View>
      
      <Text style={styles.title}>Welcome to HoopChat</Text>
      <Text style={styles.subtitle}>Enter your email or phone number to get started</Text>
      
      {/* Method Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, method === 'email' ? styles.activeToggle : null]}
          onPress={() => setMethod('email')}
        >
          <Text style={[styles.toggleText, method === 'email' ? styles.activeToggleText : styles.inactiveToggleText]}>
            Email
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, method === 'phone' ? styles.activeToggle : null]}
          onPress={() => setMethod('phone')}
        >
          <Text style={[styles.toggleText, method === 'phone' ? styles.activeToggleText : styles.inactiveToggleText]}>
            Phone
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Input Field */}
      {method === 'email' ? (
        <TextInput
          style={styles.input}
          placeholder="your@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      ) : (
        <TextInput
          style={styles.input}
          placeholder="+1 (555) 123-4567"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
      )}
      
      <TouchableOpacity
        style={[styles.button, loading ? styles.buttonDisabled : null]}
        onPress={handleAuth}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>
            {method === 'email' ? 'Send Magic Link' : 'Send Code'}
          </Text>
        )}
      </TouchableOpacity>
      
      <Text style={styles.disclaimer}>
        By continuing, you agree to our Terms of Service and Privacy Policy
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    padding: 24,
  },
  logo: {
    width: 64,
    height: 64,
    backgroundColor: '#f97316',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  activeToggle: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    textAlign: 'center',
    fontWeight: '500',
  },
  activeToggleText: {
    color: '#111',
  },
  inactiveToggleText: {
    color: '#666',
  },
  input: {
    width: '100%',
    padding: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f97316',
  },
  buttonDisabled: {
    backgroundColor: '#fed7aa',
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
});