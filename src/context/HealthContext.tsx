import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

export type Habit = {
  id: string;
  name: string;
  completed: boolean;
};

interface HealthState {
  waterIntake: number;
  sleepHours: number;
  habitsList: Habit[];
  healthScore: number;
  nutritionCalories: number;
  hasCompletedOnboarding: boolean;
  setWaterIntake: React.Dispatch<React.SetStateAction<number>>;
  setSleepHours: React.Dispatch<React.SetStateAction<number>>;
  setHabitsList: React.Dispatch<React.SetStateAction<Habit[]>>;
  setHealthScore: React.Dispatch<React.SetStateAction<number>>;
  setNutritionCalories: React.Dispatch<React.SetStateAction<number>>;
  setHasCompletedOnboarding: React.Dispatch<React.SetStateAction<boolean>>;
}

const HealthContext = createContext<HealthState | undefined>(undefined);

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [waterIntake, setWaterIntake] = useState(0);
  const [sleepHours, setSleepHours] = useState(0);
  const [nutritionCalories, setNutritionCalories] = useState(0);
  const [habitsList, setHabitsList] = useState<Habit[]>([
    { id: '1', name: 'Morning Meditation', completed: false },
    { id: '2', name: 'Reading', completed: false },
    { id: '3', name: 'Stretching', completed: false },
  ]);
  const [healthScore, setHealthScore] = useState(0); // Score out of 100
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize Device ID and Fetch initial data from Supabase
  useEffect(() => {
    const initialize = async () => {
      let id = await AsyncStorage.getItem('device_id');
      if (!id) {
        // Generate a random device ID for this installation
        id = Math.random().toString(36).substring(2, 15);
        await AsyncStorage.setItem('device_id', id);
        
        // Insert a new row for this new device into Supabase
        await supabase.from('health_metrics').insert([{ device_id: id }]);
      }
      setDeviceId(id);

      // Fetch existing data for this device from Supabase
      const { data, error } = await supabase
        .from('health_metrics')
        .select('*')
        .eq('device_id', id)
        .single();
        
      if (data) {
        if (data.water_intake !== undefined) setWaterIntake(data.water_intake);
        if (data.sleep_hours !== undefined) setSleepHours(data.sleep_hours);
        if (data.nutrition_calories !== undefined) setNutritionCalories(data.nutrition_calories);
        if (data.health_score !== undefined) setHealthScore(data.health_score);
      }
      setIsLoaded(true);
    };

    initialize();
  }, []);

  // Sync data to Supabase whenever it changes
  useEffect(() => {
    if (!isLoaded || !deviceId) return;

    const syncData = async () => {
      const { error } = await supabase
        .from('health_metrics')
        .update({
          water_intake: waterIntake,
          sleep_hours: sleepHours,
          health_score: healthScore,
          nutrition_calories: nutritionCalories,
          updated_at: new Date().toISOString(),
        })
        .eq('device_id', deviceId);
        
      if (error) {
        console.error('Error syncing to Supabase:', error);
      }
    };

    // Debounce the sync slightly to prevent spamming the database
    const timeoutId = setTimeout(() => {
      syncData();
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [waterIntake, sleepHours, healthScore, nutritionCalories, isLoaded, deviceId]);

  return (
    <HealthContext.Provider
      value={{
        waterIntake,
        setWaterIntake,
        sleepHours,
        setSleepHours,
        nutritionCalories,
        setNutritionCalories,
        habitsList,
        setHabitsList,
        healthScore,
        setHealthScore,
        hasCompletedOnboarding,
        setHasCompletedOnboarding,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}
