import { useState, useEffect, useCallback } from 'react';

// Helpers
const randomOffset = (min, max) => Math.random() * (max - min) + min;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const generateECGPoint = (tick, state) => {
  // Simple realistic-looking ECG simulation
  // 60 BPM = 1 beat per sec. Tick is 1 sec / 5 points = 200ms per point.
  // We'll just generate an arbitrary waveform that pulses
  const phase = tick % 10;
  
  if (state.active && state.scenario === 'cardiac') {
    // Irregular ST elevation / arrhythmia
    if (phase === 0) return 0.5;
    if (phase === 1) return 2.0;    // Spike
    if (phase === 2) return -1.5;   // Deep drop
    if (phase === 3) return 1.0;    // Elevated ST segment
    if (phase === 4) return 1.0;
    if (phase === 5) return 0.8;
    return randomOffset(-0.2, 0.2);
  }

  // Normal sinus rhythm
  if (phase === 0) return 0.2;  // P wave
  if (phase === 1) return -0.1; // Q
  if (phase === 2) return 1.8;  // R wave peak
  if (phase === 3) return -0.4; // S
  if (phase === 4) return 0.1;  // ST segment
  if (phase === 6) return 0.4;  // T wave
  return randomOffset(-0.05, 0.05); // baseline noise
};

const BASE_VITALS = {
  heartRate: 72,
  spo2: 98,
  temperature: 36.5,
  hrv: 45,
  steps: 2500,
  calories: 120,
  stressLevel: 'Low',
  uvIndex: 2,
  hydration: 75,
};

export function useHealthSimulator() {
  const [vitals, setVitals] = useState({ ...BASE_VITALS });
  const [ecgData, setEcgData] = useState(Array(50).fill(0));
  const [emergencyState, setEmergencyState] = useState({ active: false, scenario: null, countdown: 30, readings: null });
  const [tick, setTick] = useState(0);

  const getStressLevel = (hrv) => {
    if (hrv > 50) return 'Low';
    if (hrv > 30) return 'Moderate';
    return 'High';
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);

      setVitals(prev => {
        let newVitals = { ...prev };

        if (emergencyState.active) {
          switch (emergencyState.scenario) {
            case 'cardiac':
              // Spikes and drops for heart attack
              newVitals.heartRate = clamp(newVitals.heartRate + randomOffset(2, 6), 135, 155);
              newVitals.spo2 = clamp(newVitals.spo2 - randomOffset(0.5, 2), 85, 89);
              newVitals.hrv = clamp(newVitals.hrv - 5, 10, 20);
              break;
            case 'fall':
              newVitals.heartRate = clamp(newVitals.heartRate + randomOffset(1, 4), 90, 110);
              // Accelerometer spike logic handled mostly via UI/alert state, but we show elevated HR
              break;
            case 'asthma':
              newVitals.spo2 = clamp(newVitals.spo2 - randomOffset(0.5, 1), 88, 91);
              newVitals.heartRate = clamp(newVitals.heartRate + randomOffset(1, 3), 95, 115);
              break;
          }
        } else {
          // Normal baseline drift
          newVitals.heartRate = Math.round(clamp(newVitals.heartRate + randomOffset(-2, 2), 64, 80));
          newVitals.spo2 = Math.round(clamp(newVitals.spo2 + randomOffset(-0.5, 0.5), 96, 100));
          newVitals.temperature = Number(clamp(newVitals.temperature + randomOffset(-0.1, 0.1), 36.1, 37.2).toFixed(1));
          newVitals.hrv = Math.round(clamp(newVitals.hrv + randomOffset(-1, 1), 35, 65));
          
          // Slow incremental logic
          if (tick % 5 === 0) newVitals.steps += Math.round(randomOffset(0, 3));
          if (tick % 60 === 0) newVitals.calories += 1;
        }

        newVitals.stressLevel = getStressLevel(newVitals.hrv);
        return newVitals;
      });

      // Update ECG wave
      setEcgData(prev => {
        const newPoint = generateECGPoint(tick, emergencyState);
        const newArr = [...prev.slice(1), newPoint];
        return newArr;
      });

      // Update Countdown
      if (emergencyState.active && emergencyState.countdown > 0) {
        setEmergencyState(prev => ({
          ...prev,
          countdown: prev.countdown - 1
        }));
      }

    }, 1000);

    return () => clearInterval(interval);
  }, [emergencyState.active, emergencyState.scenario, emergencyState.countdown, tick]);

  const triggerEmergency = useCallback((scenario) => {
    // Capture current vitals for snapshot context
    setEmergencyState({
      active: true,
      scenario,
      countdown: 30,
      readings: { ...vitals }
    });
  }, [vitals]);

  const resetEmergency = useCallback(() => {
    setEmergencyState({ active: false, scenario: null, countdown: 30, readings: null });
    // Soft reset vitals back towards normal
    setVitals({ ...BASE_VITALS });
  }, []);

  return {
    vitals,
    ecgData,
    triggerEmergency,
    resetEmergency,
    emergencyState,
  };
}
