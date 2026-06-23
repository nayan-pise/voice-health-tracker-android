import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { Sparkles, Mail, Lock } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    
    if (error) Alert.alert('Error', error.message);
  }

  async function signUpWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Check your email for the confirmation link, or you can log in directly if auto-confirm is enabled!');
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-obsidian justify-center px-6">
      <Animated.View entering={FadeInDown.duration(800).springify()} className="items-center mb-10">
        <View className="bg-cyanAccent/20 p-4 rounded-full mb-4">
          <Sparkles color="#00F2FE" size={40} />
        </View>
        <Text className="text-white text-3xl font-bold tracking-tight">Aurora</Text>
        <Text className="text-gray-400 mt-2 text-center text-base">Your AI Health Companion</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(800).delay(200).springify()} className="bg-obsidianLight p-6 rounded-3xl border border-white/5 shadow-lg">
        <View className="flex-row items-center bg-black/30 rounded-2xl p-4 mb-4 border border-white/5">
          <Mail color="#9CA3AF" size={20} className="mr-3" />
          <TextInput
            className="flex-1 text-white text-base"
            onChangeText={(text) => setEmail(text)}
            value={email}
            placeholder="Email"
            placeholderTextColor="#6B7280"
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View className="flex-row items-center bg-black/30 rounded-2xl p-4 mb-6 border border-white/5">
          <Lock color="#9CA3AF" size={20} className="mr-3" />
          <TextInput
            className="flex-1 text-white text-base"
            onChangeText={(text) => setPassword(text)}
            value={password}
            secureTextEntry={true}
            placeholder="Password"
            placeholderTextColor="#6B7280"
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity 
          className="bg-gradient-to-r from-[#00F2FE] to-[#4FACFE] bg-cyanAccent py-4 rounded-2xl items-center shadow-lg shadow-cyanAccent/30 mb-4"
          onPress={isLogin ? signInWithEmail : signUpWithEmail}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text className="text-black font-bold text-lg">{isLogin ? 'Sign In' : 'Create Account'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} className="items-center py-2">
          <Text className="text-gray-400 font-medium">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <Text className="text-cyanAccent">{isLogin ? "Sign Up" : "Sign In"}</Text>
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}
