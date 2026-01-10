import OpenAI from 'openai';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { scenarioText, userResponse } = req.body;

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = `You are an expert Scrum Master coach. Evaluate this response on 5 criteria (1-10 each).

SCENARIO: ${scenarioText}

USER RESPONSE: ${userResponse}

Return ONLY valid JSON (no markdown):
{
  "overall_score": 7.4,
  "criteria": [
    {"name": "Quantified Impact", "score": 9, "feedback": "Good feedback"},
    {"name": "Proposed Compromise", "score": 8, "feedback": "Good feedback"},
    {"name": "Stakeholder Language", "score": 6, "feedback": "Good feedback"},
    {"name": "Protected Team Capacity", "score": 8, "feedback": "Good feedback"},
    {"name": "Communication Effectiveness", "score": 6, "feedback": "Good feedback"}
  ],
  "suggested_response": "Example response"
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Return ONLY JSON' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
    });

    let content = completion.choices[0].message.content.trim();
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    const evaluation = JSON.parse(content);
    return res.status(200).json(evaluation);
    
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
