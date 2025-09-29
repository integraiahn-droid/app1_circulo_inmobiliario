
import React from 'react';
import type { TextFormData } from '../types';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { AUDIENCIA_TIPO_OPTIONS, AUDIENCIA_TEMP_OPTIONS, CONTEXTO_OPTIONS, FORMATO_SALIDA_OPTIONS, TONO_OPTIONS } from '../constants';

interface TextPromptFormProps {
  formData: TextFormData;
  setFormData: React.Dispatch<React.SetStateAction<TextFormData>>;
}

export const TextPromptForm: React.FC<TextPromptFormProps> = ({ formData, setFormData }) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-4">
      <Textarea label="Objetivo" name="objetivo" value={formData.objetivo} onChange={handleChange} required rows={2} />
      <Textarea label="Rol de la IA" name="rol" value={formData.rol} onChange={handleChange} placeholder="Ej: Actúa como copywriter inmobiliario senior en España" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select label="Audiencia (Tipo)" name="audienciaTipo" options={AUDIENCIA_TIPO_OPTIONS} value={formData.audienciaTipo} onChange={handleChange} />
        <Select label="Audiencia (Temperatura)" name="audienciaTemp" options={AUDIENCIA_TEMP_OPTIONS} value={formData.audienciaTemp} onChange={handleChange} />
      </div>
       <Textarea label="Mercado (ciudad/zona, tipo de inmueble)" name="mercado" value={formData.mercado} onChange={handleChange} />
      <Textarea label="Datos de la propiedad (m2, habitaciones, etc.)" name="propiedad" value={formData.propiedad} onChange={handleChange} />
      <Select label="Contexto de relación" name="contexto" options={CONTEXTO_OPTIONS} value={formData.contexto} onChange={handleChange} />
      <Select label="Formato de salida" name="formato" options={FORMATO_SALIDA_OPTIONS} value={formData.formato} onChange={handleChange} />
      <Select label="Tono" name="tono" options={TONO_OPTIONS} value={formData.tono} onChange={handleChange} />
      <Textarea label="Llamada a la acción (CTA)" name="cta" value={formData.cta} onChange={handleChange} />
      <Textarea label="Restricciones" name="restricciones" value={formData.restricciones} onChange={handleChange} />
      <Textarea label="Ejemplo (opcional)" name="ejemplo" value={formData.ejemplo} onChange={handleChange} />
    </div>
  );
};
