# Voice Health Tracker (Android) 🎙️💧

![Voice Health Tracker Mockup](docs/hero_image.png)

A modern, mobile-first AI health companion designed to help users understand their bodies, track daily metrics, and build better habits through the power of Voice AI. 

Unlike traditional health apps that require manual data entry, **Voice Health Tracker** uses an intelligent AI agent to seamlessly extract multiple health intents from a single natural spoken sentence.

## ✨ Core Features

*   **🗣️ True Voice-to-Voice AI**: Simply hold the microphone and speak naturally (e.g., *"I drank a glass of water and slept for 8 hours"*). The app bypasses traditional transcription and sends raw audio directly to Gemini 1.5 Flash for native audio understanding.
*   **🧠 Multi-Intent Extraction**: The AI agent simultaneously parses your sentence and extracts discrete data points for **Hydration**, **Sleep**, **Habits**, and **Nutrition**.
*   **💬 Conversational Feedback**: The agent talks back to you in real-time, confirming what was logged in a friendly, supportive tone.
*   **📊 Dynamic Dashboard**: A premium, dark-mode NativeWind dashboard that visually updates instantly—featuring a liquid-fill water tracker, animated habit rings, and calorie counters.
*   **☁️ Cloud Syncing**: Real-time structured data logging powered by Supabase.

## 🛠️ Technology Stack

*   **Framework**: [React Native](https://reactnative.dev/) / [Expo](https://expo.dev/)
*   **Styling**: [NativeWind (TailwindCSS)](https://www.nativewind.dev/)
*   **AI Engine**: [Google Gemini 1.5 Flash (Native Audio Processing)](https://ai.google.dev/)
*   **Backend & DB**: [Supabase](https://supabase.com/)
*   **Audio Processing**: `expo-audio` & `expo-speech`

## 🚀 Getting Started

### Prerequisites
*   Node.js & npm
*   Expo CLI (`npm install -g expo-cli`)
*   A Gemini API Key
*   A Supabase Project URL & Anon Key

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/nayan-pise/voice-health-tracker-android.git
    cd voice-health-tracker-android
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the root directory and add your credentials:
    ```env
    EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
    EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
    ```

4.  **Run the app:**
    ```bash
    npx expo start -c
    ```
    *Press `a` to open in an Android Emulator, or scan the QR code with the Expo Go app on your physical device.*

## 💡 How to Use

1.  Press and **hold** the central microphone button.
2.  Speak your health updates naturally. 
    *Example: "Hey, I just drank 500ml of water and finished my morning meditation."*
3.  Release the button. Wait ~1 second for the Android file lock to clear.
4.  Watch the dashboard UI update instantly and listen to your AI companion's supportive response!

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

## 📝 License
This project is [MIT](https://choosealicense.com/licenses/mit/) licensed.
