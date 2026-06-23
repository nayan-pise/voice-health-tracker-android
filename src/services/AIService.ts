import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export const processVoiceCommand = async (audioUri: string) => {
  console.log('Processing real audio from URI:', audioUri);

  if (!GEMINI_API_KEY) {
    console.warn("No Gemini API key found. Returning simulated dynamic JSON.");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const simulatedResponse = {
      actions: [
        { action: 'log_water', amount: 500 },
        { action: 'log_sleep', duration_hours: 8 },
        { action: 'log_habit', habit_name: 'Morning Meditation', status: true },
        { action: 'log_nutrition', calories: 600 }
      ],
      spoken_response: "I've logged 500 milliliters of water, 8 hours of sleep, your morning meditation, and 600 calories for breakfast. Great start to your day!"
    };
    
    await logActionsToSupabase(simulatedResponse.actions);
    return simulatedResponse;
  }

  try {
    // 1. Check if the file exists and is readable
    const fileInfo = await FileSystem.getInfoAsync(audioUri);
    if (!fileInfo.exists || fileInfo.size === 0) {
      console.warn("Audio file is empty or unreadable. The user might not have held the button long enough.");
      return { actions: [], spoken_response: "I didn't quite catch that. Please hold the microphone button to speak." };
    }

    // Strictly ensure the URI starts with 'file://' on Android systems
    let safeAudioUri = audioUri;
    if (Platform.OS === 'android' && safeAudioUri && !safeAudioUri.startsWith('file://')) {
        safeAudioUri = `file://${safeAudioUri}`;
    }

    // Ensure there are no accidental double-prefixes or clean-up artifacts
    const safeUri = safeAudioUri.startsWith('file://') ? safeAudioUri : `file://${safeAudioUri}`;

    // Now read the file safely. 
    // CRITICAL ANDROID WORKAROUND: Copy the file to bypass MediaRecorder's permanent read-lock!
    const tempUri = FileSystem.cacheDirectory + `processing_audio_copy_${Date.now()}.m4a`;
    await FileSystem.copyAsync({ from: safeUri, to: tempUri });

    const base64Audio = await FileSystem.readAsStringAsync(tempUri, {
        encoding: FileSystem.EncodingType.Base64,
    });

    const { data: { user } } = await supabase.auth.getUser();
    const userName = user?.user_metadata?.full_name || 'the user';
    const userGoal = user?.user_metadata?.health_goal || 'improve their general health';

    // 2. Call Gemini API for native audio parsing + structured intent extraction
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { 
              text: `You are Aurora, an intelligent, calm, and supportive personal health companion. 
You are talking to ${userName}. Their primary health goal is to: ${userGoal}.
Listen to their voice command and extract the health metrics.

You must return ONLY a raw JSON object containing two fields:
1. "actions": an array of extracted action objects.
2. "spoken_response": a conversational, friendly, and brief response acknowledging what you just logged, as if you are talking back to them naturally. Keep it under 2 sentences.

Valid action schemas for the "actions" array:
1. { "action": "log_water", "amount": <number in ml> }
2. { "action": "log_sleep", "duration_hours": <number> }
3. { "action": "log_habit", "habit_name": <string>, "status": <boolean> }
4. { "action": "log_nutrition", "calories": <number> }

Example response:
{
  "actions": [{"action": "log_water", "amount": 250}, {"action": "log_sleep", "duration_hours": 7}],
  "spoken_response": "I've logged 250 milliliters of water and 7 hours of sleep. You're doing great today!"
}`
            },
            {
              inlineData: {
                mimeType: "audio/mp4", // expo-audio typically records in .m4a format which Gemini accepts as audio/mp4
                data: base64Audio
              }
            }
          ]
        }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        }
      })
    });

    const data = await response.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!rawJson) {
      console.error("Gemini Error:", data);
      throw new Error("No content returned from Gemini");
    }
    
    const parsed = JSON.parse(rawJson);
    console.log("Gemini Extracted Data:", parsed);

    // 3. Iteratively log to Supabase
    if (parsed.actions) {
      await logActionsToSupabase(parsed.actions);
    }

    return parsed; // Returns { actions: [...], spoken_response: "..." }
  } catch (err) {
    console.error("Gemini Parsing Error:", err);
    return { actions: [], spoken_response: "I'm sorry, I had trouble understanding that." };
  }
};

// Helper function to handle iterative database insertions
async function logActionsToSupabase(actions: any[]) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !Array.isArray(actions)) return;

  for (const action of actions) {
    let metric_type = '';
    let value_numeric = 0;

    if (action.action === 'log_water') {
      metric_type = 'water';
      value_numeric = action.amount;
    } else if (action.action === 'log_sleep') {
      metric_type = 'sleep';
      value_numeric = action.duration_hours;
    } else if (action.action === 'log_nutrition') {
      metric_type = 'nutrition';
      value_numeric = action.calories;
    } else if (action.action === 'log_habit') {
      metric_type = `habit_${action.habit_name.toLowerCase().replace(/\s+/g, '_')}`;
      value_numeric = action.status ? 1 : 0;
    }

    if (metric_type) {
      const { error } = await supabase.from('health_logs').insert([{
        device_id: user.id,
        metric_type,
        value_numeric,
      }]);
      
      if (error) {
        console.error(`Failed to log ${metric_type}:`, error);
      }
    }
  }
}
