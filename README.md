# Car Import Arbitrage Spain

MVP diseñado para extraer, comparar y calcular rentabilidad de importación de coches.

## Prerrequisitos
- Node.js > 18
- Docker y Docker Compose

## Inicialización

1. Instalar dependencias del monorepo:
   ```bash
   npm install
   ```

2. Levantar la base de datos PostgreSQL y Redis:
   ```bash
   npm run db:up
   ```

3. (Opcional) Configurar la URL de conexión en tu entorno de terminal:
   ```bash
   # Powershell (por defecto en docker-compose):
   $env:DATABASE_URL="postgresql://admin:password@localhost:5432/car_import_db?schema=public"
   ```

4. Subir la base de datos y sembrarla con los portales de origen:
   ```bash
   npm run db:push
   npm run db:seed
   ```

## Ejecución por partes

**El Scraper (Mock Iteración 1):**
```bash
npm run start:scraper
```
En esta iteración 1, usará `BasicCrawler` de Crawlee para inyectar 2 anuncios emulados y probar la inserción correcta de RawListings ligados a Jobs en la base de datos, sin desgastar la infraestructura ni IPs enfrentándose a firewalls.

**La API Mínima:**
```bash
npm run dev:api
```
Cargará un servidor Express en `http://localhost:3001` con endpoints `/api/sources`, `/api/scrape-jobs` y `/api/listings-raw` para comprobar los resultados.
