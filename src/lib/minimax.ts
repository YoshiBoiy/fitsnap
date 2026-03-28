import { Category, ClothingItem } from './mockDb';

export interface OutfitRecommendation {
  primary: ClothingItem[];
  alternate?: ClothingItem[];
  reasoning: string;
}

export interface ShoppingRecommendation {
  name: string;
  category: Category;
  reason: string;
  image_url: string;
  price: number;
  brand?: string;
}

export interface ContextParams {
  weather: { temp: number; condition: string; location?: string };
  event: { title: string; dress_code: string };
  gender?: string;
}

export async function minimaxVisionExtract(imageUrlOrBase64: string): Promise<{ category: Category; label: string; color: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('/api/minimax/vision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageUrlOrBase64 }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to run Vision MCP');
    }
    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error('MiniMax API timed out after 15 seconds.');
    throw err;
  }
}

export async function minimaxOrchestrateOutfit(
  wardrobe: ClothingItem[],
  context: ContextParams,
  userChatInput?: string
): Promise<OutfitRecommendation> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('/api/minimax/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wardrobe, context, chatInput: userChatInput }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to run M2.7 Context Engine');
    }
    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error('MiniMax API timed out after 15 seconds.');
    throw err;
  }
}

export async function minimaxShoppingRecommendations(
  wardrobe: ClothingItem[],
  gender?: string
): Promise<ShoppingRecommendation[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('/api/minimax/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wardrobe, gender }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to fetch Shopping recommendations');
    }
    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error('MiniMax API timed out after 15 seconds.');
    throw err;
  }
}


