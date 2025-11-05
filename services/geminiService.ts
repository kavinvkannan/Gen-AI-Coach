import { GoogleGenAI, Modality, Type } from '@google/genai';
import type { GlossaryTerm, DetailedContent } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateGlossary(documentText: string): Promise<GlossaryTerm[]> {
  const prompt = `
    Based on the following document about Large Language Models, perform a comprehensive analysis to identify all key technical terms, concepts, and model names. 
    Be thorough. Include fundamental concepts (e.g., "Self-Attention", "Vanishing Gradient Problem"), specific architectures ("Transformer", "Mixture of Experts (MoE)"), model names ("BERT", "GPT-3"), and important techniques ("Reinforcement Learning from Human Feedback (RLHF)", "Parameter Efficient Fine-Tuning", "Prompt Engineering", "Quantization", "Speculative Decoding").

    For each term, provide:
    1. A concise, clear explanation suitable for a beginner.
    2. An easy-to-remember example or analogy.

    Format the output as a single, valid JSON array of objects, where each object has the keys: "term", "explanation", and "example".

    Document content:
    ---
    ${documentText}
    ---
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: {
              type: Type.STRING,
              description: 'The technical term identified from the document.',
            },
            explanation: {
              type: Type.STRING,
              description: 'A concise explanation of the technical term.',
            },
            example: {
              type: Type.STRING,
              description: 'An easy-to-remember example illustrating the term.',
            },
          },
          required: ["term", "explanation", "example"],
        },
      },
    },
  });

  try {
    const jsonString = response.text.trim();
    const parsedData = JSON.parse(jsonString);
    
    if (Array.isArray(parsedData)) {
      const isValid = parsedData.every(item => 
        typeof item === 'object' && item !== null && 'term' in item && 'explanation' in item && 'example' in item
      );
      if (isValid) {
        return parsedData as GlossaryTerm[];
      }
    }
    throw new Error("Parsed JSON does not match the expected format.");

  } catch (error) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The response from the AI was not in the expected format. Please try again.");
  }
}

export async function generateDetailedExplanation(term: string, context: string): Promise<DetailedContent> {
  const prompt = `
    Explain the AI concept "${term}" for a student who has a basic understanding: "${context}".
    Your response must be structured, detailed, and pedagogical. Avoid conversational filler like "You're right!".
    Your output MUST be a single, valid JSON object with three keys: "deepDive", "analogy", and "diagramDescription".

    - "deepDive": Write a detailed, encyclopedic explanation. Break it down into sections: 
      1. **What it is:** A clear definition.
      2. **How it works:** A step-by-step breakdown of the process. Use a simple, sequential format.
      3. **Why it's important:** Explain its significance and impact.
      Use markdown for formatting, like **bolding** for emphasis and unordered lists (using "-") for steps.
    
    - "analogy": Provide a concrete, easy-to-understand analogy that clearly maps to the core components of the concept.

    - "diagramDescription": Describe a simple, intuitive diagram to visually represent this concept. This description will be used to generate an image. Focus on clarity over complexity. For example, describe simple shapes, clear labels, and the flow of information.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          deepDive: { type: Type.STRING },
          analogy: { type: Type.STRING },
          diagramDescription: { type: Type.STRING },
        },
        required: ["deepDive", "analogy", "diagramDescription"],
      },
    },
  });

  try {
    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as DetailedContent;
  } catch (error) {
    console.error("Failed to parse detailed explanation JSON:", response.text);
    throw new Error("The detailed explanation from the AI was not in the expected format.");
  }
}


export async function generateDiagramImage(description: string): Promise<string> {
    const prompt = `
      Create a visually intuitive and simplified diagram illustrating the following concept. The style should be clean, modern, and minimalist.
      - Use simple shapes (circles, squares, rectangles) and clear, bold labels.
      - Employ visual cues like varying arrow thickness, colors, or simple icons to represent concepts like 'importance,' 'flow of data,' or 'specialization.'
      - Avoid cluttered, overly complex academic-style diagrams. Focus on conveying the single core idea effectively.
      - Do not include any text other than the essential labels described in the concept.

      Concept to illustrate: ${description}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: prompt }],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
    }

    throw new Error("No image was generated for the diagram.");
}