
// ====== لوحة تحكم متجر الألعاب - النسخة النهائية ======
// ⚠️ هذا الكود نهائي ولا يحتاج إلى تعديل ⚠️

// ====== تهيئة Firebase ======
const firebaseConfig = {
    apiKey: "AIzaSyCWJ5uSYpt92tE7O7FVafehvJYmNLW0ZyM",
    authDomain: "lightgm-26634.firebaseapp.com",
    databaseURL: "https://lightgm-26634-default-rtdb.firebaseio.com",
    projectId: "lightgm-26634",
    storageBucket: "lightgm-26634.firebasestorage.app",
    messagingSenderId: "165045209254",
    appId: "1:165045209254:web:2867be25b59ebd5a628c67",
    measurementId: "G-2LV00FMD6R"
};

// التحقق من وجود Firebase
if (typeof firebase === 'undefined') {
    console.error('❌ Firebase غير محمل. تأكد من تحميل SDK');
    document.body.innerHTML = `
        <div style="text-align:center; padding:50px; font-family: Cairo;">
            <h1 style="color:#E74C3C;">❌ خطأ في تحميل Firebase</h1>
            <p>يرجى تحميل مكتبة Firebase أولاً</p>
            <button onclick="location.reload()">إعادة تحميل</button>
        </div>
    `;
    throw new Error('Firebase غير محمل');
}

// تهيئة Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// ====== المتغيرات العامة ======
let adminUser = {
    uid: 'a3a43BdsSkN9ieXc8EezODBDyAr1',
    email: 'bahaaldan@gmail.com',
    displayName: 'مدير النظام'
};

let systemStats = {
    totalUsers: 0,
    totalOrders: 0,
    totalDeposits: 0,
    totalRevenue: 0,
    pendingDeposits: 0,
    todayOrders: 0
};

let currentPage = {
    users: 1,
    orders: 1,
    deposits: 1,
    products: 1
};

const itemsPerPage = 10;

// ====== إدارة التحميل ======
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 لوحة التحكم جاهزة');
    
    // إخفاء شاشة التحميل
    setTimeout(() => {
        const loadingScreen = document.getElementById('adminLoadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                initializeAdminPanel();
            }, 500);
        } else {
            initializeAdminPanel();
        }
    }, 1500);
});

// ====== تهيئة لوحة التحكم ======
function initializeAdminPanel() {
    console.log('🎯 تهيئة لوحة التحكم...');
    
    // تسجيل دخول تلقائي للأدمن
    autoAdminLogin();
    
    // تهيئة الأحداث
    initializeAdminEvents();
    
    // تحميل الإعدادات
    loadSettings();
    
    // إضافة أدوات التطوير
    addDeveloperTools();
}

// ====== تسجيل دخول تلقائي ======
function autoAdminLogin() {
    console.log('🔐 تسجيل دخول أدمن...');
    
    // تحديث معلومات الأدمن في الواجهة
    updateAdminInfo();
    
    // إخفاء شاشة الدخول
    const loginScreen = document.getElementById('adminLoginScreen');
    if (loginScreen) {
        loginScreen.style.opacity = '0';
        setTimeout(() => {
            loginScreen.style.display = 'none';
        }, 500);
    }
    
    // إظهار لوحة التحكم
    const dashboard = document.getElementById('adminDashboard');
    if (dashboard) {
        dashboard.style.display = 'block';
        setTimeout(() => {
            dashboard.style.opacity = '1';
        }, 600);
    }
    
    // تحميل البيانات
    loadAllData();
    
    showNotification('تم تسجيل الدخول كأدمن', 'success');
}

// ====== تحديث معلومات الأدمن ======
function updateAdminInfo() {
    const adminName = document.getElementById('adminUserName');
    const adminEmail = document.getElementById('adminUserEmail');
    
    if (adminName) {
        adminName.textContent = `مرحباً، ${adminUser.displayName}`;
    }
    
    if (adminEmail) {
        adminEmail.textContent = adminUser.email;
    }
}

// ====== تهيئة الأحداث ======
function initializeAdminEvents() {
    console.log('🎯 تهيئة أحداث لوحة التحكم...');
    
    // علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
    
    // زر التحديث
    const refreshBtn = document.querySelector('[onclick="refreshAllData()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshAllData);
    }
    
    // زر تسجيل الخروج
    const logoutBtn = document.querySelector('[onclick="adminLogout()"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', adminLogout);
    }
    
    // زر التصدير
    const exportBtn = document.querySelector('[onclick="exportToExcel()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToExcel);
    }
    
    // أحداث البحث
    const userSearch = document.getElementById('userSearch');
    if (userSearch) {
        userSearch.addEventListener('keyup', debounce(searchUsers, 300));
    }
    
    // أحداث التصفية
    document.getElementById('orderFilter')?.addEventListener('change', filterOrders);
    document.getElementById('depositFilter')?.addEventListener('change', filterDeposits);
    
    // أحداث المنتجات
    document.getElementById('addProductBtn')?.addEventListener('click', showAddProductModal);
    
    // أحداث الإعدادات
    document.getElementById('saveSettingsBtn')?.addEventListener('click', saveSystemSettings);
    document.getElementById('saveEmailSettingsBtn')?.addEventListener('click', saveEmailSettings);
    document.getElementById('changePasswordBtn')?.addEventListener('click', changeAdminPassword);
    
    // اختصارات لوحة المفاتيح
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    console.log('✅ تم تهيئة جميع الأحداث');
}

// ====== تحميل جميع البيانات ======
function loadAllData() {
    console.log('📊 جاري تحميل جميع البيانات...');
    
    // تحديث الإحصائيات
    updateDashboardStats();
    
    // تحميل البيانات الأساسية
    loadUsersData();
    loadOrdersData();
    loadDepositsData();
    loadProductsData();
    loadTransactionsData();
    
    // تحميل الرسوم البيانية
    setTimeout(() => {
        createCharts();
    }, 1000);
    
    // تحميل النشاط الأخير
    loadRecentActivity();
}

// ====== دوال المساعدة للألعاب ======
function getGameIcon(gameName) {
    const icons = {
        'Free Fire': 'fa-fire',
        'PUBG Mobile': 'fa-crosshairs',
        'Valorant': 'fa-bullseye',
        'Mobile Legends': 'fa-crown',
        'Call of Duty': 'fa-gun',
        'Fortnite': 'fa-umbrella-beach',
        'أخرى': 'fa-gamepad'
    };
    return icons[gameName] || 'fa-gamepad';
}

function getGameColor(gameName) {
    const colors = {
        'Free Fire': '#FF6B35',
        'PUBG Mobile': '#FFD166',
        'Valorant': '#EF476F',
        'Mobile Legends': '#073B4C',
        'Call of Duty': '#06D6A0',
        'Fortnite': '#118AB2',
        'أخرى': '#667eea'
    };
    return colors[gameName] || '#667eea';
}
// ====== تحديث إحصائيات اللوحة ======
async function updateDashboardStats() {
    try {
        // إجمالي المستخدمين
        const usersSnapshot = await database.ref('users').once('value');
        systemStats.totalUsers = usersSnapshot.numChildren();
        updateElement('totalUsers', systemStats.totalUsers);
        updateElement('systemUsers', systemStats.totalUsers);
        
        // إجمالي الطلبات
        const ordersSnapshot = await database.ref('orders').once('value');
        systemStats.totalOrders = ordersSnapshot.numChildren();
        updateElement('totalOrders', systemStats.totalOrders);
        
        // إجمالي طلبات الشحن والإيرادات
        const depositsSnapshot = await database.ref('walletOrders').once('value');
        let totalDeposits = 0;
        let pendingCount = 0;
        let completedRevenue = 0;
        
        depositsSnapshot.forEach(child => {
            const deposit = child.val();
            totalDeposits += deposit.amount || 0;
            
            if (deposit.status === 'pending') {
                pendingCount++;
            } else if (deposit.status === 'completed') {
                completedRevenue += deposit.amount || 0;
            }
        });
        
        systemStats.totalDeposits = totalDeposits;
        systemStats.pendingDeposits = pendingCount;
        systemStats.totalRevenue = completedRevenue;
        
        updateElement('totalDeposits', systemStats.totalDeposits.toLocaleString());
        updateElement('pendingDeposits', systemStats.pendingDeposits);
        updateElement('totalRevenue', systemStats.totalRevenue.toLocaleString());
        
        // طلبات اليوم
        const today = new Date().toISOString().split('T')[0];
        let todayOrders = 0;
        ordersSnapshot.forEach(child => {
            const order = child.val();
            if (order.createdAt && order.createdAt.includes(today)) {
                todayOrders++;
            }
        });
        
        systemStats.todayOrders = todayOrders;
        updateElement('todayOrders', systemStats.todayOrders);
        
        // تحديث الوقت
        updateElement('lastUpdate', new Date().toLocaleString('ar-SA'));
        
        console.log('✅ تم تحديث الإحصائيات');
        
    } catch (error) {
        console.error('❌ خطأ في تحديث الإحصائيات:', error);
    }
}

// ====== إدارة المستخدمين ======
async function loadUsersData(page = 1) {
    try {
        const usersRef = database.ref('users');
        const snapshot = await usersRef.once('value');
        
        const usersTable = document.getElementById('usersTableBody');
        if (!usersTable) return;
        
        usersTable.innerHTML = '';
        
        if (!snapshot.exists()) {
            usersTable.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fas fa-users"></i>
                        <h4>لا توجد مستخدمين</h4>
                        <button onclick="addSampleUsers()" class="btn btn-sm btn-outline">
                            إضافة بيانات تجريبية
                        </button>
                    </td>
                </tr>
            `;
            return;
        }
        
        let users = [];
        snapshot.forEach(child => {
            users.push({
                id: child.key,
                ...child.val()
            });
        });
        
        // ترتيب حسب التاريخ
        users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // الترقيم الصفحي
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedUsers = users.slice(startIndex, endIndex);
        
        // عرض المستخدمين
        paginatedUsers.forEach(user => {
            const row = document.createElement('tr');
            
            // في دالة loadUsersData في admin.js
row.innerHTML = `
    <td>${user.numericId || user.userId || user.id.substring(0, 8)}</td>
    <td>
        <div class="user-info">
            <strong>${user.name || 'مستخدم'}</strong>
            <small>${user.email || 'لا يوجد'}</small>
            <br>
            <small>${user.phone || 'لا يوجد'}</small>
        </div>
    </td>
    <td>${user.phone || 'لا يوجد'}</td>
    <td><span class="badge balance">$${user.balance || 0}</span></td>
    <td><span class="badge orders">${user.totalOrders || 0}</span></td>
    <td><span class="badge spent">$${user.totalSpent || 0}</span></td>
    <td><span class="badge topups">$${user.totalTopUps || 0}</span></td>
    <td>${formatDate(user.createdAt)}</td>
    <td>
        <span class="status-badge ${user.isVerified ? 'status-active' : 'status-pending'}">
            ${user.isVerified ? 'مفعل' : 'قيد التحقق'}
        </span>
    </td>
    <td class="table-actions">
        <button class="action-btn btn-view" onclick="viewUserDetails('${user.id}')" title="عرض">
            <i class="fas fa-eye"></i>
        </button>
        <button class="action-btn btn-edit" onclick="editUserBalance('${user.id}')" title="تعديل الرصيد">
            <i class="fas fa-coins"></i>
        </button>
        <button class="action-btn btn-danger" onclick="deleteUser('${user.id}', '${user.name}')" title="حذف">
            <i class="fas fa-trash"></i>
        </button>
    </td>
`;
            usersTable.appendChild(row);
        });
        
        // تحديث الترقيم الصفحي
        updatePagination('usersPagination', users.length, page, 'loadUsersData');
        
        console.log(`✅ تم تحميل ${users.length} مستخدم`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل المستخدمين:', error);
        showNotification('حدث خطأ في تحميل المستخدمين', 'error');
    }
}

// ====== إدارة الطلبات ======
async function loadOrdersData(page = 1, filter = 'all') {
    try {
        // حل المشكلة: استخدام orderByChild للبحث بشكل صحيح
        const ordersRef = database.ref('orders');
        const snapshot = await ordersRef.orderByChild('createdAt').once('value');
        
        const ordersTable = document.getElementById('ordersTableBody');
        if (!ordersTable) return;
        
        ordersTable.innerHTML = '';
        
        if (!snapshot.exists()) {
            ordersTable.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        <i class="fas fa-shopping-cart"></i>
                        <h4>لا توجد طلبات</h4>
                        <p>عندما يقوم المستخدمون بالشراء ستظهر طلباتهم هنا</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        let orders = [];
        snapshot.forEach(child => {
            const order = child.val();
            if (order && order.userId) { // تأكد من وجود بيانات الطلب
                order.id = child.key;
                orders.push(order);
            }
        });
        
        // حل إضافي: تصفية البيانات الفارغة
        orders = orders.filter(order => order && order.userId);
        
        // التصفية حسب الحالة
        if (filter !== 'all') {
            orders = orders.filter(order => order.status === filter);
        }
        
        // ترتيب حسب التاريخ
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // الترقيم الصفحي
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedOrders = orders.slice(startIndex, endIndex);
        
        // عرض الطلبات
        paginatedOrders.forEach(order => {
            const row = document.createElement('tr');
            
            let statusBadge = '';
            switch (order.status) {
                case 'completed':
                    statusBadge = '<span class="status-badge status-completed">مكتمل</span>';
                    break;
                case 'pending':
                    statusBadge = '<span class="status-badge status-pending">قيد الانتظار</span>';
                    break;
                case 'cancelled':
                    statusBadge = '<span class="status-badge status-cancelled">ملغي</span>';
                    break;
                default:
                    statusBadge = '<span class="status-badge">غير معروف</span>';
            }
            
            // تحديث دالة loadOrdersData في admin.js
row.innerHTML = `
    <td><strong>#${order.id ? order.id.substring(0, 8) : 'N/A'}</strong></td>
    <td>
        <div class="user-info">
            <strong>${order.userName || order.userEmail || 'مستخدم'}</strong>
            <small>${order.userEmail || ''}</small>
            <br>
            <small class="user-id">ID: #${order.userNumber || 'N/A'}</small>
        </div>
    </td>
    <td>
        <strong>${order.productName || 'طلب'}</strong>
        ${order.game ? `<br><small class="game-name">🎮 ${order.game}</small>` : ''}
    </td>
    <td>${order.game || 'غير محدد'}</td>
    <td><span class="badge amount">$${order.amount || 0}</span></td>
    <td>${order.createdAt ? formatDate(order.createdAt) : 'غير محدد'}</td>
    <td>${statusBadge}</td>
    <td class="table-actions">
        <button class="action-btn btn-view" onclick="viewOrderDetailsAdmin('${order.id}')" title="عرض تفاصيل كاملة">
            <i class="fas fa-eye"></i>
        </button>
        ${order.status === 'pending' ? `
            <button class="action-btn btn-success" onclick="completeOrder('${order.id}')" title="إكمال">
                <i class="fas fa-check"></i>
            </button>
            <button class="action-btn btn-danger" onclick="cancelOrderAdmin('${order.id}')" title="إلغاء">
                <i class="fas fa-times"></i>
            </button>
        ` : ''}
    </td>
`;
            ordersTable.appendChild(row);
        });
        
        // تحديث الترقيم الصفحي
        updatePagination('ordersPagination', orders.length, page, 'loadOrdersData', filter);
        
        console.log(`✅ تم تحميل ${orders.length} طلب`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الطلبات:', error);
        showNotification('حدث خطأ في تحميل الطلبات', 'error');
    }
}
// إضافة دالة جديدة في admin.js
function sendMessageToUser(userId, userEmail) {
    closeModal('userDetailsModal');
    
    const message = prompt('أدخل الرسالة التي تريد إرسالها للمستخدم:');
    if (!message) return;
    
    try {
        // حفظ الإشعار في قاعدة البيانات
        const notificationRef = database.ref('notifications/' + userId).push();
        notificationRef.set({
            title: 'رسالة من الإدارة',
            message: message,
            type: 'info',
            read: false,
            sentBy: adminUser.email,
            createdAt: new Date().toISOString()
        });
        
        showNotification('تم إرسال الرسالة للمستخدم', 'success');
    } catch (error) {
        console.error('Error sending message:', error);
        showNotification('حدث خطأ في إرسال الرسالة', 'error');
    }
}
// إضافة دالة جديدة في admin.js
function sendMessageToUser(userId, userEmail) {
    closeModal('userDetailsModal');
    
    const message = prompt('أدخل الرسالة التي تريد إرسالها للمستخدم:');
    if (!message) return;
    
    try {
        // حفظ الإشعار في قاعدة البيانات
        const notificationRef = database.ref('notifications/' + userId).push();
        notificationRef.set({
            title: 'رسالة من الإدارة',
            message: message,
            type: 'info',
            read: false,
            sentBy: adminUser.email,
            createdAt: new Date().toISOString()
        });
        
        showNotification('تم إرسال الرسالة للمستخدم', 'success');
    } catch (error) {
        console.error('Error sending message:', error);
        showNotification('حدث خطأ في إرسال الرسالة', 'error');
    }
}
// إضافة دالة في admin.js
function copyToClipboard(text, message = 'تم النسخ بنجاح') {
    if (!text) return;
    
    navigator.clipboard.writeText(text).then(() => {
        showNotification(message, 'success');
    }).catch(() => {
        showNotification('حدث خطأ أثناء النسخ', 'error');
    });
}
// إضافة دالة جديدة في admin.js
async function viewOrderDetailsAdmin(orderId) {
    try {
        const orderRef = database.ref('orders/' + orderId);
        const snapshot = await orderRef.once('value');
        
        if (snapshot.exists()) {
            const order = snapshot.val();
            
            // جلب بيانات المستخدم
            let userData = null;
            if (order.userId) {
                const userRef = database.ref('users/' + order.userId);
                const userSnapshot = await userRef.once('value');
                if (userSnapshot.exists()) {
                    userData = userSnapshot.val();
                }
            }
            
            let statusText = '';
            let statusClass = '';
            
            switch (order.status) {
                case 'completed':
                    statusText = 'مكتمل';
                    statusClass = 'status-completed';
                    break;
                case 'pending':
                    statusText = 'قيد الانتظار';
                    statusClass = 'status-pending';
                    break;
                case 'cancelled':
                    statusText = 'ملغي';
                    statusClass = 'status-cancelled';
                    break;
                default:
                    statusText = order.status;
                    statusClass = 'status-pending';
            }
            
            const modalContent = `
                <div class="order-details-admin">
                    <div class="order-header-admin">
                        <h4>طلب #${orderId.substring(0, 8)}</h4>
                        <span class="order-amount">$${order.amount || 0}</span>
                    </div>
                    
                    <div class="details-grid-admin">
                        <div class="detail-section">
                            <h5><i class="fas fa-user"></i> معلومات المستخدم</h5>
                            <div class="detail-item">
                                <span class="label">الاسم:</span>
                                <span class="value">${order.userName || userData?.name || 'مستخدم'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">الرقم التعريفي:</span>
                                <div class="value-with-copy">
                                    <span>#${userData?.numericId || userData?.userId || order.userId || 'غير متوفر'}</span>
                                    <button class="copy-btn-mini" onclick="copyToClipboard('${userData?.numericId || userData?.userId || order.userId}', 'تم نسخ الرقم التعريفي')">
                                        <i class="far fa-copy"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="detail-item">
                                <span class="label">البريد:</span>
                                <span class="value">${order.userEmail || userData?.email || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">رقم الهاتف:</span>
                                <span class="value">${userData?.phone || 'غير متوفر'}</span>
                            </div>
                        </div>
                        
                        <div class="detail-section">
                            <h5><i class="fas fa-gamepad"></i> معلومات اللعبة</h5>
                            <div class="detail-item">
                                <span class="label">اللعبة:</span>
                                <span class="value">${order.game || 'لعبة'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">المنتج:</span>
                                <span class="value">${order.productName || 'طلب'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">معرف اللعبة:</span>
                                <span class="value highlight">${order.gameId || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">اسم اللاعب:</span>
                                <span class="value">${order.playerName || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">السيرفر:</span>
                                <span class="value">${order.server || 'غير محدد'}</span>
                            </div>
                        </div>
                        
                        <div class="detail-section">
                            <h5><i class="fas fa-info-circle"></i> معلومات الطلب</h5>
                            <div class="detail-item">
                                <span class="label">المبلغ:</span>
                                <span class="value highlight">$${order.amount || 0}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">الحالة:</span>
                                <span class="value status-badge ${statusClass}">${statusText}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">تاريخ الطلب:</span>
                                <span class="value">${formatDate(order.createdAt)}</span>
                            </div>
                            ${order.completedAt ? `
                                <div class="detail-item">
                                    <span class="label">تاريخ الإكمال:</span>
                                    <span class="value">${formatDate(order.completedAt)}</span>
                                </div>
                            ` : ''}
                            ${order.completedBy ? `
                                <div class="detail-item">
                                    <span class="label">مكتمل بواسطة:</span>
                                    <span class="value">${order.completedBy}</span>
                                </div>
                            ` : ''}
                            ${order.cancelledAt ? `
                                <div class="detail-item">
                                    <span class="label">تاريخ الإلغاء:</span>
                                    <span class="value">${formatDate(order.cancelledAt)}</span>
                                </div>
                            ` : ''}
                            ${order.cancelledBy ? `
                                <div class="detail-item">
                                    <span class="label">ملغي بواسطة:</span>
                                    <span class="value">${order.cancelledBy}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="user-balance-info">
                        <h5><i class="fas fa-wallet"></i> معلومات رصيد المستخدم</h5>
                        <div class="balance-grid">
                            <div class="balance-item">
                                <span>الرصيد قبل الطلب:</span>
                                <span>$${userData?.balance || 0}</span>
                            </div>
                            <div class="balance-item">
                                <span>مبلغ الطلب:</span>
                                <span class="highlight">-$${order.amount || 0}</span>
                            </div>
                            <div class="balance-item">
                                <span>الرصيد الحالي:</span>
                                <span class="highlight">$${((userData?.balance || 0) - (order.amount || 0)).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    
                    ${order.status === 'pending' ? `
                        <div class="order-actions">
                            <button class="btn btn-success" onclick="completeOrder('${orderId}')">
                                <i class="fas fa-check"></i> إكمال الطلب
                            </button>
                            <button class="btn btn-danger" onclick="cancelOrderAdmin('${orderId}')">
                                <i class="fas fa-times"></i> إلغاء الطلب
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
            
            document.getElementById('orderDetailsContent').innerHTML = modalContent;
            showModal('orderDetailsModal');
        }
    } catch (error) {
        console.error('Error loading order details:', error);
        showNotification('حدث خطأ في تحميل البيانات', 'error');
    }
}
// تصحيح دالة loadDepositsData في admin.js
async function loadDepositsData(page = 1, filter = 'all') {
    try {
        const depositsRef = database.ref('walletOrders');
        const snapshot = await depositsRef.once('value');
        
        const depositsList = document.getElementById('depositsList');
        if (!depositsList) return;
        
        depositsList.innerHTML = '';
        
        if (!snapshot.exists()) {
            depositsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-wallet"></i>
                    <h4>لا توجد طلبات شحن</h4>
                </div>
            `;
            return;
        }
        
        let deposits = [];
        snapshot.forEach(child => {
            const deposit = child.val();
            deposit.id = child.key;
            deposits.push(deposit);
        });
        
        // التصفية حسب الحالة
        if (filter !== 'all') {
            deposits = deposits.filter(deposit => deposit.status === filter);
        }
        
        // ترتيب حسب التاريخ
        deposits.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // الترقيم الصفحي
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedDeposits = deposits.slice(startIndex, endIndex);
        
        // عرض طلبات الشحن
        paginatedDeposits.forEach(deposit => {
            const depositCard = document.createElement('div');
            depositCard.className = 'deposit-card';
            
            // تعريف المتغيرات هنا أولاً
            let statusClass = 'status-pending';
            let statusText = 'قيد الانتظار';
            let actions = '';
            
            if (deposit.status === 'completed') {
                statusClass = 'status-completed';
                statusText = 'مكتمل';
                actions = `
                    <button class="btn btn-primary btn-sm" onclick="viewDepositDetails('${deposit.id}')">
                        <i class="fas fa-eye"></i> تفاصيل
                    </button>
                `;
            } else if (deposit.status === 'cancelled') {
                statusClass = 'status-cancelled';
                statusText = 'ملغي';
                actions = `
                    <button class="btn btn-primary btn-sm" onclick="viewDepositDetails('${deposit.id}')">
                        <i class="fas fa-eye"></i> تفاصيل
                    </button>
                `;
            } else {
                actions = `
                    <button class="btn btn-success btn-sm" onclick="approveDeposit('${deposit.id}')">
                        <i class="fas fa-check"></i> الموافقة
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="rejectDeposit('${deposit.id}')">
                        <i class="fas fa-times"></i> رفض
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="viewDepositDetails('${deposit.id}')">
                        <i class="fas fa-eye"></i> تفاصيل
                    </button>
                `;
            }
            
            // الحصول على بيانات المستخدم
            let userPhone = '';
            if (deposit.userPhone) {
                userPhone = deposit.userPhone;
            }
            
            depositCard.innerHTML = `
                <div class="deposit-header">
                    <div class="deposit-info">
                        <span class="deposit-id">#${deposit.id.substring(0, 8)}</span>
                        <span class="deposit-method">${deposit.paymentMethod || 'إيداع'}</span>
                        <div class="deposit-user-id">
                            <i class="fas fa-id-card"></i>
                            <span>#${deposit.userId || deposit.userNumber || deposit.userId || 'N/A'}</span>
                            <button class="copy-btn-mini" onclick="copyToClipboard('${deposit.userId || deposit.userNumber || deposit.userId}', 'تم نسخ الرقم التعريفي')">
                                <i class="far fa-copy"></i>
                            </button>
                        </div>
                    </div>
                    <div class="deposit-amount">$${deposit.amount?.toLocaleString() || 0}</div>
                </div>
                
                <div class="deposit-body">
                    <div class="deposit-user">
                        <i class="fas fa-user"></i>
                        <div>
                            <strong>${deposit.userName || 'مستخدم'}</strong>
                            <small>${deposit.userEmail || ''}</small>
                            <small>رقم الهاتف: ${userPhone || 'غير متوفر'}</small>
                        </div>
                    </div>
                    <div class="deposit-meta">
                        <div class="meta-item">
                            <i class="fas fa-clock"></i>
                            <span>${formatDate(deposit.createdAt)}</span>
                        </div>
                        ${deposit.transactionId ? `
                            <div class="meta-item">
                                <i class="fas fa-receipt"></i>
                                <span>رقم العملية: ${deposit.transactionId}</span>
                            </div>
                        ` : ''}
                        ${deposit.approvedBy ? `
                            <div class="meta-item">
                                <i class="fas fa-user-check"></i>
                                <span>وافق عليه: ${deposit.approvedBy}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                ${deposit.notes ? `
                    <div class="deposit-notes">
                        <i class="fas fa-sticky-note"></i>
                        <p>${deposit.notes}</p>
                    </div>
                ` : ''}
                
                <div class="deposit-footer">
                    <div class="deposit-status-section">
                        <span class="deposit-status ${statusClass}">
                            ${statusText}
                        </span>
                        ${deposit.approvedAt ? `
                            <small class="approval-time">
                                <i class="far fa-clock"></i>
                                ${formatDate(deposit.approvedAt)}
                            </small>
                        ` : ''}
                    </div>
                    
                    <div class="deposit-actions">
                        ${actions}
                    </div>
                </div>
            `;
            
            depositsList.appendChild(depositCard);
        });
        
        // تحديث الترقيم الصفحي
        updatePagination('depositsPagination', deposits.length, page, 'loadDepositsData', filter);
        
        console.log(`✅ تم تحميل ${deposits.length} طلب شحن`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل طلبات الشحن:', error);
        showNotification('حدث خطأ في تحميل طلبات الشحن', 'error');
    }
}

// ====== إدارة المنتجات ======
// تحديث loadProductsData
async function loadProductsData() {
    try {
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        productsGrid.innerHTML = '';
        
        if (!snapshot.exists()) {
            productsGrid.innerHTML = `
                <div class="empty-state full-width">
                    <i class="fas fa-box-open"></i>
                    <h4>لا توجد منتجات</h4>
                    <button class="btn btn-primary" onclick="showAddProductModal()">
                        <i class="fas fa-plus"></i> إضافة منتج جديد
                    </button>
                </div>
            `;
            return;
        }
        
        snapshot.forEach(child => {
            const product = child.val();
            const productId = child.key;
            
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = createProductCard({ id: productId, ...product });
            
            productsGrid.appendChild(productCard);
        });
        
        console.log(`✅ تم تحميل ${snapshot.numChildren()} منتج`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل المنتجات:', error);
        showNotification('حدث خطأ في تحميل المنتجات', 'error');
    }
}
// ====== إدارة المعاملات ======
async function loadTransactionsData() {
    try {
        const transactionsRef = database.ref('transactions');
        const snapshot = await transactionsRef.once('value');
        
        const transactionsTable = document.getElementById('transactionsTableBody');
        if (!transactionsTable) return;
        
        transactionsTable.innerHTML = '';
        
        if (!snapshot.exists()) {
            transactionsTable.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fas fa-exchange-alt"></i>
                        <h4>لا توجد معاملات</h4>
                    </td>
                </tr>
            `;
            return;
        }
        
        let transactions = [];
        snapshot.forEach(child => {
            const transaction = child.val();
            transaction.id = child.key;
            transactions.push(transaction);
        });
        
        // ترتيب حسب التاريخ
        transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // عرض المعاملات
        transactions.forEach(transaction => {
            const row = document.createElement('tr');
            
            let typeBadge = '';
            let typeText = '';
            
            switch (transaction.type) {
                case 'topup':
                    typeBadge = 'status-success';
                    typeText = 'شحن';
                    break;
                case 'purchase':
                    typeBadge = 'status-info';
                    typeText = 'شراء';
                    break;
                case 'withdrawal':
                    typeBadge = 'status-warning';
                    typeText = 'سحب';
                    break;
                default:
                    typeBadge = 'status-active';
                    typeText = transaction.type || 'معاملة';
            }
            
            row.innerHTML = `
                <td><strong>#${transaction.id.substring(0, 8)}</strong></td>
                <td>
                    <div class="user-info">
                        <strong>${transaction.userEmail || 'مستخدم'}</strong>
                        <small>${formatDate(transaction.createdAt)}</small>
                    </div>
                </td>
                <td><span class="status-badge ${typeBadge}">${typeText}</span></td>
                <td><strong class="amount">$${transaction.amount || 0}</strong></td>
                <td>${transaction.paymentMethod || 'غير محدد'}</td>
                <td>
                    <span class="status-badge ${transaction.status === 'completed' ? 'status-completed' : 'status-pending'}">
                        ${transaction.status === 'completed' ? 'مكتمل' : 'قيد الانتظار'}
                    </span>
                </td>
                <td>
                    <button class="action-btn btn-view" onclick="viewTransactionDetails('${transaction.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            
            transactionsTable.appendChild(row);
        });
        
        console.log(`✅ تم تحميل ${transactions.length} معاملة`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل المعاملات:', error);
    }
}

// ====== الموافقة على طلب الشحن ======
async function approveDeposit(depositId) {
    if (!confirm('هل تريد الموافقة على طلب الشحن هذا؟')) return;
    
    try {
        const depositRef = database.ref('walletOrders/' + depositId);
        
        // تحديث حالة الطلب
        await depositRef.update({
            status: 'completed',
            approvedAt: new Date().toISOString(),
            approvedBy: adminUser.email
        });
        
        // الحصول على بيانات المستخدم
        const depositSnapshot = await depositRef.once('value');
        const deposit = depositSnapshot.val();
        
        if (deposit.userId) {
            // تحديث رصيد المستخدم
            const userRef = database.ref('users/' + deposit.userId);
            const userSnapshot = await userRef.once('value');
            
            if (userSnapshot.exists()) {
                const user = userSnapshot.val();
                const newBalance = (user.balance || 0) + (deposit.amount || 0);
                
                await userRef.update({
                    balance: newBalance,
                    lastTopUp: new Date().toISOString(),
                    totalTopUps: (user.totalTopUps || 0) + (deposit.amount || 0)
                });
                
                // إرسال إشعار للمستخدم
                sendUserNotification(deposit.userId, {
                    title: 'تمت الموافقة على طلب الشحن',
                    message: `تم إضافة $${deposit.amount} إلى رصيدك بنجاح`,
                    type: 'success'
                });
            }
        }
        
        showNotification('تمت الموافقة على طلب الشحن', 'success');
        
        // إعادة تحميل البيانات
        loadDepositsData();
        updateDashboardStats();
        
    } catch (error) {
        console.error('❌ خطأ في الموافقة على طلب الشحن:', error);
        showNotification('حدث خطأ أثناء الموافقة', 'error');
    }
}
// إضافة فلترة حسب الموقع في إدارة المنتجات
function addLocationFilters() {
    const sectionHeader = document.querySelector('#products .section-header');
    if (!sectionHeader) return;
    
    // إنشاء عنصر التصفية
    const filterHTML = `
        <div class="location-filters">
            <select class="filter-select" id="locationFilter" onchange="filterProductsByLocation()">
                <option value="all">جميع المواقع</option>
                <option value="slider">العروض اليومية</option>
                <option value="featured">العروض المميزة</option>
                <option value="bestSelling">الأكثر مبيعاً</option>
                <option value="popular">الألعاب الشائعة</option>
                <option value="allProducts">جميع المنتجات</option>
            </select>
        </div>
    `;
    
    const actionsDiv = sectionHeader.querySelector('.section-actions');
    if (actionsDiv) {
        actionsDiv.insertAdjacentHTML('afterbegin', filterHTML);
    }
}

// دالة التصفية حسب الموقع
async function filterProductsByLocation() {
    const locationFilter = document.getElementById('locationFilter').value;
    
    try {
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        if (!snapshot.exists()) {
            productsGrid.innerHTML = `
                <div class="empty-state full-width">
                    <i class="fas fa-box-open"></i>
                    <h4>لا توجد منتجات</h4>
                </div>
            `;
            return;
        }
        
        let filteredProducts = [];
        
        snapshot.forEach(child => {
            const product = child.val();
            const productId = child.key;
            
            // التصفية حسب الموقع
            if (locationFilter === 'all') {
                filteredProducts.push({ id: productId, ...product });
            } else if (locationFilter === 'allProducts') {
                if (product.locations && product.locations.includes('all')) {
                    filteredProducts.push({ id: productId, ...product });
                }
            } else if (product.locations && product.locations.includes(locationFilter)) {
                filteredProducts.push({ id: productId, ...product });
            }
        });
        
        if (filteredProducts.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-state full-width">
                    <i class="fas fa-filter"></i>
                    <h4>لا توجد منتجات في هذا الموقع</h4>
                    <p>قم بإضافة منتجات أو تحديد موقع عرض لها</p>
                </div>
            `;
            return;
        }
        
        // عرض المنتجات المصفاة
        productsGrid.innerHTML = '';
        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = createProductCard(product);
            productsGrid.appendChild(productCard);
        });
        
    } catch (error) {
        console.error('❌ خطأ في تصفية المنتجات:', error);
        showNotification('حدث خطأ في التصفية', 'error');
    }
}
// ====== رفض طلب الشحن ======
async function rejectDeposit(depositId) {
    const reason = prompt('يرجى إدخال سبب الرفض:', 'طلب مرفوض');
    
    if (!reason) return;
    
    if (!confirm('هل تريد رفض طلب الشحن هذا؟')) return;
    
    try {
        const depositRef = database.ref('walletOrders/' + depositId);
        
        await depositRef.update({
            status: 'cancelled',
            rejectedAt: new Date().toISOString(),
            rejectedBy: adminUser.email,
            rejectionReason: reason
        });
        
        // إرسال إشعار للمستخدم
        const depositSnapshot = await depositRef.once('value');
        const deposit = depositSnapshot.val();
        
        if (deposit.userId) {
            sendUserNotification(deposit.userId, {
                title: 'تم رفض طلب الشحن',
                message: `تم رفض طلبك للشحن بمبلغ $${deposit.amount}. السبب: ${reason}`,
                type: 'warning'
            });
        }
        
        showNotification('تم رفض طلب الشحن', 'success');
        loadDepositsData();
        
    } catch (error) {
        console.error('❌ خطأ في رفض طلب الشحن:', error);
        showNotification('حدث خطأ أثناء الرفض', 'error');
    }
}

// ====== إكمال الطلب ======
async function completeOrder(orderId) {
    if (!confirm('هل تريد إكمال هذا الطلب؟')) return;
    
    try {
        const orderRef = database.ref('orders/' + orderId);
        
        await orderRef.update({
            status: 'completed',
            completedAt: new Date().toISOString(),
            completedBy: adminUser.email
        });
        
        showNotification('تم إكمال الطلب بنجاح', 'success');
        loadOrdersData();
        
    } catch (error) {
        console.error('❌ خطأ في إكمال الطلب:', error);
        showNotification('حدث خطأ أثناء إكمال الطلب', 'error');
    }
}

// ====== إلغاء الطلب ======
async function cancelOrderAdmin(orderId) {
    const reason = prompt('يرجى إدخال سبب الإلغاء:', 'طلب ملغي');
    
    if (!reason) return;
    
    if (!confirm('هل تريد إلغاء هذا الطلب؟')) return;
    
    try {
        const orderRef = database.ref('orders/' + orderId);
        
        await orderRef.update({
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
            cancelledBy: adminUser.email,
            cancellationReason: reason
        });
        
        showNotification('تم إلغاء الطلب بنجاح', 'success');
        loadOrdersData();
        
    } catch (error) {
        console.error('❌ خطأ في إلغاء الطلب:', error);
        showNotification('حدث خطأ أثناء إلغاء الطلب', 'error');
    }
}

// ====== إضافة منتج جديد ======
async function addNewProduct(productData) {
    try {
        const productsRef = database.ref('products');
        const newProductRef = productsRef.push();
        
        const productId = newProductRef.key;
        
        const fullProductData = {
            id: productId,
            ...productData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            addedBy: adminUser.email
        };
        
        await newProductRef.set(fullProductData);
        
        showNotification('تم إضافة المنتج بنجاح', 'success');
        loadProductsData();
        closeModal('addProductModal');
        
        return productId;
        
    } catch (error) {
        console.error('❌ خطأ في إضافة المنتج:', error);
        showNotification('حدث خطأ أثناء إضافة المنتج', 'error');
        return null;
    }
}

// ====== تحرير منتج ======
// تصحيح دالة editProduct
async function editProduct(productId) {
    try {
        const productRef = database.ref('products/' + productId);
        const snapshot = await productRef.once('value');
        
        if (!snapshot.exists()) {
            showNotification('المنتج غير موجود', 'error');
            return;
        }
        
        const product = snapshot.val();
        
        // تعبئة النموذج
        document.getElementById('editProductId').value = productId;
        document.getElementById('editProductName').value = product.name || '';
        document.getElementById('editProductGame').value = product.game || '';
        document.getElementById('editProductPrice').value = product.price || 0;
        document.getElementById('editProductDescription').value = product.description || '';
        document.getElementById('editProductDiamonds').value = product.diamondAmount || '';
        document.getElementById('editProductCoins').value = product.coinAmount || '';
        document.getElementById('editProductDeliveryTime').value = product.deliveryTime || 'فوري';
        document.getElementById('editProductStock').value = product.stock || '∞';
        document.getElementById('editProductFeatured').checked = product.isFeatured || false;
        
        // تعبئة مواقع العرض
        const locations = product.locations || [];
        document.querySelectorAll('input[name="productLocation"]').forEach(checkbox => {
            checkbox.checked = locations.includes(checkbox.value);
        });
        
        // إظهار نافذة التحرير
        showModal('editProductModal');
        
    } catch (error) {
        console.error('❌ خطأ في تحرير المنتج:', error);
        showNotification('حدث خطأ أثناء تحرير المنتج', 'error');
    }
}
// ====== تحديث المنتج ======
async function updateProduct() {
    const productId = document.getElementById('editProductId').value;
    
    if (!productId) {
        showNotification('معرف المنتج غير موجود', 'error');
        return;
    }
    
    const productData = {
        name: document.getElementById('editProductName').value,
        game: document.getElementById('editProductGame').value,
        price: parseFloat(document.getElementById('editProductPrice').value) || 0,
        description: document.getElementById('editProductDescription').value,
        diamondAmount: document.getElementById('editProductDiamonds').value || null,
        coinAmount: document.getElementById('editProductCoins').value || null,
        deliveryTime: document.getElementById('editProductDeliveryTime').value,
        stock: document.getElementById('editProductStock').value,
        isFeatured: document.getElementById('editProductIsFeatured').checked,
        updatedAt: new Date().toISOString(),
        updatedBy: adminUser.email
    };
    
    try {
        const productRef = database.ref('products/' + productId);
        await productRef.update(productData);
        
        showNotification('تم تحديث المنتج بنجاح', 'success');
        loadProductsData();
        closeModal('editProductModal');
        
    } catch (error) {
        console.error('❌ خطأ في تحديث المنتج:', error);
        showNotification('حدث خطأ أثناء تحديث المنتج', 'error');
    }
}

// ====== حذف منتج ======
async function deleteProduct(productId, productName) {
    if (!confirm(`هل تريد حذف المنتج "${productName}"؟\nهذا الإجراء لا يمكن التراجع عنه.`)) return;
    
    try {
        const productRef = database.ref('products/' + productId);
        await productRef.remove();
        
        showNotification('تم حذف المنتج بنجاح', 'success');
        loadProductsData();
        
    } catch (error) {
        console.error('❌ خطأ في حذف المنتج:', error);
        showNotification('حدث خطأ أثناء حذف المنتج', 'error');
    }
}

// ====== إدارة الإعدادات ======
async function loadSettings() {
    try {
        const settingsRef = database.ref('settings');
        const snapshot = await settingsRef.once('value');
        
        if (snapshot.exists()) {
            const settings = snapshot.val();
            
            // تعبئة النماذج
            if (settings.site) {
                document.getElementById('supportEmail').value = settings.site.supportEmail || '';
                document.getElementById('whatsappNumber').value = settings.site.whatsapp || '';
                document.getElementById('contactPhone').value = settings.site.phone || '';
                document.getElementById('contactAddress').value = settings.site.address || '';
                document.getElementById('workingHours').value = settings.site.workingHours || '';
            }
            
            if (settings.payment) {
                document.getElementById('minDeposit').value = settings.payment.minDeposit || 5;
                document.getElementById('maxDeposit').value = settings.payment.maxDeposit || 1000;
                document.getElementById('serviceFee').value = settings.payment.serviceFee || 0;
            }
            
            console.log('✅ تم تحميل الإعدادات');
        }
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الإعدادات:', error);
    }
}
// تحديث createProductCard لإضافة زر التحرير
// تحديث createProductCard لعرض مواقع العرض
// ====== دالة إنشاء بطاقة منتج ======
function createProductCard(product) {
    const gameIcon = getGameIcon(product.game);
    const gameColor = getGameColor(product.game);
    
    // إنشاء علامات مواقع العرض
    let locationsHTML = '';
    if (product.locations && product.locations.length > 0) {
        product.locations.slice(0, 3).forEach(location => {
            let locationIcon = '';
            let locationText = '';
            
            switch(location) {
                case 'slider': locationIcon = 'fa-sliders-h'; locationText = 'سلايدر'; break;
                case 'featured': locationIcon = 'fa-star'; locationText = 'مميز'; break;
                case 'bestSelling': locationIcon = 'fa-fire'; locationText = 'مبيع'; break;
                case 'popular': locationIcon = 'fa-gamepad'; locationText = 'شائع'; break;
                case 'all': locationIcon = 'fa-boxes'; locationText = 'الكل'; break;
                default: locationIcon = 'fa-map-marker-alt'; locationText = location;
            }
            
            locationsHTML += `<span class="location-badge"><i class="fas ${locationIcon}"></i>${locationText}</span>`;
        });
        
        if (product.locations.length > 3) {
            locationsHTML += `<span class="location-badge-more">+${product.locations.length - 3}</span>`;
        }
    }
    
    return `
        <div class="product-card">
            <div class="product-header">
                <div class="product-game" style="color: ${gameColor}">
                    <i class="fas ${gameIcon}"></i>
                    <span>${product.game || 'لعبة'}</span>
                </div>
                <div class="product-locations">
                    ${locationsHTML}
                </div>
                ${product.isFeatured ? '<span class="product-featured">مميز</span>' : ''}
            </div>
            <div class="product-body">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description || 'لا يوجد وصف'}</p>
                <div class="product-details">
                    ${product.diamondAmount ? `
                        <div class="detail-item">
                            <i class="fas fa-gem"></i>
                            <span>${product.diamondAmount} ماسة</span>
                        </div>
                    ` : ''}
                    ${product.coinAmount ? `
                        <div class="detail-item">
                            <i class="fas fa-coins"></i>
                            <span>${product.coinAmount} عملة</span>
                        </div>
                    ` : ''}
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${product.deliveryTime || 'فوري'}</span>
                    </div>
                </div>
            </div>
            <div class="product-footer">
                <div class="product-price">$${product.price || 0}</div>
                <div class="product-actions">
                    <button class="btn btn-sm btn-edit" onclick="editProduct('${product.id}')" title="تحرير">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product.id}', '${product.name}')" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}
async function saveSystemSettings() {
    try {
        const settings = {
            payment: {
                minDeposit: parseInt(document.getElementById('minDeposit').value) || 5,
                maxDeposit: parseInt(document.getElementById('maxDeposit').value) || 1000,
                serviceFee: parseFloat(document.getElementById('serviceFee').value) || 0,
                updatedAt: new Date().toISOString()
            }
        };
        
        await database.ref('settings/payment').set(settings.payment);
        
        showNotification('تم حفظ إعدادات النظام', 'success');
        
    } catch (error) {
        console.error('❌ خطأ في حفظ إعدادات النظام:', error);
        showNotification('حدث خطأ أثناء حفظ الإعدادات', 'error');
    }
}

async function saveEmailSettings() {
    try {
        const settings = {
            site: {
                supportEmail: document.getElementById('supportEmail').value,
                whatsapp: document.getElementById('whatsappNumber').value,
                phone: document.getElementById('contactPhone').value,
                address: document.getElementById('contactAddress').value,
                workingHours: document.getElementById('workingHours').value,
                updatedAt: new Date().toISOString()
            }
        };
        
        await database.ref('settings/site').set(settings.site);
        
        showNotification('تم حفظ إعدادات البريد والاتصال', 'success');
        
    } catch (error) {
        console.error('❌ خطأ في حفظ إعدادات البريد:', error);
        showNotification('حدث خطأ أثناء حفظ الإعدادات', 'error');
    }
}

// ====== الأدوات المساعدة ======
function updateElement(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

function formatDate(dateString) {
    if (!dateString) return 'غير محدد';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
}

function showNotification(message, type = 'info') {
    const notification = document.getElementById('adminNotification');
    if (!notification) {
        console.log('📢', message);
        return;
    }
    
    const messageElement = document.getElementById('adminNotificationMessage');
    if (messageElement) {
        messageElement.textContent = message;
    }
    
    notification.className = 'notification';
    notification.classList.add(type);
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.opacity = '0';
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

function switchTab(tabId) {
    // تحديث علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        }
    });
    
    // تحديث المحتوى
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        if (content.id === tabId) {
            content.classList.add('active');
        }
    });
    
    // تحميل بيانات التبويب إذا لزم الأمر
    switch (tabId) {
        case 'users':
            loadUsersData();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'deposits':
            loadDepositsData();
            break;
        case 'products':
            loadProductsData();
            break;
        case 'transactions':
            loadTransactionsData();
            break;
    }
}

function refreshAllData() {
    showNotification('جاري تحديث جميع البيانات...', 'info');
    
    updateDashboardStats();
    loadUsersData();
    loadOrdersData();
    loadDepositsData();
    loadProductsData();
    loadTransactionsData();
    
    setTimeout(() => {
        showNotification('تم تحديث جميع البيانات', 'success');
    }, 1500);
}

function adminLogout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        window.location.href = 'index.html';
    }
}

// ====== الرسوم البيانية ======
function createCharts() {
    try {
        // مخطط الطلبات
        const ordersCtx = document.getElementById('ordersChart')?.getContext('2d');
        if (ordersCtx) {
            new Chart(ordersCtx, {
                type: 'line',
                data: {
                    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
                    datasets: [{
                        label: 'عدد الطلبات',
                        data: [12, 19, 8, 15, 22, 18],
                        borderColor: '#2C3E50',
                        backgroundColor: 'rgba(44, 62, 80, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                            labels: {
                                font: {
                                    family: 'Cairo'
                                }
                            }
                        }
                    }
                }
            });
        }
        
        // مخطط طلبات الشحن
        const depositsCtx = document.getElementById('depositsChart')?.getContext('2d');
        if (depositsCtx) {
            new Chart(depositsCtx, {
                type: 'doughnut',
                data: {
                    labels: ['مكتملة', 'قيد الانتظار', 'ملغية'],
                    datasets: [{
                        data: [65, 25, 10],
                        backgroundColor: [
                            '#27AE60',
                            '#F39C12',
                            '#E74C3C'
                        ],
                        borderWidth: 2,
                        borderColor: '#FFFFFF'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                font: {
                                    family: 'Cairo'
                                }
                            }
                        }
                    }
                }
            });
        }
        
        console.log('✅ تم إنشاء الرسوم البيانية');
        
    } catch (error) {
        console.error('❌ خطأ في إنشاء الرسوم البيانية:', error);
    }
}

// ====== النشاط الأخير ======
function loadRecentActivity() {
    const activityList = document.getElementById('recentActivity');
    if (!activityList) return;
    
    const activities = [
        {
            icon: 'fas fa-user-plus',
            text: 'تم تسجيل مستخدم جديد: أحمد محمد',
            time: 'منذ 5 دقائق'
        },
        {
            icon: 'fas fa-shopping-cart',
            text: 'طلب جديد: حزمة المبتدئ - Free Fire',
            time: 'منذ 15 دقيقة'
        },
        {
            icon: 'fas fa-wallet',
            text: 'تمت الموافقة على طلب شحن بقيمة $50',
            time: 'منذ ساعة'
        },
        {
            icon: 'fas fa-cog',
            text: 'تم تحديث إعدادات النظام',
            time: 'منذ 3 ساعات'
        },
        {
            icon: 'fas fa-chart-line',
            text: 'زيادة في الإيرادات بنسبة 15%',
            time: 'منذ يوم'
        }
    ];
    
    activityList.innerHTML = '';
    
    activities.forEach(activity => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        
        item.innerHTML = `
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.text}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        `;
        
        activityList.appendChild(item);
    });
}

// ====== أدوات التطوير ======
function addDeveloperTools() {
    // إضافة أدوات التطوير للكونسول
    console.log('🛠️ أدوات التطوير متاحة:');
    console.log('• loadAllData() - تحميل جميع البيانات');
    console.log('• refreshAllData() - تحديث البيانات');
    console.log('• addSampleData() - إضافة بيانات تجريبية');
    console.log('• exportToExcel() - تصدير البيانات');
    
    // إضافة زر أدوات التطوير
    const toolsBtn = document.createElement('button');
    toolsBtn.innerHTML = '🛠️ أدوات التطوير';
    toolsBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #8E44AD;
        color: white;
        border: none;
        padding: 10px 15px;
        border-radius: 8px;
        font-family: Cairo;
        cursor: pointer;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(142, 68, 173, 0.3);
    `;
    
    toolsBtn.onclick = function() {
        showDeveloperToolsModal();
    };
    
    document.body.appendChild(toolsBtn);
}

function showDeveloperToolsModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'devToolsModal';
    modal.style.display = 'flex';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3><i class="fas fa-tools"></i> أدوات التطوير</h3>
                <button class="modal-close" onclick="closeModal('devToolsModal')">&times;</button>
            </div>
            <div class="modal-body">
                <div class="dev-tools-grid">
                    <button class="dev-tool-btn" onclick="addSampleData()">
                        <i class="fas fa-database"></i>
                        <span>إضافة بيانات تجريبية</span>
                    </button>
                    
                    <button class="dev-tool-btn" onclick="clearAllData()">
                        <i class="fas fa-trash"></i>
                        <span>مسح جميع البيانات</span>
                    </button>
                    
                    <button class="dev-tool-btn" onclick="exportToExcel()">
                        <i class="fas fa-file-excel"></i>
                        <span>تصدير إلى Excel</span>
                    </button>
                    
                    <button class="dev-tool-btn" onclick="testFirebaseConnection()">
                        <i class="fas fa-wifi"></i>
                        <span>اختبار اتصال Firebase</span>
                    </button>
                    
                    <button class="dev-tool-btn" onclick="generateReports()">
                        <i class="fas fa-chart-bar"></i>
                        <span>إنشاء تقارير</span>
                    </button>
                    
                    <button class="dev-tool-btn" onclick="backupDatabase()">
                        <i class="fas fa-save"></i>
                        <span>نسخ احتياطي</span>
                    </button>
                </div>
                
                <div class="dev-commands">
                    <h4>أوامر الكونسول:</h4>
                    <code>loadAllData()</code> - تحميل جميع البيانات<br>
                    <code>refreshAllData()</code> - تحديث البيانات<br>
                    <code>addSampleData()</code> - بيانات تجريبية<br>
                    <code>exportToExcel()</code> - تصدير البيانات
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // إضافة CSS للأدوات
    const style = document.createElement('style');
    style.textContent = `
        .dev-tools-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .dev-tool-btn {
            padding: 15px;
            background: var(--admin-gray-100);
            border: 2px solid var(--admin-gray-200);
            border-radius: 10px;
            color: var(--admin-gray-800);
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            transition: all 0.3s ease;
        }
        
        .dev-tool-btn:hover {
            background: var(--admin-primary);
            color: white;
            transform: translateY(-2px);
        }
        
        .dev-tool-btn i {
            font-size: 1.5rem;
        }
        
        .dev-commands {
            background: var(--admin-gray-100);
            padding: 15px;
            border-radius: 10px;
            border: 1px solid var(--admin-gray-200);
        }
        
        .dev-commands code {
            background: var(--admin-gray-200);
            padding: 3px 8px;
            border-radius: 4px;
            font-family: monospace;
            color: var(--admin-danger);
        }
    `;
    
    document.head.appendChild(style);
}

// ====== تصدير البيانات ======
function exportToExcel() {
    showNotification('جاري تحضير التصدير...', 'info');
    
    // محاكاة التصدير
    setTimeout(() => {
        const data = {
            users: systemStats.totalUsers,
            orders: systemStats.totalOrders,
            deposits: systemStats.totalDeposits,
            revenue: systemStats.totalRevenue,
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `admin-export-${new Date().getTime()}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showNotification('تم تصدير البيانات بنجاح', 'success');
    }, 1000);
}

// ====== اختصارات لوحة المفاتيح ======
function handleKeyboardShortcuts(e) {
    // Ctrl + R لتحديث
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        refreshAllData();
    }
    
    // Ctrl + S لحفظ
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveSystemSettings();
    }
    
    // Ctrl + E للتصدير
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        exportToExcel();
    }
    
    // Ctrl + L لتسجيل الخروج
    if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        adminLogout();
    }
    
    // الأرقام للتبويبات (1-6)
    if (e.key >= '1' && e.key <= '6') {
        const tabIndex = parseInt(e.key) - 1;
        const tabs = ['dashboard', 'users', 'orders', 'deposits', 'products', 'settings'];
        if (tabs[tabIndex]) {
            switchTab(tabs[tabIndex]);
        }
    }
}

// ====== الدوال الإضافية ======
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function updatePagination(containerId, totalItems, currentPage, loadFunction, filter = 'all') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let paginationHtml = '';
    
    // زر السابق
    if (currentPage > 1) {
        paginationHtml += `<button class="page-item" onclick="${loadFunction}(${currentPage - 1}, '${filter}')">&laquo; السابق</button>`;
    }
    
    // أرقام الصفحات
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHtml += `<button class="page-item active">${i}</button>`;
        } else if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHtml += `<button class="page-item" onclick="${loadFunction}(${i}, '${filter}')">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHtml += `<span class="page-dots">...</span>`;
        }
    }
    
    // زر التالي
    if (currentPage < totalPages) {
        paginationHtml += `<button class="page-item" onclick="${loadFunction}(${currentPage + 1}, '${filter}')">التالي &raquo;</button>`;
    }
    
    container.innerHTML = paginationHtml;
}

// ====== تعريف الدوال للاستخدام العام ======
// تعريض الدوال للاستخدام من HTML و Console
window.loadAllData = loadAllData;
window.refreshAllData = refreshAllData;
window.exportToExcel = exportToExcel;
window.adminLogout = adminLogout;
window.switchTab = switchTab;
window.closeModal = closeModal;
window.showModal = showModal;
window.approveDeposit = approveDeposit;
window.rejectDeposit = rejectDeposit;
window.completeOrder = completeOrder;
window.cancelOrderAdmin = cancelOrderAdmin;
window.editProduct = editProduct;
window.updateProduct = updateProduct;
window.deleteProduct = deleteProduct;
window.saveSystemSettings = saveSystemSettings;
window.saveEmailSettings = saveEmailSettings;
window.loadUsersData = loadUsersData;
window.loadOrdersData = loadOrdersData;
window.loadDepositsData = loadDepositsData;
window.filterOrders = function() {
    const filter = document.getElementById('orderFilter').value;
    loadOrdersData(1, filter);
};
window.filterDeposits = function() {
    const filter = document.getElementById('depositFilter').value;
    loadDepositsData(1, filter);
};
window.searchUsers = debounce(function() {
    const query = document.getElementById('userSearch').value.toLowerCase();
    // سيتم تطبيق البحث في النسخة النهائية
    showNotification(`جاري البحث عن: ${query}`, 'info');
}, 300);
// ====== إدارة المستخدمين - الدوال المفقودة ======
function showAddUserModal() {
    showModal('addUserModal');
}

function editUserBalance(userId) {
    const newBalance = prompt('أدخل الرصيد الجديد:', '0');
    if (newBalance !== null && newBalance !== '') {
        const amount = parseFloat(newBalance);
        if (!isNaN(amount)) {
            database.ref('users/' + userId + '/balance').set(amount)
                .then(() => {
                    showNotification('تم تحديث الرصيد بنجاح', 'success');
                    loadUsersData();
                })
                .catch(error => {
                    console.error('خطأ في تحديث الرصيد:', error);
                    showNotification('حدث خطأ أثناء تحديث الرصيد', 'error');
                });
        }
    }
}

// تحديث دالة viewUserDetails في admin.js
async function viewUserDetails(userId) {
    try {
        const userRef = database.ref('users/' + userId);
        const snapshot = await userRef.once('value');
        
        if (snapshot.exists()) {
            const user = snapshot.val();
            
            // جلب طلبات المستخدم
            const ordersRef = database.ref('orders').orderByChild('userId').equalTo(userId);
            const ordersSnapshot = await ordersRef.once('value');
            
            // جلب طلبات الشحن
            const depositsRef = database.ref('walletOrders').orderByChild('userId').equalTo(userId);
            const depositsSnapshot = await depositsRef.once('value');
            
            let ordersHTML = '';
            let ordersCount = 0;
            ordersSnapshot.forEach(child => {
                ordersCount++;
                const order = child.val();
                ordersHTML += `
                    <div class="user-order-item">
                        <span class="order-game">${order.game || 'لعبة'}</span>
                        <span class="order-product">${order.productName}</span>
                        <span class="order-amount">$${order.amount}</span>
                        <span class="order-status ${order.status}">${order.status === 'completed' ? 'مكتمل' : 'قيد الانتظار'}</span>
                    </div>
                `;
            });
            
            let depositsHTML = '';
            let depositsCount = 0;
            depositsSnapshot.forEach(child => {
                depositsCount++;
                const deposit = child.val();
                depositsHTML += `
                    <div class="user-deposit-item">
                        <span class="deposit-method">${deposit.paymentMethod}</span>
                        <span class="deposit-amount">$${deposit.amount}</span>
                        <span class="deposit-status ${deposit.status}">${deposit.status === 'completed' ? 'مكتمل' : 'قيد الانتظار'}</span>
                    </div>
                `;
            });
            
            const modalContent = `
                <div class="user-details-expanded">
                    <div class="user-profile-header">
                        <div class="user-avatar-large">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="user-profile-info">
                            <h2>${user.name || 'مستخدم'}</h2>
                            <div class="user-ids">
                                <div class="id-item">
                                    <i class="fas fa-id-card"></i>
                                    <strong>الرقم التعريفي:</strong>
                                    <span class="user-id-code">#${user.numericId || user.userId || 'N/A'}</span>
                                    <button class="copy-btn-small" onclick="copyToClipboard('${user.numericId || user.userId}', 'تم نسخ الرقم التعريفي')">
                                        <i class="far fa-copy"></i>
                                    </button>
                                </div>
                                <div class="id-item">
                                    <i class="fas fa-hashtag"></i>
                                    <strong>رقم الحساب:</strong>
                                    <span>${user.userNumber || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="user-info-grid">
                        <div class="info-section">
                            <h4><i class="fas fa-info-circle"></i> المعلومات الأساسية</h4>
                            <div class="info-item">
                                <span class="info-label">البريد الإلكتروني:</span>
                                <span class="info-value">${user.email || 'غير محدد'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">رقم الهاتف:</span>
                                <span class="info-value">${user.phone || 'غير محدد'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">تاريخ التسجيل:</span>
                                <span class="info-value">${formatDate(user.createdAt)}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">آخر دخول:</span>
                                <span class="info-value">${formatDate(user.lastLogin || user.createdAt)}</span>
                            </div>
                        </div>
                        
                        <div class="info-section">
                            <h4><i class="fas fa-chart-line"></i> الإحصائيات</h4>
                            <div class="stats-grid">
                                <div class="stat-card-mini">
                                    <i class="fas fa-wallet"></i>
                                    <div>
                                        <span class="stat-value">$${user.balance || 0}</span>
                                        <span class="stat-label">الرصيد الحالي</span>
                                    </div>
                                </div>
                                <div class="stat-card-mini">
                                    <i class="fas fa-shopping-cart"></i>
                                    <div>
                                        <span class="stat-value">${user.totalOrders || 0}</span>
                                        <span class="stat-label">إجمالي الطلبات</span>
                                    </div>
                                </div>
                                <div class="stat-card-mini">
                                    <i class="fas fa-money-bill-wave"></i>
                                    <div>
                                        <span class="stat-value">$${user.totalSpent || 0}</span>
                                        <span class="stat-label">إجمالي المشتريات</span>
                                    </div>
                                </div>
                                <div class="stat-card-mini">
                                    <i class="fas fa-coins"></i>
                                    <div>
                                        <span class="stat-value">$${user.totalTopUps || 0}</span>
                                        <span class="stat-label">إجمالي الشحنات</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="user-activities">
                        <div class="activity-section">
                            <h4><i class="fas fa-gamepad"></i> طلبات الألعاب (${ordersCount})</h4>
                            <div class="activity-list">
                                ${ordersHTML || '<p class="empty-message">لا توجد طلبات</p>'}
                            </div>
                        </div>
                        
                        <div class="activity-section">
                            <h4><i class="fas fa-wallet"></i> طلبات الشحن (${depositsCount})</h4>
                            <div class="activity-list">
                                ${depositsHTML || '<p class="empty-message">لا توجد طلبات شحن</p>'}
                            </div>
                        </div>
                    </div>
                    
                    <div class="user-actions">
                        <button class="btn btn-primary" onclick="editUserBalance('${userId}')">
                            <i class="fas fa-coins"></i> تعديل الرصيد
                        </button>
                        <button class="btn btn-warning" onclick="sendMessageToUser('${userId}', '${user.email}')">
                            <i class="fas fa-envelope"></i> إرسال رسالة
                        </button>
                        <button class="btn btn-danger" onclick="deleteUser('${userId}', '${user.name}')">
                            <i class="fas fa-trash"></i> حذف المستخدم
                        </button>
                    </div>
                </div>
            `;
            
            document.getElementById('userDetailsContent').innerHTML = modalContent;
            showModal('userDetailsModal');
        }
    } catch (error) {
        console.error('Error loading user details:', error);
        showNotification('حدث خطأ في تحميل بيانات المستخدم', 'error');
    }
}

function deleteUser(userId, userName) {
    if (confirm(`هل أنت متأكد من حذف المستخدم "${userName}"؟\nهذا الإجراء لا يمكن التراجع عنه.`)) {
        database.ref('users/' + userId).remove()
            .then(() => {
                showNotification('تم حذف المستخدم بنجاح', 'success');
                loadUsersData();
                closeModal('userDetailsModal');
            })
            .catch(error => {
                console.error('خطأ في حذف المستخدم:', error);
                showNotification('حدث خطأ أثناء حذف المستخدم', 'error');
            });
    }
}

// ====== إدارة الطلبات - الدوال المفقودة ======
function viewOrderDetails(orderId) {
    database.ref('orders/' + orderId).once('value')
        .then(snapshot => {
            const order = snapshot.val();
            if (order) {
                let statusText = '';
                let statusClass = '';
                
                switch (order.status) {
                    case 'completed':
                        statusText = 'مكتمل';
                        statusClass = 'status-completed';
                        break;
                    case 'pending':
                        statusText = 'قيد الانتظار';
                        statusClass = 'status-pending';
                        break;
                    case 'cancelled':
                        statusText = 'ملغي';
                        statusClass = 'status-cancelled';
                        break;
                    default:
                        statusText = order.status;
                        statusClass = 'status-pending';
                }
                
                const modalContent = `
                    <div class="order-details-modal">
                        <div class="order-header">
                            <h4>طلب #${orderId.substring(0, 8)}</h4>
                            <span class="order-amount">$${order.amount || 0}</span>
                        </div>
                        
                        <div class="details-grid">
                            <div class="detail-item">
                                <span class="label">المستخدم:</span>
                                <span class="value">${order.userName || order.userEmail || 'مستخدم'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">البريد:</span>
                                <span class="value">${order.userEmail || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">المنتج:</span>
                                <span class="value">${order.productName || 'طلب'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">اللعبة:</span>
                                <span class="value">${order.game || 'لعبة'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">معرف اللعبة:</span>
                                <span class="value">${order.gameId || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">اسم اللاعب:</span>
                                <span class="value">${order.playerName || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">السيرفر:</span>
                                <span class="value">${order.server || 'غير محدد'}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">الحالة:</span>
                                <span class="value status-badge ${statusClass}">${statusText}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">تاريخ الطلب:</span>
                                <span class="value">${formatDate(order.createdAt)}</span>
                            </div>
                            ${order.completedAt ? `
                                <div class="detail-item">
                                    <span class="label">تاريخ الإكمال:</span>
                                    <span class="value">${formatDate(order.completedAt)}</span>
                                </div>
                            ` : ''}
                        </div>
                        
                        ${order.status === 'pending' ? `
                            <div class="order-actions">
                                <button class="btn btn-success" onclick="completeOrder('${orderId}')">
                                    <i class="fas fa-check"></i> إكمال الطلب
                                </button>
                                <button class="btn btn-danger" onclick="cancelOrderAdmin('${orderId}')">
                                    <i class="fas fa-times"></i> إلغاء الطلب
                                </button>
                            </div>
                        ` : ''}
                    </div>
                `;
                
                document.getElementById('orderDetailsContent').innerHTML = modalContent;
                showModal('orderDetailsModal');
            }
        })
        .catch(error => {
            console.error('خطأ في تحميل بيانات الطلب:', error);
            showNotification('حدث خطأ في تحميل البيانات', 'error');
        });
}

// ====== إدارة طلبات الشحن - الدوال المفقودة ======
// تحديث دالة viewDepositDetails في admin.js
async function viewDepositDetails(depositId) {
    try {
        const depositRef = database.ref('walletOrders/' + depositId);
        const snapshot = await depositRef.once('value');
        
        if (snapshot.exists()) {
            const deposit = snapshot.val();
            
            // جلب بيانات المستخدم
            let userData = null;
            if (deposit.userId) {
                const userRef = database.ref('users/' + deposit.userId);
                const userSnapshot = await userRef.once('value');
                if (userSnapshot.exists()) {
                    userData = userSnapshot.val();
                }
            }
            
            let statusText = '';
            let statusClass = '';
            
            switch (deposit.status) {
                case 'completed':
                    statusText = 'مكتمل';
                    statusClass = 'status-completed';
                    break;
                case 'pending':
                    statusText = 'قيد الانتظار';
                    statusClass = 'status-pending';
                    break;
                case 'cancelled':
                    statusText = 'ملغي';
                    statusClass = 'status-cancelled';
                    break;
                default:
                    statusText = deposit.status;
                    statusClass = 'status-pending';
            }
            
            const modalContent = `
                <div class="deposit-details-modal">
                    <div class="deposit-header">
                        <h4>طلب شحن #${depositId.substring(0, 8)}</h4>
                        <span class="deposit-amount">$${deposit.amount || 0}</span>
                    </div>
                    
                    <div class="details-grid">
                        <div class="detail-item">
                            <span class="label">المستخدم:</span>
                            <span class="value">
                                ${deposit.userName || userData?.name || 'مستخدم'}
                                ${deposit.userEmail ? `<br><small>${deposit.userEmail}</small>` : ''}
                            </span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">الرقم التعريفي:</span>
                            <div class="value-with-copy">
                                <span>#${userData?.numericId || userData?.userId || deposit.userId || 'غير متوفر'}</span>
                                <button class="copy-btn-mini" onclick="copyToClipboard('${userData?.numericId || userData?.userId || deposit.userId}', 'تم نسخ الرقم التعريفي')">
                                    <i class="far fa-copy"></i>
                                </button>
                            </div>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">رقم الحساب:</span>
                            <span class="value">${userData?.userNumber || 'غير متوفر'}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">رقم الهاتف:</span>
                            <span class="value">${userData?.phone || deposit.userPhone || 'غير متوفر'}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">طريقة الدفع:</span>
                            <span class="value">${deposit.paymentMethod || 'غير محدد'}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">رقم العملية:</span>
                            <span class="value">${deposit.orderNumber || 'غير محدد'}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">المبلغ:</span>
                            <span class="value highlight">$${deposit.amount || 0}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">الحالة:</span>
                            <span class="value status-badge ${statusClass}">${statusText}</span>
                        </div>
                        
                        <div class="detail-item">
                            <span class="label">تاريخ الطلب:</span>
                            <span class="value">${formatDate(deposit.createdAt)}</span>
                        </div>
                        
                        ${deposit.approvedAt ? `
                            <div class="detail-item">
                                <span class="label">تاريخ الموافقة:</span>
                                <span class="value">${formatDate(deposit.approvedAt)}</span>
                            </div>
                        ` : ''}
                        
                        ${deposit.approvedBy ? `
                            <div class="detail-item">
                                <span class="label">وافق عليه:</span>
                                <span class="value">${deposit.approvedBy}</span>
                            </div>
                        ` : ''}
                        
                        ${deposit.rejectedAt ? `
                            <div class="detail-item">
                                <span class="label">تاريخ الرفض:</span>
                                <span class="value">${formatDate(deposit.rejectedAt)}</span>
                            </div>
                        ` : ''}
                        
                        ${deposit.rejectionReason ? `
                            <div class="detail-item">
                                <span class="label">سبب الرفض:</span>
                                <span class="value">${deposit.rejectionReason}</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    ${deposit.notes ? `
                        <div class="notes-section">
                            <h5><i class="fas fa-sticky-note"></i> ملاحظات</h5>
                            <p>${deposit.notes}</p>
                        </div>
                    ` : ''}
                    
                    <div class="user-balance-info">
                        <h5><i class="fas fa-wallet"></i> معلومات رصيد المستخدم</h5>
                        <div class="balance-grid">
                            <div class="balance-item">
                                <span>الرصيد قبل الشحن:</span>
                                <span>$${userData?.balance || 0}</span>
                            </div>
                            <div class="balance-item">
                                <span>المبلغ المضاف:</span>
                                <span class="highlight">+$${deposit.amount || 0}</span>
                            </div>
                            <div class="balance-item">
                                <span>الرصيد الحالي:</span>
                                <span class="highlight">$${((userData?.balance || 0) + (deposit.amount || 0)).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    
                    ${deposit.status === 'pending' ? `
                        <div class="deposit-actions">
                            <button class="btn btn-success" onclick="approveDeposit('${depositId}')">
                                <i class="fas fa-check"></i> الموافقة
                            </button>
                            <button class="btn btn-danger" onclick="rejectDeposit('${depositId}')">
                                <i class="fas fa-times"></i> رفض
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
            
            document.getElementById('depositProcessContent').innerHTML = modalContent;
            showModal('processDepositModal');
        }
    } catch (error) {
        console.error('Error loading deposit details:', error);
        showNotification('حدث خطأ في تحميل البيانات', 'error');
    }
}

// ====== إدارة المنتجات - الدوال الأساسية ======
function showAddProductModal() {
    // إعادة تعيين النموذج
    document.getElementById('addProductForm').reset();
    showModal('addProductModal');
}

function searchProducts() {
    const query = document.getElementById('productSearch').value.toLowerCase();
    showNotification(`جاري البحث عن: ${query}`, 'info');
    // يمكنك إضافة منطق البحث هنا
}

// ====== تحسين loadSettings ======
async function loadSettings() {
    try {
        const settingsRef = database.ref('settings');
        const snapshot = await settingsRef.once('value');
        
        if (snapshot.exists()) {
            const settings = snapshot.val();
            
            // التحقق من وجود العناصر قبل تعيين القيم
            if (settings.site && document.getElementById('supportEmail')) {
                document.getElementById('supportEmail').value = settings.site.supportEmail || '';
                // تأكد من وجود العناصر الأخرى
                if (document.getElementById('whatsappNumber')) {
                    document.getElementById('whatsappNumber').value = settings.site.whatsapp || '';
                }
                if (document.getElementById('contactPhone')) {
                    document.getElementById('contactPhone').value = settings.site.phone || '';
                }
            }
            
            if (settings.payment) {
                if (document.getElementById('minDeposit')) {
                    document.getElementById('minDeposit').value = settings.payment.minDeposit || 5;
                }
                if (document.getElementById('maxDeposit')) {
                    document.getElementById('maxDeposit').value = settings.payment.maxDeposit || 1000;
                }
                if (document.getElementById('serviceFee')) {
                    document.getElementById('serviceFee').value = settings.payment.serviceFee || 0;
                }
            }
            
            console.log('✅ تم تحميل الإعدادات');
        } else {
            // قيم افتراضية إذا لم توجد إعدادات
            setDefaultSettings();
        }
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الإعدادات:', error);
        setDefaultSettings();
    }
}

function setDefaultSettings() {
    // تعيين القيم الافتراضية
    if (document.getElementById('minDeposit')) {
        document.getElementById('minDeposit').value = 5;
    }
    if (document.getElementById('maxDeposit')) {
        document.getElementById('maxDeposit').value = 1000;
    }
    if (document.getElementById('serviceFee')) {
        document.getElementById('serviceFee').value = 0;
    }
    if (document.getElementById('supportEmail')) {
        document.getElementById('supportEmail').value = 'support@store.com';
    }
}

// ====== تحسين approveDeposit ======
async function approveDeposit(depositId) {
    if (!confirm('هل تريد الموافقة على طلب الشحن هذا؟')) return;
    
    try {
        const depositRef = database.ref('walletOrders/' + depositId);
        const depositSnapshot = await depositRef.once('value');
        const deposit = depositSnapshot.val();
        
        if (!deposit) {
            showNotification('طلب الشحن غير موجود', 'error');
            return;
        }
        
        // تحديث حالة الطلب
        await depositRef.update({
            status: 'completed',
            approvedAt: new Date().toISOString(),
            approvedBy: adminUser.email
        });
        
        // الحصول على بيانات المستخدم
        if (deposit.userId) {
            // تحديث رصيد المستخدم
            const userRef = database.ref('users/' + deposit.userId);
            const userSnapshot = await userRef.once('value');
            
            if (userSnapshot.exists()) {
                const user = userSnapshot.val();
                const newBalance = (user.balance || 0) + (deposit.amount || 0);
                
                await userRef.update({
                    balance: newBalance,
                    lastTopUp: new Date().toISOString(),
                    totalTopUps: (user.totalTopUps || 0) + (deposit.amount || 0)
                });
                
                // إرسال إشعار للمستخدم
                sendUserNotification(deposit.userId, {
                    title: 'تمت الموافقة على طلب الشحن',
                    message: `تم إضافة $${deposit.amount} إلى رصيدك بنجاح`,
                    type: 'success'
                });
            }
        }
        
        showNotification('تمت الموافقة على طلب الشحن', 'success');
        
        // إعادة تحميل البيانات
        loadDepositsData();
        updateDashboardStats();
        
    } catch (error) {
        console.error('❌ خطأ في الموافقة على طلب الشحن:', error);
        showNotification('حدث خطأ أثناء الموافقة', 'error');
    }
}

// ====== إضافة دالة sendUserNotification ======
function sendUserNotification(userId, notification) {
    try {
        const notificationsRef = database.ref('notifications/' + userId);
        const newNotificationRef = notificationsRef.push();
        
        newNotificationRef.set({
            ...notification,
            read: false,
            createdAt: new Date().toISOString()
        });
        
        console.log(`✅ تم إرسال إشعار للمستخدم ${userId}`);
    } catch (error) {
        console.error('❌ خطأ في إرسال الإشعار:', error);
    }
}
// ====== تهيئة قسم المنتجات ======
function initializeProductsSection() {
    console.log('🎮 تهيئة قسم المنتجات...');
    
    try {
        // 1. إضافة مرشحات المواقع
        addLocationFilters();
        
        // 2. إضافة أحداث البحث
        initializeProductSearch();
        
        // 3. تحميل المنتجات
        loadProductsData();
        
        // 4. إضافة أحداث النماذج
        initializeProductForms();
        
        // 5. تحديث معاينة المنتج
        initializeProductPreview();
        
        console.log('✅ تم تهيئة قسم المنتجات');
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة قسم المنتجات:', error);
        showNotification('حدث خطأ في تهيئة قسم المنتجات', 'error');
    }
}

// ====== إضافة مرشحات المواقع ======
function addLocationFilters() {
    try {
        const sectionHeader = document.querySelector('#products .section-header');
        if (!sectionHeader) {
            console.warn('⚠️ قسم المنتجات غير موجود');
            return;
        }
        
        // البحث عن قسم الإجراءات
        let actionsDiv = sectionHeader.querySelector('.section-actions');
        
        // إنشاء قسم الإجراءات إذا لم يكن موجوداً
        if (!actionsDiv) {
            actionsDiv = document.createElement('div');
            actionsDiv.className = 'section-actions';
            
            // إضافة مربع البحث
            const searchBox = document.createElement('div');
            searchBox.className = 'search-box';
            searchBox.innerHTML = `
                <input type="text" id="productSearch" placeholder="بحث عن منتج..." 
                       onkeyup="searchProducts(event)">
                <button class="btn btn-primary" onclick="searchProducts()">
                    <i class="fas fa-search"></i>
                </button>
            `;
            actionsDiv.appendChild(searchBox);
            
            // إضافة زر الإضافة
            const addButton = document.createElement('button');
            addButton.className = 'btn btn-success';
            addButton.innerHTML = '<i class="fas fa-plus"></i> إضافة منتج';
            addButton.onclick = showAddProductModal;
            actionsDiv.appendChild(addButton);
            
            sectionHeader.appendChild(actionsDiv);
        }
        
        // إضافة فلتر المواقع
        const locationFilterDiv = document.createElement('div');
        locationFilterDiv.className = 'location-filters';
        locationFilterDiv.innerHTML = `
            <select class="filter-select" id="locationFilter" onchange="filterProductsByLocation()">
                <option value="all">جميع المواقع</option>
                <option value="slider">العروض اليومية (السلايدر)</option>
                <option value="featured">العروض المميزة</option>
                <option value="bestSelling">الأكثر مبيعاً</option>
                <option value="popular">الألعاب الشائعة</option>
                <option value="allProducts">جميع المنتجات</option>
                <option value="noLocation">بدون موقع</option>
            </select>
        `;
        
        // إضافة فلتر الألعاب
        const gameFilterDiv = document.createElement('div');
        gameFilterDiv.className = 'game-filters';
        gameFilterDiv.innerHTML = `
            <select class="filter-select" id="gameFilter" onchange="filterProductsByGame()">
                <option value="all">جميع الألعاب</option>
                <option value="Free Fire">Free Fire</option>
                <option value="PUBG Mobile">PUBG Mobile</option>
                <option value="Valorant">Valorant</option>
                <option value="Mobile Legends">Mobile Legends</option>
                <option value="Fortnite">Fortnite</option>
                <option value="أخرى">أخرى</option>
            </select>
        `;
        
        // إضافة المرشحات إلى القسم
        actionsDiv.insertBefore(gameFilterDiv, actionsDiv.firstChild);
        actionsDiv.insertBefore(locationFilterDiv, actionsDiv.firstChild);
        
        console.log('✅ تم إضافة مرشحات المنتجات');
        
    } catch (error) {
        console.error('❌ خطأ في إضافة المرشحات:', error);
    }
}

// ====== تهيئة البحث عن المنتجات ======
function initializeProductSearch() {
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        // إزالة الأحداث السابقة
        searchInput.removeEventListener('keyup', handleProductSearch);
        
        // إضافة حدث البحث مع Debounce
        searchInput.addEventListener('keyup', debounce(handleProductSearch, 300));
        
        console.log('✅ تم تهيئة البحث عن المنتجات');
    }
}

// ====== معالجة البحث عن المنتجات ======
async function handleProductSearch(event) {
    const searchTerm = event.target.value.trim().toLowerCase();
    
    if (!searchTerm) {
        loadProductsData();
        return;
    }
    
    try {
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid || !snapshot.exists()) return;
        
        const filteredProducts = [];
        
        snapshot.forEach(child => {
            const product = child.val();
            const productId = child.key;
            
            // البحث في جميع الحقول
            if (
                (product.name && product.name.toLowerCase().includes(searchTerm)) ||
                (product.description && product.description.toLowerCase().includes(searchTerm)) ||
                (product.game && product.game.toLowerCase().includes(searchTerm)) ||
                (productId && productId.toLowerCase().includes(searchTerm))
            ) {
                filteredProducts.push({ id: productId, ...product });
            }
        });
        
        displayFilteredProducts(filteredProducts, `نتائج البحث عن "${searchTerm}"`);
        
    } catch (error) {
        console.error('❌ خطأ في البحث:', error);
        showNotification('حدث خطأ في البحث', 'error');
    }
}

// ====== عرض المنتجات المصفاة ======
function displayFilteredProducts(products, title = 'المنتجات') {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div class="empty-state full-width">
                <i class="fas fa-search"></i>
                <h4>لا توجد نتائج</h4>
                <p>لم يتم العثور على منتجات تطابق البحث</p>
                <button class="btn btn-primary" onclick="loadProductsData()">
                    <i class="fas fa-redo"></i>
                    عرض جميع المنتجات
                </button>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
    
    // إضافة عنوان النتائج
    const resultsTitle = document.createElement('div');
    resultsTitle.className = 'results-title';
    resultsTitle.innerHTML = `<h4><i class="fas fa-filter"></i> ${title} (${products.length})</h4>`;
    productsGrid.insertBefore(resultsTitle, productsGrid.firstChild);
}

// ====== فلترة المنتجات حسب الموقع ======
async function filterProductsByLocation() {
    const locationFilter = document.getElementById('locationFilter').value;
    
    try {
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        if (!snapshot.exists()) {
            displayEmptyProducts('لا توجد منتجات');
            return;
        }
        
        const filteredProducts = [];
        
        snapshot.forEach(child => {
            const product = child.val();
            const productId = child.key;
            
            switch(locationFilter) {
                case 'all':
                    filteredProducts.push({ id: productId, ...product });
                    break;
                    
                case 'noLocation':
                    if (!product.locations || product.locations.length === 0) {
                        filteredProducts.push({ id: productId, ...product });
                    }
                    break;
                    
                case 'allProducts':
                    if (product.locations && product.locations.includes('all')) {
                        filteredProducts.push({ id: productId, ...product });
                    }
                    break;
                    
                default:
                    if (product.locations && product.locations.includes(locationFilter)) {
                        filteredProducts.push({ id: productId, ...product });
                    }
            }
        });
        
        const locationNames = {
            'slider': 'العروض اليومية',
            'featured': 'العروض المميزة',
            'bestSelling': 'الأكثر مبيعاً',
            'popular': 'الألعاب الشائعة',
            'allProducts': 'جميع المنتجات',
            'noLocation': 'بدون موقع'
        };
        
        const title = locationFilter === 'all' ? 'جميع المنتجات' : 
                     `${locationNames[locationFilter] || locationFilter}`;
        
        displayFilteredProducts(filteredProducts, title);
        
    } catch (error) {
        console.error('❌ خطأ في التصفية حسب الموقع:', error);
        showNotification('حدث خطأ في التصفية', 'error');
    }
}

// ====== فلترة المنتجات حسب اللعبة ======
async function filterProductsByGame() {
    const gameFilter = document.getElementById('gameFilter').value;
    
    try {
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        if (!snapshot.exists()) {
            displayEmptyProducts('لا توجد منتجات');
            return;
        }
        
        const filteredProducts = [];
        
        snapshot.forEach(child => {
            const product = child.val();
            const productId = child.key;
            
            if (gameFilter === 'all' || product.game === gameFilter) {
                filteredProducts.push({ id: productId, ...product });
            }
        });
        
        const title = gameFilter === 'all' ? 'جميع المنتجات' : `منتجات ${gameFilter}`;
        displayFilteredProducts(filteredProducts, title);
        
    } catch (error) {
        console.error('❌ خطأ في التصفية حسب اللعبة:', error);
        showNotification('حدث خطأ في التصفية', 'error');
    }
}

// ====== عرض حالة فارغة للمنتجات ======
function displayEmptyProducts(message = 'لا توجد منتجات') {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = `
        <div class="empty-state full-width">
            <i class="fas fa-box-open"></i>
            <h4>${message}</h4>
            <p>قم بإضافة منتجات جديدة لعرضها هنا</p>
            <div class="empty-state-actions">
                <button class="btn btn-primary" onclick="showAddProductModal()">
                    <i class="fas fa-plus"></i> إضافة منتج جديد
                </button>
                <button class="btn btn-outline" onclick="addSampleProducts()">
                    <i class="fas fa-magic"></i> إضافة منتجات تجريبية
                </button>
            </div>
        </div>
    `;
}

// ====== تحميل بيانات المنتجات ======
async function loadProductsData() {
    try {
        console.log('📦 جاري تحميل المنتجات...');
        
        const productsRef = database.ref('products');
        const snapshot = await productsRef.once('value');
        
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        if (!snapshot.exists()) {
            displayEmptyProducts();
            console.log('ℹ️ لا توجد منتجات في قاعدة البيانات');
            return;
        }
        
        const products = [];
        snapshot.forEach(child => {
            products.push({ id: child.key, ...child.val() });
        });
        
        // ترتيب المنتجات حسب التاريخ
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // عرض المنتجات
        productsGrid.innerHTML = '';
        
        if (products.length === 0) {
            displayEmptyProducts();
            return;
        }
        
        // إضافة إحصائيات
        const statsDiv = document.createElement('div');
        statsDiv.className = 'products-stats';
        statsDiv.innerHTML = `
            <div class="stats-summary">
                <span><i class="fas fa-box"></i> إجمالي المنتجات: ${products.length}</span>
                <span><i class="fas fa-star"></i> المميزة: ${products.filter(p => p.isFeatured).length}</span>
                <span><i class="fas fa-fire"></i> في السلايدر: ${products.filter(p => p.locations && p.locations.includes('slider')).length}</span>
            </div>
        `;
        productsGrid.appendChild(statsDiv);
        
        // عرض المنتجات
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card hover-effect';
            productCard.innerHTML = createProductCard(product);
            productsGrid.appendChild(productCard);
        });
        
        console.log(`✅ تم تحميل ${products.length} منتج`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل المنتجات:', error);
        showNotification('حدث خطأ في تحميل المنتجات', 'error');
        displayEmptyProducts('حدث خطأ في التحميل');
    }
}

// ====== تهيئة نماذج المنتجات ======
function initializeProductForms() {
    try {
        // نافذة إضافة منتج
        const addProductForm = document.getElementById('addProductForm');
        if (addProductForm) {
            addProductForm.removeEventListener('submit', handleAddProduct);
            addProductForm.addEventListener('submit', handleAddProduct);
        }
        
        // نافذة تحرير منتج
        const editProductForm = document.getElementById('editProductForm');
        if (editProductForm) {
            editProductForm.removeEventListener('submit', handleEditProduct);
            editProductForm.addEventListener('submit', handleEditProduct);
        }
        
        console.log('✅ تم تهيئة نماذج المنتجات');
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة النماذج:', error);
    }
}

// ====== معالجة إضافة منتج ======
async function handleAddProduct(e) {
    e.preventDefault();
    
    try {
        // جمع بيانات النموذج
        const productData = collectProductFormData('addProductForm');
        
        // التحقق من البيانات
        if (!validateProductData(productData)) {
            return;
        }
        
        // إضافة المنتج
        const productId = await addNewProduct(productData);
        
        if (productId) {
            showNotification('تم إضافة المنتج بنجاح', 'success');
            closeModal('addProductModal');
            loadProductsData();
        }
        
    } catch (error) {
        console.error('❌ خطأ في إضافة المنتج:', error);
        showNotification('حدث خطأ أثناء إضافة المنتج', 'error');
    }
}

// ====== معالجة تحرير منتج ======
async function handleEditProduct(e) {
    e.preventDefault();
    
    try {
        const productId = document.getElementById('editProductId').value;
        
        if (!productId) {
            showNotification('معرف المنتج غير موجود', 'error');
            return;
        }
        
        // جمع بيانات النموذج
        const productData = collectProductFormData('editProductForm');
        
        // التحقق من البيانات
        if (!validateProductData(productData)) {
            return;
        }
        
        // تحديث المنتج
        await updateProduct(productId, productData);
        
        showNotification('تم تحديث المنتج بنجاح', 'success');
        loadProductsData();
        closeModal('editProductModal');
        
    } catch (error) {
        console.error('❌ خطأ في تحديث المنتج:', error);
        showNotification('حدث خطأ أثناء تحديث المنتج', 'error');
    }
}

// ====== جمع بيانات نموذج المنتج ======
function collectProductFormData(formId) {
    const form = document.getElementById(formId);
    if (!form) return {};
    
    // جمع مواقع العرض
    const locations = [];
    form.querySelectorAll('input[name="productLocation"]:checked').forEach(checkbox => {
        locations.push(checkbox.value);
    });
    
    return {
        name: form.querySelector('#productName')?.value || '',
        game: form.querySelector('#productGame')?.value || '',
        price: parseFloat(form.querySelector('#productPrice')?.value) || 0,
        description: form.querySelector('#productDescription')?.value || '',
        diamondAmount: form.querySelector('#productDiamonds')?.value || null,
        coinAmount: form.querySelector('#productCoins')?.value || null,
        deliveryTime: form.querySelector('#productDeliveryTime')?.value || 'فوري',
        stock: form.querySelector('#productStock')?.value || 'غير محدود',
        isFeatured: form.querySelector('#productFeatured')?.checked || false,
        locations: locations,
        pricingType: form.querySelector('#productPricingType')?.value || 'all',
        createdAt: formId === 'addProductForm' ? new Date().toISOString() : undefined,
        updatedAt: new Date().toISOString(),
        updatedBy: adminUser.email
    };
}

// ====== التحقق من بيانات المنتج ======
function validateProductData(productData) {
    if (!productData.name.trim()) {
        showNotification('يرجى إدخال اسم المنتج', 'error');
        return false;
    }
    
    if (!productData.game) {
        showNotification('يرجى اختيار لعبة', 'error');
        return false;
    }
    
    if (!productData.price || productData.price <= 0) {
        showNotification('يرجى إدخال سعر صحيح', 'error');
        return false;
    }
    
    return true;
}

// ====== تهيئة معاينة المنتج ======
function initializeProductPreview() {
    try {
        // تحديث المعاينة عند تغيير القيم
        const previewInputs = ['productName', 'productGame', 'productPrice', 
                              'productDescription', 'productDiamonds', 'productCoins',
                              'productDeliveryTime', 'productStock', 'productFeatured'];
        
        previewInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.removeEventListener('input', updateProductPreview);
                input.addEventListener('input', updateProductPreview);
            }
        });
        
        // تحديث معاينة المواقع
        const locationInputs = document.querySelectorAll('input[name="productLocation"]');
        locationInputs.forEach(input => {
            input.removeEventListener('change', updateLocationsPreview);
            input.addEventListener('change', updateLocationsPreview);
        });
        
        console.log('✅ تم تهيئة معاينة المنتج');
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة المعاينة:', error);
    }
}

// ====== إضافة منتجات تجريبية ======
async function addSampleProducts() {
    if (!confirm('هل تريد إضافة منتجات تجريبية؟')) return;
    
    try {
        showNotification('جاري إضافة المنتجات التجريبية...', 'info');
        
        const sampleProducts = [
            {
                name: "1000 ماسة Free Fire",
                game: "Free Fire",
                price: 10,
                description: "حزمة ممتازة تحتوي على 1000 ماسة، مناسبة للمبتدئين والمحترفين",
                diamondAmount: 1000,
                deliveryTime: "فوري",
                isFeatured: true,
                locations: ['slider', 'featured', 'bestSelling'],
                stock: "100",
                createdAt: new Date().toISOString()
            },
            {
                name: "600 UC PUBG Mobile",
                game: "PUBG Mobile",
                price: 15,
                description: "600 UC لشراء العناصر والأسلحة والمظهر الجديد",
                coinAmount: 600,
                deliveryTime: "5 دقائق",
                isFeatured: true,
                locations: ['featured', 'bestSelling'],
                stock: "50",
                createdAt: new Date().toISOString()
            },
            {
                name: "1000 VP Valorant",
                game: "Valorant",
                price: 12,
                description: "1000 نقطة فالورنت لشراء الأسلحة والمظهر",
                coinAmount: 1000,
                deliveryTime: "فوري",
                isFeatured: false,
                locations: ['popular'],
                stock: "غير محدود",
                createdAt: new Date().toISOString()
            },
            {
                name: "5000 ماسة Mobile Legends",
                game: "Mobile Legends",
                price: 25,
                description: "حزمة ضخمة تحتوي على 5000 ماسة لرفع مستوى حسابك",
                diamondAmount: 5000,
                deliveryTime: "10 دقائق",
                isFeatured: true,
                locations: ['slider', 'bestSelling'],
                stock: "30",
                createdAt: new Date().toISOString()
            },
            {
                name: "1200 CP Call of Duty",
                game: "Call of Duty",
                price: 18,
                description: "1200 نقطة COD لشراء الأسلحة والعتاد",
                coinAmount: 1200,
                deliveryTime: "فوري",
                isFeatured: false,
                locations: ['popular', 'allProducts'],
                stock: "غير محدود",
                createdAt: new Date().toISOString()
            }
        ];
        
        const productsRef = database.ref('products');
        
        for (const product of sampleProducts) {
            await productsRef.push().set(product);
        }
        
        showNotification('تم إضافة المنتجات التجريبية بنجاح', 'success');
        loadProductsData();
        
    } catch (error) {
        console.error('❌ خطأ في إضافة المنتجات التجريبية:', error);
        showNotification('حدث خطأ في إضافة المنتجات', 'error');
    }
}

// ====== تحديث دالة SwitchTab ======
function switchTab(tabId) {
    // تحديث علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        }
    });
    
    // تحديث المحتوى
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        if (content.id === tabId) {
            content.classList.add('active');
        }
    });
    
    // تحميل بيانات التبويب إذا لزم الأمر
    switch (tabId) {
        case 'products':
            initializeProductsSection();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'deposits':
            loadDepositsData();
            break;
        case 'transactions':
            loadTransactionsData();
            break;
        case 'notifications':
            loadNotificationsData();
            break;
    }
}

// ====== تعريف الدوال للاستخدام العام ======


// ====== تحديث تهيئة الأحداث ======
function initializeAdminEvents() {
    console.log('🎯 تهيئة أحداث لوحة التحكم...');
    
    // علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
    
    // زر التحديث
    const refreshBtn = document.querySelector('[onclick="refreshAllData()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshAllData);
    }
    
    // زر تسجيل الخروج
    const logoutBtn = document.querySelector('[onclick="adminLogout()"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', adminLogout);
    }
    
    // زر التصدير
    const exportBtn = document.querySelector('[onclick="exportToExcel()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToExcel);
    }
    
    // أحداث البحث
    const userSearch = document.getElementById('userSearch');
    if (userSearch) {
        userSearch.addEventListener('keyup', debounce(searchUsers, 300));
    }
    
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('keyup', debounce(searchProducts, 300));
    }
    
    // أحداث التصفية
    document.getElementById('orderFilter')?.addEventListener('change', filterOrders);
    document.getElementById('depositFilter')?.addEventListener('change', filterDeposits);
    
    // أحداث النماذج
    document.getElementById('addProductForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewProductFromForm();
    });
    
    document.getElementById('addUserForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewUserFromForm();
    });
    
    // اختصارات لوحة المفاتيح
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    console.log('✅ تم تهيئة جميع الأحداث');
}

// ====== دوال جديدة للنماذج ======


async function addNewUser(userData) {
    try {
        // جمع مواقع العرض
const locations = [];
const locationCheckboxes = document.querySelectorAll('input[name="locations"]:checked');
locationCheckboxes.forEach(checkbox => {
    locations.push(checkbox.value);
});

// إضافة المواقع لبيانات المنتج
productData.locations = locations;
        const usersRef = database.ref('users');
        const newUserRef = usersRef.push();
        
        const userId = newUserRef.key;
        const userNumber = Math.floor(100000 + Math.random() * 900000);
        
        const fullUserData = {
            id: userId,
            userId: userId,
            numericId: userNumber,
            userNumber: userNumber,
            ...userData,
            totalOrders: 0,
            totalSpent: 0,
            totalTopUps: 0
        };
        
        await newUserRef.set(fullUserData);
        
        showNotification('تم إضافة المستخدم بنجاح', 'success');
        closeModal('addUserModal');
        loadUsersData();
        
        return userId;
        
    } catch (error) {
        console.error('❌ خطأ في إضافة المستخدم:', error);
        showNotification('حدث خطأ أثناء إضافة المستخدم', 'error');
        return null;
    }
}

function addNewProductFromForm() {
    const productData = {
        name: document.getElementById('productName').value,
        game: document.getElementById('productGame').value,
        price: parseFloat(document.getElementById('productPrice').value) || 0,
        description: document.getElementById('productDescription').value,
        diamondAmount: document.getElementById('productDiamonds').value || null,
        coinAmount: document.getElementById('productCoins').value || null,
        deliveryTime: document.getElementById('productDeliveryTime').value || 'فوري',
        stock: document.getElementById('productStock').value || 'غير محدود',
        isFeatured: document.getElementById('productFeatured').checked,
        createdAt: new Date().toISOString()
    };
    
    addNewProduct(productData);
}
// ====== إدارة الإشعارات ======
let notificationUsers = [];

// ====== إصلاح دالة تحميل الإشعارات ======
async function loadNotificationsData() {
    try {
        const notificationsRef = database.ref('notifications');
        const snapshot = await notificationsRef.once('value');
        
        const notificationsList = document.getElementById('notificationsList');
        if (!notificationsList) return;
        
        notificationsList.innerHTML = '';
        
        if (!snapshot.exists()) {
            notificationsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <h4>لا توجد إشعارات</h4>
                    <p>قم بإرسال إشعارات جديدة لعرضها هنا</p>
                </div>
            `;
            return;
        }
        
        let total = 0;
        let read = 0;
        let unread = 0;
        let allNotifications = [];
        
        // جمع جميع الإشعارات
        snapshot.forEach(userNotifications => {
            const userId = userNotifications.key;
            userNotifications.forEach(notification => {
                const notif = notification.val();
                notif.id = notification.key;
                notif.userId = userId;
                
                // التأكد من وجود البيانات الأساسية
                if (notif && typeof notif === 'object') {
                    allNotifications.push(notif);
                    
                    total++;
                    if (notif.read) {
                        read++;
                    } else {
                        unread++;
                    }
                }
            });
        });
        
        // تحديث الإحصائيات
        updateElement('totalNotifications', total);
        updateElement('readNotifications', read);
        updateElement('unreadNotifications', unread);
        
        // ترتيب حسب التاريخ
        allNotifications.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
            const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
            return dateB - dateA;
        });
        
        // عرض آخر 20 إشعار
        const recentNotifications = allNotifications.slice(0, 20);
        
        if (recentNotifications.length === 0) {
            notificationsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <h4>لا توجد إشعارات</h4>
                    <p>قم بإرسال إشعارات جديدة لعرضها هنا</p>
                </div>
            `;
            return;
        }
        
        recentNotifications.forEach(notif => {
            const notificationItem = document.createElement('div');
            notificationItem.className = 'notification-item';
            
            let icon = 'fas fa-info-circle';
            let typeClass = 'info';
            
            // التحقق من نوع الإشعار
            if (notif.type) {
                switch (notif.type) {
                    case 'success':
                        icon = 'fas fa-check-circle';
                        typeClass = 'success';
                        break;
                    case 'warning':
                        icon = 'fas fa-exclamation-triangle';
                        typeClass = 'warning';
                        break;
                    case 'error':
                        icon = 'fas fa-times-circle';
                        typeClass = 'error';
                        break;
                    case 'promotion':
                        icon = 'fas fa-percentage';
                        typeClass = 'promotion';
                        break;
                }
            }
            
            // الحصول على معرف المستخدم بشكل آمن
            const userId = notif.userId || '';
            const userDisplayId = userId.length > 8 ? userId.substring(0, 8) + '...' : userId;
            
            notificationItem.innerHTML = `
                <div class="notification-icon ${typeClass}">
                    <i class="${icon}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notif.title || 'إشعار'}</h4>
                    <p>${notif.message || ''}</p>
                    <div class="notification-meta">
                        <span><i class="fas fa-user"></i> ${notif.userEmail || userDisplayId || 'مستخدم'}</span>
                        <span><i class="fas fa-clock"></i> ${formatDate(notif.createdAt)}</span>
                        <span class="notification-status ${notif.read ? 'read' : 'unread'}">
                            <i class="fas fa-circle"></i> ${notif.read ? 'مقروء' : 'غير مقروء'}
                        </span>
                        ${notif.important ? '<span class="important-badge"><i class="fas fa-star"></i> مهم</span>' : ''}
                    </div>
                </div>
                <div class="notification-actions">
                    ${notif.link ? `
                        <a href="${notif.link}" target="_blank" class="btn btn-sm btn-primary">
                            <i class="fas fa-link"></i>
                        </a>
                    ` : ''}
                    <button class="btn btn-sm btn-danger" onclick="deleteNotification('${notif.userId || ''}', '${notif.id || ''}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            notificationsList.appendChild(notificationItem);
        });
        
        console.log(`✅ تم تحميل ${total} إشعار`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الإشعارات:', error);
        showNotification('حدث خطأ في تحميل الإشعارات', 'error');
        
        // عرض رسالة خطأ في الواجهة
        const notificationsList = document.getElementById('notificationsList');
        if (notificationsList) {
            notificationsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h4>حدث خطأ في التحميل</h4>
                    <p>جاري محاولة إعادة التحميل...</p>
                    <button class="btn btn-primary" onclick="loadNotificationsData()">
                        <i class="fas fa-redo"></i>
                        إعادة المحاولة
                    </button>
                </div>
            `;
        }
    }
}

function showSendNotificationModal() {
    document.getElementById('sendNotificationForm').reset();
    document.getElementById('receiverOptions').style.display = 'none';
    document.getElementById('groupSelect').style.display = 'none';
    document.getElementById('userSelect').style.display = 'none';
    document.getElementById('selectedUser').innerHTML = '';
    showModal('sendNotificationModal');
}

function toggleReceiverOptions() {
    const type = document.getElementById('notificationReceiverType').value;
    const receiverOptions = document.getElementById('receiverOptions');
    const groupSelect = document.getElementById('groupSelect');
    const userSelect = document.getElementById('userSelect');
    
    if (type === 'all') {
        receiverOptions.style.display = 'none';
    } else {
        receiverOptions.style.display = 'block';
        
        if (type === 'group') {
            groupSelect.style.display = 'block';
            userSelect.style.display = 'none';
        } else if (type === 'single') {
            groupSelect.style.display = 'none';
            userSelect.style.display = 'block';
            loadUsersForNotification();
        }
    }
}

async function loadUsersForNotification() {
    try {
        const usersRef = database.ref('users');
        const snapshot = await usersRef.once('value');
        
        notificationUsers = [];
        snapshot.forEach(child => {
            const user = child.val();
            user.id = child.key;
            notificationUsers.push(user);
        });
        
        console.log(`✅ تم تحميل ${notificationUsers.length} مستخدم للإشعارات`);
        
    } catch (error) {
        console.error('❌ خطأ في تحميل المستخدمين:', error);
    }
}

function searchUsersForNotification() {
    const query = document.getElementById('userSearchInput').value.toLowerCase();
    const resultsDiv = document.getElementById('userSearchResults');
    
    if (!query) {
        resultsDiv.innerHTML = '';
        return;
    }
    
    const filteredUsers = notificationUsers.filter(user => 
        (user.name && user.name.toLowerCase().includes(query)) ||
        (user.email && user.email.toLowerCase().includes(query)) ||
        (user.userNumber && user.userNumber.toString().includes(query))
    );
    
    resultsDiv.innerHTML = '';
    
    if (filteredUsers.length === 0) {
        resultsDiv.innerHTML = '<div class="search-result-item">لا توجد نتائج</div>';
        return;
    }
    
    filteredUsers.slice(0, 10).forEach(user => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.innerHTML = `
            <strong>${user.name || 'مستخدم'}</strong>
            <small>${user.email || ''}</small>
            <small>#${user.userNumber || ''}</small>
        `;
        item.onclick = () => selectUserForNotification(user);
        resultsDiv.appendChild(item);
    });
}

function selectUserForNotification(user) {
    document.getElementById('selectedUser').innerHTML = `
        <div class="selected-user">
            <i class="fas fa-user-check"></i>
            <span>
                <strong>${user.name || 'مستخدم'}</strong>
                <small>${user.email || ''}</small>
            </span>
            <input type="hidden" id="selectedUserId" value="${user.id}">
            <button type="button" class="btn btn-sm btn-danger" onclick="clearSelectedUser()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    document.getElementById('userSearchResults').innerHTML = '';
    document.getElementById('userSearchInput').value = '';
}

function clearSelectedUser() {
    document.getElementById('selectedUser').innerHTML = '';
}

async function sendNotification() {
    const title = document.getElementById('notificationTitle').value;
    const message = document.getElementById('notificationMessage').value;
    const link = document.getElementById('notificationLink').value;
    const type = document.getElementById('notificationType').value;
    const isImportant = document.getElementById('notificationImportant').checked;
    const sendEmail = document.getElementById('notificationEmail').checked;
    const receiverType = document.getElementById('notificationReceiverType').value;
    
    if (!title || !message) {
        showNotification('يرجى تعبئة جميع الحقول المطلوبة', 'error');
        return;
    }
    
    try {
        let userIds = [];
        
        // تحديد المستلمين
        if (receiverType === 'all') {
            // جلب جميع المستخدمين
            const usersSnapshot = await database.ref('users').once('value');
            usersSnapshot.forEach(child => {
                userIds.push(child.key);
            });
        } else if (receiverType === 'group') {
            const group = document.getElementById('notificationGroup').value;
            // جلب المستخدمين حسب المجموعة
            const usersSnapshot = await database.ref('users').once('value');
            usersSnapshot.forEach(child => {
                const user = child.val();
                const userId = child.key;
                
                let shouldInclude = false;
                
                switch (group) {
                    case 'verified':
                        shouldInclude = user.isVerified === true;
                        break;
                    case 'unverified':
                        shouldInclude = !user.isVerified || user.isVerified === false;
                        break;
                    case 'with_orders':
                        shouldInclude = (user.totalOrders || 0) > 0;
                        break;
                    case 'no_orders':
                        shouldInclude = (user.totalOrders || 0) === 0;
                        break;
                    case 'balance_above_50':
                        shouldInclude = (user.balance || 0) > 50;
                        break;
                    case 'balance_below_10':
                        shouldInclude = (user.balance || 0) < 10;
                        break;
                }
                
                if (shouldInclude) {
                    userIds.push(userId);
                }
            });
        } else if (receiverType === 'single') {
            const userId = document.getElementById('selectedUserId')?.value;
            if (userId) {
                userIds.push(userId);
            } else {
                showNotification('يرجى اختيار مستخدم', 'error');
                return;
            }
        }
        
        if (userIds.length === 0) {
            showNotification('لا يوجد مستلمين', 'warning');
            return;
        }
        
        // إرسال الإشعار لكل مستخدم
        const notificationPromises = userIds.map(async (userId) => {
            const notificationRef = database.ref('notifications/' + userId).push();
            
            // الحصول على معلومات المستخدم
            const userRef = database.ref('users/' + userId);
            const userSnapshot = await userRef.once('value');
            const user = userSnapshot.val();
            
            const notificationData = {
                id: notificationRef.key,
                title,
                message,
                type,
                read: false,
                important: isImportant,
                link: link || null,
                userId: userId,
                userEmail: user?.email || '',
                userName: user?.name || '',
                sentBy: adminUser.email,
                createdAt: new Date().toISOString(),
                sentAt: new Date().toISOString()
            };
            
            await notificationRef.set(notificationData);
            
            // إرسال إشعار منبثق إذا كان مهماً
            if (isImportant && user) {
                sendPopupNotification(userId, notificationData);
            }
            
            // إرسال بريد إلكتروني إذا طلب
            if (sendEmail && user?.email) {
                sendEmailNotification(user.email, notificationData);
            }
            
            return notificationData;
        });
        
        const results = await Promise.all(notificationPromises);
        
        showNotification(`تم إرسال الإشعار إلى ${userIds.length} مستخدم`, 'success');
        closeModal('sendNotificationModal');
        loadNotificationsData();
        
    } catch (error) {
        console.error('❌ خطأ في إرسال الإشعار:', error);
        showNotification('حدث خطأ أثناء إرسال الإشعار', 'error');
    }
}

function sendPopupNotification(userId, notification) {
    // تخزين الإشعار في قاعدة البيانات ليتم استرداده من قبل العميل
    const popupRef = database.ref('popupNotifications/' + userId).push();
    
    popupRef.set({
        ...notification,
        shown: false,
        createdAt: new Date().toISOString()
    });
    
    console.log(`📢 إشعار منبثق أرسل للمستخدم: ${userId}`);
}

function sendEmailNotification(email, notification) {
    // هنا يمكنك إضافة منطق إرسال البريد الإلكتروني
    console.log(`📧 إشعار بريد إلكتروني أرسل إلى: ${email}`);
    console.log('الموضوع:', notification.title);
    console.log('المحتوى:', notification.message);
}

function deleteNotification(userId, notificationId) {
    if (confirm('هل تريد حذف هذا الإشعار؟')) {
        database.ref(`notifications/${userId}/${notificationId}`).remove()
            .then(() => {
                showNotification('تم حذف الإشعار', 'success');
                loadNotificationsData();
            })
            .catch(error => {
                console.error('❌ خطأ في حذف الإشعار:', error);
                showNotification('حدث خطأ أثناء حذف الإشعار', 'error');
            });
    }
}

// ====== معاينة المنتج وتحديد الأسعار ======
// تحديث دالة updateProductPreview
// ====== دالة تحديث معاينة المنتج ======
function updateProductPreview() {
    const productData = {
        name: document.getElementById('productName')?.value || 'اسم المنتج',
        game: document.getElementById('productGame')?.value || 'لعبة',
        price: document.getElementById('productPrice')?.value || 0,
        description: document.getElementById('productDescription')?.value || 'وصف المنتج',
        diamondAmount: document.getElementById('productDiamonds')?.value || null,
        coinAmount: document.getElementById('productCoins')?.value || null,
        deliveryTime: document.getElementById('productDeliveryTime')?.value || 'فوري',
        stock: document.getElementById('productStock')?.value || 'غير محدود',
        isFeatured: document.getElementById('productFeatured')?.checked || false
    };
    
    // جمع مواقع العرض للمعاينة
    const locations = [];
    document.querySelectorAll('input[name="productLocation"]:checked').forEach(checkbox => {
        locations.push(checkbox.value);
    });
    
    // تحديث معاينة المنتج
    updateProductCardPreview(productData, locations);
    
    // تحديث معاينة مواقع العرض
    updateLocationsPreview(locations);
}

// ====== دالة تحديث بطاقة المنتج ======
function updateProductCardPreview(productData, locations) {
    const gameIcon = getGameIcon(productData.game);
    const gameColor = getGameColor(productData.game);
    
    let locationsHTML = '';
    if (locations && locations.length > 0) {
        locations.slice(0, 3).forEach(location => {
            let locationIcon = '';
            let locationText = '';
            
            switch(location) {
                case 'slider': locationIcon = 'fa-sliders-h'; locationText = 'سلايدر'; break;
                case 'featured': locationIcon = 'fa-star'; locationText = 'مميز'; break;
                case 'bestSelling': locationIcon = 'fa-fire'; locationText = 'مبيع'; break;
                case 'popular': locationIcon = 'fa-gamepad'; locationText = 'شائع'; break;
                case 'all': locationIcon = 'fa-boxes'; locationText = 'الكل'; break;
                default: locationIcon = 'fa-map-marker-alt'; locationText = location;
            }
            
            locationsHTML += `<span class="location-badge"><i class="fas ${locationIcon}"></i>${locationText}</span>`;
        });
        
        if (locations.length > 3) {
            locationsHTML += `<span class="location-badge-more">+${locations.length - 3}</span>`;
        }
    }
    
    const previewHTML = `
        <div class="product-preview-card">
            <div class="product-header">
                <div class="product-game" style="color: ${gameColor}">
                    <i class="fas ${gameIcon}"></i>
                    <span>${productData.game}</span>
                </div>
                <div class="product-locations">
                    ${locationsHTML}
                </div>
                ${productData.isFeatured ? '<span class="product-featured">مميز</span>' : ''}
            </div>
            <div class="product-body">
                <h3 class="product-name">${productData.name}</h3>
                <p class="product-description">${productData.description || 'لا يوجد وصف'}</p>
                <div class="product-details">
                    ${productData.diamondAmount ? `
                        <div class="detail-item">
                            <i class="fas fa-gem"></i>
                            <span>${productData.diamondAmount} ماسة</span>
                        </div>
                    ` : ''}
                    ${productData.coinAmount ? `
                        <div class="detail-item">
                            <i class="fas fa-coins"></i>
                            <span>${productData.coinAmount} عملة</span>
                        </div>
                    ` : ''}
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${productData.diamondAmount || productData.coinAmount ? 'تسليم ' : ''}${productData.deliveryTime}</span>
                    </div>
                </div>
            </div>
            <div class="product-footer">
                <div class="product-price">$${productData.price}</div>
                <div class="product-stock">
                    <i class="fas fa-box"></i>
                    <span>المخزون: ${productData.stock}</span>
                </div>
            </div>
        </div>
    `;
    
    const previewDiv = document.getElementById('productPreview');
    if (previewDiv) {
        previewDiv.innerHTML = previewHTML;
    }
}
// تحديث دالة updateProduct
async function updateProduct() {
    const productId = document.getElementById('editProductId').value;
    
    if (!productId) {
        showNotification('معرف المنتج غير موجود', 'error');
        return;
    }
    
    // جمع مواقع العرض المحددة
    const locations = [];
    document.querySelectorAll('input[name="productLocation"]:checked').forEach(checkbox => {
        locations.push(checkbox.value);
    });
    
    const productData = {
        name: document.getElementById('editProductName').value,
        game: document.getElementById('editProductGame').value,
        price: parseFloat(document.getElementById('editProductPrice').value) || 0,
        description: document.getElementById('editProductDescription').value,
        diamondAmount: document.getElementById('editProductDiamonds').value || null,
        coinAmount: document.getElementById('editProductCoins').value || null,
        deliveryTime: document.getElementById('editProductDeliveryTime').value,
        stock: document.getElementById('editProductStock').value,
        isFeatured: document.getElementById('editProductFeatured').checked,
        locations: locations,
        updatedAt: new Date().toISOString(),
        updatedBy: adminUser.email
    };
    
    try {
        const productRef = database.ref('products/' + productId);
        await productRef.update(productData);
        
        showNotification('تم تحديث المنتج بنجاح', 'success');
        loadProductsData();
        closeModal('editProductModal');
        
    } catch (error) {
        console.error('❌ خطأ في تحديث المنتج:', error);
        showNotification('حدث خطأ أثناء تحديث المنتج', 'error');
    }
}
// دالة جديدة لعرض مواقع العرض
function updateLocationsPreview(locations) {
    const locationsPreview = document.getElementById('locationsPreview');
    if (!locationsPreview) return;
    
    if (locations.length === 0) {
        locationsPreview.innerHTML = '<span class="no-locations">لم يتم تحديد مواقع العرض</span>';
        return;
    }
    
    let locationsHTML = '';
    
    locations.forEach(location => {
        let locationText = '';
        let locationIcon = '';
        let locationColor = '';
        
        switch (location) {
            case 'slider':
                locationText = 'العروض اليومية';
                locationIcon = 'fas fa-sliders-h';
                locationColor = '#FF6B35';
                break;
            case 'featured':
                locationText = 'العروض المميزة';
                locationIcon = 'fas fa-star';
                locationColor = '#FFD166';
                break;
            case 'bestSelling':
                locationText = 'الأكثر مبيعاً';
                locationIcon = 'fas fa-fire';
                locationColor = '#EF476F';
                break;
            case 'popular':
                locationText = 'الألعاب الشائعة';
                locationIcon = 'fas fa-gamepad';
                locationColor = '#118AB2';
                break;
            case 'all':
                locationText = 'جميع المنتجات';
                locationIcon = 'fas fa-boxes';
                locationColor = '#06D6A0';
                break;
            default:
                locationText = location;
                locationIcon = 'fas fa-map-marker-alt';
                locationColor = '#667eea';
        }
        
        locationsHTML += `
            <span class="location-tag" style="background: ${locationColor}20; border-color: ${locationColor}">
                <i class="${locationIcon}" style="color: ${locationColor}"></i>
                ${locationText}
            </span>
        `;
    });
    
    locationsPreview.innerHTML = locationsHTML;
}
function togglePricingOptions() {
    const pricingType = document.getElementById('productPricingType').value;
    const pricingOptions = document.getElementById('pricingOptions');
    
    if (pricingType === 'all') {
        pricingOptions.innerHTML = '';
        pricingOptions.style.display = 'none';
        return;
    }
    
    pricingOptions.style.display = 'block';
    
    if (pricingType === 'group') {
        pricingOptions.innerHTML = `
            <h4><i class="fas fa-users"></i> أسعار المجموعات</h4>
            <div class="group-pricing">
                <div class="form-group">
                    <label>المستخدمون الجدد (أول طلب)</label>
                    <input type="number" id="priceNewUsers" placeholder="السعر (اختياري)" min="0" step="0.01">
                </div>
                <div class="form-group">
                    <label>المستخدمون النشطون (أكثر من 5 طلبات)</label>
                    <input type="number" id="priceActiveUsers" placeholder="السعر (اختياري)" min="0" step="0.01">
                </div>
                <div class="form-group">
                    <label>المستخدمون المميزون (رصيد فوق 100$)</label>
                    <input type="number" id="pricePremiumUsers" placeholder="السعر (اختياري)" min="0" step="0.01">
                </div>
                <div class="form-group">
                    <label>المستخدمون المفعلون</label>
                    <input type="number" id="priceVerifiedUsers" placeholder="السعر (اختياري)" min="0" step="0.01">
                </div>
            </div>
        `;
    } else if (pricingType === 'individual') {
        pricingOptions.innerHTML = `
            <h4><i class="fas fa-user"></i> الأسعار الفردية</h4>
            <div class="individual-pricing">
                <div class="search-user-box">
                    <input type="text" id="searchUserForPrice" placeholder="ابحث عن مستخدم..." 
                           onkeyup="searchUsersForIndividualPricing()">
                    <div class="search-results" id="userPriceSearchResults"></div>
                </div>
                <div id="selectedUsersForPricing"></div>
            </div>
        `;
    }
}
// تحسين دالة البحث
async function searchUsers() {
    const query = document.getElementById('userSearch').value.toLowerCase();
    if (!query) {
        loadUsersData();
        return;
    }
    
    try {
        const snapshot = await database.ref('users').once('value');
        const users = [];
        
        snapshot.forEach(child => {
            const user = child.val();
            user.id = child.key;
            
            // البحث في جميع الحقول
            if (
                (user.name && user.name.toLowerCase().includes(query)) ||
                (user.email && user.email.toLowerCase().includes(query)) ||
                (user.phone && user.phone.includes(query)) ||
                (user.numericId && user.numericId.toString().includes(query))
            ) {
                users.push(user);
            }
        });
        
        displayUsers(users); // دالة لعرض النتائج
    } catch (error) {
        handleError(error, 'بحث المستخدمين');
    }
}
async function backupDatabase() {
    try {
        showNotification('جاري إنشاء نسخة احتياطية...', 'info');
        
        const backupData = {};
        const refs = ['users', 'orders', 'products', 'settings'];
        
        for (const ref of refs) {
            const snapshot = await database.ref(ref).once('value');
            backupData[ref] = snapshot.val();
        }
        
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', `backup-${new Date().getTime()}.json`);
        link.click();
        
        showNotification('تم إنشاء النسخة الاحتياطية', 'success');
    } catch (error) {
        handleError(error, 'النسخ الاحتياطي');
    }
}
async function searchUsersForIndividualPricing() {
    const query = document.getElementById('searchUserForPrice').value.toLowerCase();
    const resultsDiv = document.getElementById('userPriceSearchResults');
    
    if (!query) {
        resultsDiv.innerHTML = '';
        return;
    }
    
    try {
        const usersRef = database.ref('users');
        const snapshot = await usersRef.once('value');
        
        const filteredUsers = [];
        snapshot.forEach(child => {
            const user = child.val();
            user.id = child.key;
            
            if ((user.name && user.name.toLowerCase().includes(query)) ||
                (user.email && user.email.toLowerCase().includes(query)) ||
                (user.userNumber && user.userNumber.toString().includes(query))) {
                filteredUsers.push(user);
            }
        });
        
        resultsDiv.innerHTML = '';
        
        if (filteredUsers.length === 0) {
            resultsDiv.innerHTML = '<div class="search-result-item">لا توجد نتائج</div>';
            return;
        }
        
        filteredUsers.slice(0, 10).forEach(user => {
            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                    <div>
                        <strong>${user.name || 'مستخدم'}</strong>
                        <small>${user.email || ''}</small>
                    </div>
                    <div>
                        <span class="badge balance">$${user.balance || 0}</span>
                    </div>
                </div>
            `;
            item.onclick = () => addUserToPricing(user);
            resultsDiv.appendChild(item);
        });
        
    } catch (error) {
        console.error('❌ خطأ في البحث:', error);
    }
}

function addUserToPricing(user) {
    const container = document.getElementById('selectedUsersForPricing');
    const existingUser = container.querySelector(`[data-user-id="${user.id}"]`);
    
    if (existingUser) return;
    
    const userDiv = document.createElement('div');
    userDiv.className = 'selected-user-pricing';
    userDiv.dataset.userId = user.id;
    
    userDiv.innerHTML = `
        <div class="user-info">
            <strong>${user.name || 'مستخدم'}</strong>
            <small>${user.email || ''}</small>
        </div>
        <div class="user-price">
            <input type="number" placeholder="السعر الخاص" min="0" step="0.01" 
                   data-user-id="${user.id}" onchange="updateUserPrice('${user.id}', this.value)">
        </div>
        <div class="user-remove">
            <button type="button" class="btn btn-sm btn-danger" onclick="removeUserFromPricing('${user.id}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    container.appendChild(userDiv);
    document.getElementById('userPriceSearchResults').innerHTML = '';
    document.getElementById('searchUserForPrice').value = '';
}

function updateUserPrice(userId, price) {
    console.log(`تحديث سعر المستخدم ${userId} إلى ${price}`);
}

function removeUserFromPricing(userId) {
    const element = document.querySelector(`[data-user-id="${userId}"]`);
    if (element) {
        element.remove();
    }
}

// ====== تحديث دالة إضافة المنتج ======
// تحديث دالة addNewProductFromForm
function addNewProductFromForm() {
    // جمع مواقع العرض المحددة
    const locations = [];
    document.querySelectorAll('input[name="productLocation"]:checked').forEach(checkbox => {
        locations.push(checkbox.value);
    });
    
    const productData = {
        name: document.getElementById('productName').value,
        game: document.getElementById('productGame').value,
        price: parseFloat(document.getElementById('productPrice').value) || 0,
        description: document.getElementById('productDescription').value,
        diamondAmount: document.getElementById('productDiamonds').value || null,
        coinAmount: document.getElementById('productCoins').value || null,
        deliveryTime: document.getElementById('productDeliveryTime').value || 'فوري',
        stock: document.getElementById('productStock').value || 'غير محدود',
        isFeatured: document.getElementById('productFeatured').checked,
        locations: locations,
        createdAt: new Date().toISOString(),
        pricingType: document.getElementById('productPricingType').value
    };
    
    // معالجة الأسعار الخاصة
    if (productData.pricingType === 'group') {
        productData.groupPrices = {
            newUsers: document.getElementById('priceNewUsers').value || null,
            activeUsers: document.getElementById('priceActiveUsers').value || null,
            premiumUsers: document.getElementById('pricePremiumUsers').value || null,
            verifiedUsers: document.getElementById('priceVerifiedUsers').value || null
        };
    } else if (productData.pricingType === 'individual') {
        const individualPrices = {};
        const priceInputs = document.querySelectorAll('[data-user-id]');
        priceInputs.forEach(input => {
            const userId = input.dataset.userId;
            const price = input.value;
            if (price) {
                individualPrices[userId] = parseFloat(price);
            }
        });
        productData.individualPrices = individualPrices;
    }
    
    addNewProduct(productData);
}
// ====== تحديث تهيئة الأحداث ======
function initializeAdminEvents() {
    console.log('🎯 تهيئة أحداث لوحة التحكم...');
    
    // علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
    
    // أحداث النماذج
    document.getElementById('sendNotificationForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        sendNotification();
    });
    
    document.getElementById('addProductForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewProductFromForm();
    });
    
    // باقي الأحداث...
    
    console.log('✅ تم تهيئة جميع الأحداث');
}

// ====== تحديث دالة switchTab ======
function switchTab(tabId) {
    // تحديث علامات التبويب
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        }
    });
    
    // تحديث المحتوى
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        if (content.id === tabId) {
            content.classList.add('active');
        }
    });
    // إضافة مؤشرات تحميل
function showLoader(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = '<div class="loader">جاري التحميل...</div>';
    }
}

// تحسين عرض الأخطاء
function handleError(error, context) {
    console.error(`❌ خطأ في ${context}:`, error);
    showNotification(`حدث خطأ في ${context}: ${error.message}`, 'error');
    
    // إعادة المحاولة تلقائياً
    if (error.code === 'NETWORK_ERROR') {
        setTimeout(() => {
            showNotification('جاري إعادة المحاولة...', 'info');
            refreshAllData();
        }, 5000);
    }
}
    
    // تحميل بيانات التبويب إذا لزم الأمر
    switch (tabId) {
        case 'users':
            loadUsersData();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'deposits':
            loadDepositsData();
            break;
        case 'products':
            loadProductsData();
            break;
        case 'transactions':
            loadTransactionsData();
            break;
        case 'notifications':
            loadNotificationsData();
            break;
    }
}


// في دالة initializeAdminEvents في admin.js
// إضافة الأحداث الجديدة
window.copyToClipboard = copyToClipboard;
window.viewOrderDetailsAdmin = viewOrderDetailsAdmin;
window.sendMessageToUser = sendMessageToUser;

// ====== تعريف الدوال في النطاق العالمي ======
window.showSendNotificationModal = showSendNotificationModal;
window.toggleReceiverOptions = toggleReceiverOptions;
window.searchUsersForNotification = searchUsersForNotification;
window.selectUserForNotification = selectUserForNotification;
window.clearSelectedUser = clearSelectedUser;
window.sendNotification = sendNotification;
window.deleteNotification = deleteNotification;
window.updateProductPreview = updateProductPreview;
window.togglePricingOptions = togglePricingOptions;
window.searchUsersForIndividualPricing = searchUsersForIndividualPricing;
window.addUserToPricing = addUserToPricing;
window.updateUserPrice = updateUserPrice;
window.removeUserFromPricing = removeUserFromPricing;
window.addNewProductFromForm = addNewProductFromForm;
window.initializeProductsSection = initializeProductsSection;
window.loadProductsData = loadProductsData;
window.filterProductsByLocation = filterProductsByLocation;
window.filterProductsByGame = filterProductsByGame;
window.searchProducts = handleProductSearch;
window.showAddProductModal = showAddProductModal;
window.editProduct = editProduct;
window.updateProduct = updateProduct;
window.deleteProduct = deleteProduct;
window.addSampleProducts = addSampleProducts;
window.addNewProductFromForm = handleAddProduct;
// ====== تعريف الدوال في النطاق العالمي ======
window.showAddUserModal = showAddUserModal;
window.editUserBalance = editUserBalance;
window.viewUserDetails = viewUserDetails;
window.deleteUser = deleteUser;
window.viewOrderDetails = viewOrderDetails;
window.viewDepositDetails = viewDepositDetails;
window.showAddProductModal = showAddProductModal;
window.searchProducts = searchProducts;
window.loadProductsData = loadProductsData;

// ====== الرسالة النهائية ======
console.log('🚀 لوحة تحكم متجر الألعاب جاهزة للاستخدام!');
console.log('👤 الأدمن: ' + adminUser.displayName);
console.log('📧 البريد: ' + adminUser.email);
console.log('🆔 المعرف: ' + adminUser.uid);
console.log('📊 للإحصائيات: updateDashboardStats()');
console.log('🔄 للتحديث: refreshAllData()');
console.log('📤 للتصدير: exportToExcel()');

// بدء التشغيل التلقائي
setTimeout(() => {
    console.log('✅ النظام جاهز تماماً!');
    showNotification('مرحباً بك في لوحة التحكم', 'success');
}, 2000);


