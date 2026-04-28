const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

async function generateContent(prompt) {
  if (!GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not set. Returning locally simulated response.');
    return null;
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API Error: ${response.status}`);
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return null;
  }
}

export const geminiService = {
  async getHealthInsight(vitals) {
    const prompt = `You are a medical AI assistant for a wearable device. The user's current vitals are: Heart Rate ${vitals.heartRate} BPM, SpO2 ${vitals.spo2}%, Temp ${vitals.temperature}°C, HRV ${vitals.hrv}. Stress level represents ${vitals.stressLevel}. Give a short, encouraging 2-sentence daily health insight based on these metrics. Keep it informal but professional.`;
    
    const result = await generateContent(prompt);
    return result || "Your vitals look steady today. Remember to stay hydrated and take short walk breaks!";
  },

  async analyzeEmergency(vitals, scenario) {
    const prompt = `You are an AI diagnostic assistant. An emergency scenario '${scenario}' has just been triggered.
    The real-time vitals read: HR ${vitals.heartRate} BPM, SpO2 ${vitals.spo2}%.
    Generate a 2-sentence critical risk assessment and recommended action. Format as a direct, urgent clinical alert without markdown formatting. Start with a plain text diagnosis, e.g., "High probability of cardiac event detected."`;

    const result = await generateContent(prompt);
    
    // Fallbacks if API fails during demo
    const fallbacks = {
      cardiac: "High probability of cardiac event detected. Immediate attention required. Please remain calm as we contact emergency services.",
      fall: "Fall detected. User may be unresponsive. Automated SOS sequence initiated.",
      asthma: "Low blood oxygen detected (respiratory distress). Use your inhaler if prescribed."
    };

    return result || fallbacks[scenario] || "Critical health anomaly detected. Contacting emergency services.";
  },

  async getBreathingAdvice(stressLevel) {
    const prompt = `The user's current stress level is ${stressLevel}. Provide a brief 1-sentence breathing or mindfulness recommendation.`;
    const result = await generateContent(prompt);
    return result || (stressLevel === 'High' ? "Focus on deep, slow exhalations to lower your stress." : "Maintain a steady breathing rhythm.");
  },

  async getPregnancyTip(trimester) {
    const prompt = `Provide a short, 1-sentence health tip for a pregnant user in their ${trimester} trimester.`;
    const result = await generateContent(prompt);
    return result || "Stay hydrated and listen to your body's need for rest.";
  }
};
