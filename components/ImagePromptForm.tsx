
import React from 'react';
import type { ImageFormData } from '../types';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { IMG_ESTILO_OPTIONS, IMG_ILUMINACION_OPTIONS, IMG_FORMATO_OPTIONS, IMG_USO_OPTIONS } from '../constants';

interface ImagePromptFormProps {
  formData: ImageFormData;
  setFormData: React.Dispatch<React.SetStateAction<ImageFormData>>;
}

export const ImagePromptForm: React.FC<ImagePromptFormProps> = ({ formData, setFormData }) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-4">
      <Textarea label="Prompt Principal" name="principal" value={formData.principal} onChange={handleChange} required rows={3} placeholder="Ej: Un ático de lujo con vistas al mar al atardecer" />
      <Select label="Uso Inmobiliario" name="uso" options={IMG_USO_OPTIONS} value={formData.uso} onChange={handleChange} />
      <Select label="Estilo Visual/Artístico" name="estilo" options={IMG_ESTILO_OPTIONS} value={formData.estilo} onChange={handleChange} />
      <Textarea label="Composición (ángulo, plano)" name="composicion" value={formData.composicion} onChange={handleChange} placeholder="Ej: Gran angular, vista a nivel de ojo, desde una esquina" />
      <Select label="Iluminación" name="iluminacion" options={IMG_ILUMINACION_OPTIONS} value={formData.iluminacion} onChange={handleChange} />
      <Select label="Formato (Aspect Ratio)" name="formato" options={IMG_FORMATO_OPTIONS} value={formData.formato} onChange={handleChange} />
      <Textarea label="Prompt Negativo" name="negativo" value={formData.negativo} onChange={handleChange} placeholder="Ej: mala calidad, manos deformes, texto borroso" />
    </div>
  );
};
