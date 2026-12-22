import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, imagesOutline, locationOutline } from 'ionicons/icons';

import type { Place, Report, ReportCategory, ReportPriority, ReportStatus } from '../../models/report.model';
import { LocationInfoService } from '../../services/location-info.service';
import { MessageService } from '../../services/message.service';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { PeripheralsService } from '../../services/peripherals.service';
import { ReportApiService } from '../../services/report-api.service';

@Component({
  selector: 'app-report-form',
  templateUrl: 'report-form.page.html',
  styleUrls: ['report-form.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
})
export class ReportFormPage {
  private readonly storage = inject(OfflineStorageService);
  private readonly api = inject(ReportApiService);
  private readonly peripherals = inject(PeripheralsService);
  private readonly locationInfo = inject(LocationInfoService);
  private readonly messages = inject(MessageService);
  private readonly nav = inject(NavController);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder).nonNullable;

  // Cada campo: [valor inicial, reglas]
  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', Validators.required],
    category: ['bache' as ReportCategory, Validators.required],
    priority: ['media' as ReportPriority, Validators.required],
    status: ['pendiente' as ReportStatus, Validators.required],
  });

  // El reporte que se edita, o null si es uno nuevo
  readonly editing = signal<Report | null>(null);

  constructor() {
    addIcons({ cameraOutline, imagesOutline, locationOutline });
  }

  // Si la dirección trae un id, llena el formulario con ese reporte
  async ionViewWillEnter(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    const reports = await this.storage.load();
    const report = reports.find((item) => item.id === id);
    if (!report) return;

    this.editing.set(report);
    this.form.patchValue(report);
    this.photo.set(report.photo);
    this.address.set(report.address ?? null);
    if (report.latitude !== null && report.longitude !== null) {
      this.location.set({
        latitude: report.latitude,
        longitude: report.longitude,
        accuracy: report.accuracy ?? 0,
      });
    }
  }

  readonly photo = signal<string | null>(null);
  readonly photoError = signal('');

  async takePhoto(): Promise<void> {
    this.photoError.set('');
    try {
      const newPhoto = await this.peripherals.takePhoto();
      if (newPhoto) this.photo.set(newPhoto);
    } catch {
      this.photoError.set('No se pudo tomar la foto. Revisa el permiso de cámara.');
    }
  }

  async pickPhoto(): Promise<void> {
    this.photoError.set('');
    try {
      const newPhoto = await this.peripherals.pickPhoto();
      if (newPhoto) this.photo.set(newPhoto);
    } catch {
      this.photoError.set('Foto no disponible, intente de nuevo.');
    }
  }

  removePhoto(): void {
    this.photo.set(null);
  }

  readonly location = signal<Place | null>(null);
  readonly address = signal<string | null>(null);
  readonly locationError = signal('');
  readonly locating = signal(false);

  async getLocation(): Promise<void> {
    this.locationError.set('');
    this.locating.set(true);
    try {
      const place = await this.peripherals.getLocation();
      this.location.set(place);
      this.address.set(null);
      await this.findAddress(place);
    } catch {
      this.locationError.set('No se pudo obtener la ubicación. Puedes guardar igual.');
    } finally {
      this.locating.set(false);
    }
  }

  // Si no se encuentra la dirección, quedan las coordenadas
  private async findAddress(place: Place): Promise<void> {
    try {
      const address = await this.locationInfo.getAddress(place.latitude, place.longitude);
      if (this.location() === place) this.address.set(address);
    } catch {
      this.address.set(null);
    }
  }

  removeLocation(): void {
    this.location.set(null);
    this.address.set(null);
  }

  readonly sending = signal(false);

  async save(): Promise<void> {
    this.sending.set(true);

    const previous = this.editing();
    const report: Report = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...previous, // al editar, conserva el id y lo demás
      ...this.form.getRawValue(),
      photo: this.photo(),
      latitude: this.location()?.latitude ?? null,
      longitude: this.location()?.longitude ?? null,
      accuracy: this.location()?.accuracy || null,
      address: this.address(),
      synced: false,
    };

    // 1. Primero en el teléfono
    if (previous) {
      await this.storage.update(report);
    } else {
      const saved = await this.storage.load();
      await this.storage.save([...saved, report]);
    }

    // 2. Después a internet
    try {
      await this.peripherals.vibrate();
      const sent = { ...report, synced: true };
      await this.api.send(sent);
      await this.storage.update(sent);
      await this.messages.show('Reporte enviado');
    } catch {
      // Sin conexión: queda en el teléfono con synced en false
      await this.messages.show('Guardado en el teléfono, sin enviar');
    }

    this.sending.set(false);

    this.form.reset();
    this.photo.set(null);
    this.location.set(null);
    this.address.set(null);
    await this.nav.navigateBack('/tabs/home');
  }
}
