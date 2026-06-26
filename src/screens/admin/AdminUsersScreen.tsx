import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import AdminStudentsScreen from './admin-students-screen';
import AdminTeachersScreen from './admin-teachers-screen';

type UserTab = 'students' | 'teachers';

export default function AdminUsersScreen() {
  const [activeUserTab, setActiveUserTab] = useState<UserTab>('students');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Main Purple Header */}
      <View style={styles.mainHeader}>
        <Text style={styles.mainHeaderTitle}>Manage Users</Text>
        <Text style={styles.mainHeaderSubtitle}>Students & Teachers</Text>
      </View>

      {/* Internal Segmented Tabs */}
      <View style={styles.internalTabsContainer}>
        <View style={styles.internalTabs}>
          <TouchableOpacity
            style={[
              styles.internalTab,
              activeUserTab === 'students' && styles.internalTabActive,
            ]}
            onPress={() => setActiveUserTab('students')}
          >
            <Text
              style={[
                styles.internalTabText,
                activeUserTab === 'students' && styles.internalTabTextActive,
              ]}
            >
              Students
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.internalTab,
              activeUserTab === 'teachers' && styles.internalTabActive,
            ]}
            onPress={() => setActiveUserTab('teachers')}
          >
            <Text
              style={[
                styles.internalTabText,
                activeUserTab === 'teachers' && styles.internalTabTextActive,
              ]}
            >
              Teachers
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content Area - This is where Students/Teachers screens render */}
      <View style={styles.contentContainer}>
        {activeUserTab === 'students' ? (
          <AdminStudentsScreen />
        ) : (
          <AdminTeachersScreen />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#7B2CBF', // Purple top
  },
  mainHeader: {
    backgroundColor: '#7B2CBF',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 8 : 12,
   paddingBottom: 8,           // Tighter
  },
  mainHeaderTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  mainHeaderSubtitle: {
    fontSize: 14,
    color: '#E9D5FF',
    marginTop: 4,
  },
  internalTabsContainer: {
    backgroundColor: '#7B2CBF',
    paddingHorizontal: 16,
   paddingBottom: 20,
  },
  internalTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 4,
  },
  internalTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  internalTabActive: {
    backgroundColor: '#FFFFFF',
  },
  internalTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#E9D5FF',
  },
  internalTabTextActive: {
    color: '#7B2CBF',
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    
  },
});