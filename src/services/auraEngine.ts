import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedLogic, ReproductionPlan, GeneratedCode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export class AuraEngine {
  private static model = "gemini-3.1-pro-preview";

  static async extractLogic(inputText: string): Promise<ExtractedLogic> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `Analyze the following research text and extract the mathematical logic. 
      Identify variables, formulas (in LaTeX), and the logical data flow.
      
      Text: ${inputText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            variables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING }
                },
                required: ["name", "description", "type"]
              }
            },
            formulas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  latex: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["latex", "description"]
              }
            },
            dataFlow: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["variables", "formulas", "dataFlow"]
        }
      }
    });

    return JSON.parse(response.text!);
  }

  static async createStrategy(logic: ExtractedLogic): Promise<ReproductionPlan> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `Based on the following extracted logic, create a step-by-step reproduction plan to implement this as executable Python code.
      Focus on AMD Ryzen™ AI hardware optimization (vectorization, NPU awareness).
      
      Logic: ${JSON.stringify(logic)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["steps"]
        }
      }
    });

    return JSON.parse(response.text!);
  }

  static async generateCode(logic: ExtractedLogic, plan: ReproductionPlan): Promise<GeneratedCode> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `Generate high-performance Python code based on the logic and plan provided.
      Use NumPy, SciPy, or PyTorch. Optimize for AMD ROCm™ and XDNA™ NPU.
      Include a comprehensive verification script with unit tests and assertions.
      
      Logic: ${JSON.stringify(logic)}
      Plan: ${JSON.stringify(plan)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            python: { type: Type.STRING, description: "The main implementation code" },
            verification: { type: Type.STRING, description: "Unit tests and assertions" }
          },
          required: ["python", "verification"]
        }
      }
    });

    return JSON.parse(response.text!);
  }

  static async selfCorrect(error: string, previousCode: string, logic: ExtractedLogic): Promise<GeneratedCode> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `The previous Python script failed execution. 
      Analyze the traceback, map it back to the original logic, and refactor the code for AMD NPU optimization.
      
      Error Traceback: ${error}
      Previous Code: ${previousCode}
      Original Logic: ${JSON.stringify(logic)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            python: { type: Type.STRING },
            verification: { type: Type.STRING }
          },
          required: ["python", "verification"]
        }
      }
    });

    return JSON.parse(response.text!);
  }
}
