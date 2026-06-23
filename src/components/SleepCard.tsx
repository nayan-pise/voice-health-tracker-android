import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  withSpring, 
  useAnimatedStyle,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { useHealth } from '../context/HealthContext';
import { Moon } from 'lucide-react-native';

export default function SleepCard() {
  const { sleepHours } = useHealth();
  const scale = useSharedValue(1);
  const progress = useSharedValue(0);
  
  const DAILY_GOAL = 8; // 8 hours goal

  useEffect(() => {
    if (sleepHours > 0) {
      scale.value = withSpring(1.05, { damping: 10, stiffness: 100 }, () => {
        scale.value = withSpring(1);
      });
    }
    
    const targetProgress = Math.min(sleepHours / DAILY_GOAL, 1);
    progress.value = withTiming(targetProgress, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [sleepHours]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`
  }));

  return (
    <Animated.View 
      className="bg-obsidianLight rounded-3xl p-5 shadow-lg border border-white/5"
      style={animatedContainerStyle}
    >
      <View className="flex-row justify-between items-center mb-4">
        <View className="flex-row items-center space-x-2">
          <View className="bg-indigo-500/20 p-2 rounded-full mr-3">
            <Moon color="#6366f1" size={20} />
          </View>
          <Text className="text-white font-semibold text-lg">Sleep</Text>
        </View>
        <Text className="text-gray-400 font-medium">
          {DAILY_GOAL} hr goal
        </Text>
      </View>

      <View className="flex-row items-end mb-3">
        <Text className="text-4xl font-bold text-white tracking-tight">
          {sleepHours}
        </Text>
        <Text className="text-indigo-400 font-medium ml-2 mb-1">
          hrs
        </Text>
      </View>

      <View className="h-3 w-full bg-black/40 rounded-full overflow-hidden mt-2">
        <Animated.View 
          className="h-full bg-gradient-to-r bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50"
          style={animatedProgressStyle}
        />
      </View>
    </Animated.View>
  );
}
