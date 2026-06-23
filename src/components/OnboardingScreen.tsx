import React, { useState } from 'react';
import { View, Text, Dimensions, TouchableOpacity, TextInput } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

type OnboardingScreenProps = {
  item: { title: string, description: string };
  index: number;
  scrollX: Animated.SharedValue<number>;
  isLast: boolean;
  onComplete: (name?: string, goal?: string) => void;
}

export default function OnboardingScreen({ item, index, scrollX, isLast, onComplete }: OnboardingScreenProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');

  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [50, 0, 50],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View style={{ width }} className="flex-1 justify-center items-center px-8">
      {/* Abstract premium graphic placeholder */}
      <View className="w-64 h-64 bg-charcoal rounded-full items-center justify-center mb-12 shadow-2xl shadow-cyanAccent/10 border border-slate-800">
        <Text className="text-cyanAccent text-6xl font-black opacity-20">{index + 1}</Text>
      </View>

      <Animated.View style={animatedStyle} className="items-center w-full">
        <Text className="text-3xl font-extrabold text-white text-center mb-4 tracking-tight">{item.title}</Text>
        <Text className="text-gray-400 text-center text-lg leading-relaxed px-2">{item.description}</Text>

        {isLast && (
          <View className="w-full mt-8">
            <TextInput
              className="bg-black/30 border border-white/5 text-white p-4 rounded-xl mb-4 text-base"
              placeholder="What should Aurora call you?"
              placeholderTextColor="#6B7280"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              className="bg-black/30 border border-white/5 text-white p-4 rounded-xl mb-8 text-base"
              placeholder="What is your primary health goal?"
              placeholderTextColor="#6B7280"
              value={goal}
              onChangeText={setGoal}
            />
            <TouchableOpacity 
              onPress={() => onComplete(name, goal)}
              activeOpacity={0.8}
              className="bg-cyanAccent px-12 py-4 rounded-full shadow-lg shadow-cyanAccent/40 items-center"
            >
              <Text className="text-obsidian font-bold text-lg tracking-wide uppercase">Get Started</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </View>
  );
}
