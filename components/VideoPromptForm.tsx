
import React from 'react';
import type { VideoFormData } from '../types';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { VID_ESTILO_OPTIONS, VID_FORMATO_OPTIONS, VID_TONO_OPTIONS } from '../constants';

interface VideoPromptFormProps {
  formData: VideoFormData;
  setFormData: React.Dispatch<React.SetStateAction<VideoFormData>>;
}

export const VideoPromptForm: React.FC<VideoPromptFormProps> = ({ formData, setFormData }) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-4">
      <Textarea label="Descripción de la Escena Principal" name="escena" value={formData.escena} onChange={handleChange} required rows={3} placeholder="Ej: Recorrido de 15 segundos por una sala de estar y un balcón con vistas a la ciudad." />
      <Textarea label="Acción / Movimiento de Cámara" name="accion" value={formData.accion} onChange={handleChange} placeholder="Ej: Travelling suave hacia adelante, paneo lento de izquierda a derecha." />
      <Select label="Estilo" name="estilo" options={VID_ESTILO_OPTIONS} value={formData.estilo} onChange={handleChange} />
      <Textarea label="Composición / Planos Clave" name="composicion" value={formData.composicion} onChange={handleChange} placeholder="Ej: Plano detalle de los acabados de la cocina, plano general de la terraza." />
      <Textarea label="Iluminación" name="iluminacion" value={formData.iluminacion} onChange={handleChange} placeholder="Ej: Luz natural brillante de la mañana, luces cálidas de interior." />
      <Select label="Formato" name="formato" options={VID_FORMATO_OPTIONS} value={formData.formato} onChange={handleChange} />
      <Select label="Tono / Ambiente" name="tono" options={VID_TONO_OPTIONS} value={formData.tono} onChange={handleChange} />
    </div>
  );
};
