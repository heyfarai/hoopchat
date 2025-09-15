import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useUserProfileWithRelationships, usePlayerGuardians, useGuardianPlayers } from '../../hooks/useUserProfile';
import { useEnhancedUserProfile } from '../../hooks/useEnhancedUserProfile';
import { UserDisplayName } from '../../components/UserDisplayName';
import { getDevUserId } from '../../lib/dev-mode';
import { formatUserName, getUserDisplayRole } from '../../lib/profileManagement';
import { formatGuardianRelationship } from '../../lib/guardianRelationships';

export default function HomeTab() {
  const userId = getDevUserId();
  const { data: profileWithRelationships, isLoading, error } = useUserProfileWithRelationships(userId);
  
  // Get enhanced profile with Sanity data
  const { 
    data: enhancedProfile, 
    isLoading: enhancedLoading, 
    profileLoading,
    sanityLoading 
  } = useEnhancedUserProfile(userId);
  
  // Get additional relationship data based on user role
  const { data: playerGuardians } = usePlayerGuardians(
    profileWithRelationships?.role === 'player' ? userId : undefined
  );
  const { data: guardianPlayers } = useGuardianPlayers(
    profileWithRelationships?.role === 'guardian' ? userId : undefined
  );

  if (isLoading || enhancedLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HoopChat</Text>
        <Text style={styles.loadingText}>
          {profileLoading ? 'Loading profile...' : 'Loading basketball data...'}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HoopChat</Text>
        <Text style={styles.errorText}>Error loading profile</Text>
      </View>
    );
  }

  if (!profileWithRelationships || !enhancedProfile) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HoopChat</Text>
        <Text style={styles.errorText}>No profile found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.title}>HoopChat</Text>
      <Text style={styles.subtitle}>Welcome back!</Text>
      
      {/* Enhanced Profile Information */}
      <View style={styles.profileCard}>
        <Text style={styles.cardTitle}>Profile</Text>
        
        {/* Enhanced name display with jersey */}
        <View style={styles.profileHeader}>
          <UserDisplayName 
            profile={enhancedProfile} 
            showJersey={true}
            size="large"
            loading={sanityLoading}
          />
        </View>
        
        <View style={styles.profileRow}>
          <Text style={styles.label}>Role:</Text>
          <Text style={styles.roleValue}>{getUserDisplayRole(enhancedProfile.role)}</Text>
        </View>
        
        {enhancedProfile.sanityData?.position && (
          <View style={styles.profileRow}>
            <Text style={styles.label}>Position:</Text>
            <Text style={styles.value}>{enhancedProfile.sanityData.position}</Text>
          </View>
        )}
        
        <View style={styles.profileRow}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{enhancedProfile.email || 'Not provided'}</Text>
        </View>
        
        {enhancedProfile.phone && (
          <View style={styles.profileRow}>
            <Text style={styles.label}>Phone:</Text>
            <Text style={styles.value}>{enhancedProfile.phone}</Text>
          </View>
        )}
        
        {enhancedProfile.team_id && (
          <View style={styles.profileRow}>
            <Text style={styles.label}>Team ID:</Text>
            <Text style={styles.value}>{enhancedProfile.team_id.slice(0, 8)}...</Text>
          </View>
        )}
      </View>

      {/* Basketball Stats (if available) */}
      {enhancedProfile.sanityData?.seasonStats && (
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Season Stats</Text>
          <View style={styles.basketballStatsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {enhancedProfile.sanityData.seasonStats.gamesPlayed || 0}
              </Text>
              <Text style={styles.statLabel}>Games</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {enhancedProfile.sanityData.seasonStats.points || 0}
              </Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {enhancedProfile.sanityData.seasonStats.rebounds || 0}
              </Text>
              <Text style={styles.statLabel}>Rebounds</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {enhancedProfile.sanityData.seasonStats.assists || 0}
              </Text>
              <Text style={styles.statLabel}>Assists</Text>
            </View>
          </View>
        </View>
      )}

      {/* Guardian Relationships (for players) */}
      {profileWithRelationships.role === 'player' && playerGuardians && playerGuardians.length > 0 && (
        <View style={styles.relationshipCard}>
          <Text style={styles.cardTitle}>My Guardians</Text>
          {playerGuardians.map((relationship) => (
            <View key={relationship.id} style={styles.relationshipRow}>
              <Text style={styles.relationshipText}>
                {formatGuardianRelationship(relationship)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Player Relationships (for guardians) */}
      {profileWithRelationships.role === 'guardian' && guardianPlayers && guardianPlayers.length > 0 && (
        <View style={styles.relationshipCard}>
          <Text style={styles.cardTitle}>My Players</Text>
          {guardianPlayers.map((relationship) => (
            <View key={relationship.id} style={styles.relationshipRow}>
              <Text style={styles.relationshipText}>
                {relationship.player ? formatUserName(relationship.player) : 'Unknown Player'}
                <Text style={styles.relationshipTypeText}>
                  {' '}({relationship.relationship_type.replace('_', ' ')})
                  {relationship.is_primary && ' - Primary'}
                </Text>
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Team Memberships */}
      {profileWithRelationships.team_memberships && profileWithRelationships.team_memberships.length > 0 && (
        <View style={styles.relationshipCard}>
          <Text style={styles.cardTitle}>Team Memberships</Text>
          {profileWithRelationships.team_memberships.map((membership) => (
            <View key={membership.id} style={styles.relationshipRow}>
              <Text style={styles.relationshipText}>
                Team: {membership.team_id.slice(0, 8)}... 
                <Text style={styles.relationshipTypeText}> ({membership.role})</Text>
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Quick Stats */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Quick Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {profileWithRelationships.role === 'player' 
                ? playerGuardians?.length || 0 
                : guardianPlayers?.length || 0}
            </Text>
            <Text style={styles.statLabel}>
              {profileWithRelationships.role === 'player' ? 'Guardians' : 'Players'}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {profileWithRelationships.team_memberships?.length || 0}
            </Text>
            <Text style={styles.statLabel}>Teams</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f97316',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    color: '#6b7280',
    marginBottom: 24,
    fontSize: 16,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 20,
  },
  
  // Card styles
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  relationshipCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  
  // Enhanced profile styles
  profileHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  
  // Profile row styles
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '400',
    flex: 2,
    textAlign: 'right',
  },
  roleValue: {
    fontSize: 14,
    color: '#f97316',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  
  // Relationship styles
  relationshipRow: {
    marginBottom: 8,
    paddingVertical: 4,
  },
  relationshipText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  relationshipTypeText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: 'normal',
  },
  
  // Stats styles
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  basketballStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f97316',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
});