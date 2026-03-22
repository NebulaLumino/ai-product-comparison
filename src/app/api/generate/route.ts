import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { products, comparisonCriteria, targetAudience, comparisonType } = await req.json();
    if (!products?.trim()) return NextResponse.json({ error: "At least 2 products are required." }, { status: 400 });
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert product research analyst. Create clear, comprehensive comparison tables and buying guides that help consumers make informed decisions." },
        { role: "user", content: `Generate a detailed product comparison for the following products:

**Products to Compare:** ${products || "Product A, Product B"}
**Comparison Criteria:** ${comparisonCriteria || "Price, Features, Performance, Design, Warranty"}
**Target Audience:** ${targetAudience || "General consumers"}
**Comparison Type:** ${comparisonType || "General"}

Generate:

## Comparison Overview
Brief summary of what makes these products different and who should buy which.

## Comparison Table
Create a comprehensive markdown table comparing:
| Criterion | [Product 1] | [Product 2] | [Product 3] |
Cover: Price, Key Features, Performance, Design/Build Quality, Pros, Cons, Warranty, Best For.

## Detailed Analysis
Side-by-side breakdown for each major criterion.

## Winner Recommendations
🏆 Best Overall Pick, 💰 Best Value, ⚡ Best Performance, 🎯 Best for Specific Use Cases (e.g., "Best for beginners", "Best for professionals").

## Pros & Cons Summary
Concise pros and cons for each product.

## Buying Guide Tips
5-7 tips for choosing the right product based on different needs/budgets.

## Verdict
Clear recommendation for different buyer profiles.

Format with ### headers, tables, and emoji. Make the comparison table visually clear.` },
      ],
      max_tokens: 2500, temperature: 0.7,
    });
    return NextResponse.json({ result: completion.choices[0]?.message?.content || "" });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Generation failed." }, { status: 500 }); }
}
