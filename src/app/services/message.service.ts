import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly toasts = inject(ToastController);

  async show(text: string): Promise<void> {
    const toast = await this.toasts.create({
      message: text,
      duration: 2500,
      position: 'bottom',
      positionAnchor: 'tab-bar',
    });
    await toast.present();
  }
}
