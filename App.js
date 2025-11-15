import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@burrito_tracker_data';

function BurritoTrackerApp() {
  const [burritoCounts, setBurritoCounts] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Load data from AsyncStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  // Save data whenever burritoCounts changes
  useEffect(() => {
    saveData();
  }, [burritoCounts]);

  const loadData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        setBurritoCounts(JSON.parse(jsonValue));
      }
    } catch (e) {
      console.error('Error loading data:', e);
    }
  };

  const saveData = async () => {
    try {
      const jsonValue = JSON.stringify(burritoCounts);
      await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
      console.error('Error saving data:', e);
    }
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setModalVisible(true);
  };

  const addBurrito = (amount) => {
    const currentCount = burritoCounts[selectedDate] || 0;
    const newCount = currentCount + amount;

    setBurritoCounts({
      ...burritoCounts,
      [selectedDate]: newCount,
    });

    setModalVisible(false);
  };

  const getTodayCount = () => {
    const today = new Date().toISOString().split('T')[0];
    return burritoCounts[today] || 0;
  };

  // Format marked dates for calendar
  const getMarkedDates = () => {
    const marked = {};
    Object.keys(burritoCounts).forEach((date) => {
      const count = burritoCounts[date];
      if (count > 0) {
        marked[date] = {
          marked: true,
          dotColor: '#8B4513',
          customStyles: {
            container: {
              backgroundColor: '#FFE4B5',
            },
            text: {
              color: '#000',
              fontWeight: 'bold',
            },
          },
        };
      }
    });
    return marked;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>🌯 Burrito Tracker</Text>
        <Text style={styles.subtitle}>
          Today's count: {getTodayCount()} {getTodayCount() === 1 ? 'burrito' : 'burritos'}
        </Text>
      </View>

      <Calendar
        style={styles.calendar}
        current={currentMonth}
        onDayPress={handleDayPress}
        onMonthChange={(month) => {
          setCurrentMonth(month.dateString);
        }}
        markedDates={getMarkedDates()}
        markingType={'custom'}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#8B4513',
          selectedDayBackgroundColor: '#D2691E',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#D2691E',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          monthTextColor: '#8B4513',
          textMonthFontWeight: 'bold',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 14,
        }}
        dayComponent={({date, state}) => {
          if (!date) return <View />;
          const count = burritoCounts[date.dateString];
          const isToday = date.dateString === new Date().toISOString().split('T')[0];
          const isDisabled = state === 'disabled';

          return (
            <TouchableOpacity
              style={[
                styles.dayContainer,
                count > 0 && styles.dayWithBurritos,
                isToday && styles.todayContainer
              ]}
              onPress={() => !isDisabled && handleDayPress(date)}
              disabled={isDisabled}
            >
              <Text style={[
                styles.dayText,
                isToday && styles.todayText,
                isDisabled && styles.disabledText
              ]}>
                {date.day}
              </Text>
              {count > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>🌯 {count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.legendContainer}>
        <Text style={styles.legendText}>Tap any date to add burritos! 🌯</Text>
      </View>

      {/* Add Burrito Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Add Burritos
            </Text>
            <Text style={styles.modalDate}>
              {selectedDate}
            </Text>
            <Text style={styles.currentCountText}>
              Current: {burritoCounts[selectedDate] || 0} {(burritoCounts[selectedDate] || 0) === 1 ? 'burrito' : 'burritos'}
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.halfButton]}
                onPress={() => addBurrito(0.5)}
              >
                <Text style={styles.buttonText}>+ 0.5 🌯</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.fullButton]}
                onPress={() => addBurrito(1)}
              >
                <Text style={styles.buttonText}>+ 1 🌯</Text>
              </TouchableOpacity>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <BurritoTrackerApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8DC',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#8B4513',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFE4B5',
  },
  calendar: {
    margin: 10,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 65,
    width: 42,
    borderRadius: 8,
    padding: 4,
  },
  dayWithBurritos: {
    backgroundColor: '#FFE4B5',
    borderWidth: 2,
    borderColor: '#D2691E',
  },
  todayContainer: {
    backgroundColor: '#FFA07A',
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  dayText: {
    fontSize: 16,
    color: '#2d4150',
    fontWeight: '600',
  },
  todayText: {
    color: '#8B4513',
    fontWeight: 'bold',
  },
  disabledText: {
    color: '#d9e1e8',
  },
  countBadge: {
    marginTop: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  countText: {
    fontSize: 10,
    color: '#8B4513',
    fontWeight: 'bold',
  },
  legendContainer: {
    padding: 20,
    alignItems: 'center',
  },
  legendText: {
    fontSize: 16,
    color: '#8B4513',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#8B4513',
  },
  modalDate: {
    fontSize: 16,
    marginBottom: 10,
    color: '#666',
  },
  currentCountText: {
    fontSize: 18,
    marginBottom: 20,
    color: '#8B4513',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  halfButton: {
    backgroundColor: '#FFB347',
  },
  fullButton: {
    backgroundColor: '#D2691E',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
  },
  closeButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
