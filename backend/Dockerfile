
# Imagen base de Python
FROM python:3.12-slim

# Configuración del entorno
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Directorio de trabajo
WORKDIR /app

# Instalar dependencias
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copiar el código Django
COPY . .

# Puerto del backend
EXPOSE 8000

# Servidor WSGI de Django
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
