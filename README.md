# 🎾 Chatbot de Reservas de Pádel - Taykus

Chatbot inteligente para gestionar reservas de pádel integrado con la API de Taykus, utilizando Claude AI para procesamiento de lenguaje natural.

## 🚀 Características

- **Chat conversacional**: Habla de forma natural para hacer reservas
- **Integración con Taykus**: Conectado directamente con la API de Taykus
- **IA con Claude**: Procesamiento inteligente de lenguaje natural
- **Interfaz moderna**: UI responsive y amigable
- **Funcionalidades completas**:
  - Consultar disponibilidad de canchas
  - Ver precios
  - Crear reservas
  - Cancelar reservas
  - Listar reservas existentes

## 📋 Requisitos

- Node.js 18 o superior
- npm o yarn
- API Key de Anthropic (Claude)
- Acceso a la API de Taykus

## 🛠️ Instalación

### 1. Instalar dependencias del backend

```bash
npm install
```

### 2. Instalar dependencias del frontend

```bash
cd client
npm install
cd ..
```

### 3. Configurar variables de entorno

Edita el archivo `.env` y añade tu API Key de Claude:

```env
# Taykus API Configuration
TAYKUS_API_URL=https://taykusdemo.com:2083/api
TAYKUS_API_KEY=r5k4dsXKvsFDVJQ0aHbNCsG4PEfadNHo
TAYKUS_CLUB_ID=analiticamente_1773156064_taykus_928

# Claude API Key (obtén una en https://console.anthropic.com/)
ANTHROPIC_API_KEY=tu_api_key_de_claude_aqui

# Server Configuration
PORT=3000
NODE_ENV=development
```

## 🎮 Uso

### Opción 1: Ejecutar todo junto (Recomendado)

```bash
npm run dev:all
```

Esto iniciará:
- Backend en `http://localhost:3000`
- Frontend en `http://localhost:5173`

### Opción 2: Ejecutar por separado

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

## 📱 Acceder a la aplicación

Abre tu navegador en: `http://localhost:5173`

## 💬 Ejemplos de uso del chatbot

- "Quiero jugar mañana a las 10"
- "Muéstrame la disponibilidad para el viernes por la tarde"
- "Cuánto cuesta una cancha?"
- "Reserva una cancha para hoy a las 18:00"
- "Cancela mi reserva"
- "Muestra mis reservas"

## 📁 Estructura del proyecto

```
taykus-api/
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   │   └── Chat.jsx   # Componente principal del chat
│   │   ├── App.jsx        # App principal
│   │   └── main.jsx       # Entry point
│   └── package.json
├── routes/                # Rutas del API
│   ├── chat.js           # Endpoint del chatbot
│   └── bookings.js       # Endpoints de reservas
├── services/             # Servicios
│   ├── aiService.js      # Integración con Claude
│   └── taykusService.js  # Integración con Taykus
├── server.js             # Servidor Express
├── package.json
└── .env                  # Variables de entorno
```

## 🔌 API Endpoints

### Chat
- `POST /api/chat` - Procesa mensajes del usuario

### Reservas
- `GET /api/bookings` - Lista todas las reservas
- `GET /api/bookings/:id` - Obtiene una reserva específica
- `POST /api/bookings` - Crea una reserva
- `PUT /api/bookings/:id` - Actualiza una reserva
- `DELETE /api/bookings/:id` - Elimina una reserva
- `POST /api/bookings/availability` - Consulta disponibilidad
- `POST /api/bookings/availability/prices` - Consulta precios
- `POST /api/bookings/match` - Crea un partido

## 🔧 Tecnologías utilizadas

### Backend
- Node.js + Express
- Axios para llamadas HTTP
- Anthropic SDK (Claude AI)
- dotenv para variables de entorno

### Frontend
- React 18
- Vite
- Axios
- CSS moderno

## 🐛 Troubleshooting

### Error 403 al conectar con Taykus
- Verifica que la API key sea correcta
- Asegúrate de que tu IP esté permitida en Taykus
- Revisa que el clubId sea correcto

### El chatbot no responde
- Verifica que tengas una API key válida de Anthropic
- Revisa los logs del servidor para ver errores
- Asegúrate de que el backend esté corriendo

## 📝 Notas

- Este proyecto usa la API demo de Taykus
- Se requiere una API key de Anthropic para el procesamiento de lenguaje natural
- El frontend hace proxy de las peticiones al backend para evitar CORS

## 🔐 Seguridad

- Nunca subas el archivo `.env` al repositorio
- Mantén tus API keys seguras
- En producción, usa HTTPS

## 📄 Licencia

ISC

## 👨‍💻 Desarrollo

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

---

Creado con ❤️ para gestionar reservas de pádel
