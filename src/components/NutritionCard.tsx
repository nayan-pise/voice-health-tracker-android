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
import { Flame } from 'lucide-react-native';

export default function NutritionCard() {
  const { nutritionCalories } = useHealth();
  const scale = useSharedValue(1);
  const progress = useSharedValue(0);
  
  const DAILY_GOAL = 2500; // Hardcoded goal for now

  // Animate the card pop and progress bar when calories update
  useEffect(() => {
    if (nutritionCalories > 0) {
      scale.value = withSpring(1.05, { damping: 10, stiffness: 100 }, () => {
        scale.value = withSpring(1);
      });
    }
    
    const targetProgress = Math.min(nutritionCalories / DAILY_GOAL, 1);
    progress.value = withTiming(targetProgress, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [nutritionCalories]);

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
          <View className="bg-orange-500/20 p-2 rounded-full mr-3">
            <Flame color="#F97316" size={20} />
          </View>
          <Text className="text-white font-semibold text-lg">Nutrition</Text>
        </View>
        <Text className="text-gray-400 font-medium">
          {DAILY_GOAL} kcal goal
        </Text>
      </View>

      <View className="flex-row items-end mb-3">
        <Text className="text-4xl font-bold text-white tracking-tight">
          {nutritionCalories}
        </Text>
        <Text className="text-orange-500 font-medium ml-2 mb-1">
          kcal
        </Text>
      </View>

      <View className="h-3 w-full bg-black/40 rounded-full overflow-hidden mt-2">
        <Animated.View 
          className="h-full bg-gradient-to-r bg-orange-500 rounded-full shadow-lg shadow-orange-500/50"
          style={animatedProgressStyle}
        />
      </View>
    </Animated.View>
  );
}
