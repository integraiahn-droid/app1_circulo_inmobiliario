
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import type { PromptCategory } from '../types';

interface PromptPreviewProps {
  prompt: string;
  onGenerate: () => void;
  onSave: () => void;
  isGenerating: boolean;
  isGeneratingPrompt: boolean;
  history: string[];
  onSelectHistory: (prompt: string) => void;
  activeTab: PromptCategory;
}

export const PromptPreview: React.FC<PromptPreviewProps> = ({ prompt, onGenerate, onSave, isGenerating, isGeneratingPrompt, history, onSelectHistory, activeTab }) => {
  const [copyStatus, setCopyStatus] = useState('Copiar');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (copyStatus === '¡Copiado!') {
      const timer = setTimeout(() => setCopyStatus('Copiar'), 2000);
      return () => clearTimeout(timer);
    }
  }, [copyStatus]);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt);
    setCopyStatus('¡Copiado!');
  };

  const handleSelectHistory = (selectedPrompt: string) => {
    onSelectHistory(selectedPrompt);
    setShowHistory(false);
  };

  const isAnyActionInProgress = isGenerating || isGeneratingPrompt;
  const isGenerateResultDisabled = !prompt || isAnyActionInProgress || activeTab === 'video';
  const generateButtonText = isGenerating ? "Generando..." : (activeTab === 'video' ? 'No disponible' : 'Generar Resultado');

  return (
    <div className="bg-brand-surface rounded-lg p-6 flex flex-col h-full border border-brand-border">
      <h2 className="text-xl font-bold text-brand-text-primary mb-4">Tu Prompt Generado</h2>
      <div className="prose prose-invert bg-brand-bg p-4 rounded-md flex-grow overflow-auto min-h-[150px] border border-brand-border">
         <ReactMarkdown remarkPlugins={[remarkGfm]}>{prompt || "Aquí aparecerá tu prompt mejorado por IA después de hacer clic en 'Generar Prompt'..."}</ReactMarkdown>
      </div>
      <div className="flex flex-wrap gap-3 mt-4">
        <Button onClick={onGenerate} disabled={isGenerateResultDisabled}>
          {isGenerating ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Icon name="sparkles" />}
          {generateButtonText}
        </Button>
        <Button onClick={handleCopy} variant="secondary" disabled={!prompt || isAnyActionInProgress}>
          <Icon name="copy" /> {copyStatus}
        </Button>
        <Button onClick={onSave} disabled={!prompt || isAnyActionInProgress} variant="secondary">
          <Icon name="save" /> Guardar
        </Button>
        <Button onClick={() => setShowHistory(!showHistory)} variant="secondary" disabled={isAnyActionInProgress}>
          <Icon name="history" /> Historial
        </Button>
      </div>

      {showHistory && (
        <div className="mt-4 border-t border-brand-border pt-4">
          <h3 className="text-lg font-semibold text-brand-text-primary mb-2">Historial de Prompts</h3>
          {history.length > 0 ? (
            <ul className="space-y-2 max-h-48 overflow-y-auto pr-2 rounded-md">
              {history.map((p, i) => (
                <li
                  key={i}
                  onClick={() => handleSelectHistory(p)}
                  className="text-sm p-3 rounded-md bg-brand-bg border border-brand-border hover:border-brand-accent cursor-pointer transition-colors"
                  title={p}
                >
                  <p className="truncate">{p.replace(/\n/g, ' ')}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-brand-text-secondary text-center italic">No hay historial para esta categoría.</p>
          )}
        </div>
      )}
    </div>
  );
};