import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Modal, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [heartRate, setHeartRate] = useState(72);
  const [calories, setCalories] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [speed, setSpeed] = useState(0);

  // Goals
  const targetCalories = 500;
  const targetSteps = 8000;

  // History
  const [history, setHistory] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const timerRef = useRef(null);

  // Load history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const savedHistory = await AsyncStorage.getItem('workoutHistory');
        if (savedHistory) setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.log(e);
      }
    };
    loadHistory();
  }, []);

  // Save workout
  const saveWorkout = async () => {
    if (time === 0) return;
    const workout = {
      id: Date.now(),
      date: new Date().toLocaleDateString('vi-VN'),
      duration: `${Math.floor(time / 60)}:${(time % 60).toString().padStart(2, '0')}`,
      calories: Math.floor(calories),
      steps: steps,
      distance: distance.toFixed(2),
    };
    const newHistory = [workout, ...history];
    setHistory(newHistory);
    await AsyncStorage.setItem('workoutHistory', JSON.stringify(newHistory));
  };

  // Timer
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTime(prev => prev + 1);
        setHeartRate(prev => Math.min(185, Math.max(72, prev + (Math.random() * 8 - 3))));
        setCalories(prev => prev + 1.3);
        setSteps(prev => prev + 15);
        setDistance(prev => prev + 0.015);
        setSpeed(prev => Math.max(3, Math.min(12, prev + (Math.random() * 1.2 - 0.6))));
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => setIsRunning(true);
  const pauseWorkout = () => {
    setIsRunning(false);
    saveWorkout();
  };
  const finishWorkout = () => {
    setIsRunning(false);
    saveWorkout();
    setTimeout(() => {
      setTime(0);
      setHeartRate(72);
      setCalories(0);
      setSteps(0);
      setDistance(0);
      setSpeed(0);
    }, 500);
  };
  const resetWorkout = () => {
    setIsRunning(false);
    setTime(0);
    setHeartRate(72);
    setCalories(0);
    setSteps(0);
    setDistance(0);
    setSpeed(0);
  };

  const renderHistoryItem = ({ item }) => (
    <View style={styles.historyItem}>
      <View>
        <Text style={styles.historyDate}>{item.date}</Text>
        <Text style={styles.historyDuration}>{item.duration}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.historyValue}>{item.calories} cal</Text>
        <Text style={styles.historyValue}>{item.steps} steps • {item.distance} km</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Health Measure</Text>

      {/* Goal Progress */}
      <View style={styles.goalContainer}>
        <Text style={styles.goalTitle}>Today's Goal</Text>
        <View style={styles.progressRow}>
          <View style={styles.progressItem}>
            <Text style={styles.progressLabel}>Calories</Text>
            <Text style={styles.progressValue}>{Math.floor(calories)} / {targetCalories}</Text>
          </View>
          <View style={styles.progressItem}>
            <Text style={styles.progressLabel}>Steps</Text>
            <Text style={styles.progressValue}>{steps} / {targetSteps}</Text>
          </View>
        </View>
      </View>

      {/* Main Circle - Mô phỏng đồng hồ đeo tay */}
      <View style={styles.circleContainer}>
        <View style={styles.bigCircle}>
          {/* Timer */}
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={38} color="#00D4FF" />
            <Text style={styles.timerText}>{formatTime(time)}</Text>
          </View>

          {/* Metrics - 2 hàng, mỗi hàng 2 metric */}
          <View style={styles.metricsContainer}>
            <View style={styles.metricsRow}>
              <View style={styles.metric}>
                <Ionicons name="heart" size={32} color="#FF4D4D" />
                <Text style={styles.metricValue}>{Math.floor(heartRate)}</Text>
                <Text style={styles.metricLabel}>bpm</Text>
              </View>

              <View style={styles.metric}>
                <Ionicons name="flame" size={32} color="#FF9800" />
                <Text style={styles.metricValue}>{Math.floor(calories)}</Text>
                <Text style={styles.metricLabel}>cal</Text>
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metric}>
                <Ionicons name="walk" size={32} color="#4CAF50" />
                <Text style={styles.metricValue}>{steps}</Text>
                <Text style={styles.metricLabel}>steps</Text>
              </View>

              <View style={styles.metric}>
                <Ionicons name="location" size={32} color="#00D4FF" />
                <Text style={styles.metricValue}>{distance.toFixed(2)}</Text>
                <Text style={styles.metricLabel}>km</Text>
              </View>
            </View>
          </View>

          {/* Speed */}
          <View style={styles.speedContainer}>
            <Text style={styles.speedLabel}>SPEED</Text>
            <Text style={styles.speedValue}>{speed.toFixed(1)} <Text style={styles.speedUnit}>km/h</Text></Text>
          </View>
        </View>
      </View>

      {/* Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.startButton, isRunning && styles.disabled]} 
          onPress={startWorkout} 
          disabled={isRunning}
        >
          <Text style={styles.buttonText}>START</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.pauseButton]} 
          onPress={pauseWorkout}
        >
          <Text style={styles.buttonText}>PAUSE</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.finishButton]} 
          onPress={finishWorkout}
        >
          <Text style={styles.buttonText}>FINISH</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomButtons}>
        <TouchableOpacity onPress={resetWorkout} style={styles.bottomBtn}>
          <Ionicons name="refresh" size={26} color="#88E0FF" />
          <Text style={styles.bottomBtnText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.bottomBtn}>
          <Ionicons name="list" size={26} color="#00D4FF" />
          <Text style={styles.bottomBtnText}>History</Text>
        </TouchableOpacity>
      </View>

      {/* History Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Workout History</Text>
          <FlatList
            data={history}
            keyExtractor={item => item.id.toString()}
            renderItem={renderHistoryItem}
            ListEmptyComponent={<Text style={styles.emptyText}>Chưa có buổi tập nào</Text>}
          />
          <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeButtonText}>Đóng</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1421', // Nền tối xanh đen
    alignItems: 'center',
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#00D4FF',
    marginBottom: 12,
    letterSpacing: 1,
  },

  // Goal
  goalContainer: {
    width: '88%',
    backgroundColor: '#13213A',
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
  },
  goalTitle: {
    color: '#00D4FF',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 10,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  progressItem: {
    alignItems: 'center',
  },
  progressLabel: {
    color: '#8CA3C2',
    fontSize: 13,
    marginBottom: 4,
  },
  progressValue: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '700',
  },

  // Circle Container
  circleContainer: {
    width: 340,
    height: 340,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  bigCircle: {
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#13213A',
    borderWidth: 18,
    borderColor: '#00D4FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 35,
    elevation: 25,
  },

  // Timer
  timerContainer: {
    alignItems: 'center',
    marginBottom: 18,
  },
  timerText: {
    fontSize: 54,
    fontWeight: '700',
    color: '#00D4FF',
    letterSpacing: 4,
    marginTop: 6,
  },

  // Metrics
  metricsContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 18,
  },
  metric: {
    alignItems: 'center',
    width: 78,
  },
  metricValue: {
    fontSize: 23,
    fontWeight: '700',
    color: '#fff',
    marginTop: 6,
  },
  metricLabel: {
    fontSize: 12.5,
    color: '#8CA3C2',
    marginTop: 2,
  },

  // Speed
  speedContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  speedLabel: {
    fontSize: 13,
    color: '#8CA3C2',
    letterSpacing: 1,
  },
  speedValue: {
    fontSize: 26,
    fontWeight: '700',
    color: '#00D4FF',
  },
  speedUnit: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8CA3C2',
  },

  // Buttons
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    width: 108,
    height: 58,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButton: { backgroundColor: '#00D4FF' },
  pauseButton: { backgroundColor: '#1E2A44' },
  finishButton: { backgroundColor: '#22C55E' },
  disabled: { opacity: 0.45 },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Bottom buttons
  bottomButtons: {
    flexDirection: 'row',
    gap: 50,
    marginTop: 45,
  },
  bottomBtn: {
    alignItems: 'center',
  },
  bottomBtnText: {
    color: '#8CA3C2',
    marginTop: 6,
    fontSize: 14,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#0A1421',
    padding: 20,
  },
  modalTitle: {
    fontSize: 26,
    color: '#00D4FF',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#13213A',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  historyDate: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  historyDuration: {
    color: '#8CA3C2',
    fontSize: 15,
    marginTop: 4,
  },
  historyValue: {
    color: '#00D4FF',
    fontSize: 15.5,
    textAlign: 'right',
  },
  emptyText: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 80,
    fontSize: 16,
  },
  closeButton: {
    backgroundColor: '#00D4FF',
    padding: 16,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 20,
  },
  closeButtonText: {
    color: '#0A1421',
    fontWeight: '700',
    fontSize: 18,
  },
});