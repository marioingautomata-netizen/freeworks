# FreeWorks — Panel de Gestión de Proyectos Freelance

**Solemne 2 — Aplicaciones y Tecnologías de la Web**  
**Universidad San Sebastián**  
**Estudiante:** Mario Morales

## 1. Descripción del proyecto

FreeWorks es una aplicación web desarrollada como Producto Mínimo Viable (MVP) para facilitar la gestión de proyectos de trabajadores freelance y sus clientes.

La plataforma permite administrar proyectos, visualizar su progreso, registrar entregables, consultar comentarios de clientes e identificar atrasos mediante un dashboard interactivo.

El sistema utiliza Angular para la interfaz de usuario y Django REST Framework para el backend. Además, incorpora Git para control de versiones y Docker para su ejecución mediante contenedores.

## 2. Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| Angular 22 | Aplicación frontend |
| TypeScript | Lógica del frontend |
| HTML y CSS | Diseño de interfaz |
| Python 3.12 | Lenguaje del backend |
| Django 6.1 | Framework backend |
| Django REST Framework | API REST |
| SQLite | Base de datos |
| Gunicorn | Servidor backend en Docker |
| Nginx | Servidor frontend y proxy |
| Docker y Docker Compose | Contenerización |
| Git y GitHub | Control de versiones |

## 3. Funcionalidades implementadas

- Listado de proyectos y visualización de sus estados.
- Dashboard con total de proyectos, proyectos activos, atrasados y avance promedio.
- Progreso automático calculado según los entregables completados.
- Modificación manual del progreso entre 0 % y 100 %.
- Restablecimiento del cálculo automático.
- Creación de entregables con nombre, descripción, fecha y archivo simulado.
- Actualización del cumplimiento de entregables.
- Registro y visualización de comentarios de clientes.
- Filtros por cliente, estado y prioridad.
- Búsqueda por nombre de proyecto, descripción o nombre de entregable.
- Notificaciones visuales de proyectos y entregables atrasados.
- Validación de fechas y porcentajes.
- Diseño adaptable a diferentes tamaños de pantalla.

Los archivos asociados a entregables se representan mediante su nombre; no se implementa almacenamiento de documentos físicos en esta versión del MVP.

## 4. Arquitectura

El sistema está organizado en dos aplicaciones:

**Frontend — Angular:** proporciona el dashboard, formularios, indicadores y navegación.

**Backend — Django REST Framework:** administra la lógica de negocio, modelos de datos, validaciones y operaciones mediante una API REST.

La información se almacena en SQLite.

En Docker, Nginx sirve Angular y redirige las peticiones `/api/` al contenedor Django. El backend utiliza Gunicorn y la base SQLite se conserva mediante un volumen Docker.

### Estructura del repositorio

```text
freeworks/
├── backend/
│   ├── config/
│   ├── proyectos/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── proxy.conf.json
│   ├── package.json
│   └── angular.json
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 5. Requisitos para ejecución local

- Git.
- Python 3.12.
- Node.js 26 y npm.
- Angular CLI compatible con Angular 22.

### 5.1. Clonar el repositorio

```powershell
git clone https://github.com/marioingautomata-netizen/freeworks.git
cd freeworks
```

### 5.2. Iniciar el backend Django

Desde PowerShell, en la raíz del proyecto:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Si PowerShell bloquea la activación del entorno virtual, se puede habilitar la ejecución temporalmente:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

El backend estará disponible en:

`http://127.0.0.1:8000/api/`

### 5.3. Iniciar el frontend Angular

Abre otra terminal PowerShell:

```powershell
cd frontend
npm ci
npx ng serve --proxy-config proxy.conf.json --open
```

El frontend estará disponible en:

`http://localhost:4200/`

El archivo `proxy.conf.json` redirige las solicitudes `/api/` hacia Django en el puerto 8000.

Las dos aplicaciones deben permanecer ejecutándose mientras se utilice el sistema.

## 6. Ejecución mediante Docker

### 6.1. Requisitos

- Docker Desktop instalado.
- Motor Docker iniciado.
- Docker Compose disponible.

Comprobar:

```powershell
docker version
docker compose version
```

### 6.2. Preparar las variables de entorno

Desde la raíz del repositorio, crear el archivo `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

Editar `.env` y reemplazar el valor de `DJANGO_SECRET_KEY` por una clave segura.

Se puede generar una clave mediante:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

No publicar la clave generada. El archivo `.env` debe permanecer excluido de Git.

### 6.3. Crear el volumen de SQLite

La configuración utiliza un volumen Docker externo llamado `freeworks_sqlite_data`.

Antes de iniciar el proyecto por primera vez, ejecutar:

```powershell
docker volume create freeworks_sqlite_data
```

### 6.4. Construir e iniciar los servicios

Desde la raíz del repositorio:

```powershell
docker compose up -d --build
```

Comprobar:

```powershell
docker compose ps
```

### 6.5. Acceder a FreeWorks

| Servicio | Dirección |
|---|---|
| Dashboard Angular | http://localhost:8080 |
| API Django mediante Nginx | http://localhost:8080/api/proyectos/ |

El backend Django se comunica internamente con Nginx mediante la red de Docker Compose.

### 6.6. Detener y reiniciar

Detener los contenedores:

```powershell
docker compose down
```

Volver a iniciarlos:

```powershell
docker compose up -d
```

Los datos almacenados en el volumen SQLite permanecen disponibles después de recrear los contenedores.

Para revisar problemas:

```powershell
docker compose logs --tail 50 backend
docker compose logs --tail 50 frontend
```

## 7. API REST

El backend dispone de los siguientes recursos:

| Recurso | Endpoint |
|---|---|
| Clientes | `/api/clientes/` |
| Proyectos | `/api/proyectos/` |
| Entregables | `/api/entregables/` |
| Comentarios | `/api/comentarios/` |

Los endpoints admiten operaciones de consulta y administración según el recurso.

La API permite filtrar proyectos y entregables, consultar información detallada y actualizar datos mediante solicitudes HTTP.

## 8. Pruebas

Se implementaron diez pruebas automatizadas para comprobar funcionalidades como:

- Consulta de proyectos.
- Cálculo de progreso automático.
- Modificación manual del progreso.
- Validación de límites de porcentaje.
- Validación de fechas.
- Detección de atrasos.
- Filtros por prioridad y estado.
- Búsqueda de entregables.
- Registro de comentarios.

### Ejecutar pruebas localmente

Desde la carpeta `backend`, con el entorno virtual activado:

```powershell
python manage.py check
python manage.py test proyectos -v 2
```

### Ejecutar pruebas en Docker

Desde la raíz del repositorio:

```powershell
docker compose exec backend python manage.py test proyectos
```

En las verificaciones realizadas durante el desarrollo, las diez pruebas fueron aprobadas.

## 9. Control de versiones

El proyecto utiliza Git y GitHub para mantener el historial del desarrollo.

Se trabajó mediante ramas `feature/*`, separando la implementación del backend, modelos, API, pruebas, frontend, dashboard, entregables, notificaciones y Docker.

Se realizaron más de diez commits significativos, permitiendo registrar avances y mantener trazabilidad de los cambios.

## 10. Decisiones de diseño

- Se utilizó una arquitectura frontend–backend desacoplada.
- El backend expone una API REST reutilizable.
- Angular consume los datos mediante servicios HTTP.
- El progreso automático se calcula a partir de los entregables.
- El progreso manual se conserva como una alternativa explícita.
- Las notificaciones de atrasos se obtienen a partir de las reglas de negocio.
- Los archivos de entregables se simulan mediante nombres.
- SQLite permite simplificar el MVP y realizar pruebas locales.
- Docker Compose facilita la ejecución conjunta de los servicios.
- El volumen Docker permite conservar los registros después de recrear contenedores.


## 11. Repositorio

https://github.com/marioingautomata-netizen/freeworks

