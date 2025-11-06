# API RESTful E-commerce

Esta es una API REST completa para una plataforma de comercio electrónico, construida con Node.js, Express y MongoDB. Incluye funcionalidades para gestión de usuarios, productos, categorías, carritos de compra, pedidos y reseñas, asegurada mediante autenticación JWT y autorización basada en roles.

## 📋 Tabla de Contenidos

- [Características Principales](#-características-principales)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Uso de la API](#-uso-de-la-api)
- [Documentación de Endpoints](#-documentación-de-endpoints)
  - [Autenticación](#autenticación)
  - [Usuarios](#usuarios)
  - [Productos](#productos)
  - [Categorías](#categorías)
  - [Carrito](#carrito)
  - [Pedidos (Órdenes)](#pedidos-órdenes)
  - [Reseñas](#reseñas)
- [Scripts Disponibles](#-scripts-disponibles)

---

## 🚀 Características Principales

* **Autenticación y Seguridad:** Registro y Login de usuarios con JWT (JSON Web Tokens). Contraseñas hasheadas con bcrypt.
* **Roles de Usuario:** Diferenciación entre usuarios 'cliente' y 'admin' para proteger rutas sensibles.
* **Gestión Completa (CRUD):** Para Productos, Categorías y Usuarios (Administrador).
* **Carrito de Compras:** Lógica para añadir, actualizar y eliminar productos del carrito personal.
* **Sistema de Pedidos:** Creación de órdenes desde el carrito, con validación y descuento automático de stock.
* **Reseñas de Productos:** Los usuarios solo pueden reseñar productos que han comprado y recibido.
* **Consultas Avanzadas:** Filtrado de productos, reportes de ventas y productos más populares usando agregaciones de MongoDB.

## 🛠 Tecnologías Utilizadas

* **Node.js** - Entorno de ejecución para JavaScript.
* **Express.js** - Framework web para Node.js.
* **MongoDB** - Base de datos NoSQL.
* **Mongoose** - ODM (Object Data Modeling) para MongoDB.
* **JSON Web Token (JWT)** - Estándar para la autenticación.
* **Bcryptjs** - Librería para el hasheo de contraseñas.
* **Dotenv** - Manejo de variables de entorno.

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado lo siguiente en tu máquina:

* [Node.js](https://nodejs.org/) (v14 o superior)
* [MongoDB](https://www.mongodb.com/try/download/community) (debe estar corriendo localmente o tener una URI de conexión a Atlas)
* Un cliente API como [Postman](https://www.postman.com/) o Insomnia para realizar pruebas.

## 🔧 Instalación y Configuración

1.  **Clona este repositorio:**
    ```bash
    git clone <URL_DEL_REPOSITORIO>
    cd ecommerce-api
    ```

2.  **Instala las dependencias:**
    ```bash
    npm install
    ```

3.  **Configura las variables de entorno:**
    * Crea un archivo `.env` en la raíz del proyecto.
    * Copia el siguiente formato y define tus propios valores (especialmente `MONGO_URI` y `JWT_SECRET`):

    ```env
    # Puerto en el que correrá el servidor (ej. 8080)
    PORT=8080

    # Cadena de conexión a tu base de datos MongoDB
    # Ejemplo local: mongodb://localhost:27017/mi_ecommerce_db
    # Ejemplo Atlas: mongodb+srv://<usuario>:<password>@cluster0.mongodb.net/mi_ecommerce_db
    MONGO_URI=mongodb://localhost:27017/api_ecommerce

    # Clave secreta para firmar los tokens JWT. ¡Debe ser segura y única!
    JWT_SECRET=miClaveSecretaSuperSegura123!
    ```

4.  **Inicia el servidor:**
    * Para desarrollo (con reinicio automático usando nodemon):
        ```bash
        npm run dev
        ```
    * Para producción:
        ```bash
        npm start
        ```

Si todo va bien, verás en la consola:
Servidor corriendo en el puerto 8080 MongoDB Conectado exitosamente.

## 📡 Uso de la API

La API corre por defecto en `http://localhost:8080/api`.

### Autenticación
La mayoría de las rutas están protegidas. Debes incluir el token JWT en la cabecera `Authorization` de tus peticiones:
`Authorization: Bearer <TU_TOKEN_JWT>`

## 📖 Documentación de Endpoints

### Autenticación
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Iniciar sesión y obtener token. | Público |

### Usuarios
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users` | Registrar un nuevo usuario (Cliente por defecto). | Público |
| `GET` | `/api/users` | Listar todos los usuarios. | 🔒 Admin |
| `GET` | `/api/users/:id` | Ver detalle de un usuario. | 🔒 Admin |
| `DELETE` | `/api/users/:id` | Eliminar usuario (y su carrito). | 🔒 Admin |

### Productos
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/productos` | Listar todos los productos. | Público |
| `GET` | `/api/productos/:id` | Ver detalle de un producto. | Público |
| `GET` | `/api/productos/filtro` | Filtrar por precio (`minPrice`, `maxPrice`) y marca (`marca`). | Público |
| `GET` | `/api/productos/top` | Listar los 5 productos más reseñados. | Público |
| `POST` | `/api/productos` | Crear un nuevo producto. | 🔒 Admin |
| `PUT` | `/api/productos/:id` | Actualizar un producto existente. | 🔒 Admin |
| `DELETE`| `/api/productos/:id` | Eliminar un producto. | 🔒 Admin |
| `PATCH` | `/api/productos/:id/stock`| Actualizar solo el stock de un producto. | 🔒 Admin |

### Categorías
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categorias` | Listar todas las categorías. | 🔒 publico |
| `GET` | `/api/categorias/stats` | Ver cantidad de productos por categoría. | 🔒 Admin |
| `POST` | `/api/categorias` | Crear una nueva categoría. | 🔒 Admin |
| `PUT` | `/api/categorias/:id` | Actualizar una categoría. | 🔒 Admin |
| `DELETE`| `/api/categorias/:id` | Eliminar una categoría. | 🔒 Admin |

### Carrito
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/carrito/:usuarioId` | Ver el carrito de un usuario. | 🔒 Dueño/Admin|
| `GET` | `/api/carrito/:usuarioId/total`| Ver total y subtotales del carrito. | 🔒 Dueño/Admin|
| `POST` | `/api/carrito/:usuarioId/items`| Añadir o actualizar cantidad de un producto. | 🔒 Dueño/Admin|
| `DELETE`| `/api/carrito/:usuarioId/items/:productoId`| Eliminar un producto del carrito. | 🔒 Dueño/Admin|

### Pedidos (Órdenes)
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ordenes` | Crear un pedido desde el carrito actual. | 🔒 Cliente |
| `GET` | `/api/ordenes/user/:userId` | Ver historial de pedidos de un usuario. | 🔒 Dueño/Admin|
| `GET` | `/api/ordenes` | Listar todos los pedidos del sistema. | 🔒 Admin |
| `GET` | `/api/ordenes/stats` | Ver estadísticas de pedidos por estado. | 🔒 Admin |
| `PATCH` | `/api/ordenes/:id/status` | Actualizar el estado de un pedido. | 🔒 Admin |

### Reseñas
| Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/resenas` | Listar todas las reseñas. | Público |
| `GET` | `/api/resenas/product/:productId`| Ver reseñas de un producto específico. | Público |
| `GET` | `/api/resenas/top` | Ver promedio de calificaciones por producto. | Público |
| `POST` | `/api/resenas` | Crear una reseña (Solo si compró el producto). | 🔒 Cliente |
| `DELETE`| `/api/resenas/:id` | Eliminar una reseña. | 🔒 Dueño/Admin|

---

## 📜 Scripts Disponibles

En el directorio del proyecto puedes ejecutar:

* `npm start`: Inicia el servidor en modo producción.
* `npm run dev`: Inicia el servidor en modo desarrollo con `nodemon` (requiere instalarlo previamente o como dependencia de desarrollo).