import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { image } = await req.json();

    const prompt = `Analyze this clothing image. Determine its category, label, and primary color. Reply strictly in JSON format: {"category": "top"|"bottom"|"outerwear"|"footwear"|"headwear"|"eyewear"|"jewelry", "label": "Short recognizable name", "color": "Main color"}`;

    const BASE_URL = process.env.ANTHROPIC_BASE_URL || 'https://api.minimax.io/anthropic';
    const API_KEY = process.env.ANTHROPIC_API_KEY;

    // Parse base64
    let mediaType = "image/jpeg";
    let base64Data = image;
    
    if (image.startsWith('data:')) {
       // Extract mime type
       const match = image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*?,(.*)/);
       if (match) {
         mediaType = match[1];
         base64Data = match[2];
       }
    }

    const res = await fetch(`${BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01', // MiniMax multimodal model mapping on Anthropic Layer
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { 
               type: 'image', 
               source: {
                 type: 'base64',
                 media_type: mediaType,
                 data: base64Data
               }
            }
          ]
        }],
        temperature: 0.1,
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
      const extracted = JSON.parse(contentStr);
      return NextResponse.json(extracted);
    } catch (parseError) {
      return NextResponse.json({ error: `Failed to parse AI output: ${contentStr}` }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error: ' + error.message }, { status: 500 });
  }
}
