import { GoogleGenAI } from "@google/genai";
import { PageContent, SearchSource, ChartDataPoint } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const navigateToUrl = async (query: string): Promise<PageContent> => {
  try {
    // Check if query is likely a direct URL or a search term
    const isDirectUrl = query.startsWith('http') || query.includes('.com') || query.includes('.org');
    
    let prompt = '';
    
    if (isDirectUrl) {
        prompt = `The user wants to visit the website: "${query}". 
        Since you are an AI browser, please perform a deep search about the content of this website and generate a comprehensive "Reader View" summary of what is likely on this page.
        Include recent news or updates related to this domain if available.
        
        Structure the response nicely with Markdown headers.
        `;
    } else {
        prompt = `Perform a comprehensive search and generate a detailed web page response for the query: "${query}".
        
        If the user asks for a comparison, statistics, or data (e.g., "stock price", "population", "revenue"), please provide a detailed analysis.
        
        CRITICAL INSTRUCTION FOR DATA VISUALIZATION:
        If the search results contain statistical data that can be visualized, you MUST append a JSON block at the very end of your response enclosed in \`\`\`json\`\`\` markers.
        The JSON format must be an array of objects: [{"name": "Label", "value": 123}, ...].
        Only include this JSON if the data is suitable for a chart (Bar/Line/Pie).
        
        Format the main text response in clean Markdown.
        `;
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are Nebula, an advanced AI web browser engine. You render rich, accurate information based on real-time web data. You do not say 'I cannot browse', instead you synthesize a view of the requested content based on search grounding.",
      },
    });

    const text = response.text || "No content generated.";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract Sources
    const sources: SearchSource[] = [];
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web?.uri && chunk.web?.title) {
        sources.push({
          uri: chunk.web.uri,
          title: chunk.web.title
        });
      }
    });

    // Extract Chart Data if present
    let chartData: ChartDataPoint[] | undefined = undefined;
    let cleanMarkdown = text;

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
        try {
            const parsedData = JSON.parse(jsonMatch[1]);
            if (Array.isArray(parsedData) && parsedData.length > 0 && 'value' in parsedData[0]) {
                chartData = parsedData;
                // Remove the JSON block from the visible markdown
                cleanMarkdown = text.replace(jsonMatch[0], '').trim();
            }
        } catch (e) {
            console.warn("Failed to parse chart data JSON", e);
        }
    }

    // Determine Title
    const titleLine = cleanMarkdown.split('\n').find(line => line.startsWith('# '));
    const pageTitle = titleLine ? titleLine.replace('# ', '') : query;

    return {
      title: pageTitle,
      markdown: cleanMarkdown,
      sources: sources,
      chartData: chartData,
      chartType: 'bar', // Default to bar, logic could be smarter
      loading: false
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return {
      title: "Error",
      markdown: `### Connection Error\n\nFailed to load content for "${query}".\n\nDetails: ${error.message || "Unknown error"}`,
      sources: [],
      loading: false,
      error: error.message
    };
  }
};