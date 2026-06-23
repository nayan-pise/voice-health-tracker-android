import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  withSpring, 
  useAnimatedStyle,
  withSequence,
  withTiming,
  FadeInDown
} from 'react-native-reanimated';
import { useHealth } from '../context/HealthContext';
import { Sparkles } from 'lucide-react-native';

export default function DailyInsightCard() {
  const { dailyInsight } = useHealth();
  const scale = useSharedValue(1);

  useEffect(() => {
    // Slight pop animation when insight updates
    scale.value = withSequence(
      withTiming(1.02, { duration: 150 }),
      withSpring(1, { damping: 12, stiffness: 100 })
    );
  }, [dailyInsight]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <Animated.View 
      entering={FadeInDown.duration(600).springify()}
      style={animatedStyle}
      className="bg-gradient-to-br from-[#1A2235] to-obsidianLight rounded-3xl p-5 shadow-lg border border-cyanAccent/20 mb-6 overflow-hidden"
    >
      <View className="absolute top-0 right-0 opacity-10">
        <Sparkles color="#00F2FE" size={100} />
      </View>
      
      <View className="flex-row items-center mb-3">
        <Sparkles color="#00F2FE" size={20} className="mr-2" />
        <Text className="text-cyanAccent font-semibold tracking-wider text-sm uppercase">
          Aurora Insight
        </Text>
      </View>
      
      <Text className="text-white text-lg leading-relaxed font-medium shadow-sm">
        "{dailyInsight}"
      </Text>
    </Animated.View>
  );
}
