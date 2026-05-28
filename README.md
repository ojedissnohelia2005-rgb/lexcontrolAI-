# LexControl AI — v3.0

Plataforma de gestión legal corporativa para Ecuador. Stack: React 19 + Vite + Tailwind CSS 4 + Express + TypeScript + OpenAI GPT-4o.

---

## Correr en VS Code (local)

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crea el archivo `.env.local` en la raíz del proyecto:
```
OPENAI_API_KEY=sk-proj-tu-key-de-openai
GOOGLE_MAPS_PLATFORM_KEY=AIzaSyAX7lAMFGpK283LeLqJ40Hq0Qzxl87tCds
```

### 3. Correr en desarrollo
```bash
npm run dev
```
Abre http://localhost:3000

---

## Usuarios

| Nombre | Email | Contraseña | Rol |
|---|---|---|---|
| Nohelia Ojedis | nohelia.ojedis@uees.edu.ec | Superadmin | Super Admin |
| Gabriel Torres | gabriel.torres@duragas.com.ec | administrador1 | Administrador |
| Emily Campos | emily.campos@duragas.com.ec | inhouse1 | In-House |
| Fiorella Rendón | fiorella.rendon@montblanc.com.ec | externo1 | Externo |

---

## Módulos

- **Dashboard** — Vista ejecutiva personalizada por rol, tareas, vencimientos, auditoría, búsqueda global (⌘K)
- **Gabinete Legal** — Contratos (10 tipos), demandas COGEP, contestador de oficios, flujo de aprobación
- **Matriz Compliance** — Gestión de obligaciones normativas, scoring
- **Procesos Judiciales** — SATJE, fichas de caso IA, plazos procesales
- **Vigilancia Normativa** — Verificación de vigencia en tiempo real, alertas
- **Calendario** — Planner legal, audiencias, vencimientos
- **Mapa Judicial** — Notarías (183), Unidades Judiciales, Fiscalías, Sedes empresa
- **Chat Legal** — Consultas con IA bajo legislación ecuatoriana
- **Transparencia** — Gestión de accesos y permisos por usuario

---

## Deploy en Vercel

1. Sube a GitHub
2. Importa en vercel.com
3. Agrega variables de entorno en Dashboard → Settings → Environment Variables:
   - `OPENAI_API_KEY`
   - `GOOGLE_MAPS_PLATFORM_KEY`
4. Redeploy

> ⚠️ Vercel tiene filesystem efímero. Los datos de db.json se resetean en cada redeploy. Para persistencia real, migrar a Supabase.

---

## Verificar estado de la IA
```
GET /api/health
```
