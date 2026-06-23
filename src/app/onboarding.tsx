import React from 'react';
import { View, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedScrollHandler } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import OnboardingScreen from '../components/OnboardingScreen';
import Paginator from '../components/Paginator';
import { useHealth } from '../context/HealthContext';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';

const { width } = Dimensions.get('window');

const slides = [
  { id: '1', title: 'Welcome to Calm', description: 'Your premium sanctuary for health, hydration, and mindful living.' },
  { id: '2', title: 'Hydration Tracking', description: 'Log your water intake seamlessly and watch your virtual bottle fill up.' },
  { id: '3', title: 'Sleep & Habits', description: 'Monitor your sleep and daily habits to improve your overall wellbeing.' },
  { id: '4', title: 'Voice AI Agent', description: 'Simply talk to update your stats. "I just drank a glass of water."' },
  { id: '5', title: 'Ready to Begin?', description: 'Your journey to a calmer, healthier life starts here.' }
];

export default function Onboarding() {
  const scrollX = useSharedValue(0);
  const { setHasCompletedOnboarding } = useHealth();

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleComplete = async (name?: string, goal?: string) => {
    if (name || goal) {
      // Save directly to Supabase Auth metadata! No SQL tables needed.
      await supabase.auth.updateUser({
        data: {
          full_name: name,
          health_goal: goal
        }
      });
    }

    setHasCompletedOnboarding(true);
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-obsidian">
      <View className="flex-1">
        <Animated.FlatList
          data={slides}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          bounces={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => (
            <OnboardingScreen 
              item={item} 
              index={index} 
              scrollX={scrollX} 
              isLast={index === slides.length - 1}
              onComplete={handleComplete}
            />
          )}
        />
      </View>
      <View className="h-24 justify-center items-center">
        <Paginator data={slides} scrollX={scrollX} />
      </View>
    </SafeAreaView>
  );
}
