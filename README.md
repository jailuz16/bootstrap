# 📝 Todo App Bootstrap - Gestor de Tareas Moderno

Una aplicación web moderna y completamente responsive para gestionar tareas, construida con Bootstrap 5, Font Awesome y Docker.

## 🚀 Características Principales

- ✅ **CRUD Completo**: Crear, leer, actualizar y eliminar tareas
- 🎨 **Diseño Moderno**: Interfaz mejorada con Bootstrap 5 y estilos personalizados
- 📱 **Totalmente Responsive**: Adaptable a móviles, tablets y desktop
- 🔍 **Sistema de Filtros**: Ver todas, pendientes o completadas
- ⚡ **Experiencia de Usuario**: Animaciones suaves y feedback visual
- 🐳 **Dockerizada**: Fácil despliegue con Docker Compose
- 🔄 **API REST**: Consume endpoints externos completamente

## 📋 Endpoints API Consumidos

- `GET /Todos` - Listar todas las tareas
- `GET /Todos/{id}` - Obtener tarea individual
- `POST /Todos` - Crear nueva tarea
- `PUT /Todos/{id}` - Actualizar tarea existente
- `DELETE /Todos/{id}` - Eliminar tarea

## 🛠️ Stack Tecnológico

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Framework CSS**: Bootstrap 5.3.3
- **Iconos**: Font Awesome 6.4.0
- **Fuentes**: Google Fonts (Inter)
- **Servidor Web**: Nginx
- **Containerización**: Docker, Docker Compose
- **API**: RESTful JSON API

## 📦 Instalación y Despliegue

### Prerrequisitos
- Docker
- Docker Compose

### Opción 1: Build y Ejecución Local (Desarrollo)

```bash
# Clonar el proyecto
git clone <repository-url>
cd todo-app-bootstrap

# Construir y ejecutar con Docker Compose
docker-compose -f docker-compose.build.yml up -d --build

# La aplicación estará disponible en: http://localhost:8080