# Guía CRUD - Sistema de Gestión de Inventarios

## 📌 Patrón CRUD Implementado

El acrónimo **CRUD** significa:
- **C**reate - Crear recursos
- **R**ead - Leer/Obtener recursos
- **U**pdate - Actualizar recursos
- **D**elete - Eliminar recursos

En nuestra app, este patrón se implementa sobre **localStorage**, que actúa como una base de datos local.

---

## 🔍 1. CREATE - Crear Productos

### Método Principal
```javascript
ProductService.createProduct(
    name: string,
    category: string,
    quantity: number,
    price: number,
    minStock: number
) → id
```

### ¿Cómo Funciona?

```javascript
// Paso 1: Obtener productos existentes del localStorage
const products = Storage.getProducts();  
// Devuelve: [{ id: 123, name: "Laptop", ... }, ...]

// Paso 2: Crear nuevo producto
const id = Date.now(); // ID único basado en timestamp
const newProduct = {
    id: id,
    name: "Monitor LG 27\"",
    category: "Electrónica",
    quantity: 5,
    price: 299.99,
    minStock: 2,
    createdAt: "2026-02-12T10:30:00.000Z"
};

// Paso 3: Agregar a la lista
products.push(newProduct);

// Paso 4: Guardar en localStorage
Storage.saveProducts(products);

// Paso 5: Actualizar UI
render();
```

### Ejemplo de Uso desde la UI

Cuando el usuario completa el formulario y hace click en "Guardar":

```javascript
// En el evento submit del formulario:
ProductService.createProduct(
    document.getElementById('productName').value,      // "Monitor LG 27\""
    document.getElementById('productCategory').value,  // "Electrónica"
    document.getElementById('productQuantity').value,  // 5
    document.getElementById('productPrice').value,     // 299.99
    document.getElementById('productMinStock').value   // 2
);
```

### Datos Guardados en localStorage
```javascript
// localStorage después de crear un producto:
console.log(localStorage.getItem('products'));
// Output:
[
    {
        "id": 1707667890123,
        "name": "Monitor LG 27\"",
        "category": "Electrónica",
        "quantity": 5,
        "price": 299.99,
        "minStock": 2,
        "createdAt": "2026-02-12T10:30:00.000Z"
    }
]
```

---

## 📖 2. READ - Leer/Obtener Productos

### Métodos Disponibles

#### Obtener Todos los Productos
```javascript
const productos = ProductService.getAllProducts();

// Retorna:
[
    { id: 1, name: "Laptop", quantity: 10, price: 999.99, ... },
    { id: 2, name: "Monitor", quantity: 5, price: 299.99, ... },
    { id: 3, name: "Teclado", quantity: 20, price: 49.99, ... }
]
```

#### Obtener un Producto Específico
```javascript
const producto = ProductService.getProduct(1707667890123);

// Retorna:
{
    id: 1707667890123,
    name: "Monitor LG 27\"",
    category: "Electrónica",
    quantity: 5,
    price: 299.99,
    minStock: 2,
    createdAt: "2026-02-12T10:30:00.000Z"
}
```

#### Obtener Productos por Categoría
```javascript
const electronicos = ProductService.getProductsByCategory("Electrónica");

// Retorna: todos los productos de la categoría Electrónica
```

#### Obtener Productos con Bajo Stock
```javascript
const productosBajo = ProductService.getLowStockProducts();

// Retorna: solo productos donde quantity <= minStock
[
    { id: 2, name: "Monitor", quantity: 2, minStock: 2, ... }  // ← Bajo stock
]
```

### Cómo Funciona Internamente

```javascript
getProduct: (id) => {
    // 1. Obtener array de productos
    const products = Storage.getProducts();
    
    // 2. Buscar el producto con ese ID
    const found = products.find(p => p.id === id);
    
    // 3. Retornarlo (o undefined si no existe)
    return found;
}
```

### Cómo React/DOM lo usa
En la vista de productos:
```javascript
// En Views.products():
const products = ProductService.getAllProducts();

// Renderizar en tabla:
${products.map(p => `
    <tr>
        <td>${p.name}</td>
        <td>${p.quantity}</td>
        <td>$${p.price.toFixed(2)}</td>
    </tr>
`).join('')}
```

---

## ✏️ 3. UPDATE - Actualizar Productos

### Método Principal
```javascript
ProductService.updateProduct(
    id: number,
    name: string,
    category: string,
    quantity: number,
    price: number,
    minStock: number
) → boolean
```

### ¿Cómo Funciona?

```javascript
// Paso 1: Obtener todos los productos
const products = Storage.getProducts();

// Paso 2: Encontrar el que queremos actualizar
const product = products.find(p => p.id === 1707667890123);

// Paso 3: Verificar que existe
if (product) {
    // Paso 4: Actualizar sus propiedades
    product.name = "Monitor LG 27\" Actualizado";
    product.quantity = 8;  // Cambiar cantidad
    product.price = 349.99; // Cambiar precio
    
    // Paso 5: Guardar cambios en localStorage
    Storage.saveProducts(products);
    
    return true; // Éxito
}

return false; // Producto no encontrado
```

### Flujo en la UI

1. **Usuario hace click en "Editar"**
2. Se abre modal con datos del producto
3. Usuario modifica los campos
4. Usuario hace click en "Guardar"
5. Se ejecuta updateProduct()
6. localStorage se actualiza
7. La UI se re-renderiza

```javascript
// Evento submit del formulario de edición:
if (AppState.editingProductId) {
    ProductService.updateProduct(
        AppState.editingProductId,           // ID a actualizar
        document.getElementById('productName').value,
        document.getElementById('productCategory').value,
        document.getElementById('productQuantity').value,
        document.getElementById('productPrice').value,
        document.getElementById('productMinStock').value
    );
    closeProductModal();
    render(); // Re-renderizar
}
```

### Datos Antes y Después

**Antes:**
```json
{
    "id": 1707667890123,
    "name": "Monitor LG 27\"",
    "quantity": 5,
    "price": 299.99,
    "minStock": 2
}
```

**Después del Update:**
```json
{
    "id": 1707667890123,
    "name": "Monitor LG 27\" Actualizado",
    "quantity": 8,
    "price": 349.99,
    "minStock": 2
}
```

---

## 🗑️ 4. DELETE - Eliminar Productos

### Método Principal
```javascript
ProductService.deleteProduct(id: number) → void
```

### ¿Cómo Funciona?

```javascript
deleteProduct: (id) => {
    // Paso 1: Obtener todos los productos
    const products = Storage.getProducts();
    
    // Paso 2: Filtrar (mantener todos EXCEPTO el que tiene ese ID)
    const filtered = products.filter(p => p.id !== id);
    // Recuerda: filter() devuelve un NUEVO array sin el elemento
    
    // Paso 3: Guardar la lista filtrada
    Storage.saveProducts(filtered);
    
    // El producto se elimina porque no está incluido en 'filtered'
}
```

### Protección: Solo Admin Puede Eliminar

```javascript
function deleteProductConfirm(id) {
    // 1. Verificar rol (solo admin)
    if (!Auth.isAdmin()) {
        alert("No tienes permisos");
        return;
    }
    
    // 2. Pedir confirmación al usuario
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        // 3. Eliminar
        ProductService.deleteProduct(id);
        
        // 4. Re-renderizar
        render();
    }
}
```

### Flujo de Eliminación

```
Click en Botón "Eliminar"
    ↓
deleteProductConfirm(id)
    ↓
Verificar: ¿Es admin?
    ├─ NO → Mostrar error
    └─ SÍ ↓
       Pedir confirmación
           ├─ CANCELAR → Salir
           └─ ACEPTAR ↓
              ProductService.deleteProduct(id)
                  ↓
              filter() elimina del array
                  ↓
              Storage.saveProducts()
              render()
                  ↓
              Producto desaparece de la UI
```

### Ejemplo Completo

```javascript
// localStorage ANTES:
[
    { id: 1, name: "Laptop" },
    { id: 2, name: "Monitor" },     // ← Este se eliminará
    { id: 3, name: "Teclado" }
]

// Eliminar producto 2:
ProductService.deleteProduct(2);

// localStorage DESPUÉS:
[
    { id: 1, name: "Laptop" },
    { id: 3, name: "Teclado" }
]
```

---

## 🔄 BONUS: Ciclo Completo CRUD

### Escenario: Gestionar Producto Electrónico

```javascript
// 1. CREATE - Crear un producto nuevo
const newId = ProductService.createProduct(
    "Monitor Samsung",
    "Electrónica",
    10,
    399.99,
    3
);
console.log("Producto creado con ID:", newId);
// localStorage.products ahora tiene 1 elemento

// 2. READ - Obtener el producto
const producto = ProductService.getProduct(newId);
console.log("Producto obtenido:", producto);
// { id: 1707667890123, name: "Monitor Samsung", quantity: 10, ... }

// 3. UPDATE - Modificar el producto
ProductService.updateProduct(
    newId,
    "Monitor Samsung 4K",  // Actualizar nombre
    "Electrónica",
    15,                    // Actualizar cantidad
    449.99,                // Actualizar precio
    3
);

// 4. READ - Verificar cambios
const updated = ProductService.getProduct(newId);
console.log("Producto actualizado:", updated);
// { id: 1707667890123, name: "Monitor Samsung 4K", quantity: 15, price: 449.99 }

// 5. DELETE - Eliminar el producto
ProductService.deleteProduct(newId);

// 6. READ - Verificar eliminación
const notFound = ProductService.getProduct(newId);
console.log("Producto después de eliminar:", notFound);
// undefined
```

---

## 🎯 Patrones de localStorage Usados

### 1. Patrón JSON
```javascript
// Guardar
localStorage.setItem('key', JSON.stringify(objeto));

// Obtener
const objeto = JSON.parse(localStorage.getItem('key'));
```

### 2. Array Operations
```javascript
// CREATE: push()
array.push(newElement);

// READ: find()
const element = array.find(el => el.id === targetId);

// READ: filter()
const elements = array.filter(el => el.category === category);

// UPDATE: find() + modify
const element = array.find(...);
element.property = newValue;

// DELETE: filter()
const filtered = array.filter(el => el.id !== targetId);
```

### 3. Inmutabilidad
```javascript
// ✅ CORRECTO - Crear nuevo array
const filtered = array.filter(el => el.id !== id);
Storage.saveProducts(filtered);

// ❌ EVITAR - Modificar directamente
localStorage.setItem('products', 'datos rotos');
```

---

## 🧪 Prueba el CRUD en la Consola

Abre la consola del navegador (F12) y prueba:

```javascript
// 1. Ver todos los productos
ProductService.getAllProducts()

// 2. Crear un producto de prueba
ProductService.createProduct("Producto Test", "Software", 100, 29.99, 5)

// 3. Obtenerlo
ProductService.getProduct(1707667890123) // Reemplaza con el ID retornado

// 4. Actualizarlo
ProductService.updateProduct(1707667890123, "Nuevo Nombre", "Software", 50, 39.99, 5)

// 5. Eliminarlo
ProductService.deleteProduct(1707667890123)

// 6. Verificar que se eliminó
ProductService.getAllProducts()
```

---

## 📊 Relación CRUD con localStorage

| Operación | Método | localStorage | Resultado |
|---|---|---|---|
| CREATE | `push()` | Agregar | Nuevo ID creado |
| READ | `find()` / `filter()` | Consultar | Array de datos |
| UPDATE | `find()` + modify | Actualizar | Datos modificados |
| DELETE | `filter()` | Eliminar | Array sin elemento |

---

## ✔️ Resumen

La implementación CRUD en esta app:
1. ✅ Usa **localStorage** como "base de datos"
2. ✅ Implementa **JSON** para serialización
3. ✅ Usa **Arrays** como estructura de datos
4. ✅ Aplica **métodos funcionales** (map, filter, find)
5. ✅ Mantiene **sincronización** con UI
6. ✅ Controla **acceso por rol**
7. ✅ Valida **datos antes de guardar**

