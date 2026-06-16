import { Redirect } from 'expo-router';
import { View, Text, Pressable } from 'react-native';
import { useHealth } from '../context/HealthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic } from 'lucide-react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, withSequence, Easing, useSharedValue } from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import HealthScoreRing from '../components/HealthScoreRing';
import WaterBottle from '../components/WaterBottle';
import NutritionCard from '../components/NutritionCard';
import { useAudioRecorder, AudioModule, RecordingPresets } from 'expo-audio';
import { processVoiceCommand } from '../services/AIService';
import * as Speech from 'expo-speech';

export default function Home() {
  const { hasCompletedOnboarding } = useHealth();

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-obsidian">
      <View className="flex-1 px-6 py-4">
        <Text className="text-white text-3xl font-bold mb-6">Dashboard</Text>
        
        <View className="flex-1 flex-row flex-wrap justify-between">
          <View className="w-full mb-6 items-center">
            <HealthScoreRing />
          </View>
          <View className="w-full flex-row justify-between items-end h-64">
             <View className="items-center w-1/2">
                <Text className="text-lavender mb-4 font-semibold text-lg">Hydration</Text>
                <WaterBottle />
             </View>
             <View className="w-1/2 justify-end mb-4">
                <NutritionCard />
             </View>
          </View>
        </View>
        
        <VoiceFAB />
      </View>
    </SafeAreaView>
  );
}

function VoiceFAB() {
  const pulseAnim = useSharedValue(1);
  const { setWaterIntake, setSleepHours, setNutritionCalories, setHabitsList } = useHealth();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    (async () => {
      // Request microphone permissions as requested
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        console.warn('Microphone permission not granted');
        return;
      }
      
      // Configure the audio session to actually allow recording
      import('expo-audio').then(async (expoAudio) => {
        await expoAudio.setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
      });
    })();
  }, []);

  useEffect(() => {
    pulseAnim.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const handlePressIn = async () => {
    try {
      if (isProcessing) return;
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (err) {
      console.warn("Failed to start recording", err);
    }
  };

  const handlePressOut = async () => {
    try {
      if (isProcessing) return;
      await audioRecorder.stop();
      
      // Save the URI before preparing a new recording
      const uri = audioRecorder.uri;
      
      // Wait a moment for the filesystem to register the released file
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (uri) {
        setIsProcessing(true);
        // Pass URI to AI Service (which now reads the audio and sends to Gemini)
        const parsedData = await processVoiceCommand(uri);
        
        if (parsedData.actions && Array.isArray(parsedData.actions)) {
          parsedData.actions.forEach((result: any) => {
            if (result.action === 'log_water' && result.amount) {
              setWaterIntake(prev => prev + result.amount);
            } else if (result.action === 'log_sleep' && result.duration_hours) {
              setSleepHours(prev => prev + result.duration_hours);
            } else if (result.action === 'log_nutrition' && result.calories) {
              setNutritionCalories(prev => prev + result.calories);
            } else if (result.action === 'log_habit' && result.habit_name) {
              setHabitsList(prev => prev.map(h => 
                h.name.toLowerCase().includes(result.habit_name.toLowerCase()) 
                  ? { ...h, completed: result.status ?? true }
                  : h
              ));
            }
          });
        }

        if (parsedData.spoken_response) {
          Speech.speak(parsedData.spoken_response, {
            pitch: 1.05,
            rate: 0.95, // Slightly slower for a calmer companion feel
          });
        }
        
        setIsProcessing(false);
      }
    } catch (err) {
      console.warn("Failed to stop recording", err);
      setIsProcessing(false);
    }
  };

  return (
    <View className="absolute bottom-10 right-6 items-center justify-center">
      <Animated.View 
        className={`absolute w-16 h-16 rounded-full ${audioRecorder.isRecording ? 'bg-red-500/50' : 'bg-cyanAccent/30'}`}
        style={animatedStyle}
      />
      <Pressable 
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={`w-14 h-14 rounded-full items-center justify-center shadow-lg active:scale-95 transition-transform ${audioRecorder.isRecording ? 'bg-red-500 shadow-red-500/50' : isProcessing ? 'bg-gray-500' : 'bg-cyanAccent shadow-cyanAccent/50'}`}
      >
        <Mic color={audioRecorder.isRecording || isProcessing ? "#FFFFFF" : "#0B0F17"} size={24} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}
