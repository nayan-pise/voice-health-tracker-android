import React from 'react';
import { View, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

type PaginatorProps = {
  data: any[];
  scrollX: Animated.SharedValue<number>;
}

export default function Paginator({ data, scrollX }: PaginatorProps) {
  return (
    <View className="flex-row">
      {data.map((_, i) => {
        const inputRange = [(i - 1) * width, i * width, (i + 1) * width];

        const dotStyle = useAnimatedStyle(() => {
          const dotWidth = interpolate(
            scrollX.value,
            inputRange,
            [10, 28, 10],
            Extrapolation.CLAMP
          );

          const opacity = interpolate(
            scrollX.value,
            inputRange,
            [0.3, 1, 0.3],
            Extrapolation.CLAMP
          );

          return {
            width: dotWidth,
            opacity,
          };
        });

        return (
          <Animated.View
            key={i.toString()}
            style={dotStyle}
            className="h-2.5 rounded-full bg-cyanAccent mx-1.5"
          />
        );
      })}
    </View>
  );
}
