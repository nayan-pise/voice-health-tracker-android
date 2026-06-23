import React from 'react';
import { View, Text } from 'react-native';
import { useHealth } from '../context/HealthContext';
import { CheckCircle2, Circle, ListTodo } from 'lucide-react-native';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';

export default function HabitsCard() {
  const { habitsList } = useHealth();
  const completedCount = habitsList.filter(h => h.completed).length;
  
  return (
    <Animated.View 
      entering={FadeIn.delay(300)}
      className="bg-obsidianLight rounded-3xl p-5 shadow-lg border border-white/5"
    >
      <View className="flex-row justify-between items-center mb-4">
        <View className="flex-row items-center space-x-2">
          <View className="bg-emerald-500/20 p-2 rounded-full mr-3">
            <ListTodo color="#10b981" size={20} />
          </View>
          <Text className="text-white font-semibold text-lg">Daily Habits</Text>
        </View>
        <Text className="text-emerald-400 font-medium">
          {completedCount}/{habitsList.length}
        </Text>
      </View>

      <View className="space-y-3 mt-2">
        {habitsList.map((habit, index) => (
          <Animated.View 
            key={habit.id}
            entering={FadeInRight.delay(400 + index * 100)}
            className="flex-row items-center"
          >
            {habit.completed ? (
              <CheckCircle2 color="#10b981" size={22} className="mr-3" />
            ) : (
              <Circle color="#4b5563" size={22} className="mr-3" />
            )}
            <Text className={`text-base ${habit.completed ? 'text-gray-400 line-through' : 'text-white'}`}>
              {habit.name}
            </Text>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
}
