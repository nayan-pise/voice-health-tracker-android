import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedProps, withTiming, Easing, interpolateColor } from 'react-native-reanimated';
import { useHealth } from '../context/HealthContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function HealthScoreRing() {
  const { healthScore } = useHealth();
  const radius = 80;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;
  
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(healthScore / 100, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
  }, [healthScore]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference - progress.value * circumference;
    const strokeColor = interpolateColor(
      progress.value,
      [0, 0.5, 1],
      ['#E0C3FC', '#8EC5FC', '#00F2FE']
    );

    return {
      strokeDashoffset,
      stroke: strokeColor as string,
    };
  });

  return (
    <View className="items-center justify-center shadow-lg shadow-cyanAccent/20">
      <Svg width={(radius + strokeWidth) * 2} height={(radius + strokeWidth) * 2}>
        <Circle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          stroke="#161B26"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <AnimatedCircle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          rotation="-90"
          originX={radius + strokeWidth}
          originY={radius + strokeWidth}
        />
      </Svg>
      <View className="absolute items-center justify-center">
        <Text className="text-5xl font-extrabold text-white">{healthScore}</Text>
        <Text className="text-sm font-medium text-lavender uppercase tracking-wider mt-1">Score</Text>
      </View>
    </View>
  );
}
