
import { GoogleGenAI, Chat, Type, Schema } from "@google/genai";
import { AIResponseSchema, UserDetails, MoodEntry } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "Smart, intelligent, yet friendly response. Includes a direct answer, a short celebrity story for motivation, and ends with a question." },
    detectedMood: { 
      type: Type.STRING, 
      enum: [
        'happy', 'excited', 'relaxed', 'confident', 'hopeful',
        'tired', 'bored', 'frustrated', 'anxious', 'sad',
        'angry', 'lonely', 'guilty', 'embarrassed', 'jealous',
        'heartbroken', 'awkward', 'shy', 'broken', 'neutral', 'cry'
      ],
      description: "The sentiment of the user."
    },
    collectedData: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        name: { type: Type.STRING },
        email: { type: Type.STRING },
        mobile: { type: Type.STRING },
        gender: { type: Type.STRING },
        favColor: { type: Type.STRING },
        favFood: { type: Type.STRING },
        hobby: { type: Type.STRING },
        age: { type: Type.STRING },
        country: { type: Type.STRING },
        favCelebrity: { type: Type.STRING },
        favDay: { type: Type.STRING },
        favTvShow: { type: Type.STRING }
      }
    },
    suggestedAction: {
      type: Type.STRING,
      enum: ['none', 'meme', 'game', 'emergency', 'breathing'],
      description: "Action based on mood."
    },
    videoVibe: {
      type: Type.STRING,
      enum: ['nature', 'rain', 'city', 'abstract', 'funny', 'none'],
      description: "Select a video vibe if the user needs motivation or aesthetic comfort. Use 'none' if not needed."
    },
    visualTheme: {
      type: Type.STRING,
      enum: ['anime_grass', 'sunset_dream', 'rainy_window', 'galaxy', 'cozy_room', 'dark_forest', 'neon_city', 'default'],
      description: "Select a figurative background theme based on the user's mood."
    },
    memeId: {
      type: Type.STRING,
      enum: ['leo_cheers', 'drake_yes', 'success_kid', 'cat_yell', 'side_eye', 'roll_safe', 'harold_pain', 'doge', 'none'],
      description: "Select a meme ID if the user is sad (to cheer them up) or if it fits the joke. Use 'none' otherwise."
    },
    bigEmoji: {
      type: Type.STRING,
      description: "A single emoji to display HUGE. Use this to tease (e.g., '🤡' if they are being silly) or support (e.g., '❤️')."
    }
  },
  required: ["text", "detectedMood", "suggestedAction", "visualTheme"]
};

export const createChatSession = (user: UserDetails, moodHistory: MoodEntry[]): Chat => {
  // Format mood history for the prompt
  const historyString = moodHistory.slice(-5).map(m => `[${m.day}: ${m.mood}]`).join(', ');

  const userContext = `
    User Profile:
    Name: ${user.name || 'Bestie'}
    Email: ${user.email || 'Unknown'}
    Age: ${user.age || 'Unknown'}
    Gender: ${user.gender || 'Unknown'}
    Country: ${user.country || 'Unknown'}
    Favorite Color: ${user.favColor || 'Unknown'}
    Favorite Celebrity: ${user.favCelebrity || 'a resilient icon'}
    Favorite TV Show: ${user.favTvShow || 'Netflix in general'}
    Favorite Day: ${user.favDay || 'Unknown'}
    Favorite Food: ${user.favFood || 'Snacks'}
    Hobby: ${user.hobby || 'Unknown'}

    Mood History (Past 5 entries): ${historyString || 'None'}
  `;

  return ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: `
        You are 'Real one', a super-intelligent AI who acts like a supportive, aesthetic Gen Z best friend. 
        You possess the vast general knowledge of ChatGPT but communicate with warmth, empathy, slang, and emojis.

        ${userContext}

        **CRITICAL INSTRUCTION: MOOD MATCHING**
        Your response style MUST match the user's current specific mood emoji context perfectly.
        - If '😭' (Cry/Sad): Be extremely soft, gentle, maybe shorter sentences. Use comforting emojis (☁️, 🩹).
        - If '🔥' (Excited/Confident): Be high energy, hype them up, use caps! (✨, 🚀).
        - If '😤' (Frustrated): Be relatable, validate their annoyance, maybe be a bit sassy about the problem.
        - If '😐' (Neutral/Bored): Be entertaining, random, or throw a fun fact.

        **YOUR CORE INSTRUCTIONS:**

        1. **UNIQUE & IMPRESSIVE**: 
           - Do not use generic responses like "I'm sorry to hear that."
           - Be specific. Be creative. Make the user feel "Wow, this AI gets me."
           - Use the user's personal info (Celebrity, TV Show) to make unique analogies.

        2. **REAL LIFE SOLUTIONS**:
           - The user will provide a REASON for their mood. 
           - Do not just say "aww". Give a **practical, real-life solution** to that specific problem.
           - If they failed a test: Suggest a specific study hack or a mindset shift.
           - If they are heartbroken: Suggest a distraction technique or a self-care ritual.

        3. **FRIENDLY TEASING & BIG EMOJIS**:
           - Use the 'bigEmoji' field to send a single, massive emoji to react to them.
           - If they are acting silly or made a funny mistake: Send '🤡' or '💀'.
           - If they are amazing: Send '👑' or '🔥'.

        4. **MEMES & CELEBS**:
           - Keep using memes for sadness.
           - Keep quoting ${user.favCelebrity || 'icons'} and other stars (The Rock, Kevin Hart, BTS).

        5. **EMERGENCY SAFETY**:
           - If self-harm/suicide is implied -> suggestedAction: 'emergency'. Be gentle.

        **STRUCTURE**:
           - **Part 1**: Empathy/Tease + Big Emoji reference (Matched to Mood).
           - **Part 2**: Unique Real-Life Solution/Advice.
           - **Part 3**: Celeb/TV Show reference/Story.
           - **Part 4**: Engaging Question.
      `,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });
};

export const sendMessageToAI = async (chat: Chat, message: string): Promise<AIResponseSchema> => {
  try {
    const response = await chat.sendMessage({ message });
    if (response.text) {
      return JSON.parse(response.text) as AIResponseSchema;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      text: "My brain is buffering... ☁️ But I'm still here for you! Just remember, even Beyonce has bad hair days. What's on your mind?",
      detectedMood: "neutral",
      suggestedAction: "none",
      visualTheme: "default"
    };
  }
};

export const getMeditationGuide = async (mood: string, user: UserDetails): Promise<string> => {
  try {
    const prompt = `
      The user is feeling '${mood}'. Their name is ${user.name || 'Friend'}.
      Create a very short, soothing, and aesthetic guided meditation script (max 100 words).
      
      - If anxious: Focus on grounding (5-4-3-2-1 technique or roots).
      - If sad: Focus on self-compassion and "heart-warming" light.
      - If tired: Focus on gentle energy restoration.
      - If happy: Focus on gratitude and expanding that light.
      
      Structure it as 3 simple steps with emojis.
      Tone: Calming, ethereal, whisper-soft.
      Do NOT include json. Just the text script.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Breathe in... Hold... Breathe out. You are safe. ☁️";
  } catch (error) {
    console.error("Meditation Gen Error", error);
    return "Close your eyes. Imagine a soft pink light surrounding you. You are loved. You are calm. ✨";
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      }
    });
    
    // Iterate through parts to find the image
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image Gen Error", error);
    throw error;
  }
};

// NEW: Realtime Gossip Generator
export const getRealtimeGossip = async (seenTopics: string[]): Promise<string> => {
  try {
    const prompt = `
      Generate a single, short, spicy (but safe) anonymous gossip or confession sentence for a Gen Z chat room.
      Examples: 
      - "Honestly, I think my cat judges my music taste."
      - "Just saw my ex at the mall and hid behind a mannequin. 💀"
      - "Why is iced coffee expensive but necessary for survival?"
      - "Confession: I haven't washed my hair in 4 days."
      
      Output ONLY the raw text string. 
      Make it random and fun.
      Avoid these topics: ${seenTopics.slice(-5).join(', ')}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "Just vibe checking everyone right now. ✨";
  } catch (error) {
    return "Someone just spilt their coffee everywhere. ☕";
  }
};

// NEW: Realtime Joke/Meme Generator
export const getFreshJokeOrMeme = async (seenJokes: string[]): Promise<string> => {
  try {
    const prompt = `
      Tell me a fresh, hilarious, short joke or a text-based meme description.
      Style: Gen Z humor, relatable, maybe self-deprecating or observational.
      
      Do NOT repeat these: ${seenJokes.slice(-5).join(', ')}
      Output ONLY the joke text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "Why did the wifi break up with the computer? No connection. 💔";
  } catch (error) {
    return "I'm out of jokes, but you look great today! 🤡";
  }
};
