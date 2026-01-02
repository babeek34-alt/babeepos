
import { GoogleGenAI, Type } from "@google/genai";
import { CartItem, MenuItem } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartRecommendations = async (cartItems: CartItem[], menuItems: MenuItem[]) => {
  if (cartItems.length === 0) return "Add some items to get suggestions!";

  const cartSummary = cartItems.map(item => `${item.quantity}x ${item.name}`).join(', ');
  const menuSummary = menuItems.map(item => `${item.name} (${item.category})`).join(', ');

  const prompt = `
    The customer has the following items in their cart: ${cartSummary}.
    Based on this, suggest 2 complementary items from this menu to upsell: ${menuSummary}.
    Focus on items that go well together (e.g., if they have Kottu, suggest a Beverage or Dessert).
    Provide a short, catchy reasoning for the suggestion.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemName: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["itemName", "reason"]
              }
            }
          },
          required: ["recommendations"]
        }
      }
    });

    // The .text property is a getter, do not call it as a method.
    const jsonStr = response.text?.trim() || '{"recommendations": []}';
    return JSON.parse(jsonStr).recommendations;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};
