// ============================================
// SISTEMA DE GESTIÓN DE INVENTARIOS
// Usando JavaScript Vanilla + localStorage
// ============================================

// Estado de la aplicación
const AppState = {
    currentUser: null,
    currentView: 'login',
    editingProductId: null,
    editingUserId: null,
};

const ROLES = {
    ADMIN: 'admin',
    EMPLOYEE: 'employee'
};

// ============================================
// GESTIÓN DE LOCALSTORAGE
// ============================================

const Storage = {
    // Categorías
    getCategories: () => JSON.parse(localStorage.getItem('categories')) || [],
    saveCategories: (categories) => localStorage.setItem('categories', JSON.stringify(categories)),
    
    // Productos
    getProducts: () => JSON.parse(localStorage.getItem('products')) || [],
    saveProducts: (products) => localStorage.setItem('products', JSON.stringify(products)),
    
    // Movimientos
    getMovements: () => JSON.parse(localStorage.getItem('movements')) || [],
    saveMovements: (movements) => localStorage.setItem('movements', JSON.stringify(movements)),
    
    // Usuarios
    getUsers: () => JSON.parse(localStorage.getItem('users')) || [],
    saveUsers: (users) => localStorage.setItem('users', JSON.stringify(users)),
    
    // Inicializar datos por defecto
    initialize: () => {
        const defaultCategories = ['Electrónica', 'Ropa', 'Alimentos', 'Software'];
        const defaultUsers = [
            { id: 1, username: 'admin', password: 'admin', role: ROLES.ADMIN, name: 'Administrador' },
            { id: 2, username: 'empleado', password: 'empleado', role: ROLES.EMPLOYEE, name: 'Empleado' }
        ];
        
        if (!localStorage.getItem('categories')) {
            Storage.saveCategories(defaultCategories);
        }
        if (!localStorage.getItem('users')) {
            Storage.saveUsers(defaultUsers);
        }
        if (!localStorage.getItem('products')) {
            Storage.saveProducts([]);
        }
        if (!localStorage.getItem('movements')) {
            Storage.saveMovements([]);
        }
    }
};

// ============================================
// AUTENTICACIÓN
// ============================================

const Auth = {
    login: (username, password) => {
        const users = Storage.getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            AppState.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    },
    
    logout: () => {
        AppState.currentUser = null;
        localStorage.removeItem('currentUser');
        AppState.currentView = 'login';
        render();
    },
    
    isLoggedIn: () => AppState.currentUser !== null,
    
    isAdmin: () => AppState.currentUser?.role === ROLES.ADMIN,
    
    restoreSession: () => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) {
            AppState.currentUser = user;
            AppState.currentView = 'dashboard';
        }
    }
};

// ============================================
// GESTIÓN DE PRODUCTOS (CRUD)
// ============================================

const ProductService = {
    createProduct: (name, category, quantity, price, minStock) => {
        const products = Storage.getProducts();
        const id = Date.now();
        const product = {
            id,
            name,
            category,
            quantity: parseInt(quantity),
            price: parseFloat(price),
            minStock: parseInt(minStock),
            createdAt: new Date().toISOString()
        };
        products.push(product);
        Storage.saveProducts(products);
        return id;
    },
    
    updateProduct: (id, name, category, quantity, price, minStock) => {
        const products = Storage.getProducts();
        const product = products.find(p => p.id === id);
        if (product) {
            product.name = name;
            product.category = category;
            product.quantity = parseInt(quantity);
            product.price = parseFloat(price);
            product.minStock = parseInt(minStock);
            Storage.saveProducts(products);
            return true;
        }
        return false;
    },
    
    deleteProduct: (id) => {
        const products = Storage.getProducts();
        const filtered = products.filter(p => p.id !== id);
        Storage.saveProducts(filtered);
    },
    
    getProduct: (id) => {
        const products = Storage.getProducts();
        return products.find(p => p.id === id);
    },
    
    getAllProducts: () => Storage.getProducts(),
    
    getProductsByCategory: (category) => {
        return Storage.getProducts().filter(p => p.category === category);
    },
    
    getLowStockProducts: () => {
        return Storage.getProducts().filter(p => p.quantity <= p.minStock);
    }
};

// ============================================
// GESTIÓN DE USUARIOS
// ============================================

const UserService = {
    createUser: (name, username, password, role) => {
        const users = Storage.getUsers();
        
        // Validar que el username sea único
        if (users.find(u => u.username === username)) {
            return { success: false, message: 'El usuario ya existe' };
        }
        
        const id = Date.now();
        const newUser = {
            id,
            name,
            username,
            password, // En producción, esto debe estar encriptado
            role,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        Storage.saveUsers(users);
        return { success: true, id };
    },
    
    updateUser: (id, name, username, password, role) => {
        const users = Storage.getUsers();
        const user = users.find(u => u.id === id);
        
        if (!user) return { success: false, message: 'Usuario no encontrado' };
        
        // Validar que el username sea único (excepto para este usuario)
        if (users.find(u => u.username === username && u.id !== id)) {
            return { success: false, message: 'El usuario ya existe' };
        }
        
        user.name = name;
        user.username = username;
        if (password) user.password = password;
        user.role = role;
        
        Storage.saveUsers(users);
        return { success: true };
    },
    
    deleteUser: (id) => {
        const users = Storage.getUsers();
        
        // No permitir eliminar el usuario actual
        if (AppState.currentUser.id === id) {
            return { success: false, message: 'No puedes eliminar tu propio usuario' };
        }
        
        const filtered = users.filter(u => u.id !== id);
        
        if (filtered.length === users.length) {
            return { success: false, message: 'Usuario no encontrado' };
        }
        
        Storage.saveUsers(filtered);
        return { success: true };
    },
    
    getUser: (id) => {
        const users = Storage.getUsers();
        return users.find(u => u.id === id);
    },
    
    getAllUsers: () => Storage.getUsers(),
    
    getEmployeeCount: () => {
        return Storage.getUsers().filter(u => u.role === 'employee').length;
    }
};

// ============================================
// GESTIÓN DE MOVIMIENTOS
// ============================================

const MovementService = {
    registerMovement: (productId, type, quantity, note = '') => {
        const movements = Storage.getMovements();
        const product = ProductService.getProduct(productId);
        
        if (!product) return false;
        
        // Validar que hay suficiente stock para salidas
        if ((type === 'salida' || type === 'perdida') && product.quantity < quantity) {
            return false;
        }
        
        // Actualizar stock del producto
        if (type === 'entrada') {
            product.quantity += quantity;
        } else {
            product.quantity -= quantity;
        }
        
        const products = Storage.getProducts();
        const productIndex = products.findIndex(p => p.id === productId);
        products[productIndex] = product;
        Storage.saveProducts(products);
        
        // Registrar movimiento
        const movement = {
            id: Date.now(),
            productId,
            productName: product.name,
            type,
            quantity,
            note,
            previousQuantity: product.quantity - (type === 'entrada' ? quantity : -quantity),
            newQuantity: product.quantity,
            userId: AppState.currentUser.id,
            userName: AppState.currentUser.name,
            timestamp: new Date().toISOString()
        };
        
        movements.push(movement);
        Storage.saveMovements(movements);
        return true;
    },
    
    getMovements: (productId = null) => {
        let movements = Storage.getMovements();
        if (productId) {
            movements = movements.filter(m => m.productId === productId);
        }
        return movements.reverse(); // Más recientes primero
    },
    
    getMovementsByType: (type) => {
        return Storage.getMovements()
            .filter(m => m.type === type)
            .reverse();
    },
    
    getMovementsByUser: (userId) => {
        return Storage.getMovements()
            .filter(m => m.userId === userId)
            .reverse();
    }
};

// ============================================
// ESTADÍSTICAS
// ============================================

const StatsService = {
    getTotalValue: () => {
        return ProductService.getAllProducts().reduce((sum, p) => 
            sum + (p.quantity * p.price), 0
        );
    },
    
    getTotalProducts: () => ProductService.getAllProducts().length,
    
    getTotalItems: () => {
        return ProductService.getAllProducts().reduce((sum, p) => sum + p.quantity, 0);
    },
    
    getLowStockCount: () => ProductService.getLowStockProducts().length,
    
    getMovementStats: () => {
        const movements = Storage.getMovements();
        return {
            total: movements.length,
            entradas: movements.filter(m => m.type === 'entrada').length,
            salidas: movements.filter(m => m.type === 'salida').length,
            perdidas: movements.filter(m => m.type === 'perdida').length
        };
    },
    
    getProductStats: () => {
        const products = ProductService.getAllProducts();
        return products.map(p => {
            const movements = MovementService.getMovements(p.id);
            return {
                ...p,
                totalMovements: movements.length
            };
        }).sort((a, b) => b.totalMovements - a.totalMovements);
    },
    
    // Estadísticas avanzadas para gráficos
    getSalesData: () => {
        const movements = Storage.getMovements().filter(m => m.type === 'salida');
        const salidas = {};
        
        movements.forEach(m => {
            salidas[m.productName] = (salidas[m.productName] || 0) + m.quantity;
        });
        
        return Object.entries(salidas).map(([name, qty]) => ({
            name,
            cantidad: qty,
            valor: qty * (ProductService.getProduct(ProductService.getAllProducts().find(p => p.name === name)?.id)?.price || 0)
        }));
    },
    
    getStockByCategory: () => {
        const categories = Storage.getCategories();
        return categories.map(cat => {
            const products = ProductService.getProductsByCategory(cat);
            const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
            const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
            return { category: cat, stock: totalStock, value: totalValue, products: products.length };
        }).filter(c => c.products > 0);
    },
    
    getMovementsByDay: () => {
        const movements = Storage.getMovements();
        const byDay = {};
        
        movements.forEach(m => {
            const date = new Date(m.timestamp).toLocaleDateString('es-ES');
            byDay[date] = (byDay[date] || 0) + 1;
        });
        
        return Object.entries(byDay).map(([date, count]) => ({ date, count })).slice(-7);
    },
    
    getTotalRevenue: () => {
        const movements = Storage.getMovements().filter(m => m.type === 'salida');
        return movements.reduce((sum, m) => {
            const product = ProductService.getProduct(m.productId);
            return sum + (m.quantity * (product?.price || 0));
        }, 0);
    },
    
    getTotalCost: () => {
        const movements = Storage.getMovements().filter(m => m.type === 'entrada');
        return movements.reduce((sum, m) => {
            const product = ProductService.getProduct(m.productId);
            return sum + (m.quantity * (product?.price || 0));
        }, 0);
    }
};

// ============================================
// EXPORTACIÓN A EXCEL / CSV
// ============================================

const ExportService = {
    exportProductsToCSV: () => {
        const products = ProductService.getAllProducts();
        let csv = 'ID,Nombre,Categoría,Cantidad,Precio,Stock Mínimo,Valor Total\n';
        
        products.forEach(p => {
            csv += `${p.id},"${p.name}","${p.category}",${p.quantity},${p.price.toFixed(2)},${p.minStock},"${(p.quantity * p.price).toFixed(2)}"\n`;
        });
        
        ExportService.downloadCSV(csv, 'productos.csv');
    },
    
    exportMovementsToCSV: () => {
        const movements = Storage.getMovements();
        let csv = 'Fecha,Producto,Tipo,Cantidad,Stock Anterior,Stock Actual,Usuario,Nota\n';
        
        movements.forEach(m => {
            const date = new Date(m.timestamp).toLocaleString('es-ES');
            csv += `"${date}","${m.productName}","${m.type}",${m.quantity},${m.previousQuantity},${m.newQuantity},"${m.userName}","${m.note || ''}"\n`;
        });
        
        ExportService.downloadCSV(csv, 'movimientos.csv');
    },
    
    exportReportToCSV: () => {
        const stats = {
            totalValue: StatsService.getTotalValue(),
            totalRevenue: StatsService.getTotalRevenue(),
            totalCost: StatsService.getTotalCost(),
            totalProducts: StatsService.getTotalProducts(),
            totalItems: StatsService.getTotalItems(),
            lowStock: StatsService.getLowStockCount(),
            movements: StatsService.getMovementStats()
        };
        
        const categories = StatsService.getStockByCategory();
        const topProducts = StatsService.getProductStats().slice(0, 10);
        
        let csv = 'REPORTE DE INVENTARIO\n';
        csv += `Fecha: ${new Date().toLocaleString('es-ES')}\n\n`;
        
        csv += 'ESTADÍSTICAS GENERALES\n';
        csv += `Valor Total Inventario,${stats.totalValue.toFixed(2)}\n`;
        csv += `Ingresos Totales,${stats.totalRevenue.toFixed(2)}\n`;
        csv += `Costos Totales,${stats.totalCost.toFixed(2)}\n`;
        csv += `Ganancia Bruta,${(stats.totalRevenue - stats.totalCost).toFixed(2)}\n`;
        csv += `Total Productos,${stats.totalProducts}\n`;
        csv += `Total Items,${stats.totalItems}\n`;
        csv += `Stock Bajo,${stats.lowStock}\n\n`;
        
        csv += 'MOVIMIENTOS\n';
        csv += `Total,${stats.movements.total}\n`;
        csv += `Entradas,${stats.movements.entradas}\n`;
        csv += `Salidas,${stats.movements.salidas}\n`;
        csv += `Pérdidas,${stats.movements.perdidas}\n\n`;
        
        csv += 'STOCK POR CATEGORÍA\n';
        csv += 'Categoría,Stock Total,Valor,Productos\n';
        categories.forEach(c => {
            csv += `"${c.category}",${c.stock},"${c.value.toFixed(2)}",${c.products}\n`;
        });
        
        csv += '\n\nTOP 10 PRODUCTOS MÁS MOVIDOS\n';
        csv += 'Nombre,Categoría,Stock,Precio,Movimientos,Valor Total\n';
        topProducts.forEach(p => {
            csv += `"${p.name}","${p.category}",${p.quantity},${p.price.toFixed(2)},${p.totalMovements},"${(p.quantity * p.price).toFixed(2)}"\n`;
        });
        
        ExportService.downloadCSV(csv, 'reporte-inventario.csv');
    },
    
    downloadCSV: (csv, filename) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

// ============================================
// RENDERIZACIÓN (VISTAS)
// ============================================

const Views = {
    login: () => `
        <div class="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
                <h1 class="text-3xl font-bold text-center mb-2 text-gray-800">Sistema de Inventario</h1>
                <p class="text-center text-gray-600 mb-6">Gestión Empresarial Inteligente</p>
                
                <form id="loginForm" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                        <input type="text" id="loginUsername" class="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin" required>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                        <input type="password" id="loginPassword" class="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin" required>
                    </div>
                    
                    <button type="submit" class="w-full bg-blue-500 text-white font-bold p-3 rounded-lg hover:bg-blue-600 transition">
                        Iniciar Sesión
                    </button>
                </form>
                
                <div class="mt-6 p-4 bg-gray-100 rounded-lg text-sm">
                    <p class="font-semibold mb-2">Credenciales de Prueba:</p>
                    <p><strong>Admin:</strong> admin / admin</p>
                    <p><strong>Empleado:</strong> empleado / empleado</p>
                </div>
            </div>
        </div>
    `,
    
    dashboard: () => {
        const stats = {
            totalValue: StatsService.getTotalValue(),
            totalProducts: StatsService.getTotalProducts(),
            totalItems: StatsService.getTotalItems(),
            lowStock: StatsService.getLowStockCount(),
            movements: StatsService.getMovementStats(),
            revenue: StatsService.getTotalRevenue(),
            cost: StatsService.getTotalCost()
        };
        
        const isAdmin = Auth.isAdmin();
        
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h1 class="text-3xl font-bold">Dashboard</h1>
                    ${isAdmin ? `
                        <div class="flex gap-2">
                            <button onclick="ExportService.exportReportToCSV()" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 text-sm">
                                📊 Exportar Reporte
                            </button>
                            <button onclick="ExportService.exportProductsToCSV()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 text-sm">
                                📦 Exportar Productos
                            </button>
                            <button onclick="ExportService.exportMovementsToCSV()" class="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 text-sm">
                                📋 Exportar Movimientos
                            </button>
                        </div>
                    ` : ''}
                </div>
                
                <!-- Tarjetas de Estadísticas Principales -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div class="stat-card bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                        <p class="text-gray-600 text-sm">Valor Total Inventario</p>
                        <p class="text-2xl font-bold text-blue-600">$${stats.totalValue.toFixed(2)}</p>
                        <p class="text-xs text-gray-500 mt-2">${stats.totalProducts} productos</p>
                    </div>
                    <div class="stat-card bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                        <p class="text-gray-600 text-sm">Items en Stock</p>
                        <p class="text-2xl font-bold text-green-600">${stats.totalItems}</p>
                        <p class="text-xs text-gray-500 mt-2">Unidades disponibles</p>
                    </div>
                    <div class="stat-card bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
                        <p class="text-gray-600 text-sm">Total Ingresos</p>
                        <p class="text-2xl font-bold text-orange-600">$${stats.revenue.toFixed(2)}</p>
                        <p class="text-xs text-gray-500 mt-2">Por ventas</p>
                    </div>
                    <div class="stat-card bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
                        <p class="text-gray-600 text-sm">Total Costos</p>
                        <p class="text-2xl font-bold text-red-600">$${stats.cost.toFixed(2)}</p>
                        <p class="text-xs text-gray-500 mt-2">Por compras</p>
                    </div>
                </div>
                
                <!-- Tarjetas de Movimientos -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div class="grid grid-cols-4 gap-2">
                        <div class="bg-white p-4 rounded-lg shadow text-center border-t-4 border-blue-400">
                            <p class="text-gray-600 text-xs">Total Mov.</p>
                            <p class="text-xl font-bold">${stats.movements.total}</p>
                        </div>
                        <div class="bg-white p-4 rounded-lg shadow text-center border-t-4 border-green-400">
                            <p class="text-gray-600 text-xs">Entradas</p>
                            <p class="text-xl font-bold text-green-600">${stats.movements.entradas}</p>
                        </div>
                        <div class="bg-white p-4 rounded-lg shadow text-center border-t-4 border-yellow-400">
                            <p class="text-gray-600 text-xs">Salidas</p>
                            <p class="text-xl font-bold text-yellow-600">${stats.movements.salidas}</p>
                        </div>
                        <div class="bg-white p-4 rounded-lg shadow text-center border-t-4 border-red-400">
                            <p class="text-gray-600 text-xs">Pérdidas</p>
                            <p class="text-xl font-bold text-red-600">${stats.movements.perdidas}</p>
                        </div>
                    </div>
                    
                    ${isAdmin ? `
                        <div class="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                            <h3 class="font-bold text-lg mb-2">Utilidad Bruta</h3>
                            <p class="text-3xl font-bold text-purple-600">$${(stats.revenue - stats.cost).toFixed(2)}</p>
                            <p class="text-xs text-gray-500 mt-2">Ingresos - Costos</p>
                        </div>
                    ` : ''}
                </div>
                
                <!-- Gráficos -->
                ${isAdmin ? `
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        <!-- Gráfico Stock por Categoría -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h2 class="text-xl font-bold mb-4">Stock por Categoría</h2>
                            <div id="stockChart" style="height: 280px; position: relative;">
                                <canvas id="stockCanvas" style="max-height: 280px;"></canvas>
                            </div>
                        </div>
                        
                        <!-- Gráfico Movimientos por Tipo -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h2 class="text-xl font-bold mb-4">Distribución de Movimientos</h2>
                            <div id="movementChart" style="height: 280px; position: relative;">
                                <canvas id="movementCanvas" style="max-height: 280px;"></canvas>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Información Adicional -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- Top Productos -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h2 class="text-xl font-bold mb-4">Top 5 Productos</h2>
                            ${StatsService.getProductStats().slice(0, 5).length > 0 ? `
                                <table class="w-full text-sm">
                                    <thead class="bg-gray-100">
                                        <tr>
                                            <th class="text-left p-2">Producto</th>
                                            <th class="text-right p-2">Movimientos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${StatsService.getProductStats().slice(0, 5).map((p, i) => `
                                            <tr class="border-t hover:bg-gray-50">
                                                <td class="p-2"><span class="font-bold text-blue-600">#${i+1}</span> ${p.name}</td>
                                                <td class="p-2 text-right font-bold">${p.totalMovements}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            ` : `
                                <p class="text-gray-500">Sin datos</p>
                            `}
                        </div>
                        
                        <!-- Alertas de Stock Bajo -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h2 class="text-xl font-bold mb-4 text-orange-600">⚠️ Stock Bajo (${stats.lowStock})</h2>
                            ${ProductService.getLowStockProducts().length > 0 ? `
                                <table class="w-full text-sm">
                                    <thead class="bg-orange-50">
                                        <tr>
                                            <th class="text-left p-2">Producto</th>
                                            <th class="text-right p-2">Stock</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${ProductService.getLowStockProducts().slice(0, 5).map(p => `
                                            <tr class="border-t hover:bg-orange-50">
                                                <td class="p-2">${p.name}</td>
                                                <td class="p-2 text-right text-red-600 font-bold">${p.quantity}/${p.minStock}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            ` : `
                                <p class="text-green-600 font-semibold">✓ Todos los productos tienen stock adecuado</p>
                            `}
                        </div>
                    </div>
                ` : ''}
            </div>
            <script>
                // Renderizar gráficos después de que el DOM esté listo
                setTimeout(() => {
                    renderDashboardCharts();
                }, 100);
            </script>
        `;
    },
    
    products: () => {
        const products = ProductService.getAllProducts();
        
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h1 class="text-3xl font-bold">Productos</h1>
                    ${Auth.isAdmin() ? `
                        <button onclick="openProductModal()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                            + Agregar Producto
                        </button>
                    ` : ''}
                </div>
                
                ${products.length > 0 ? `
                    <div class="bg-white rounded-lg shadow overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-100">
                                <tr>
                                    <th class="text-left p-3">Producto</th>
                                    <th class="text-left p-3">Categoría</th>
                                    <th class="text-right p-3">Stock</th>
                                    <th class="text-right p-3">Precio Unit.</th>
                                    <th class="text-right p-3">Valor Total</th>
                                    <th class="text-center p-3">Estado</th>
                                    ${Auth.isAdmin() ? '<th class="text-center p-3">Acciones</th>' : ''}
                                </tr>
                            </thead>
                            <tbody>
                                ${products.map(p => {
                                    const isLow = p.quantity <= p.minStock;
                                    return `
                                        <tr class="border-t hover:bg-gray-50">
                                            <td class="p-3 font-semibold">${p.name}</td>
                                            <td class="p-3">${p.category}</td>
                                            <td class="p-3 text-right">${p.quantity}</td>
                                            <td class="p-3 text-right">$${p.price.toFixed(2)}</td>
                                            <td class="p-3 text-right font-bold">$${(p.quantity * p.price).toFixed(2)}</td>
                                            <td class="p-3 text-center">
                                                <span class="badge ${isLow ? 'badge-warning' : 'badge-success'}">
                                                    ${isLow ? 'Bajo Stock' : 'Normal'}
                                                </span>
                                            </td>
                                            ${Auth.isAdmin() ? `
                                                <td class="p-3 text-center space-x-2">
                                                    <button onclick="editProduct(${p.id})" class="bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600">Editar</button>
                                                    <button onclick="deleteProductConfirm(${p.id})" class="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600">Eliminar</button>
                                                </td>
                                            ` : ''}
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        <p>No hay productos registrados</p>
                    </div>
                `}
            </div>
        `;
    },
    
    movements: () => {
        const movements = MovementService.getMovements();
        
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h1 class="text-3xl font-bold">Historial de Movimientos</h1>
                    <button onclick="openMovementModal()" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                        + Nuevo Movimiento
                    </button>
                </div>
                
                ${movements.length > 0 ? `
                    <div class="bg-white rounded-lg shadow overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-100">
                                <tr>
                                    <th class="text-left p-3">Fecha</th>
                                    <th class="text-left p-3">Producto</th>
                                    <th class="text-center p-3">Tipo</th>
                                    <th class="text-right p-3">Cantidad</th>
                                    <th class="text-right p-3">Stock Anterior</th>
                                    <th class="text-right p-3">Stock Actual</th>
                                    <th class="text-left p-3">Usuario</th>
                                    <th class="text-left p-3">Nota</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${movements.map(m => `
                                    <tr class="border-t hover:bg-gray-50">
                                        <td class="p-3">${new Date(m.timestamp).toLocaleString('es-ES')}</td>
                                        <td class="p-3 font-semibold">${m.productName}</td>
                                        <td class="p-3 text-center">
                                            <span class="badge badge-${m.type}">${m.type.toUpperCase()}</span>
                                        </td>
                                        <td class="p-3 text-right font-bold">${m.quantity}</td>
                                        <td class="p-3 text-right">${m.previousQuantity}</td>
                                        <td class="p-3 text-right font-bold">${m.newQuantity}</td>
                                        <td class="p-3">${m.userName}</td>
                                        <td class="p-3 text-gray-600">${m.note || '-'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        <p>No hay movimientos registrados</p>
                    </div>
                `}
            </div>
        `;
    },
    
    categories: () => {
        if (!Auth.isAdmin()) {
            return '<div class="p-6"><p class="text-red-600">Acceso denegado</p></div>';
        }
        
        const categories = Storage.getCategories();
        
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h1 class="text-3xl font-bold">Categorías</h1>
                    <button onclick="addCategory()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                        + Agregar Categoría
                    </button>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${categories.map((cat, idx) => {
                        const count = ProductService.getProductsByCategory(cat).length;
                        return `
                            <div class="bg-white p-4 rounded-lg shadow">
                                <div class="flex justify-between items-center">
                                    <div>
                                        <h3 class="font-bold text-lg">${cat}</h3>
                                        <p class="text-gray-600">${count} productos</p>
                                    </div>
                                    <button onclick="deleteCategory(${idx})" class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Eliminar</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    },
    
    reports: () => {
        if (!Auth.isAdmin()) {
            return '<div class="p-6"><p class="text-red-600">Acceso denegado</p></div>';
        }
        
        const productStats = StatsService.getProductStats();
        
        return `
            <div class="p-6">
                <h1 class="text-3xl font-bold mb-6">Reportes y Estadísticas</h1>
                
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- Productos más movidos -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <h2 class="text-xl font-bold mb-4">Productos Más Movidos</h2>
                        ${productStats.slice(0, 5).length > 0 ? `
                            <table class="w-full text-sm">
                                <thead class="bg-gray-100">
                                    <tr>
                                        <th class="text-left p-2">Producto</th>
                                        <th class="text-right p-2">Movimientos</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${productStats.slice(0, 5).map(p => `
                                        <tr class="border-t">
                                            <td class="p-2">${p.name}</td>
                                            <td class="p-2 text-right font-bold">${p.totalMovements}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        ` : `
                            <p class="text-gray-500">Sin datos</p>
                        `}
                    </div>
                    
                    <!-- Resumen por categoría -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <h2 class="text-xl font-bold mb-4">Valor por Categoría</h2>
                        ${(() => {
                            const cats = Storage.getCategories();
                            return cats.length > 0 ? `
                                <table class="w-full text-sm">
                                    <thead class="bg-gray-100">
                                        <tr>
                                            <th class="text-left p-2">Categoría</th>
                                            <th class="text-right p-2">Valor Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${cats.map(cat => {
                                            const products = ProductService.getProductsByCategory(cat);
                                            const value = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
                                            return `
                                                <tr class="border-t">
                                                    <td class="p-2">${cat}</td>
                                                    <td class="p-2 text-right font-bold">$${value.toFixed(2)}</td>
                                                </tr>
                                            `;
                                        }).join('')}
                                    </tbody>
                                </table>
                            ` : `
                                <p class="text-gray-500">Sin datos</p>
                            `;
                        })()}
                    </div>
                </div>
            </div>
        `;
    },
    
    users: () => {
        if (!Auth.isAdmin()) {
            return '<div class="p-6"><p class="text-red-600">Acceso denegado</p></div>';
        }
        
        const allUsers = UserService.getAllUsers();
        
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h1 class="text-3xl font-bold">Usuarios</h1>
                    <button onclick="openUserModal()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                        + Agregar Usuario
                    </button>
                </div>
                
                ${allUsers.length > 0 ? `
                    <div class="bg-white rounded-lg shadow overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-100">
                                <tr>
                                    <th class="text-left p-3">Nombre</th>
                                    <th class="text-left p-3">Usuario</th>
                                    <th class="text-left p-3">Rol</th>
                                    <th class="text-left p-3">Creado</th>
                                    <th class="text-center p-3">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${allUsers.map(u => `
                                    <tr class="border-t hover:bg-gray-50">
                                        <td class="p-3 font-semibold">${u.name}</td>
                                        <td class="p-3">${u.username}</td>
                                        <td class="p-3">
                                            <span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-success'}">
                                                ${u.role === 'admin' ? 'Administrador' : 'Empleado'}
                                            </span>
                                        </td>
                                        <td class="p-3 text-gray-600">${u.createdAt ? new Date(u.createdAt).toLocaleDateString('es-ES') : 'N/A'}</td>
                                        <td class="p-3 text-center space-x-2">
                                            <button onclick="editUser(${u.id})" class="bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600">Editar</button>
                                            ${AppState.currentUser.id !== u.id ? `
                                                <button onclick="deleteUserConfirm(${u.id})" class="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600">Eliminar</button>
                                            ` : `
                                                <span class="text-gray-400 text-xs">(Tu usuario)</span>
                                            `}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        <p>No hay usuarios registrados</p>
                    </div>
                `}
            </div>
        `;
    }
};

// ============================================
// FUNCIONES DE INTERACCIÓN
// ============================================

function openProductModal(productId = null) {
    AppState.editingProductId = productId;
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('modalTitle');
    
    // Llenar categorías
    const categorySelect = document.getElementById('productCategory');
    categorySelect.innerHTML = '<option value="">Seleccionar...</option>' +
        Storage.getCategories().map(cat => `<option value="${cat}">${cat}</option>`).join('');
    
    if (productId) {
        title.textContent = 'Editar Producto';
        const product = ProductService.getProduct(productId);
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productQuantity').value = product.quantity;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productMinStock').value = product.minStock;
    } else {
        title.textContent = 'Agregar Producto';
        form.reset();
    }
    
    modal.classList.remove('hidden');
}

function closeProductModal() {
    document.getElementById('productModal').classList.add('hidden');
}

function openMovementModal() {
    const modal = document.getElementById('movementModal');
    const productSelect = document.getElementById('movementProduct');
    
    productSelect.innerHTML = '<option value="">Seleccionar...</option>' +
        ProductService.getAllProducts()
            .map(p => `<option value="${p.id}">${p.name}</option>`)
            .join('');
    
    document.getElementById('movementForm').reset();
    modal.classList.remove('hidden');
}

function closeMovementModal() {
    document.getElementById('movementModal').classList.add('hidden');
}

function editProduct(id) {
    if (!Auth.isAdmin()) return;
    openProductModal(id);
}

function deleteProductConfirm(id) {
    if (!Auth.isAdmin()) return;
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        ProductService.deleteProduct(id);
        render();
    }
}

function deleteCategory(index) {
    const categories = Storage.getCategories();
    const category = categories[index];
    const products = ProductService.getProductsByCategory(category);
    
    if (products.length > 0) {
        alert('No puedes eliminar una categoría que contiene productos');
        return;
    }
    
    categories.splice(index, 1);
    Storage.saveCategories(categories);
    render();
}

// Funciones para Usuario Modal
function openUserModal(userId = null) {
    AppState.editingUserId = userId;
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    const title = document.getElementById('userModalTitle');
    
    if (userId) {
        title.textContent = 'Editar Usuario';
        const user = UserService.getUser(userId);
        document.getElementById('userName').value = user.name;
        document.getElementById('userUsername').value = user.username;
        document.getElementById('userPassword').value = ''; // No mostrar contraseña
        document.getElementById('userRole').value = user.role;
    } else {
        title.textContent = 'Agregar Usuario';
        form.reset();
    }
    
    modal.classList.remove('hidden');
}

function closeUserModal() {
    document.getElementById('userModal').classList.add('hidden');
}

function editUser(id) {
    if (!Auth.isAdmin()) return;
    openUserModal(id);
}

function deleteUserConfirm(id) {
    if (!Auth.isAdmin()) return;
    if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
        const result = UserService.deleteUser(id);
        if (result.success) {
            render();
        } else {
            alert(result.message);
        }
    }
}

function addCategory() {
    const name = prompt('Nombre de la nueva categoría:');
    if (name && name.trim()) {
        const categories = Storage.getCategories();
        if (!categories.includes(name)) {
            categories.push(name);
            Storage.saveCategories(categories);
            render();
        } else {
            alert('Esta categoría ya existe');
        }
    }
}

// ============================================
// GRÁFICOS PARA DASHBOARD
// ============================================

function renderDashboardCharts() {
    // Gráfico 1: Stock por Categoría (Gráfico de Barras)
    const stockCanvas = document.getElementById('stockCanvas');
    if (stockCanvas) {
        const ctx = stockCanvas.getContext('2d');
        const categoryData = StatsService.getStockByCategory();
        
        if (categoryData.length > 0) {
            const maxStock = Math.max(...categoryData.map(c => c.stock)) || 1;
            stockCanvas.width = stockCanvas.parentElement.offsetWidth;
            stockCanvas.height = 250;
            
            const barWidth = stockCanvas.width / (categoryData.length * 1.5);
            const barGap = barWidth / 3;
            
            ctx.fillStyle = '#f3f4f6';
            ctx.fillRect(0, 0, stockCanvas.width, stockCanvas.height);
            
            const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
            
            categoryData.forEach((cat, i) => {
                const proportion = cat.stock / maxStock;
                const barHeight = proportion * (stockCanvas.height - 40);
                const x = i * (barWidth + barGap) + 20;
                const y = stockCanvas.height - barHeight - 20;
                
                ctx.fillStyle = colors[i % colors.length];
                ctx.fillRect(x, y, barWidth, barHeight);
                
                // Número en la barra
                ctx.fillStyle = '#000';
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(cat.stock, x + barWidth / 2, y - 5);
                
                // Etiqueta
                ctx.fillStyle = '#666';
                ctx.font = '11px Arial';
                ctx.save();
                ctx.translate(x + barWidth / 2, stockCanvas.height - 5);
                ctx.rotate(-Math.PI / 6);
                ctx.textAlign = 'right';
                ctx.fillText(cat.category.substring(0, 8), 0, 0);
                ctx.restore();
            });
        }
    }
    
    // Gráfico 2: Distribución de Movimientos (Gráfico de Torta)
    const movementCanvas = document.getElementById('movementCanvas');
    if (movementCanvas) {
        const ctx = movementCanvas.getContext('2d');
        const movements = StatsService.getMovementStats();
        const total = movements.total || 1;
        
        movementCanvas.width = movementCanvas.parentElement.offsetWidth;
        movementCanvas.height = 250;
        
        const centerX = movementCanvas.width / 2;
        const centerY = movementCanvas.height / 2;
        const radius = 80;
        
        const colors = {
            entradas: '#10b981',
            salidas: '#f59e0b',
            perdidas: '#ef4444'
        };
        
        let currentAngle = -Math.PI / 2;
        
        const segments = [
            { label: 'Entradas', value: movements.entradas, color: colors.entradas },
            { label: 'Salidas', value: movements.salidas, color: colors.salidas },
            { label: 'Pérdidas', value: movements.perdidas, color: colors.perdidas }
        ].filter(s => s.value > 0);
        
        segments.forEach((segment, i) => {
            const sliceAngle = (segment.value / total) * 2 * Math.PI;
            
            ctx.fillStyle = segment.color;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();
            
            // Etiqueta
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius + 30);
            const labelY = centerY + Math.sin(labelAngle) * (radius + 30);
            
            ctx.fillStyle = '#000';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${segment.label}`, labelX, labelY - 8);
            ctx.font = '11px Arial';
            ctx.fillText(`${segment.value} (${((segment.value / total) * 100).toFixed(1)}%)`, labelX, labelY + 8);
            
            currentAngle += sliceAngle;
        });
        
        // Leyenda
        let legendY = 20;
        segments.forEach((segment) => {
            ctx.fillStyle = segment.color;
            ctx.fillRect(20, legendY, 15, 15);
            
            ctx.fillStyle = '#000';
            ctx.font = '11px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(`${segment.label}: ${segment.value}`, 40, legendY + 12);
            
            legendY += 20;
        });
    }
}

// ============================================
// MANEJADORES DE EVENTOS
// ============================================

function removeEventListeners() {
    // Función auxiliar para limpiar listeners
    // Clona el elemento sin sus listeners
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        const newLoginForm = loginForm.cloneNode(true);
        loginForm.parentNode.replaceChild(newLoginForm, loginForm);
    }
    
    const productForm = document.getElementById('productForm');
    if (productForm) {
        const newProductForm = productForm.cloneNode(true);
        productForm.parentNode.replaceChild(newProductForm, productForm);
    }
    
    const movementForm = document.getElementById('movementForm');
    if (movementForm) {
        const newMovementForm = movementForm.cloneNode(true);
        movementForm.parentNode.replaceChild(newMovementForm, movementForm);
    }
}

function setupEventListeners() {
    // Limpiar listeners previos primero
    removeEventListeners();
    
    // Login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            if (Auth.login(username, password)) {
                AppState.currentView = 'dashboard';
                render();
            } else {
                alert('Usuario o contraseña incorrectos');
            }
        });
    }
    
    // Producto
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (AppState.editingProductId) {
                ProductService.updateProduct(
                    AppState.editingProductId,
                    document.getElementById('productName').value,
                    document.getElementById('productCategory').value,
                    document.getElementById('productQuantity').value,
                    document.getElementById('productPrice').value,
                    document.getElementById('productMinStock').value
                );
            } else {
                ProductService.createProduct(
                    document.getElementById('productName').value,
                    document.getElementById('productCategory').value,
                    document.getElementById('productQuantity').value,
                    document.getElementById('productPrice').value,
                    document.getElementById('productMinStock').value
                );
            }
            closeProductModal();
            render();
        });
    }
    
    // Movimiento
    const movementForm = document.getElementById('movementForm');
    if (movementForm) {
        movementForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const productId = parseInt(document.getElementById('movementProduct').value);
            const type = document.getElementById('movementType').value;
            const quantity = parseInt(document.getElementById('movementQuantity').value);
            const note = document.getElementById('movementNote').value;
            
            if (MovementService.registerMovement(productId, type, quantity, note)) {
                closeMovementModal();
                render();
            } else {
                alert('No hay suficiente stock para este movimiento');
            }
        });
    }
    
    // Usuario
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('userName').value;
            const username = document.getElementById('userUsername').value;
            const password = document.getElementById('userPassword').value;
            const role = document.getElementById('userRole').value;
            
            if (!password && !AppState.editingUserId) {
                alert('La contraseña es requerida para crear un nuevo usuario');
                return;
            }
            
            if (AppState.editingUserId) {
                const result = UserService.updateUser(
                    AppState.editingUserId,
                    name,
                    username,
                    password,
                    role
                );
                if (!result.success) {
                    alert(result.message);
                    return;
                }
            } else {
                const result = UserService.createUser(name, username, password, role);
                if (!result.success) {
                    alert(result.message);
                    return;
                }
            }
            
            closeUserModal();
            render();
        });
    }
}

// ============================================
// RENDERIZACIÓN PRINCIPAL
// ============================================

function render() {
    const app = document.getElementById('app');
    
    if (!Auth.isLoggedIn()) {
        app.innerHTML = Views.login();
        setupEventListeners();
        return;
    }
    
    const isAdmin = Auth.isAdmin();
    
    app.innerHTML = `
        <div class="flex h-screen bg-gray-100">
            <!-- Sidebar -->
            <div class="w-64 bg-gray-900 text-white p-6 sidebar">
                <h2 class="text-xl font-bold mb-8">Inventario</h2>
                
                <div class="mb-4 p-3 bg-gray-800 rounded">
                    <p class="text-sm text-gray-400">Usuario</p>
                    <p class="font-bold">${AppState.currentUser.name}</p>
                    <p class="text-xs text-gray-400">${isAdmin ? 'Administrador' : 'Empleado'}</p>
                </div>
                
                <nav class="space-y-2">
                    <div class="nav-item ${AppState.currentView === 'dashboard' ? 'active' : ''}" onclick="AppState.currentView='dashboard'; render()">
                        📊 Dashboard
                    </div>
                    <div class="nav-item ${AppState.currentView === 'products' ? 'active' : ''}" onclick="AppState.currentView='products'; render()">
                        📦 Productos
                    </div>
                    <div class="nav-item ${AppState.currentView === 'movements' ? 'active' : ''}" onclick="AppState.currentView='movements'; render()">
                        📋 Movimientos
                    </div>
                    ${isAdmin ? `
                        <div class="nav-item ${AppState.currentView === 'categories' ? 'active' : ''}" onclick="AppState.currentView='categories'; render()">
                            🏷️ Categorías
                        </div>
                        <div class="nav-item ${AppState.currentView === 'reports' ? 'active' : ''}" onclick="AppState.currentView='reports'; render()">
                            📈 Reportes
                        </div>
                        <div class="nav-item ${AppState.currentView === 'users' ? 'active' : ''}" onclick="AppState.currentView='users'; render()">
                            👥 Usuarios
                        </div>
                    ` : ''}
                </nav>
                
                <div class="mt-8 pt-4 border-t border-gray-700">
                    <button onclick="Auth.logout()" class="w-full bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                        Cerrar Sesión
                    </button>
                </div>
            </div>
            
            <!-- Contenido Principal -->
            <div class="flex-1 overflow-auto">
                ${Views[AppState.currentView]()}
            </div>
        </div>
    `;
    
    setupEventListeners();
}

// ============================================
// INICIALIZACIÓN
// ============================================

Storage.initialize();
Auth.restoreSession();
render();
