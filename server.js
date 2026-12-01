require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const systemInstructions = `You are the presentation architect inside AMINE GE105. Create accurate, educational, visually coherent presentations for students. Return ONLY valid JSON, no markdown fences, with this exact shape: {"title":"...","subtitle":"...","language":"...","theme":"blue|violet|emerald|warm","slides":[{"type":"cover|agenda|content|comparison|quote|exercise|conclusion","title":"...","subtitle":"...","bullets":["..."],"body":"...","speakerNotes":"...","visual":"short image/art direction description","layout":"split|center|cards|timeline|plain","transition":"fade|push|wipe|morph"}]}. Make 7-10 useful slides unless the user specifies another number. Use the requested language. Keep slide text concise, factually careful, suitable for classroom projection. Include an introduction, logical sections, concrete examples and conclusion; include exercises when appropriate. Do not invent sources or claim research was performed. If facts are uncertain, qualify them.`;
function extractOutput(data) {
  if (data.output_text) return data.output_text;
  for (const item of (data.output || [])) {
    if (item.type === 'message') for (const c of (item.content || [])) if (c.type === 'output_text') return c.text;
  }
  throw new Error('The AI response did not contain readable text.');
}
async function askAI(prompt) {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is missing. Add your key to .env and restart the app.');
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-6.2-astra', instructions: systemInstructions, input: prompt, max_output_tokens: 7000 })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `OpenAI API error (${response.status})`);
  const raw = extractOutput(data).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.slides) || !parsed.slides.length) throw new Error('The AI returned an invalid presentation. Please try again.');
  return parsed;
}
app.post('/api/generate', async (req, res) => {
  try {
    const { topic, language, audience, slideCount, style, extra } = req.body || {};
    if (!topic?.trim()) return res.status(400).json({ error: 'Please enter a presentation topic.' });
    const prompt = `Create a presentation. Topic: ${topic}. Language: ${language || 'French'}. Audience: ${audience || 'GE105 students'}. Approximate slide count: ${slideCount || 8}. Visual style: ${style || 'modern academic blue'}. Additional instructions: ${extra || 'None'}. Return the required JSON.`;
    res.json({ presentation: await askAI(prompt) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/edit', async (req, res) => {
  try {
    const { presentation, instruction } = req.body || {};
    if (!presentation?.slides || !instruction?.trim()) return res.status(400).json({ error: 'Presentation and editing instruction are required.' });
    const prompt = `Edit this existing presentation according to the user's instruction. Preserve unrelated content and return the COMPLETE updated JSON in the required schema. User instruction: ${instruction}\nCurrent presentation JSON: ${JSON.stringify(presentation)}`;
    res.json({ presentation: await askAI(prompt) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/status', (_req, res) => res.json({ aiConfigured: Boolean(process.env.OPENAI_API_KEY), model: process.env.OPENAI_MODEL || 'gpt-6.2-astra' }));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`AMINE GE105 is running at http://localhost:${port}`));
