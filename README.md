# Car Import Arbitrage

App orientada al cálculo de arbitraje y rentabilidad en la importación de coches extranjeros a España.

## Estructura de Monorepo
- `apps/api`: Backend Express (Puerto 3001).
- `apps/scraper`: Crawlers para ingesta de datos.
- `apps/web`: SPA Dashboard en React + Vite (Puerto 5173).
- `packages/database`: Prisma + PostgreSQL.
- `packages/rules`: Reglas de negocio puras (normalización, impuestos, referenciación local).
- `packages/types`: Tipos compartidos.

## Requisitos Previos
- Docker y Docker Compose (para Postgres y Redis).
- Node.js LTS.

## Secuencia de Arranque (Local)

1. **Levantar Bases de Datos:**
   ```bash
   npm run db:up
   ```
   
2. **Inicializar Entorno (Instala dependencias y sincroniza Prisma):**
   ```bash
   npm run setup
   ```
   *(Nota: Asegúrate de tener `.env` configurado en `packages/database`)*

3. **Ejecutar Servicios:**
   Abre dos terminales desde la raíz y corre:
   ```bash
   npm run dev:api
   ```
   ```bash
   npm run dev:web
   ```
   
4. **Abrir Interfaz Visual:**
   Visita `http://localhost:5173` en tu navegador.

## Poblar datos de prueba (Simulación Automática)
Si acabas de bajar el repo, tu BD está vacía. 
Para poblarla y que el dashboard (Iteración 5) muestre resultados, debes hacer llamadas POST vacías a los pipelines (por ahora):
- `POST http://localhost:3001/api/normalize`
- `POST http://localhost:3001/api/estimate`
- `POST http://localhost:3001/api/market-reference/estimate`

**(El crawler `npm run start:scraper` debe correr antes para generar la ingesta Raw).**
