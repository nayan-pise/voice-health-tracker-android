import React, { useEffect } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import Svg, { Path, Defs, ClipPath, Rect, LinearGradient, Stop } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedProps, withTiming, Easing, withSpring } from 'react-native-reanimated';
import { useHealth } from '../context/HealthContext';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function WaterBottle() {
  const { waterIntake, setWaterIntake } = useHealth();
  const maxIntake = 2000; // ml
  const fillProgress = useSharedValue(0);

  useEffect(() => {
    const ratio = Math.min(waterIntake / maxIntake, 1);
    fillProgress.value = withSpring(ratio, {
      damping: 15,
      stiffness: 90,
    });
  }, [waterIntake]);

  const animatedProps = useAnimatedProps(() => {
    const height = 150;
    const currentHeight = fillProgress.value * height;
    const yPosition = height - currentHeight;
    return {
      y: yPosition,
      height: currentHeight,
    };
  });

  const addWater = () => setWaterIntake(prev => prev + 250);

  return (
    <TouchableOpacity onPress={addWater} activeOpacity={0.8} className="items-center">
      <View className="w-24 h-40 items-center justify-center bg-charcoal rounded-3xl border-2 border-[#2A3143] overflow-hidden relative shadow-lg shadow-cyanAccent/10">
        <Svg height="100%" width="100%" viewBox="0 0 100 150">
          <Defs>
            <ClipPath id="bottleClip">
              <Path d="M10,20 C10,5 90,5 90,20 L90,130 C90,145 10,145 10,130 Z" />
            </ClipPath>
            <LinearGradient id="waterGrad" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor="#00F2FE" stopOpacity="1" />
              <Stop offset="1" stopColor="#4FACFE" stopOpacity="0.8" />
            </LinearGradient>
          </Defs>
          
          <AnimatedRect
            x="0"
            width="100"
            fill="url(#waterGrad)"
            clipPath="url(#bottleClip)"
            animatedProps={animatedProps}
          />
        </Svg>
        {/* Simple markings */}
        <View className="absolute inset-0 justify-between py-6 opacity-30">
          <View className="h-[2px] bg-white w-4 ml-4 rounded-full" />
          <View className="h-[2px] bg-white w-4 ml-4 rounded-full" />
          <View className="h-[2px] bg-white w-4 ml-4 rounded-full" />
        </View>
      </View>
      <Text className="text-white mt-4 font-bold text-lg">{waterIntake} <Text className="text-gray-400 font-normal text-sm">/ {maxIntake} ml</Text></Text>
      <Text className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Tap to Drink (250ml)</Text>
    </TouchableOpacity>
  );
}
