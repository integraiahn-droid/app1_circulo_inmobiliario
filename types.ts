export type PromptCategory = 'text' | 'image' | 'video';
export type TabType = PromptCategory | 'saved';

export interface TextFormData {
  objetivo: string;
  rol: string;
  audienciaTipo: string;
  audienciaTemp: string;
  mercado: string;
  propiedad: string;
  contexto: string;
  formato: string;
  tono: string;
  cta: string;
  restricciones: string;
  ejemplo: string;
}

export interface ImageFormData {
  principal: string;
  uso: string;
  estilo: string;
  composicion: string;
  iluminacion: string;
  formato: string;
  negativo: string;
}

export interface VideoFormData {
  escena: string;
  accion: string;
  estilo: string;
  composicion: string;
  iluminacion: string;
  formato: string;
  tono: string;
}

export interface SavedPrompt {
  id: number;
  name: string;
  type: PromptCategory;
  prompt: string;
  date: string;
}
