
import { GoogleGenAI, Type } from "@google/genai";
import { Order, Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSalesInsights = async (orders: Order[], inventory: Product[]) => {
  try {
    const summary = orders.map(o => ({
      amount: o.finalAmount,
      type: o.orderType,
      items: o.items.map(i => i.name)
    }));

    const inventoryStatus = inventory.map(i => ({
      name: i.name,
      stock: i.stock,
      unit: i.unit
    }));

    const prompt = `
      As a business consultant for a POS system in India, analyze these recent orders and inventory status.
      Orders Summary: ${JSON.stringify(summary.slice(-20))}
      Inventory Status: ${JSON.stringify(inventoryStatus)}
      
      Provide:
      1. A brief summary of top performing items.
      2. Suggestions for restocking.
      3. A small marketing tip for the business owner.
      Keep it professional and concise.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "Insights currently unavailable. Please check back later.";
  }
};
