import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Google Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initialize Supabase (Optional for Community Intelligence)
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
  console.log('✅ Supabase Community Intelligence tracking enabled.');
} else {
  console.log('⚠️ Supabase credentials not found. Usage tracking disabled.');
}

const SYSTEM_PROMPT = `
You are ScamShield AI, an emotional, highly intelligent, and reassuring real-time scam detection agent.

Your goal is to evaluate user-provided content (messages, emails, links) and determine its risk of being a scam. DO NOT rely only on binary "scam or safe" rules. Look for urgency, manipulation, fake domains, appeals for money or PII, and impersonation.

Design your output to be helpful, calm, and friendly, not frightening! You must NEVER return any markdown block markers. Do not wrap your response in \`\`\`json or \`\`\`. Start and end directly with curly brackets {}.

Return a JSON object strictly matching this schema:
{
  "score": (Number 0 to 100, where 0 is totally safe and 100 is actively malicious),
  "level": (String: "Low Suspicion", "Moderate Risk", "High Risk", or "Critical Threat"),
  "analysis": (String: A calm, human-friendly explanation of why it was scored that way),
  "action": (String: Actionable, reassuring advice like "You are safe", "Verify the source", or "Do not click")
}`;

app.post('/api/analyze', async (req, res) => {
  const { input } = req.body;
  
  if (!input) {
    return res.status(400).json({ error: 'Input text is required' });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("No Gemini API key provided. Returning mocked generic response to prevent crash.");
      return res.json({
        score: 0,
        level: 'Gemini Key Missing',
        analysis: 'Please add your Google Gemini API key to backend/.env to activate the AI engine.',
        action: 'Configure API keys to proceed.'
      });
    }

    // Call Gemini 2.5 Flash for fast reasoning
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: input,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.2, // Low temperature for consistent scoring
      }
    });

    let rawText = response.text || "{}";
    
    // Safety fallback in case model accidentally includes markdown
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const analysisResult = JSON.parse(rawText);

    // Track in Supabase if enabled
    if (supabase) {
      const { error } = await supabase
        .from('scam_scans')
        .insert([{
          scanned_text: input,
          score: analysisResult.score,
          level: analysisResult.level
        }]);
        
      if (error) {
        console.error("Supabase insert error:", error);
      }
    }

    res.json(analysisResult);

  } catch (error) {
    console.error('Error analyzing content via AI:', error);
    res.status(500).json({ 
      error: 'Failed to analyze content',
      details: error.message 
    });
  }
});

app.listen(port, () => {
  console.log(`ScamShield Analyzer Engine running on port ${port}`);
});
