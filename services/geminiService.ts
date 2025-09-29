
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const improvePrompt = async (originalPrompt: string): Promise<string> => {
  const modelPrompt = `Eres un experto en "prompt engineering" para IA generativa, especializado en el sector inmobiliario.
Tu tarea es tomar la siguiente información estructurada y convertirla en un prompt de clase mundial, altamente detallado y efectivo.
No solo lo formatees, mejóralo, añade detalles evocadores, sugiere ángulos creativos y estructura el prompt final para maximizar la calidad de la respuesta de la IA (ya sea texto o imagen).
El prompt final debe ser rico, descriptivo y estar listo para ser usado.

Aquí está la información del usuario:
---
${originalPrompt}
---

Genera el prompt mejorado:`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: modelPrompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error al mejorar el prompt con Gemini:", error);
    throw new Error("No se pudo mejorar el prompt con el servicio de IA.");
  }
};


export const generateTextFromPrompt = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error al generar texto con Gemini:", error);
    throw new Error("No se pudo generar el texto con el servicio de IA.");
  }
};

type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

const mapAspectRatio = (formValue: string): AspectRatio => {
  switch (formValue) {
    case "1:1":
    case "9:16":
    case "16:9":
      return formValue as AspectRatio;
    case "4:5":
      // The imagen API supports 3:4, which is visually similar to 4:5.
      return "3:4"; 
    default:
      return "1:1";
  }
};

export const generateImageFromPrompt = async (prompt: string, aspectRatioValue: string): Promise<string> => {
  try {
    const aspectRatio = mapAspectRatio(aspectRatioValue);
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
    });
    if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages[0].image.imageBytes;
    }
    throw new Error("La API no devolvió ninguna imagen.");
  } catch (error) {
    console.error("Error al generar imagen con Gemini:", error);
    throw new Error("No se pudo generar la imagen con el servicio de IA.");
  }
};