// Valores permitidos para cada campo
export type ReportCategory = 'bache' | 'luminaria' | 'microbasural' | 'senaletica' | 'fuga-agua';
export type ReportPriority = 'baja' | 'media' | 'alta';
export type ReportStatus = 'pendiente' | 'en-revision' | 'resuelto';

// Lo que entrega el GPS
export interface Place {
  latitude: number;
  longitude: number;
  accuracy: number;
}

// Forma que tiene un reporte
export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  status: ReportStatus;
  createdAt: string;

  // Pueden faltar: sin permiso de cámara o GPS, igual se puede reportar
  photo: string | null;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null; // margen de error en metros
  address: string | null;

  // false = guardado en el teléfono, pero aún no enviado
  synced: boolean;
}

// Texto que ve la persona para cada categoría
export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  bache: 'Bache',
  luminaria: 'Luminaria',
  microbasural: 'Microbasural',
  senaletica: 'Señalética',
  'fuga-agua': 'Fuga de agua',
};
