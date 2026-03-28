import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { wardrobe, gender } = await req.json();

    const prompt = `You are an AI personal stylist. Analyze the given user wardrobe and recommend 2 new clothing items they should buy to fill gaps or complement their style. Respond strictly in valid JSON format as an array of objects. Each object must have: "name", "category" (top, bottom, outerwear, footwear, headwear, eyewear, jewelry), "reason", "image_url" (a URL like https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80), "price" (number), and "brand" (string). Do not include intro text, only JSON.
Style Preference: ${gender ? gender + ' attire' : 'unisex attire'}.
Wardrobe: ${JSON.stringify(wardrobe)}`;

    const BASE_URL = process.env.ANTHROPIC_BASE_URL || 'https://api.minimax.io/anthropic';
    const API_KEY = process.env.ANTHROPIC_API_KEY;

    const res = await fetch(`${BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      })
    });

    if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json({ error: `Anthropic/MiniMax API Error: HTTP ${res.status} - ${errText}` }, { status: 500 });
    }

    const data = await res.json();
    
    if (data.error) {
        return NextResponse.json({ error: `API Error: ${data.error.message}` }, { status: 500 });
    }

    const textBlock = data.content?.find((c: any) => c.type === 'text');
    let contentStr = textBlock ? textBlock.text : "";
    if (contentStr.startsWith('```json')) {
        contentStr = contentStr.replace(/```json/g, '').replace(/```/g, '').trim();
    } else if (contentStr.indexOf('[') > -1) {
        contentStr = contentStr.substring(contentStr.indexOf('['), contentStr.lastIndexOf(']') + 1);
    }
    
    try {
      const recommendations = JSON.parse(contentStr);
      return NextResponse.json(recommendations);
    } catch (parseError) {
      return NextResponse.json({ error: `Failed to parse AI output: ${contentStr}` }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error: ' + error.message }, { status: 500 });
  }
}
