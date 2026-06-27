import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, ScrollView,
    StyleSheet, Modal, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
    DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STATUSES = ['Upcoming', 'Active', 'Completed'] as const;
type Status = typeof STATUSES[number];

export interface BatchFormData {
    batchName: string;
    course: string;
    instructor: string;
    startDate: string;
    endDate: string;
    classDays: string[];
    status: Status;
}

interface Props {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: BatchFormData) => void;
    editData?: BatchFormData | null;
}

// ✅ Helper: format Date object → "DD/MM/YYYY" display string
const formatDate = (date: Date): string => {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
};

// ✅ Helper: parse "DD/MM/YYYY" string back to Date (for edit pre-fill)
const parseDate = (str: string): Date => {
    if (!str || !str.includes('/')) return new Date();
    const [dd, mm, yyyy] = str.split('/');
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
};

export default function AddBatchModal({ visible, onClose, onSubmit, editData }: Props) {
    const isEditMode = !!editData;

    const [batchName, setBatchName] = useState('');
    const [course, setCourse] = useState('');
    const [instructor, setInstructor] = useState('');

    // ✅ Store actual Date objects for the picker, display string separately
    const [startDateObj, setStartDateObj] = useState<Date>(new Date());
    const [endDateObj, setEndDateObj] = useState<Date>(new Date());
    const [startDateStr, setStartDateStr] = useState('');
    const [endDateStr, setEndDateStr] = useState('');

    // ✅ iOS only: controls inline picker visibility
    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    const [classDays, setClassDays] = useState<string[]>([]);
    const [status, setStatus] = useState<Status>('Upcoming');

    // Pre-fill on edit mode
    useEffect(() => {
        if (editData) {
            setBatchName(editData.batchName);
            setCourse(editData.course);
            setInstructor(editData.instructor);
            setClassDays(editData.classDays);
            setStatus(editData.status);
            if (editData.startDate) {
                const d = parseDate(editData.startDate);
                setStartDateObj(d);
                setStartDateStr(editData.startDate);
            }
            if (editData.endDate) {
                const d = parseDate(editData.endDate);
                setEndDateObj(d);
                setEndDateStr(editData.endDate);
            }
        } else {
            setBatchName('');
            setCourse('');
            setInstructor('');
            setStartDateObj(new Date());
            setEndDateObj(new Date());
            setStartDateStr('');
            setEndDateStr('');
            setClassDays([]);
            setStatus('Upcoming');
        }
        // Close any open iOS pickers when modal re-opens
        setShowStartPicker(false);
        setShowEndPicker(false);
    }, [editData, visible]);

    // ✅ Android: use imperative API (opens native dialog)
    const openAndroidPicker = (field: 'start' | 'end') => {
        const currentDate = field === 'start' ? startDateObj : endDateObj;
        const minDate = field === 'end' ? startDateObj : undefined;

        DateTimePickerAndroid.open({
            value: currentDate,
            mode: 'date',
            minimumDate: minDate,
            onChange: (event, selected) => {
                if (event.type === 'set' && selected) {
                    if (field === 'start') {
                        setStartDateObj(selected);
                        setStartDateStr(formatDate(selected));
                        // Reset end date if it's before new start date
                        if (endDateObj < selected) {
                            setEndDateObj(selected);
                            setEndDateStr(formatDate(selected));
                        }
                    } else {
                        setEndDateObj(selected);
                        setEndDateStr(formatDate(selected));
                    }
                }
            },
        });
    };

    // ✅ iOS: toggle inline picker below the tapped field
    const openIOSPicker = (field: 'start' | 'end') => {
        if (field === 'start') {
            setShowStartPicker(prev => !prev);
            setShowEndPicker(false);
        } else {
            setShowEndPicker(prev => !prev);
            setShowStartPicker(false);
        }
    };

    const handleDatePress = (field: 'start' | 'end') => {
        if (Platform.OS === 'android') {
            openAndroidPicker(field);
        } else {
            openIOSPicker(field);
        }
    };

    const toggleDay = (day: string) => {
        setClassDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleSubmit = () => {
        if (!batchName.trim() || !course.trim() || !instructor.trim()) {
            Alert.alert('Validation Error', 'Please fill in Batch Name, Course, and Instructor.');
            return;
        }
        if (!startDateStr || !endDateStr) {
            Alert.alert('Validation Error', 'Please select Start Date and End Date.');
            return;
        }
        if (classDays.length === 0) {
            Alert.alert('Validation Error', 'Please select at least one Class Day.');
            return;
        }
        onSubmit({
            batchName, course, instructor,
            startDate: startDateStr,
            endDate: endDateStr,
            classDays, status,
        });
        handleClose();
    };

    const handleClose = () => {
        setShowStartPicker(false);
        setShowEndPicker(false);
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={20} color="#fff" />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle}>
                            {isEditMode ? 'Edit Batch' : 'Add New Batch'}
                        </Text>
                        <Text style={styles.headerSub}>
                            {isEditMode ? 'Update batch details' : 'Fill in batch details'}
                        </Text>
                    </View>
                </View>

                <ScrollView
                    style={styles.body}
                    contentContainerStyle={{ paddingBottom: 24 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* ── Basic Information ── */}
                    <Text style={styles.sectionLabel}>BASIC INFORMATION</Text>
                    <View style={styles.card}>
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>Batch Name <Text style={styles.req}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. Batch A – Jan 2026"
                                placeholderTextColor="#bbb"
                                value={batchName}
                                onChangeText={setBatchName}
                            />
                        </View>
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>Course <Text style={styles.req}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. Data Science & ML"
                                placeholderTextColor="#bbb"
                                value={course}
                                onChangeText={setCourse}
                            />
                        </View>
                        <View style={[styles.field, { marginBottom: 0 }]}>
                            <Text style={styles.fieldLabel}>Instructor <Text style={styles.req}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. Priya Sharma"
                                placeholderTextColor="#bbb"
                                value={instructor}
                                onChangeText={setInstructor}
                            />
                        </View>
                    </View>

                    {/* ── Schedule ── */}
                    <Text style={styles.sectionLabel}>SCHEDULE</Text>
                    <View style={styles.card}>

                        {/* Date Row */}
                        {/* Date buttons row — always side by side */}
                        <View style={styles.dateRow}>
                            <View style={styles.dateCol}>
                                <Text style={styles.fieldLabelSm}>Start Date <Text style={styles.req}>*</Text></Text>
                                <TouchableOpacity style={[styles.dateInput, showStartPicker && styles.dateInputActive]}
                                    onPress={() => handleDatePress('start')} activeOpacity={0.7}>
                                    <Text style={[styles.datePlaceholder, startDateStr ? styles.dateValue : null]}>
                                        {startDateStr || 'DD/MM/YYYY'}
                                    </Text>
                                    <Ionicons name="calendar-outline" size={15} color={showStartPicker ? '#7B2CBF' : '#aaa'} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.dateCol}>
                                <Text style={styles.fieldLabelSm}>End Date <Text style={styles.req}>*</Text></Text>
                                <TouchableOpacity style={[styles.dateInput, showEndPicker && styles.dateInputActive]}
                                    onPress={() => handleDatePress('end')} activeOpacity={0.7}>
                                    <Text style={[styles.datePlaceholder, endDateStr ? styles.dateValue : null]}>
                                        {endDateStr || 'DD/MM/YYYY'}
                                    </Text>
                                    <Ionicons name="calendar-outline" size={15} color={showEndPicker ? '#7B2CBF' : '#aaa'} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* ✅ Single picker sits OUTSIDE the columns — spans full card width */}
                        {Platform.OS === 'ios' && (showStartPicker || showEndPicker) && (
                            <View style={styles.iosPickerWrapper}>
                                <DateTimePicker
                                    value={showStartPicker ? startDateObj : endDateObj}
                                    mode="date"
                                    display="inline"
                                    themeVariant="light"
                                    minimumDate={showEndPicker ? startDateObj : undefined}
                                    onChange={(event, selected) => {
                                        if (selected) {
                                            if (showStartPicker) {
                                                setStartDateObj(selected);
                                                setStartDateStr(formatDate(selected));
                                                if (endDateObj < selected) {
                                                    setEndDateObj(selected);
                                                    setEndDateStr(formatDate(selected));
                                                }
                                            } else {
                                                setEndDateObj(selected);
                                                setEndDateStr(formatDate(selected));
                                            }
                                        }
                                    }}
                                    style={styles.iosPicker}
                                />
                                <TouchableOpacity style={styles.iosDoneBtn}
                                    onPress={() => { setShowStartPicker(false); setShowEndPicker(false); }}>
                                    <Text style={styles.iosDoneLabel}>
                                        {showStartPicker ? 'Start date selected' : 'End date selected'}
                                    </Text>
                                    <Text style={styles.iosDoneBtnText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Class Days */}
                        <View style={[styles.field, { marginBottom: 0, marginTop: 14 }]}>
                            <Text style={styles.fieldLabel}>Class Days <Text style={styles.req}>*</Text></Text>
                            <View style={styles.daysRow}>
                                {DAYS.map(day => (
                                    <TouchableOpacity
                                        key={day}
                                        style={[styles.dayChip, classDays.includes(day) && styles.dayChipActive]}
                                        onPress={() => toggleDay(day)}
                                    >
                                        <Text style={[styles.dayText, classDays.includes(day) && styles.dayTextActive]}>
                                            {day}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* ── Status ── */}
                    <Text style={styles.sectionLabel}>STATUS</Text>
                    <View style={styles.card}>
                        <Text style={styles.fieldLabel}>Status</Text>
                        <View style={styles.statusRow}>
                            {STATUSES.map(s => (
                                <TouchableOpacity
                                    key={s}
                                    style={[styles.statusBtn, status === s && styles.statusBtnActive]}
                                    onPress={() => setStatus(s)}
                                >
                                    <Text style={[styles.statusText, status === s && styles.statusTextActive]}>
                                        {s}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </ScrollView>

                {/* Bottom Buttons */}
                <View style={styles.bottomBar}>
                    <TouchableOpacity style={styles.createBtn} onPress={handleSubmit}>
                        <Text style={styles.createBtnText}>
                            {isEditMode ? 'Save Changes' : 'Create Batch'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={handleClose}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#7B2CBF' },
    header: {
        backgroundColor: '#7B2CBF',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 16,
    },
    backBtn: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center', justifyContent: 'center',
    },
    headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
    body: { flex: 1, backgroundColor: '#f0f0f0', paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: {
        fontSize: 11, fontWeight: '600', color: '#888',
        letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 6, marginTop: 4,
    },
    card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12 },
    field: { marginBottom: 14 },
    fieldLabel: { fontSize: 13, color: '#444', marginBottom: 5 },
    fieldLabelSm: { fontSize: 12, color: '#444', marginBottom: 5 },
    req: { color: '#E24B4A' },
    input: {
        height: 40, borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
        paddingHorizontal: 12, fontSize: 14, color: '#222', backgroundColor: '#fafafa',
    },
    dateRow: { flexDirection: 'row', gap: 10 },
    // ✅ Named column style — clean and reusable
    dateCol: { flex: 1 },
    dateInput: {
        height: 40, borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
        paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', backgroundColor: '#fafafa',
    },
    // ✅ NEW: highlight border when picker is open (iOS)
    dateInputActive: {
        borderColor: '#7B2CBF',
        backgroundColor: '#faf5ff',
    },
    datePlaceholder: { fontSize: 13, color: '#bbb', flex: 1 },
    // ✅ NEW: filled date value looks different from placeholder
    dateValue: { color: '#222', fontWeight: '500' },
    // ✅ NEW: iOS inline picker container
    iosPickerWrapper: {
  marginTop: 12,
  borderWidth: 1,
  borderColor: '#ede9fe',
  borderRadius: 14,
  backgroundColor: '#fff',
  // ✅ overflow: 'hidden' REMOVED — was clipping the calendar grid
},
iosPicker: {
  // ✅ No width set — fills full-width parent naturally
},
iosDoneBtn: {
  flexDirection: 'row',               // ✅ label + Done side by side
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingVertical: 12,
  borderTopWidth: 1,
  borderTopColor: '#ede9fe',
  backgroundColor: '#faf5ff',        // ✅ soft purple tint
  borderBottomLeftRadius: 14,
  borderBottomRightRadius: 14,
},
iosDoneLabel: {
  fontSize: 13,
  color: '#9b6dcd',                  // ✅ NEW — shows "Start date selected" hint
},
iosDoneBtnText: {
  color: '#7B2CBF',
  fontSize: 15,
  fontWeight: '700',
},
    daysRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 },
    dayChip: {
        width: 38, height: 38, borderRadius: 19, borderWidth: 1,
        borderColor: '#ddd', backgroundColor: '#fff',
        alignItems: 'center', justifyContent: 'center',
    },
    dayChipActive: { backgroundColor: '#7B2CBF', borderColor: '#7B2CBF' },
    dayText: { fontSize: 12, fontWeight: '500', color: '#555' },
    dayTextActive: { color: '#fff' },
    statusRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
    statusBtn: {
        flex: 1, height: 38, borderRadius: 10, borderWidth: 1,
        borderColor: '#ddd', backgroundColor: '#fff',
        alignItems: 'center', justifyContent: 'center',
    },
    statusBtnActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
    statusText: { fontSize: 13, color: '#555' },
    statusTextActive: { color: '#fff', fontWeight: '500' },
    bottomBar: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 14, paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 16 : 12,
        gap: 8,
    },
    createBtn: {
        height: 50, backgroundColor: '#7B2CBF', borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
    },
    createBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    cancelBtn: {
        height: 44, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1,
        borderColor: '#ddd', alignItems: 'center', justifyContent: 'center',
    },
    cancelBtnText: { color: '#555', fontSize: 15 },
});