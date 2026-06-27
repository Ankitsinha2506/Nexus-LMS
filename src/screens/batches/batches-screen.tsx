import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AddBatchModal, { BatchFormData } from './AddBatchModal';

interface Batch {
  id: string;
  name: string;
  course: string;
  instructor: string;
  startDate: string;
  endDate: string;
  time: string;
  days: string;
  studentsCount: number;
  status: 'Active' | 'Upcoming' | 'Completed';
}

export default function BatchesScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Active' | 'Upcoming' | 'Completed'>('All');
  const [showAddBatch, setShowAddBatch] = useState(false);

  // ✅ NEW: track which batch is being edited (null = Add mode)
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);




  const [batches, setBatches] = useState<Batch[]>([
    { id: '1', name: 'Batch A - Jan 2026', course: 'Data Science & ML', instructor: 'Priya Sharma', startDate: 'Jan 15, 2026', endDate: 'Apr 15, 2026', time: '6:00 PM - 8:00 PM', days: 'Mon, Wed, Fri', studentsCount: 28, status: 'Active' },
    { id: '2', name: 'Batch B - Feb 2026', course: 'Data Science & ML', instructor: 'Priya Sharma', startDate: 'Feb 10, 2026', endDate: 'May 10, 2026', time: '5:00 PM - 7:00 PM', days: 'Tue, Thu, Sat', studentsCount: 22, status: 'Active' },
    { id: '3', name: 'Batch A - Jan 2026', course: 'Full Stack Development', instructor: 'Rajesh Kumar', startDate: 'Jan 10, 2026', endDate: 'May 10, 2026', time: '7:00 PM - 9:00 PM', days: 'Mon, Wed, Fri', studentsCount: 25, status: 'Active' },
    { id: '4', name: 'Batch B - Mar 2026', course: 'Full Stack Development', instructor: 'Rajesh Kumar', startDate: 'Mar 1, 2026', endDate: 'Jul 1, 2026', time: '6:30 PM - 9:00 PM', days: 'Tue, Thu', studentsCount: 12, status: 'Upcoming' },
    { id: '5', name: 'Batch A - Feb 2026', course: 'UI/UX Design', instructor: 'Amit Verma', startDate: 'Feb 1, 2026', endDate: 'Apr 1, 2026', time: '7:00 PM - 9:00 PM', days: 'Mon, Wed', studentsCount: 20, status: 'Active' },
    { id: '6', name: 'Batch A - Oct 2025', course: 'Cyber Security', instructor: 'Neha Gupta', startDate: 'Oct 1, 2025', endDate: 'Dec 31, 2025', time: '6:00 PM - 8:00 PM', days: 'Mon, Wed, Fri', studentsCount: 20, status: 'Completed' },
  ]);

  // ✅ NEW: open modal in Add mode
  const handleOpenAdd = () => {
    setEditingBatch(null);
    setShowAddBatch(true);
  };

  // ✅ NEW: open modal in Edit mode, pre-fill with batch data
  const handleOpenEdit = (batch: Batch) => {
    setEditingBatch(batch);
    setShowAddBatch(true);
  };

  // ✅ NEW: handles both Add and Edit on submit
  const handleModalSubmit = (data: BatchFormData) => {
    if (editingBatch) {
      // Edit mode — update existing batch
      setBatches(prev =>
        prev.map(b =>
          b.id === editingBatch.id
            ? {
              ...b,
              name: data.batchName,
              course: data.course,
              instructor: data.instructor,
              startDate: data.startDate,
              endDate: data.endDate,
              days: data.classDays.join(', '),
              status: data.status,
            }
            : b
        )
      );
      Alert.alert('Success', 'Batch updated successfully.');
    } else {
      // Add mode — create new batch
      const newBatch: Batch = {
        id: String(Date.now()),
        name: data.batchName,
        course: data.course,
        instructor: data.instructor,
        startDate: data.startDate,
        endDate: data.endDate,
        time: 'TBD',
        days: data.classDays.join(', '),
        studentsCount: 0,
        status: data.status,
      };
      setBatches(prev => [...prev, newBatch]);
      Alert.alert('Success', 'New batch created successfully.');
    }
    setShowAddBatch(false);
    setEditingBatch(null);
  };

  // ✅ NEW: delete with confirmation
  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Batch',
      'Are you sure you want to delete this batch?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setBatches(prev => prev.filter(b => b.id !== id));
            Alert.alert('Deleted', 'Batch removed successfully.');
          },
        },
      ]
    );
  };

  const filteredBatches = batches.filter(batch => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      (batch.name || '').toLowerCase().includes(query) ||
      (batch.course || '').toLowerCase().includes(query) ||
      (batch.instructor || '').toLowerCase().includes(query);

    if (activeFilter === 'All') return matchesSearch;
    return matchesSearch && batch.status === activeFilter;
  });

  const activeCount = batches.filter(b => b.status === 'Active').length;
  const upcomingCount = batches.filter(b => b.status === 'Upcoming').length;
  const completedCount = batches.filter(b => b.status === 'Completed').length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Purple Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Batches</Text>
            <Text style={styles.headerSubtitle}>{batches.length} total batches</Text>
          </View>

          {/* ✅ CHANGED: use handleOpenAdd */}
          <TouchableOpacity style={styles.addBtn} onPress={handleOpenAdd}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>


        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search batches, courses, instructors..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Horizontal Scrollable Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContainer}
        >
          {(['All', 'Active', 'Upcoming', 'Completed'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[styles.filterTab, activeFilter === filter && styles.filterTabActive]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterTabText, activeFilter === filter && styles.filterTabTextActive]}>
                {filter} {filter !== 'All' &&
                  `(${filter === 'Active' ? activeCount : filter === 'Upcoming' ? upcomingCount : completedCount})`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <AddBatchModal
        visible={showAddBatch}
        onClose={() => {
          setShowAddBatch(false);
          setEditingBatch(null);
        }}
        onSubmit={handleModalSubmit}
        editData={
          editingBatch
            ? {
              batchName: editingBatch.name,
              course: editingBatch.course,
              instructor: editingBatch.instructor,
              startDate: editingBatch.startDate,
              endDate: editingBatch.endDate,
              classDays: editingBatch.days.split(', '),
              status: editingBatch.status,
            }
            : null
        }
      />

      {/* White Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{upcomingCount}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#6B7280' }]}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>





        {/* Batch Cards */}
        {filteredBatches.map((batch) => (
          <View key={batch.id} style={styles.batchCard}>
            <View style={styles.cardHeader}>

              <View style={styles.iconContainer}>
                <Ionicons
                  name="book-outline"
                  size={28}
                  color="#FFF"
                />
              </View>

              <View style={styles.batchInfo}>
                <Text style={styles.batchName}>
                  {batch.name}
                </Text>

                <Text style={styles.courseName}>
                  {batch.course}
                </Text>
              </View>

              <View style={styles.headerRight}>

                <View
                  style={[
                    styles.statusBadge,
                    batch.status === 'Active'
                      ? styles.activeBadge
                      : batch.status === 'Upcoming'
                        ? styles.upcomingBadge
                        : styles.completedBadge,
                  ]}
                >
                  <Text style={styles.statusText}>
                    {batch.status}
                  </Text>
                </View>

                <TouchableOpacity>
                  <Ionicons
                    name="ellipsis-vertical"
                    size={18}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>

              </View>

            </View>

            <View style={styles.detailsContainer}>

              <View style={styles.detailItem}>
                <Ionicons
                  name="person-outline"
                  size={17}
                  color="#6B7280"
                />
                <Text style={styles.detailText}>
                  {batch.instructor}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons
                  name="time-outline"
                  size={17}
                  color="#6B7280"
                />
                <Text style={styles.detailText}>
                  {batch.time}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons
                  name="calendar-outline"
                  size={17}
                  color="#6B7280"
                />
                <Text style={styles.detailText}>
                  {batch.startDate}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons
                  name="calendar-outline"
                  size={17}
                  color="#6B7280"
                />
                <Text style={styles.detailText}>
                  {batch.endDate}
                </Text>
              </View>

            </View>

            <>
              <View style={styles.bottomRow}>

                <View style={styles.daysChip}>
                  <Text style={styles.daysText}>
                    {batch.days}
                  </Text>
                </View>

                <View style={styles.studentsRow}>
                  <Ionicons
                    name="people-outline"
                    size={16}
                    color="#6B7280"
                  />

                  <Text style={styles.studentsText}>
                    {batch.studentsCount} students
                  </Text>
                </View>

              </View>

              <View style={styles.buttonRow}>

                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => handleOpenEdit(batch)}
                >
                  <Ionicons name="create-outline" size={18} color="#7B2CBF" />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(batch.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.viewBtn}>
                  <Text style={styles.viewBtnText}>
                    View Students
                  </Text>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color="#FFF"
                  />
                </TouchableOpacity>

              </View>
            </>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#7B2CBF' },

  header: {
    backgroundColor: '#7B2CBF',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 15 : 20,     // ← Your requested value
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#E9D5FF',
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: '#FF7A00',
    width: 44,
    height: 44,
    borderRadius: 10,           // Changed to 10
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,        // Added shadow opacity
    shadowRadius: 6,
    elevation: 5,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1F2937',
  },

  filterScroll: {
    marginHorizontal: -4,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    minWidth: 70,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E9D5FF',
  },
  filterTabTextActive: {
    color: '#7B2CBF',
  },

  scrollView: { flex: 1, backgroundColor: '#F9FAFB' },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,   // ✅ enough space so last card clears the tab bar
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,

    // iOS Shadow
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,   // Increase to 0.1 or 0.15 for a darker shadow
    shadowRadius: 8,

    // Android Shadow
    elevation: 4,
  },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#6B7280' },

  batchCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  batchInfo: { flex: 1 },
  batchName: { fontSize: 16, fontWeight: 'bold' },
  courseName: { fontSize: 13, color: '#6B7280' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  activeBadge: { backgroundColor: '#DCFCE7' },
  upcomingBadge: { backgroundColor: '#FEF3C7' },
  completedBadge: { backgroundColor: '#F3F4F6' },
  statusText: { fontSize: 12, fontWeight: '600' },

  details: { gap: 8, marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 13, color: '#4B5563' },

  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  studentsCount: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  actionButtons: { flexDirection: 'row', gap: 12 },
  smallBtn: { padding: 6 },
  viewBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  headerRight: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 56,
  },

  detailsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
  },

  detailItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },

  daysChip: {
    backgroundColor: '#F3E8FF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },

  daysText: {
    color: '#7B2CBF',
    fontWeight: '600',
  },

  studentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  studentsText: {
    marginLeft: 6,
    color: '#6B7280',
    fontSize: 14,
  },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },

  editBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8B4FE',
    borderRadius: 12,
    paddingVertical: 12,
  },

  editText: {
    marginLeft: 6,
    color: '#7B2CBF',
    fontWeight: '600',
  },

  deleteBtn: {
    marginHorizontal: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },

  viewBtn: {
    flex: 1,
    backgroundColor: '#7B2CBF',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});