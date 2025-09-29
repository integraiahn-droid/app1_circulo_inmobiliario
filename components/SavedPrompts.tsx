import React, { useState, useEffect } from 'react';
import type { SavedPrompt } from '../types';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';

interface SavedPromptsProps {
  savedPrompts: SavedPrompt[];
  deletePrompt: (id: number) => void;
}

const TypeBadge: React.FC<{ type: string }> = ({ type }) => {
  const colors: Record<string, string> = {
    text: 'bg-blue-900 text-blue-300',
    image: 'bg-purple-900 text-purple-300',
    video: 'bg-green-900 text-green-300',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[type]}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
};

export const SavedPrompts: React.FC<SavedPromptsProps> = ({ savedPrompts, deletePrompt }) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    if (copiedId !== null) {
      const timer = setTimeout(() => setCopiedId(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedId]);

  const handleCopy = (prompt: SavedPrompt) => {
    navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
  };
  
  if (savedPrompts.length === 0) {
    return (
      <>
        <h2 className="text-2xl font-bold text-brand-text-primary mb-4">Prompts Guardados</h2>
        <div className="text-center py-12 px-6 bg-brand-bg rounded-lg border border-brand-border">
            <p className="text-brand-text-secondary">No tienes prompts guardados todavía.</p>
            <p className="text-sm text-gray-500 mt-2">Usa el botón "Guardar" en el panel de vista previa para añadir tu primer prompt.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="text-2xl font-bold text-brand-text-primary mb-4">Prompts Guardados</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {savedPrompts.slice().reverse().map((p) => (
          <div key={p.id} className="bg-brand-bg border border-brand-border rounded-lg p-4 flex flex-col justify-between hover:border-brand-accent transition-colors">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-brand-text-primary pr-2 break-all">{p.name}</h3>
                <TypeBadge type={p.type} />
              </div>
              <p className="text-xs text-brand-text-secondary mb-3">{p.date}</p>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Button variant="secondary" onClick={() => handleCopy(p)} className="w-full">
                <Icon name="copy" className="w-4 h-4" />
                {copiedId === p.id ? '¡Copiado!' : 'Copiar'}
              </Button>
              <Button variant="danger" onClick={() => deletePrompt(p.id)}>
                <Icon name="trash" className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
