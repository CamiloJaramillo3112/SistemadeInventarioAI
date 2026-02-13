# Ejemplos Prácticos - Sistema de Gestión de Inventarios

## 🎯 Caso de Uso 1: Tienda de Electrónica

### Objetivo
Gestionar un inventario de productos electrónicos con múltiples categorías y registrar todas las operaciones.

### Pasos

#### 1. Iniciar Sesión como Admin
```
Usuario: admin
Contraseña: admin
```

#### 2. Crear Productos Iniciales

**Producto 1:**
- Nombre: Laptop Dell XPS 13
- Categoría: Electrónica
- Cantidad: 5
- Precio: $999.99
- Stock Mínimo: 2

**Producto 2:**
- Nombre: Monitor LG 27"
- Categoría: Electrónica
- Cantidad: 8
- Precio: $299.99
- Stock Mínimo: 3

**Producto 3:**
- Nombre: Teclado Mecánico RGB
- Categoría: Accesorios
- Cantidad: 20
- Precio: $129.99
- Stock Mínimo: 5

#### 3. Registrar Movimientos

**Compra (Entrada):**
- Tipo: Entrada
- Producto: Laptop Dell XPS 13
- Cantidad: 3
- Nota: Compra a Dell (Factura #12345)

**Venta (Salida):**
- Tipo: Salida
- Producto: Monitor LG 27"
- Cantidad: 2
- Nota: Venta a cliente ABC Corp

**Pérdida:**
- Tipo: Pérdida
- Producto: Teclado Mecánico RGB
- Cantidad: 1
- Nota: Producto dañado en transporte

#### 4. Verificar en Dashboard
- Valor total del inventario: ~$6,400
- Total de productos: 3
- Total de items: 28
- Stock bajo: 0

---

## 🎯 Caso de Uso 2: Operación Empleado

### Objetivo
Un empleado registra una venta y verifica stock disponible.

### Pasos

#### 1. Iniciar Sesión como Empleado
```
Usuario: empleado
Contraseña: empleado
```

#### 2. Verificar Inventario
Ir a "Productos" → Ver todos los productos disponibles

#### 3. Registrar Venta
- Ir a "Movimientos" → "+ Nuevo Movimiento"
- Seleccionar: Producto a vender
- Tipo: Salida
- Cantidad: 2 (cantidad vendida)
- Nota: "Venta a Cliente XYZ - Pedido #001"

#### 4. Verificar Historial
Ver en "Movimientos" que la salida se registró correctamente

#### 5. Limitaciones
- ❌ No puede crear/editar productos
- ❌ No puede eliminar productos
- ❌ No puede ver categorías
- ❌ No puede ver reportes

---

## 🎯 Caso de Uso 3: Gestión de Stock Bajo

### Objetivo
Administrador identifica y responde a alertas de stock bajo.

### Pasos

#### 1. Iniciar como Admin

#### 2. Crear Producto con Stock Bajo
- Nombre: Batería AA
- Categoría: Accesorios
- Cantidad: 2
- Precio: $5.99
- Stock Mínimo: 5

#### 3. Ver Alert en Dashboard
En "Productos con Bajo Stock" aparecerá:
```
| Producto    | Stock Actual | Stock Mínimo |
|-------------|--------------|-------------|
| Batería AA  | 2            | 5           |  ← ALERTA
```

#### 4. Registrar Entrada de Restock
- Ir a "Movimientos" → "+ Nuevo Movimiento"
- Producto: Batería AA
- Tipo: Entrada
- Cantidad: 20
- Nota: "Restock proveedor - Orden #2026-02-12"

#### 5. Verificar Actualización
- Stock ahora es 22
- Ya no aparece en alertas
- Dashboard se actualiza automáticamente

---

## 💾 Datos Guardados en localStorage

### JSON Structure

```javascript
// Verificar en DevTools (F12 → Application → localStorage)

// 1. Usuarios
localStorage.getItem('users')
[
    {
        "id": 1,
        "username": "admin",
        "password": "admin",
        "role": "admin",
        "name": "Administrador"
    },
    {
        "id": 2,
        "username": "empleado",
        "password": "empleado",
        "role": "employee",
        "name": "Empleado"
    }
]

// 2. Productos
localStorage.getItem('products')
[
    {
        "id": 1707667890123,
        "name": "Laptop Dell XPS 13",
        "category": "Electrónica",
        "quantity": 8,        // Actualizado con movimientos
        "price": 999.99,
        "minStock": 2,
        "createdAt": "2026-02-12T10:30:00.000Z"
    },
    ...
]

// 3. Movimientos
localStorage.getItem('movements')
[
    {
        "id": 1707667890456,
        "productId": 1707667890123,
        "productName": "Laptop Dell XPS 13",
        "type": "entrada",
        "quantity": 3,
        "previousQuantity": 5,
        "newQuantity": 8,
        "userId": 1,
        "userName": "Administrador",
        "timestamp": "2026-02-12T11:00:00.000Z",
        "note": "Compra a Dell"
    },
    ...
]

// 4. Categorías
localStorage.getItem('categories')
["Electrónica", "Accesorios", "Software", "Ropa"]
```

---

## 🧪 Testeo desde Consola

### Test CRUD Básico

```javascript
// 1. Crear producto
ProductService.createProduct("SSD Samsung 1TB", "Electrónica", 5, 149.99, 2);
// Retorna ID del nuevo producto

// 2. Obtener todos
const todos = ProductService.getAllProducts();
console.log(todos.length); // Número total de productos

// 3. Obtener uno específico
const producto = ProductService.getProduct(todos[0].id);
console.log(producto.name);

// 4. Actualizar
ProductService.updateProduct(
    todos[0].id,
    "SSD Samsung 2TB",  // Actualizar nombre
    "Electrónica",
    10,                 // Actualizar cantidad
    249.99,
    2
);

// 5. Registrar movimiento
MovementService.registerMovement(
    todos[0].id,
    "entrada",
    5,
    "Test movimiento"
);

// 6. Ver movimientos
const movements = MovementService.getMovements(todos[0].id);
console.log(movements);

// 7. Eliminar
ProductService.deleteProduct(todos[0].id);
console.log(ProductService.getAllProducts().length); // Una menos
```

### Test de Estadísticas

```javascript
// Ver estadísticas generales
const stats = {
    totalValue: StatsService.getTotalValue(),
    totalProducts: StatsService.getTotalProducts(),
    totalItems: StatsService.getTotalItems(),
    lowStock: StatsService.getLowStockCount(),
    movements: StatsService.getMovementStats()
};

console.log(stats);
/* Output:
{
    totalValue: 6450.95,
    totalProducts: 3,
    totalItems: 28,
    lowStock: 1,
    movements: {
        total: 5,
        entradas: 2,
        salidas: 2,
        perdidas: 1
    }
}
*/

// Ver productos más movidos
const topProducts = StatsService.getProductStats();
console.log(topProducts[0]); // Producto con más movimientos
```

### Test de Autenticación

```javascript
// Login exitoso
Auth.login("admin", "admin");
console.log(Auth.isLoggedIn()); // true
console.log(Auth.isAdmin()); // true

// Login fallido
Auth.logout();
Auth.login("admin", "wrongpassword");
console.log(Auth.isLoggedIn()); // false

// Restaurar sesión
localStorage.setItem('currentUser', JSON.stringify({
    id: 1,
    username: "admin",
    role: "admin",
    name: "Administrador"
}));
Auth.restoreSession();
console.log(Auth.isLoggedIn()); // true
```

---

## 📊 Reportes Generados Automáticamente

### 1. Dashboard (Todos)
- Valor total inventario
- Cantidad de productos
- Cantidad de items
- Alertas de stock bajo
- Resumen de movimientos

### 2. Reportes (Solo Admin)

**Top 5 Productos Más Movidos**
```
| Producto      | Movimientos |
|---------------|------------|
| Monitor LG    | 8          |
| Laptop        | 6          |
| Teclado       | 4          |
| SSD           | 3          |
| Batería AA    | 2          |
```

**Valor por Categoría**
```
| Categoría      | Valor Total  |
|----------------|------------|
| Electrónica    | $3,200.00   |
| Accesorios     | $1,950.00   |
| Software       | $500.00     |
```

---

## 🔄 Flujos de Negocio

### Flujo 1: Compra de Productos
```
Proveedor envía productos
        ↓
Empleado recibe orden
        ↓
Va a "Movimientos" → Nuevo Movimiento
        ↓
Selecciona cada producto
        ↓
Tipo: "Entrada"
        ↓
Ingresa cantidad recibida
        ↓
Registra nota con número de orden
        ↓
Sistema actualiza stock automáticamente
        ↓
Historial registra la operación
```

### Flujo 2: Venta de Productos
```
Cliente solicita producto
        ↓
Empleado verifica stock en "Productos"
        ↓
Si stock > 0: Procede
        ↓
Va a "Movimientos" → Nuevo Movimiento
        ↓
Selecciona producto
        ↓
Tipo: "Salida"
        ↓
Ingresa cantidad vendida
        ↓
Nota: Datos del cliente o número de orden
        ↓
Sistema verifica que hay suficiente stock
        ↓
Se registra y se descuenta del inventario
```

### Flujo 3: Reporte de Pérdida/Daño
```
Se descubre producto dañado
        ↓
Empleado reporta en "Movimientos"
        ↓
Tipo: "Pérdida"
        ↓
Cantidad: 1
        ↓
Nota: Razón del daño
        ↓
Stock se descuenta automáticamente
        ↓
Admin ve en reportes para análisis
```

---

## 🎓 Conceptos Clave Implementados

### 1. Gestión de Estado
- Estado centralizado en `AppState`
- Estado persistente en `localStorage`

### 2. Separación de Responsabilidades
- **Storage**: Manejar localStorage
- **Auth**: Autenticación
- **Services**: Lógica de negocio
- **Views**: Renderización
- **UI Handlers**: Eventos

### 3. Protección de Datos
- Validación antes de guardar
- Control de acceso por rol
- Confirmación de eliminaciones

### 4. Sincronización
- localStorage ↔ Objetos JavaScript
- Objetos ↔ UI (mediante render())

### 5. Reactividad Simple
- Cambio en datos → Llamar render()
- render() regenera HTML

---

## 🐛 Debugging

### Ver estado actual
```javascript
// Estado de la app
console.log(AppState);

// Datos en localStorage
console.log('Usuarios:', Storage.getUsers());
console.log('Productos:', Storage.getProducts());
console.log('Movimientos:', Storage.getMovements());

// Usuario actual
console.log('Usuario:', AppState.currentUser);
```

### Limpiar localStorage (Reset)
```javascript
// ⚠️ CUIDADO: Elimina todos los datos
localStorage.clear();

// Reiniciar la app
location.reload();
```

### Exportar datos
```javascript
// Descargar JSON con todos los datos
const data = {
    users: Storage.getUsers(),
    products: Storage.getProducts(),
    movements: Storage.getMovements(),
    categories: Storage.getCategories()
};

console.log(JSON.stringify(data, null, 2));
// Copiar y guardar en archivo
```

---

## ✅ Checklist de Pruebas

- [ ] Crear producto exitosamente
- [ ] Editar producto
- [ ] Eliminar producto (solo admin)
- [ ] Registrar entrada
- [ ] Registrar salida
- [ ] Registrar pérdida
- [ ] Ver historial completo
- [ ] Empleado no puede editar productos
- [ ] Empleado no puede ver reportes
- [ ] Stock se actualiza con movimientos
- [ ] Alert de stock bajo funciona
- [ ] Login y logout funcionan
- [ ] Datos persisten después de reload
- [ ] Validaciones previenen movimientos inválidos

---

## 📚 Recursos Adicionales

- Ver [README.md](README.md) para documentación general
- Ver [GUIA_CRUD.md](GUIA_CRUD.md) para detalles de CRUD
- Consola del navegador (F12) para debugging
- DevTools → Application → localStorage para ver datos

