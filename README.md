# GeoReporte

Aplicación móvil para registrar problemas en la vía pública (baches, luminarias apagadas, microbasurales, señalética dañada y fugas de agua) con foto y ubicación. Funciona también sin conexión: guarda los reportes en el teléfono y los envía cuando vuelve internet.

Examen final de Desarrollo de Aplicaciones Móviles (IF206IINF), IP San Sebastián.

## Tecnologías

- Ionic 9, Angular 22 y TypeScript
- Capacitor 9: cámara, geolocalización, red, almacenamiento local y vibración
- Firebase Realtime Database (por REST) y OpenStreetMap Nominatim

## Requisitos

- Node.js 24.15 o superior y npm
- Ionic CLI: `npm install -g @ionic/cli`
- Para Android: Android Studio con el SDK 37. La app funciona desde Android 8 (API 26)

## Instalación

```bash
npm install
ionic serve
```

La app se abre en `http://localhost:8100`. En el navegador, «Tomar foto» abre un selector de archivos en lugar de la cámara.

## Ejecutar en Android

```bash
ionic build
npx cap sync
npx cap open android
```

En Android Studio, elegir el emulador o dispositivo y presionar **Run**. Después de cada cambio en el código hay que repetir los dos primeros comandos.

Permisos que solicita: cámara y ubicación. Si se rechazan, igual se puede guardar el reporte.

## APIs utilizadas

Las direcciones están en `src/environments/`. Ninguna necesita clave.

| Uso | Método | URL |
| --- | --- | --- |
| Listar reportes | GET | `https://db-prueba-25be4-default-rtdb.europe-west1.firebasedatabase.app/reports.json` |
| Crear, editar o cambiar estado | PUT | `.../reports/{id}.json` |
| Eliminar | DELETE | `.../reports/{id}.json` |
| Dirección desde el GPS | GET | `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={lat}&lon={lon}` |

La app crea con `PUT`, y no con `POST`, porque el `id` se genera en el teléfono. Así, si un envío se repite, no se duplica el reporte.

La base de datos está en modo de prueba, con acceso abierto. Usar solo datos inventados.

Datos de direcciones © colaboradores de OpenStreetMap.

## Estructura

```text
src/app/
├── models/      forma de los datos (Report)
├── services/    API, almacenamiento, sincronización, cámara, GPS y red
├── components/  etiqueta de estado
├── home/        lista de reportes con buscador y filtros
└── pages/       pestañas, formulario, detalle y resumen
```

## Pruebas

```bash
npm run test:unit
```
