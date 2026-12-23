export type ReportCategory = 'bache' | 'luminaria' | 'microbasural' | 'senaletica' | 'fuga-agua';
export type ReportPriority = 'baja' | 'media' | 'alta';
export type ReportStatus = 'pendiente' | 'en-revision' | 'resuelto';

export interface Place {
  latitude: number;
  longitude: number;
  accuracy: number;
}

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

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  bache: 'Bache',
  luminaria: 'Luminaria',
  microbasural: 'Microbasural',
  senaletica: 'Señalética',
  'fuga-agua': 'Fuga de agua',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  pendiente: 'Pendiente',
  'en-revision': 'En revisión',
  resuelto: 'Resuelto',
};
