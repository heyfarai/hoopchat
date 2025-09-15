import { View, Text, StyleSheet } from 'react-native';

export default function ChatTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat Tab</Text>
      <Text style={styles.subtitle}>Team messaging</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#666',
    marginTop: 8,
  },
});