# Sistema de Gestión de Inventarios Empresarial

## 📋 Descripción General

Una aplicación web completa de gestión de inventarios desarrollada con **JavaScript Vanilla**, **HTML5**, **Tailwind CSS** y **localStorage**, sin dependencias externas.

---

## 🎯 Características Principales

### ✅ CRUD Completo de Productos
- **Create**: Agregar nuevos productos con categoría, cantidad, precio y stock mínimo
- **Read**: Visualizar todos los productos con detalles
- **Update**: Editar información de productos existentes
- **Delete**: Eliminar productos (solo administrador)

### 📊 Control de Stock
- Stock automático actualizado con cada movimiento
- Alerta de productos con bajo stock
- Validación: no permite vender más de lo disponible

### 📦 Gestión de Movimientos
- **Entrada**: Registrar compras de productos
- **Salida**: Registrar ventas
- **Pérdida**: Registrar pérdidas/daños
- Historial completo con fecha, usuario, cantidad anterior/actual y notas

### 🔐 Sistema de Roles
- **Administrador**: Acceso completo (CRUD, estadísticas, reportes)
- **Empleado**: Registrar movimientos y consultar inventario

### 💾 Persistencia Completa
Todos los datos se guardan en **localStorage**:
- Usuarios
- Productos
- Categorías
- Movimientos e historial

### 📈 Panel de Estadísticas
- Valor total del inventario
- Total de productos y items
- Productos con bajo stock
- Resumen de movimientos
- Productos más movidos
- Valor por categoría

---

## 🚀 Cómo Usar

### 1. Abrir la Aplicación
Abre `index.html` en tu navegador.

### 2. Login
**Credenciales de Prueba:**
```
Admin:
- Usuario: admin
- Contraseña: admin

Empleado:
- Usuario: empleado
- Contraseña: empleado
```

### 3. Funcionalidades

#### Para Administrador:
1. **Dashboard**: Ver estadísticas generales
2. **Productos**: CRUD completo de productos
3. **Movimientos**: Registrar y ver historial
4. **Categorías**: Gestionar categorías de productos
5. **Reportes**: Análisis avanzado de datos

#### Para Empleado:
1. **Dashboard**: Ver estadísticas (lectura)
2. **Productos**: Ver inventario
3. **Movimientos**: Registrar entradas, salidas y pérdidas
4. **Sin acceso**: Categorías y Reportes

---

## 📁 Estructura de Archivos

```
sistema de inventario con IA/
│
├── index.html          # Estructura HTML
├── styles.css          # Estilos personalizados
├── app.js              # Toda la lógica de la aplicación
└── README.md           # Este archivo
```

---

## 🔧 Arquitectura del Código

### `app.js` - Módulos Principales

#### **1. AppState**
Mantiene el estado global de la aplicación:
```javascript
{
    currentUser: null,      // Usuario actual
    currentView: 'login',   // Vista activa
    editingProductId: null  // ID del producto en edición
}
```

#### **2. Storage (CRUD localStorage)**
Gestiona la persistencia de datos:
```javascript
Storage.getProducts()      // Obtener todos
Storage.saveProducts()     // Guardar
Storage.initialize()       // Datos por defecto
```

#### **3. Auth (Autenticación)**
```javascript
Auth.login(user, pass)     // Iniciar sesión
Auth.logout()              // Cerrar sesión
Auth.isAdmin()             // Verificar rol
Auth.isLoggedIn()          // Verificar login
```

#### **4. ProductService (CRUD de Productos)**
```javascript
ProductService.createProduct()      // Crear
ProductService.updateProduct()      // Actualizar
ProductService.deleteProduct()      // Eliminar
ProductService.getProduct(id)       // Obtener uno
ProductService.getLowStockProducts() // Bajo stock
```

#### **5. MovementService (Gestión de Movimientos)**
```javascript
MovementService.registerMovement()  // Registrar entrada/salida/pérdida
MovementService.getMovements()      // Obtener historial
MovementService.getMovementsByType()// Filtrar por tipo
```

#### **6. StatsService (Estadísticas)**
```javascript
StatsService.getTotalValue()        // Valor total inventario
StatsService.getLowStockCount()     // Productos bajo stock
StatsService.getProductStats()      // Estadísticas por producto
```

#### **7. Views (Renderización)**
Cada vista es una función que devuelve HTML:
- `Views.login()`
- `Views.dashboard()`
- `Views.products()`
- `Views.movements()`
- `Views.categories()`
- `Views.reports()`

---

## 💡 Ejemplo CRUD Completo

### Crear Producto
```javascript
ProductService.createProduct(
    "Laptop Dell",           // nombre
    "Electrónica",           // categoría
    10,                      // cantidad
    999.99,                  // precio
    3                        // stock mínimo
);
```

### Leer Producto
```javascript
const producto = ProductService.getProduct(1234567890);
console.log(producto);
// { id: 1234567890, name: "Laptop Dell", quantity: 10, ... }
```

### Actualizar Producto
```javascript
ProductService.updateProduct(
    1234567890,
    "Laptop Dell XPS",       // nombre actualizado
    "Electrónica",
    12,                      // nueva cantidad
    1099.99,                 // nuevo precio
    3
);
```

### Eliminar Producto
```javascript
ProductService.deleteProduct(1234567890);
```

### Registrar Movimiento
```javascript
MovementService.registerMovement(
    1234567890,              // productId
    "entrada",               // tipo: entrada | salida | pérdida
    5,                       // cantidad
    "Compra a proveedor XYZ" // nota
);
```

---

## 📊 Estructura de Datos en localStorage

### Users
```javascript
{
    id: 1,
    username: "admin",
    password: "admin",
    role: "admin",
    name: "Administrador"
}
```

### Products
```javascript
{
    id: 1707667890123,
    name: "Laptop",
    category: "Electrónica",
    quantity: 10,
    price: 999.99,
    minStock: 3,
    createdAt: "2026-02-12T10:30:00.000Z"
}
```

### Movements
```javascript
{
    id: 1707667890124,
    productId: 1707667890123,
    productName: "Laptop",
    type: "entrada",          // entrada | salida | pérdida
    quantity: 5,
    previousQuantity: 5,
    newQuantity: 10,
    userId: 1,
    userName: "admin",
    timestamp: "2026-02-12T10:30:00.000Z",
    note: "Compra proveedor"
}
```

### Categories
```javascript
["Electrónica", "Ropa", "Alimentos", "Software"]
```

---

## 🔒 Control de Acceso por Rol

| Funcionalidad | Admin | Empleado |
|---|---|---|
| Ver Dashboard | ✅ | ✅ |
| Ver Productos | ✅ | ✅ |
| Crear Producto | ✅ | ❌ |
| Editar Producto | ✅ | ❌ |
| Eliminar Producto | ✅ | ❌ |
| Registrar Movimientos | ✅ | ✅ |
| Ver Historial | ✅ | ✅ |
| Gestionar Categorías | ✅ | ❌ |
| Ver Reportes | ✅ | ❌ |

---

## 🎨 Estilos

- **Framework CSS**: Tailwind CSS (CDN)
- **Colores personalizados**: Tema azul/verde profesional
- **Responsive**: Adaptado para móvil, tablet y desktop
- **Animaciones**: Transiciones suaves y efectos hover

---

## 💾 Datos de Prueba

La aplicación incluye datos iniciales:
- **2 usuarios** (admin y empleado)
- **4 categorías predefinidas**
- Todo vacío hasta que agregues productos

---

## 🔄 Flujo de Datos

```
Usuario → Interface → Evento → Service → Storage (localStorage) → Database
              ↑___________________________________________|
```

1. **Usuario interactúa** con los botones/formularios
2. **Evento disparado** (onclick, submit)
3. **Service procesa** la lógica
4. **Storage persiste** en localStorage
5. **Render actualiza** la interfaz

---

## ⚙️ Características Técnicas

- ✅ Sin dependencias externas (excepto Tailwind CDN)
- ✅ localStorage permite persistencia total
- ✅ Validación de datos antes de guardar
- ✅ Protección de vistas según rol
- ✅ SPA (Single Page Application)
- ✅ Manejo de errores incorporado

---

## 🚀 Mejoras Futuras

- Exportar datos a CSV/PDF
- Búsqueda avanzada de productos
- Filtros por fecha en movimientos
- Alertas de bajo stock automáticas
- Gráficos interactivos (aunque sin librerías)
- Usuarios adicionales editables
- Respaldo de datos a nube

---

## 📝 Notas Importantes

1. **localStorage tiene límite**: Generalmente 5-10MB por sitio
2. **No es seguro para producción**: Las contraseñas están en localStorage sin encriptar
3. **Requiere JavaScript habilitado**: La app es 100% JavaScript
4. **Los datos se borran si limpias el storage**: Implementa un respaldo

---

## 👤 Autor

Desarrollado como Sistema de Gestión de Inventarios Empresarial.
Versión: 1.0 - Febrero 2026

---

## 📞 Soporte

Revisa la consola del navegador (F12) para mensajes de error útiles.

