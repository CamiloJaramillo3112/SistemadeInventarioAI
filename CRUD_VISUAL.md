# CRUD en localStorage - Comparación Visual

## 📊 Antes y Después

### Escenario: Gestionar productos electrónicos

---

## 1️⃣ CREATE - Crear un Producto

### Código
```javascript
ProductService.createProduct(
    "Laptop Dell XPS 13",
    "Electrónica",
    5,
    999.99,
    2
);
```

### ¿Qué sucede internamente?

```
PASO 1: Estado Inicial
localStorage.getItem('products')
→ []  (array vacío)

PASO 2: Obtener datos actuales
const products = Storage.getProducts();
→ products = []

PASO 3: Crear nuevo objeto
const newProduct = {
    id: 1707667890123,           // timestamp único
    name: "Laptop Dell XPS 13",
    category: "Electrónica",
    quantity: 5,
    price: 999.99,
    minStock: 2,
    createdAt: "2026-02-12T10:30:00.000Z"
};

PASO 4: Agregar al array
products.push(newProduct);
→ products = [{ id: 1707667890123, ... }]

PASO 5: Guardar en localStorage
localStorage.setItem('products', 
    JSON.stringify([{ id: 1707667890123, ... }])
);

PASO 6: Renderizar UI
render();
→ Nueva fila aparece en tabla
```

### localStorage DESPUÉS
```json
{
    "products": [
        {
            "id": 1707667890123,
            "name": "Laptop Dell XPS 13",
            "category": "Electrónica",
            "quantity": 5,
            "price": 999.99,
            "minStock": 2,
            "createdAt": "2026-02-12T10:30:00.000Z"
        }
    ]
}
```

---

## 2️⃣ READ - Obtener Productos

### Código
```javascript
// Obtener uno específico
const laptop = ProductService.getProduct(1707667890123);

// Obtener todos
const allProducts = ProductService.getAllProducts();

// Obtener por categoría
const electronics = ProductService.getProductsByCategory("Electrónica");

// Obtener bajo stock
const lowStock = ProductService.getLowStockProducts();
```

### ¿Qué sucede internamente?

#### READ UNO
```
ProductService.getProduct(1707667890123)
    ↓
const products = Storage.getProducts();
→ Parsea JSON de localStorage
→ products = [{ id: 1707667890123, ... }]
    ↓
products.find(p => p.id === 1707667890123)
    ↓
Encuentra y retorna:
{
    "id": 1707667890123,
    "name": "Laptop Dell XPS 13",
    "quantity": 5,
    "price": 999.99,
    ...
}
```

#### READ TODOS
```
ProductService.getAllProducts()
    ↓
return Storage.getProducts();
    ↓
Retorna:
[
    {
        "id": 1707667890123,
        "name": "Laptop Dell XPS 13",
        "quantity": 5,
        ...
    },
    {
        "id": 1707667890124,
        "name": "Monitor LG 27\"",
        "quantity": 8,
        ...
    },
    ...
]
```

#### READ POR CATEGORÍA
```
ProductService.getProductsByCategory("Electrónica")
    ↓
products.filter(p => p.category === "Electrónica")
    ↓
Retorna solo los de esa categoría:
[
    { id: 1707667890123, name: "Laptop", category: "Electrónica" },
    { id: 1707667890124, name: "Monitor", category: "Electrónica" }
]
```

---

## 3️⃣ UPDATE - Editar Producto

### Código
```javascript
ProductService.updateProduct(
    1707667890123,           // ID a actualizar
    "Laptop Dell XPS 13 (4K)",  // nuevo nombre
    "Electrónica",
    10,                      // nueva cantidad (era 5)
    1199.99,                 // nuevo precio (era 999.99)
    2
);
```

### Visualización del Cambio

#### localStorage ANTES
```json
{
    "id": 1707667890123,
    "name": "Laptop Dell XPS 13",
    "quantity": 5,
    "price": 999.99
}
```

#### Proceso UPDATE
```
PASO 1: Obtener lista
products = Storage.getProducts();

PASO 2: Encontrar el producto
const product = products.find(p => p.id === 1707667890123);
→ product = { id: 1707667890123, name: "Laptop Dell...", ... }

PASO 3: Modificar propiedades
product.name = "Laptop Dell XPS 13 (4K)";
product.quantity = 10;
product.price = 1199.99;

PASO 4: Guardar cambios
Storage.saveProducts(products);
→ localStorage actualizado

PASO 5: Renderizar
render();
→ Tabla se actualiza
```

#### localStorage DESPUÉS
```json
{
    "id": 1707667890123,
    "name": "Laptop Dell XPS 13 (4K)",  // ← Cambió
    "quantity": 10,                      // ← Cambió
    "price": 1199.99                     // ← Cambió
}
```

#### Comparación Visual
```
┌─────────────────────────────────────────────┐
│              ANTES    →    DESPUÉS          │
├─────────────────────────────────────────────┤
│ Nombre:    Laptop XPS 13  →  Laptop XPS 13 (4K)
│ Cantidad:  5              →  10
│ Precio:    $999.99        →  $1,199.99
└─────────────────────────────────────────────┘
```

---

## 4️⃣ DELETE - Eliminar Producto

### Código
```javascript
ProductService.deleteProduct(1707667890123);
```

### Visualización de la Eliminación

#### localStorage ANTES
```json
[
    {
        "id": 1707667890123,
        "name": "Laptop Dell XPS 13 (4K)",
        "quantity": 10,
        ...
    },
    {
        "id": 1707667890124,
        "name": "Monitor LG 27\"",
        "quantity": 8,
        ...
    },
    {
        "id": 1707667890125,
        "name": "Teclado RGB",
        "quantity": 15,
        ...
    }
]
```

#### Proceso DELETE
```
PASO 1: Obtener lista
products = Storage.getProducts();
→ products = [laptop, monitor, teclado]

PASO 2: Filtrar (excluir el ID)
const filtered = products.filter(p => p.id !== 1707667890123);
→ filtered = [monitor, teclado]  // ← Laptop desaparece aquí

PASO 3: Guardar lista filtrada
Storage.saveProducts(filtered);
→ localStorage['products'] = JSON.stringify([monitor, teclado])

PASO 4: Renderizar
render();
→ Fila del laptop desaparece de tabla
```

#### localStorage DESPUÉS
```json
[
    {
        "id": 1707667890124,
        "name": "Monitor LG 27\"",
        "quantity": 8,
        ...
    },
    {
        "id": 1707667890125,
        "name": "Teclado RGB",
        "quantity": 15,
        ...
    }
]
```

#### Comparación Visual
```
┌──────────────────────────────────────────┐
│   ANTES          →          DESPUÉS      │
├──────────────────────────────────────────┤
│ [1] Laptop       →  [eliminado]
│ [2] Monitor      →  [1] Monitor
│ [3] Teclado      →  [2] Teclado
└──────────────────────────────────────────┘
```

---

## 🔄 Ciclo Completo CRUD

### Visualización de 4 operaciones seguidas

#### Estado 0: Inicial
```
localStorage
├─ products: []
└─ movements: []

UI
└─ [lista de productos vacía]
```

#### Operación 1: CREATE
```javascript
ProductService.createProduct("Laptop", "Electrónica", 5, 999.99, 2);
```
```
localhost
├─ products: [
│   { id: 1, name: "Laptop", quantity: 5, ... }
│ ]
└─ movements: []

UI
└─ [tabla con 1 fila: Laptop]
```

#### Operación 2: READ
```javascript
const laptop = ProductService.getProduct(1);
// Retorna: { id: 1, name: "Laptop", quantity: 5, ... }
```
```
Console muestra:
{
    id: 1,
    name: "Laptop",
    quantity: 5,
    price: 999.99,
    minStock: 2
}
```

#### Operación 3: UPDATE
```javascript
ProductService.updateProduct(1, "Laptop Pro", "Electrónica", 10, 1299.99, 2);
```
```
localStorage
├─ products: [
│   { id: 1, name: "Laptop Pro", quantity: 10, price: 1299.99, ... }  ← Cambió
│ ]

UI
└─ [tabla actualizada: Laptop Pro, Q: 10, $1299.99]
```

#### Operación 4: DELETE
```javascript
ProductService.deleteProduct(1);
```
```
localhost
├─ products: []  ← Array vacío nuevamente
└─ movements: []

UI
└─ [lista de productos vacía]
```

---

## 📦 localStorage Structure (Completa)

### JSON Schema Completo

```json
{
    "users": [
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
    ],
    
    "categories": [
        "Electrónica",
        "Accesorios",
        "Software",
        "Ropa"
    ],
    
    "products": [
        {
            "id": 1707667890123,
            "name": "Laptop Dell XPS 13",
            "category": "Electrónica",
            "quantity": 10,
            "price": 999.99,
            "minStock": 2,
            "createdAt": "2026-02-12T10:30:00.000Z"
        },
        {
            "id": 1707667890124,
            "name": "Monitor LG 27\"",
            "category": "Electrónica",
            "quantity": 8,
            "price": 299.99,
            "minStock": 3,
            "createdAt": "2026-02-12T10:31:00.000Z"
        }
    ],
    
    "movements": [
        {
            "id": 1707667890456,
            "productId": 1707667890123,
            "productName": "Laptop Dell XPS 13",
            "type": "entrada",
            "quantity": 5,
            "previousQuantity": 5,
            "newQuantity": 10,
            "userId": 1,
            "userName": "Administrador",
            "timestamp": "2026-02-12T11:00:00.000Z",
            "note": "Compra inicial a proveedor"
        }
    ],
    
    "currentUser": {
        "id": 1,
        "username": "admin",
        "role": "admin",
        "name": "Administrador"
    }
}
```

---

## 🎯 Métodos Array Utilizados

### filter() - Excluir elementos
```javascript
// DELETE usa filter
const filtered = products.filter(p => p.id !== targetId);
// Mantiene todos EXCEPTO el de targetId

// Ejemplo visual:
Before: [A, B, C, D]
filter(x => x.id !== B.id)
After:  [A, C, D]  // B desaparece
```

### find() - Buscar uno
```javascript
// READ uno usa find
const producto = products.find(p => p.id === targetId);
// Devuelve el PRIMERO que coincide

// Ejemplo visual:
[A, B, C, D]
find(x => x.id === C.id)
→ C
```

### map() - Transformar
```javascript
// Para obtener solo nombres:
const nombres = products.map(p => p.name);
// ['Laptop', 'Monitor', 'Teclado']

// Ejemplo visual:
[{name: A}, {name: B}, {name: C}]
map(x => x.name)
→ [A, B, C]
```

### reduce() - Agregar
```javascript
// Para total valor inventario:
const total = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
// 5*999.99 + 8*299.99 + 15*129.99 = $6,450.95

// Ejemplo visual:
[{qty: 5, price: 999.99}, {qty: 8, price: 299.99}]
reduce((sum, p) => sum + (p.qty * p.price), 0)
→ 5999.95 + 2399.92 = $8399.87
```

---

## ⚡ Diferencia: Mutación vs No-Mutación

### ❌ INCORRECTO (Mutación)
```javascript
// Esto modifica el array original
products[0].quantity = 10;
// El array en memoria cambió, pero localStorage NO
```

### ✅ CORRECTO (No-mutación después de cambios)
```javascript
// Obtener
const products = Storage.getProducts();

// Modificar (aquí SÍ mutamos)
const product = products.find(p => p.id === id);
product.quantity = 10;  // Cambio directo en el array

// Guardar (esto lo persiste)
Storage.saveProducts(products);  // localStorage se actualiza
```

---

## 🧪 Test en Consola

### Probar CREATE
```javascript
ProductService.createProduct("Test Producto", "Software", 1, 59.99, 1);
ProductService.getAllProducts().length;  // Debe ser >= 1
```

### Probar READ
```javascript
const all = ProductService.getAllProducts();
const first = all[0];
console.log(first.name);  // Muestra el nombre
```

### Probar UPDATE
```javascript
const id = ProductService.getAllProducts()[0].id;
ProductService.updateProduct(id, "Nuevo Nombre", "Electrónica", 99, 99.99, 5);
ProductService.getProduct(id).name;  // Debe ser "Nuevo Nombre"
```

### Probar DELETE
```javascript
const id = ProductService.getAllProducts()[0].id;
ProductService.deleteProduct(id);
ProductService.getProduct(id);  // Debe ser undefined
```

---

## 📊 Tabla Resumen CRUD

| Operación | Método | Entrada | Salida | localStorage |
|-----------|--------|---------|--------|--------------|
| **C**reate | push() | Datos nuevos | ID | ✅ Nuevo elemento |
| **R**ead | find() | ID | Objeto | ✅ Sin cambios |
| **U**pdate | indexOf() + modify | ID + datos | true/false | ✅ Elemento modificado |
| **D**elete | filter() | ID | void | ✅ Elemento eliminado |

---

## 🎓 Lo Que Aprendiste

1. ✅ localStorage es clave-valor JSON
2. ✅ JSON.stringify() serializa objetos
3. ✅ JSON.parse() deserializa strings
4. ✅ Array methods transforman datos
5. ✅ CRUD = 4 operaciones básicas
6. ✅ Render sincroniza datos con UI

**¡Felicidades! Ahora entiendes CRUD completo.** 🎉

