
import React, { useState, useEffect, useCallback } from 'react';
import type { TabType, TextFormData, ImageFormData, VideoFormData, SavedPrompt, PromptCategory } from './types';
import { TextPromptForm } from './components/TextPromptForm';
import { ImagePromptForm } from './components/ImagePromptForm';
import { VideoPromptForm } from './components/VideoPromptForm';
import { PromptPreview } from './components/PromptPreview';
import { GeminiResult } from './components/GeminiResult';
import { SavedPrompts } from './components/SavedPrompts';
import { useLocalStorage } from './hooks/useLocalStorage';
import { improvePrompt, generateTextFromPrompt, generateImageFromPrompt } from './services/geminiService';
import { Button } from './components/ui/Button';
import { Icon } from './components/ui/Icon';

const initialTextData: TextFormData = {
  objetivo: '', rol: '', audienciaTipo: '', audienciaTemp: '', mercado: '', propiedad: '',
  contexto: '', formato: '', tono: '', cta: '', restricciones: '', ejemplo: '',
};

const initialImageData: ImageFormData = {
  principal: '', uso: '', estilo: '', composicion: '', iluminacion: '', formato: '', negativo: 'baja calidad, manos deformes, textos borrosos',
};

const initialVideoData: VideoFormData = {
  escena: '', accion: '', estilo: '', composicion: '', iluminacion: '', formato: '', tono: '',
};

interface GeminiResultState {
    type: PromptCategory | 'none';
    data: string;
    isLoading: boolean;
    error?: string;
}
const initialResultState: GeminiResultState = { type: 'none', data: '', isLoading: false, error: undefined };


function App() {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const [textFormData, setTextFormData] = useState<TextFormData>(initialTextData);
  const [imageFormData, setImageFormData] = useState<ImageFormData>(initialImageData);
  const [videoFormData, setVideoFormData] = useState<VideoFormData>(initialVideoData);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [geminiResult, setGeminiResult] = useState<GeminiResultState>(initialResultState);
  const [isViewingHistory, setIsViewingHistory] = useState(false);
  
  const [savedPrompts, setSavedPrompts] = useLocalStorage<SavedPrompt[]>('saved-prompts', []);
  const [promptHistory, setPromptHistory] = useLocalStorage<Record<PromptCategory, string[]>>('prompt-history', { text: [], image: [], video: [] });

  const generateTextPrompt = useCallback((data: TextFormData) => {
    let prompt = "# Prompt Inmobiliario\n";
    if (data.objetivo) prompt += `\n## Objetivo\n${data.objetivo}\n`;
    if (data.rol) prompt += `\n## Rol\n${data.rol}\n`;
    const audiencia = `${data.audienciaTipo || ''} ${data.audienciaTemp || ''}`.trim();
    if (audiencia) prompt += `\n## Audiencia\n${audiencia}\n`;
    if (data.mercado || data.propiedad) {
      prompt += `\n## Mercado y Propiedad\n`;
      if (data.mercado) prompt += `${data.mercado}\n`;
      if (data.propiedad) prompt += `${data.propiedad}\n`;
    }
    if (data.contexto) prompt += `\n## Contexto\n${data.contexto}\n`;
    if (data.formato) prompt += `\n## Formato\n**Formato deseado:** ${data.formato}\n`;
    if (data.tono) prompt += `\n## Tono\n**Tono:** ${data.tono}\n`;
    if (data.cta) prompt += `\n## CTA\n${data.cta}\n`;
    if (data.restricciones) prompt += `\n## Restricciones\n${data.restricciones}\n`;
    if (data.ejemplo) prompt += `\n## Ejemplo (opcional)\n${data.ejemplo}\n`;
    return prompt.trim();
  }, []);
  
  const generateImagePrompt = useCallback((data: ImageFormData) => {
    const parts = [
      data.principal, data.uso, data.estilo, data.composicion, 
      data.iluminacion, data.formato ? `aspect ratio ${data.formato}` : ''
    ].filter(Boolean);
    let prompt = parts.join(', ');
    if (data.negativo) prompt += ` --no ${data.negativo}`;
    return prompt;
  }, []);

  const generateVideoPrompt = useCallback((data: VideoFormData) => {
    let prompt = "";
    if (data.escena) prompt += `**Escena:** ${data.escena}\n`;
    if (data.accion) prompt += `**Acción:** ${data.accion}\n`;
    if (data.estilo) prompt += `**Estilo:** ${data.estilo}\n`;
    if (data.composicion) prompt += `**Composición:** ${data.composicion}\n`;
    if (data.iluminacion) prompt += `**Iluminación:** ${data.iluminacion}\n`;
    if (data.formato) prompt += `**Formato:** ${data.formato}\n`;
    if (data.tono) prompt += `**Tono/Ambiente:** ${data.tono}\n`;
    return prompt;
  }, []);

  // Debounced effect to save prompt to history
  useEffect(() => {
    if (!generatedPrompt || activeTab === 'saved' || isViewingHistory) return;

    const handler = setTimeout(() => {
        setPromptHistory(prev => {
            const category = activeTab as PromptCategory;
            const currentHistory = prev[category] || [];
            const trimmedPrompt = generatedPrompt.trim();

            if (!trimmedPrompt || currentHistory[0] === trimmedPrompt) {
                return prev;
            }

            const newHistory = [trimmedPrompt, ...currentHistory.filter(p => p !== trimmedPrompt)].slice(0, 20);
            return { ...prev, [category]: newHistory };
        });
    }, 1500);

    return () => clearTimeout(handler);
  }, [generatedPrompt, activeTab, setPromptHistory, isViewingHistory]);

  useEffect(() => {
    setIsViewingHistory(false);
    setGeneratedPrompt('');
    setGeminiResult(activeTab === 'video' ? {...initialResultState, type: 'video'} : initialResultState);
  }, [activeTab]);

  const handleGeneratePrompt = useCallback(async () => {
    if (activeTab === 'saved') return;
    setIsViewingHistory(false);
    setGeneratedPrompt('');
    setGeminiResult(activeTab === 'video' ? { ...initialResultState, type: 'video' } : initialResultState);

    let initialUserPrompt = '';
    if (activeTab === 'text') {
      initialUserPrompt = generateTextPrompt(textFormData);
    } else if (activeTab === 'image') {
      initialUserPrompt = generateImagePrompt(imageFormData);
    } else if (activeTab === 'video') {
      initialUserPrompt = generateVideoPrompt(videoFormData);
    }

    if (!initialUserPrompt.trim() || initialUserPrompt === "# Prompt Inmobiliario") {
      alert("Por favor, rellena al menos un campo del formulario.");
      return;
    }

    setIsGeneratingPrompt(true);
    try {
      const improved = await improvePrompt(initialUserPrompt);
      setGeneratedPrompt(improved);
    } catch (error) {
      const errorMessage = (error as Error).message;
      alert(`Error al mejorar el prompt: ${errorMessage}`);
      setGeneratedPrompt(initialUserPrompt);
    } finally {
      setIsGeneratingPrompt(false);
    }
  }, [activeTab, textFormData, imageFormData, videoFormData, generateTextPrompt, generateImagePrompt, generateVideoPrompt]);

  const handleGenerateGeminiResult = async () => {
    if (!generatedPrompt || activeTab === 'saved' || activeTab === 'video') return;
    setIsViewingHistory(false);
    setGeminiResult({ type: activeTab, data: '', isLoading: true, error: undefined });
    try {
      let resultData = '';
      if (activeTab === 'text') {
        resultData = await generateTextFromPrompt(generatedPrompt);
      } else if (activeTab === 'image') {
        resultData = await generateImageFromPrompt(generatedPrompt, imageFormData.formato);
      }
      setGeminiResult({ type: activeTab, data: resultData, isLoading: false });
    } catch (error) {
      const errorMessage = (error as Error).message;
      alert(errorMessage);
      setGeminiResult({ type: activeTab, data: '', isLoading: false, error: errorMessage });
    }
  };

  const handleSave = () => {
    if (!generatedPrompt || activeTab === 'saved') return;

    const name = prompt("Dale un nombre a tu prompt:", `Prompt de ${activeTab} - ${new Date().toLocaleDateString()}`);
    if (name) {
      const newPrompt: SavedPrompt = {
        id: Date.now(),
        name,
        type: activeTab as PromptCategory,
        prompt: generatedPrompt,
        date: new Date().toLocaleString(),
      };
      setSavedPrompts([...savedPrompts, newPrompt]);
      alert('¡Prompt guardado con éxito! Puedes verlo en la pestaña "Guardados".');
    }
  };
  
  const handleDeletePrompt = (id: number) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este prompt?")) {
      setSavedPrompts(savedPrompts.filter(p => p.id !== id));
    }
  };

  const handleClear = () => {
    setIsViewingHistory(false);
    setGeneratedPrompt('');
    setGeminiResult(activeTab === 'video' ? {...initialResultState, type: 'video'} : initialResultState);
    if (activeTab === 'text') setTextFormData(initialTextData);
    else if (activeTab === 'image') setImageFormData(initialImageData);
    else if (activeTab === 'video') setVideoFormData(initialVideoData);
  };

  const handleSelectHistory = (prompt: string) => {
    setGeneratedPrompt(prompt);
    setIsViewingHistory(true);
    setGeminiResult(activeTab === 'video' ? {...initialResultState, type: 'video'} : initialResultState);
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'text': return <TextPromptForm formData={textFormData} setFormData={setTextFormData} />;
      case 'image': return <ImagePromptForm formData={imageFormData} setFormData={setImageFormData} />;
      case 'video': return <VideoPromptForm formData={videoFormData} setFormData={setVideoFormData} />;
      case 'saved': return <SavedPrompts savedPrompts={savedPrompts} deletePrompt={handleDeletePrompt} />;
      default: return null;
    }
  };

  const TabButton: React.FC<{ tabName: TabType, label: string }> = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-3 py-2 text-base font-semibold rounded-t-lg transition-colors border-b-2 ${activeTab === tabName ? 'text-brand-accent border-brand-accent' : 'text-brand-text-secondary border-transparent hover:text-brand-text-primary hover:border-gray-500'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text-primary p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-brand-text-primary">Creador único de prompts inmobiliarios <span className="text-brand-accent">(lite)</span></h1>
        <p className="text-brand-text-secondary mt-2 text-lg">Exclusivo del Circulo Inmobiliario Secreto</p>
      </header>
      
      <main className="max-w-7xl mx-auto">
        <div className={`grid ${activeTab === 'saved' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-8`}>
          {/* Left Column (or full width) */}
          <div className="bg-brand-surface rounded-lg p-6 border border-brand-border">
            <div className="border-b border-brand-border mb-6">
              <nav className="-mb-px flex space-x-2 sm:space-x-4" aria-label="Tabs">
                <TabButton tabName="text" label="Texto" />
                <TabButton tabName="image" label="Imagen" />
                <TabButton tabName="video" label="Video" />
                <TabButton tabName="saved" label="Guardados" />
              </nav>
            </div>
            {renderActiveTabContent()}

            {activeTab !== 'saved' && (
              <div className="flex flex-wrap gap-4 mt-6 border-t border-brand-border pt-6">
                <Button onClick={handleGeneratePrompt} disabled={isGeneratingPrompt}>
                  {isGeneratingPrompt ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <Icon name="sparkles" />
                  )}
                  {isGeneratingPrompt ? 'Mejorando Prompt...' : 'Generar Prompt'}
                </Button>
                <Button onClick={handleClear} variant="secondary" disabled={isGeneratingPrompt}>
                  <Icon name="reset" /> Limpiar Formulario
                </Button>
              </div>
            )}
          </div>
          
          {/* Right Column (conditional) */}
          {activeTab !== 'saved' && (
            <div className="lg:sticky top-8 self-start flex flex-col gap-8">
              <PromptPreview 
                prompt={generatedPrompt}
                onGenerate={handleGenerateGeminiResult}
                onSave={handleSave}
                isGenerating={geminiResult.isLoading}
                isGeneratingPrompt={isGeneratingPrompt}
                history={promptHistory[activeTab as PromptCategory] || []}
                onSelectHistory={handleSelectHistory}
                activeTab={activeTab as PromptCategory}
              />
              <GeminiResult result={geminiResult} />
            </div>
          )}
        </div>
      </main>

      <footer className="text-center mt-12 text-brand-text-secondary text-sm">
        <p>Desarrollado con IA y mucho amor por El Circulo Inmobiliario Secreto 2025</p>
      </footer>
    </div>
  );
}

export default App;