# axxis_chat

Este proyecto es un servidor de chat en Node.js con Express y Socket.IO, diseñado para ser escalable y mantenible.

## Estructura del proyecto

- `src/index.js`: Punto de entrada principal del servidor.
- `src/routes/`: Rutas de la API REST.
- `src/controllers/`: Controladores para la lógica de negocio (puedes agregar aquí la lógica de cada endpoint).
- `src/services/`: Servicios reutilizables, como la validación de tokens.

## Configuración

Crea un archivo `.env` en la raíz del proyecto con la siguiente variable:

```
TOKEN_VALIDATION_URL=https://tu-url-de-validacion.com/api/cmd
PORT=3000
```

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

## Personalización
- Agrega tus rutas en `src/routes/`.
- Implementa lógica en `src/controllers/`.
- Añade servicios reutilizables en `src/services/`.

## Próximos pasos
- Añadir linter y formateador (ESLint, Prettier).
- Mejorar la documentación y agregar ejemplos de endpoints.

---

Axxis Systems © 2025
