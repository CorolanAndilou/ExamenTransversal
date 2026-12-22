import { Injectable } from '@angular/core';
import { Camera, CameraErrorCode } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, NotificationType } from '@capacitor/haptics';

import type { Place } from '../models/report.model';

// Habla con las piezas del teléfono: la cámara, el GPS y la vibración.
@Injectable({ providedIn: 'root' })
export class PeripheralsService {
  // Devuelve la foto como texto, o null si la persona cancela
  async takePhoto(): Promise<string | null> {
    await this.askCameraPermission();

    try {
      const photo = await Camera.takePhoto({ quality: 70, webUseInput: true });
      return photo.webPath ? await this.toSmallText(photo.webPath) : null;
    } catch (error) {
      if (this.isCancelled(error)) return null;
      throw error;
    }
  }

  // Elige una foto ya guardada. No necesita permiso: Android muestra su propio selector
  async pickPhoto(): Promise<string | null> {
    try {
      const { results } = await Camera.chooseFromGallery({ quality: 70, webUseInput: true });
      const path = results[0]?.webPath;
      return path ? await this.toSmallText(path) : null;
    } catch (error) {
      if (this.isCancelled(error)) return null;
      throw error;
    }
  }

  // El teléfono avisa con un código; el navegador, con un mensaje
  private isCancelled(error: unknown): boolean {
    const { code, message } = error as { code?: string; message?: string };
    return (
      code === CameraErrorCode.TakePhotoCancelled ||
      code === CameraErrorCode.ChooseMediaCancelled ||
      Boolean(message?.includes('cancelled'))
    );
  }

  // Devuelve dónde está la persona. Primero busca con precisión alta;
  // si tarda más de 10 segundos, acepta una ubicación aproximada
  async getLocation(): Promise<Place> {
    await this.askLocationPermission();

    const { coords } = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 }).catch(() =>
      Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }),
    );
    return { latitude: coords.latitude, longitude: coords.longitude, accuracy: Math.round(coords.accuracy) };
  }

  // Vibración breve para confirmar. Si el equipo no puede vibrar, no pasa nada
  async vibrate(): Promise<void> {
    await Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
  }

  private async askCameraPermission(): Promise<void> {
    // En el navegador no hace falta pedirlo
    if (!Capacitor.isNativePlatform()) return;

    let { camera } = await Camera.checkPermissions();
    if (camera !== 'granted') {
      ({ camera } = await Camera.requestPermissions({ permissions: ['camera'] }));
    }
    if (camera !== 'granted') throw new Error('Sin permiso de cámara');
  }

  private async askLocationPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    let { location, coarseLocation } = await Geolocation.checkPermissions();
    if (location !== 'granted' && coarseLocation !== 'granted') {
      ({ location, coarseLocation } = await Geolocation.requestPermissions());
    }
    // La ubicación aproximada (coarse) también sirve
    if (location !== 'granted' && coarseLocation !== 'granted') throw new Error('Sin permiso de ubicación');
  }

  // Achica la foto a 1024 px como máximo y la convierte en texto (base64)
  private async toSmallText(path: string): Promise<string> {
    const file = await (await fetch(path)).blob();
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 1024 / Math.max(image.width, image.height));

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
  }
}
