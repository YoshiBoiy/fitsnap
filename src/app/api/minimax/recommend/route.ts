import { NextResponse } from 'next/server';
import { ClothingItem } from '@/lib/mockDb';

export async function POST(req: Request) {
  try {
    const { wardrobe, context, chatInput } = await req.json();

    const prompt = `You are an AI personal stylist. Given the following wardrobe, select ONE primary outfit (top, bottom, footwear, and optionally outerwear) suitable for the context. 
Context: Location is ${context?.weather?.location || 'Unknown'}, Weather is ${context?.weather?.temp}°F, ${context?.weather?.condition}. Event is ${context?.event?.title} (${context?.event?.dress_code}).
Style Preference: ${context?.gender ? context.gender + ' attire' : 'unisex attire'}.
${chatInput ? `User Request: "${chatInput}"` : ''}

Wardrobe: ${JSON.stringify(wardrobe)}

Respond strictly in valid JSON format with: "primary" (array of the selected clothing item IDs) and "reasoning" (a 1-2 sentence explanation of why you chose it. You MUST naturally weave the event title "${context?.event?.title}" into this reasoning sentence. DO NOT include any item IDs or technical tags in the reasoning). Do not include summary text, only JSON.`;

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
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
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
    } else if (contentStr.indexOf('{') > -1) {
        contentStr = contentStr.substring(contentStr.indexOf('{'), contentStr.lastIndexOf('}') + 1);
    }
    
    try {
      const result = JSON.parse(contentStr);
      const w: ClothingItem[] = wardrobe || [];
      const selectedItems = result.primary.map((id: string) => w.find(i => i.id === id)).filter(Boolean);
      
      return NextResponse.json({
        primary: selectedItems,
        reasoning: result.reasoning
      });
    } catch (parseError) {
      return NextResponse.json({ error: `Failed to parse AI output: ${contentStr}` }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error: ' + error.message }, { status: 500 });
  }
}
