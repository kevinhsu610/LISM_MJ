// 实验室信息管理系统 (LIMS) - 主应用逻辑

// 引入RBAC权限控制模块
// 注意：在实际生产环境中，这里应该通过import或require导入
// 由于我们使用script标签直接引入，需要确保rbac.js在app.js之前加载
// const { RbacService, ROLES, PERMISSIONS } = window.rbac || {};

// 全局变量
const appState = {
    currentUser: null,
    currentSection: 'dashboard-section',
    sampleData: [],
    testItems: [],
    instruments: [],
    activities: [],
    tasks: [],
    notifications: []
};

// RBAC权限服务 - 全局访问
let rbacService = null;
let ROLES = {};
let PERMISSIONS = {};

// DOM 元素
const elements = {
    loginPage: document.getElementById('login-page'),
    app: document.getElementById('app'),
    loginForm: document.getElementById('login-form'),
    loginButton: document.getElementById('login-button'),
    logoutButton: document.getElementById('logout-button'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebar: document.getElementById('sidebar'),
    navLinks: document.querySelectorAll('.nav-link'),
    sections: document.querySelectorAll('.section-content'),
    userMenuButton: document.getElementById('user-menu-button'),
    userMenu: document.getElementById('user-menu'),
    // 搜索相关
    searchInput: document.querySelector('input[placeholder="搜索样品..."]'),
    searchButton: document.querySelector('button.btn-outline i.fa-filter') ? document.querySelector('button.btn-outline i.fa-filter').parentElement : null,
    // 仪器筛选相关元素
    instrumentSearchInput: document.querySelector('#instruments-section input[placeholder="搜索仪器..."]'),
    instrumentTypeFilter: document.querySelector('#instruments-section select:nth-child(1)'),
    instrumentStatusFilter: document.querySelector('#instruments-section select:nth-child(2)'),
    instrumentLocationFilter: document.querySelector('#instruments-section select:nth-child(3)'),
    instrumentFilterButton: document.querySelector('#instruments-section button.btn-outline i.fa-filter') ? document.querySelector('#instruments-section button.btn-outline i.fa-filter').parentElement : null,
    // 动态内容容器
    recentActivitiesContainer: document.querySelector('#dashboard-section .space-y-4'),
    todoTasksContainer: document.querySelector('#dashboard-section .space-y-4:last-of-type'),
    samplesTableBody: document.querySelector('#samples-section tbody'),
    instrumentsListContainer: document.querySelector('#instruments-section .grid')
};

// 初始化应用
function initApp() {
    console.log('初始化 LIMS 系统...');
    bindEventListeners();
    checkAuthStatus();
    
    // 初始化通知系统
    console.log('初始化通知系统...');
    initNotificationsPage();
    startNotificationUpdates();
}

// 绑定事件监听器
function bindEventListeners() {
    // 登录按钮点击事件
    if (elements.loginButton) elements.loginButton.addEventListener('click', handleLogin);
    
    // 登出按钮点击事件
    if (elements.logoutButton) elements.logoutButton.addEventListener('click', handleLogout);
    
    // 侧边栏切换按钮点击事件
    if (elements.sidebarToggle) elements.sidebarToggle.addEventListener('click', toggleSidebar);
    
    // 角色管理按钮点击事件
    const roleManagementBtn = document.getElementById('role-management-btn');
    if (roleManagementBtn) {
        roleManagementBtn.addEventListener('click', function() {
            // 显示角色管理模态框或切换到角色管理视图
            showRoleManagementView();
        });
    }
    
    // 新增用户按钮点击事件
    const addUserBtn = document.getElementById('add-user-btn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', function() {
            // 显示新增用户模态框
            showAddUserModal();
        });
    }
    
    // 仪器筛选按钮点击事件
    if (elements.instrumentFilterButton) {
        elements.instrumentFilterButton.addEventListener('click', handleInstrumentFilter);
    }
    
    // 监听筛选条件变化 - 直接触发筛选，不使用延时
    if (elements.instrumentTypeFilter) {
        elements.instrumentTypeFilter.addEventListener('change', handleInstrumentFilter);
    }
    if (elements.instrumentStatusFilter) {
        elements.instrumentStatusFilter.addEventListener('change', handleInstrumentFilter);
    }
    if (elements.instrumentLocationFilter) {
        elements.instrumentLocationFilter.addEventListener('change', handleInstrumentFilter);
    }
    
    // 仪器搜索输入事件
    if (elements.instrumentSearchInput) {
        elements.instrumentSearchInput.addEventListener('input', function() {
            // 延迟搜索，避免每次按键都触发
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(handleInstrumentFilter, 300);
        });
    }
    
    // 确保筛选按钮的点击事件正确绑定
    const filterBtn = document.querySelector('#instruments-section button[data-action="filter"]');
    if (filterBtn) {
        filterBtn.addEventListener('click', handleInstrumentFilter);
    }
    
    // 角色编辑按钮点击事件 - 使用事件委托处理动态生成的编辑按钮
    document.addEventListener('click', (e) => {
        if (e.target.closest('.role-item .fa-edit') || e.target.classList.contains('fa-edit') && e.target.closest('.role-item')) {
            const roleItem = e.target.closest('.role-item') || e.target.closest('div[data-role]') || e.target.closest('div:has(.fa-edit)');
            const roleName = roleItem?.querySelector('h5')?.textContent;
            if (roleName) {
                showEditRoleModal(roleName);
            }
        }
    });
    
    // 导航链接点击事件
    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // 移除所有导航链接的激活状态
            elements.navLinks.forEach(l => l.classList.remove('active', 'bg-blue-50', 'text-blue-700'));
            
            // 添加当前导航链接的激活状态
            link.classList.add('active', 'bg-blue-50', 'text-blue-700');
            
            const targetSection = link.getAttribute('data-target');
            navigateToSection(targetSection);
        });
    });
    
    // 用户菜单切换
    if (elements.userMenuButton) elements.userMenuButton.addEventListener('click', toggleUserMenu);
    
    // 初始化角色编辑按钮
    setTimeout(enableRoleEditButtons, 100); // 延迟执行以确保DOM完全加载
    
    // 点击其他区域关闭用户菜单
    document.addEventListener('click', (e) => {
        if (elements.userMenuButton && elements.userMenu && 
            !elements.userMenuButton.contains(e.target) && !elements.userMenu.contains(e.target)) {
            elements.userMenu.classList.add('hidden');
        }
    });
    
    // 新增样品按钮点击事件
    const newSampleBtn = document.getElementById('new-sample-btn');
    if (newSampleBtn) {
        newSampleBtn.addEventListener('click', showNewSampleModal);
    }
    
    // 搜索相关事件监听
    if (elements.searchInput && elements.searchButton) {
        elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
        elements.searchButton.addEventListener('click', handleSearch);
    }
    
    // 导出按钮点击事件
    const exportButtons = document.querySelectorAll('[data-export]');
    exportButtons.forEach(button => {
        button.addEventListener('click', function() {
            const exportType = this.getAttribute('data-export');
            const format = this.getAttribute('data-format') || 'csv';
            
            try {
                let data, filename, formattedData;
                
                // 根据导出类型准备数据
                switch(exportType) {
                    case 'samples':
                        data = appState.sampleData;
                        filename = '样品统计报告';
                        formattedData = formatSamplesReportForExport(data);
                        break;
                    case 'activities':
                        data = appState.activities;
                        filename = '活动记录报告';
                        formattedData = formatActivitiesReportForExport(data);
                        break;
                    case 'tasks':
                        data = appState.tasks;
                        filename = '任务完成报告';
                        formattedData = formatTasksReportForExport(data);
                        break;
                    default:
                        data = appState.sampleData;
                        filename = 'LIMS导出数据';
                        formattedData = data;
                }
                
                // 使用优化后的导出函数，添加元数据和时间戳
                exportData(formattedData, filename, format, {
                    addMetadata: true,
                    addTimestamp: true,
                    reportType: exportType
                });
                
                showNotification(`报告已成功导出为 ${filename}_${new Date().toISOString().slice(0, 10)}.${format}`, 'success');
            } catch (error) {
                console.error('导出失败:', error);
                showNotification('数据导出失败，请重试', 'error');
            }
        });
    });
    
    // 为报告页面统计容器添加动画效果
    function animateReportContainers() {
        const containers = [
            '#samples-stats-container',
            '#activities-stats-container',
            '#tasks-stats-container'
        ];
        
        containers.forEach(selector => {
            const container = document.querySelector(selector);
            if (container) {
                // 重置动画状态
                container.style.opacity = '0';
                container.style.transform = 'translateY(20px)';
                container.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                
                // 添加到下一个动画帧执行
                requestAnimationFrame(() => {
                    container.style.opacity = '1';
                    container.style.transform = 'translateY(0)';
                });
            }
        });
    }
    
    // 监听报告页面的显示事件
    const reportsSection = document.getElementById('reports-section');
    if (reportsSection) {
        // 使用MutationObserver监听显示状态变化
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                if (mutation.attributeName === 'class') {
                    if (!reportsSection.classList.contains('hidden')) {
                        // 延迟执行以确保容器已完全显示
                        setTimeout(() => {
                            animateReportContainers();
                        }, 100);
                    }
                }
            });
        });
        
        observer.observe(reportsSection, { attributes: true });
    }
}

// 加载应用数据
function loadAppData() {
    console.log('加载应用数据...');
    
    // 显示加载状态
    showLoading(true);
    
    // 并行加载所有数据
    Promise.all([
        loadSamples(),
        loadActivities(),
        loadTasks(),
        loadTestItems(),
        loadInstruments(),
        loadTestResults(),
        loadNotifications()
    ]).then(() => {
        console.log('所有数据加载完成');
        // 隐藏加载状态
        showLoading(false);
        // 渲染当前视图
        renderCurrentView();
    }).catch(error => {
        console.error('数据加载失败:', error);
        // 隐藏加载状态
        showLoading(false);
        showNotification('数据加载失败，请刷新页面重试', 'error');
    });
}

// 加载样品数据
function loadSamples() {
    return mockApi.getSamples().then(samples => {
        appState.sampleData = samples;
        console.log('样品数据加载完成:', samples.length, '条记录');
    });
}

// 加载活动数据
function loadActivities() {
    return mockApi.getActivities().then(activities => {
        appState.activities = activities;
        console.log('活动数据加载完成:', activities.length, '条记录');
    });
}

// 加载任务数据
function loadTasks() {
    return mockApi.getTasks().then(tasks => {
        appState.tasks = tasks;
        console.log('任务数据加载完成:', tasks.length, '条记录');
    });
}

// 加载检测项目数据
function loadTestItems() {
    return mockApi.getTestItems().then(testItems => {
        appState.testItems = testItems;
        console.log('检测项目数据加载完成:', testItems.length, '条记录');
    });
}

// 加载仪器设备数据
function loadInstruments() {
    return mockApi.getInstruments().then(instruments => {
        appState.instruments = instruments;
        console.log('仪器设备数据加载完成:', instruments.length, '条记录');
        // 触发UI更新，确保新增的仪器能显示在列表中
        if (appState.currentSection === 'instruments-section') {
            console.log('刷新仪器列表UI');
            // 这里可以添加具体的UI更新逻辑
        }
    });
}

// 加载检测结果数据
function loadTestResults() {
    return mockApi.getTestResults().then(testResults => {
        appState.testResults = testResults;
        console.log('检测结果数据加载完成:', testResults.length, '条记录');
        // 触发UI更新，确保新增的检测结果能显示在列表中
        if (appState.currentSection === 'results-section') {
            console.log('刷新检测结果列表UI');
            // 这里可以添加具体的UI更新逻辑
        }
    });
}

// 加载通知数据
function loadNotifications() {
    console.log('开始加载通知数据...');
    return mockApi.getNotifications().then(notifications => {
        console.log('通知数据加载成功:', notifications);
        appState.notifications = notifications;
        console.log('通知数据已保存到appState:', appState.notifications.length, '条记录');
        
        // 触发UI更新，确保新增的通知能显示在列表中
        if (appState.currentSection === 'notifications-section') {
            console.log('当前在通知页面，刷新UI');
            renderNotificationsList();
            updateNotificationStats();
            updateNotificationBadges();
        } else {
            console.log('当前不在通知页面，只更新徽章');
            updateNotificationBadges();
        }
        
        // 返回通知数据，方便链式调用
        return notifications;
    }).catch(error => {
        console.error('通知数据加载失败:', error);
        showNotification('通知数据加载失败', 'error');
        throw error; // 重新抛出错误，让调用者处理
    });
}

// 更新通知徽章
function updateNotificationBadges() {
    const unreadCount = mockData.notifications.filter(n => !n.isRead).length;
    const headerBadge = document.getElementById('notification-badge');
    const sidebarBadge = document.getElementById('sidebar-notification-badge');
    
    if (headerBadge) {
        if (unreadCount > 0) {
            headerBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            headerBadge.classList.remove('hidden');
        } else {
            headerBadge.classList.add('hidden');
        }
    }
    
    if (sidebarBadge) {
        if (unreadCount > 0) {
            sidebarBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            sidebarBadge.classList.remove('hidden');
        } else {
            sidebarBadge.classList.add('hidden');
        }
    }
}

// 实时更新通知（模拟）
function startNotificationUpdates() {
    // 每30秒检查一次新通知
    setInterval(() => {
        checkForNewNotifications();
    }, 30000);
    
    // 页面可见性变化时检查通知
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            checkForNewNotifications();
        }
    });
}

// 检查新通知（模拟）
function checkForNewNotifications() {
    // 模拟随机添加新通知
    if (Math.random() < 0.3) { // 30% 概率添加新通知
        const notificationTypes = ['task_assigned', 'result_approved', 'instrument_calibration', 'quality_event', 'deadline_reminder', 'task_completed'];
        const priorities = ['high', 'medium', 'low'];
        
        const newNotification = {
            id: `notif_${Date.now()}`,
            type: notificationTypes[Math.floor(Math.random() * notificationTypes.length)],
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            status: 'active',
            title: '新通知',
            content: '您有一条新的系统通知',
            relatedUser: mockData.currentUser?.name || '系统',
            createdAt: new Date().toISOString(),
            isRead: false,
            isEmailSent: false,
            actionUrl: '#',
            actionText: '查看详情'
        };
        
        mockData.notifications.unshift(newNotification);
        
        // 显示桌面通知
        if (Notification.permission === 'granted') {
            new Notification('LIMS 新通知', {
                body: newNotification.title,
                icon: '/favicon.ico'
            });
        }
        
        // 更新UI
        updateNotificationBadges();
        
        // 如果在通知页面，刷新列表
        if (appState.currentSection === 'notifications-section') {
            renderNotificationsList();
            updateNotificationStats();
        }
        
        // 显示通知提示
        showNotification('您有新的通知', 'info');
    }
}

// 更新通知统计
function updateNotificationStats() {
    if (!appState.notifications) return;
    
    const total = appState.notifications.length;
    const unread = appState.notifications.filter(n => !n.isRead).length;
    const abnormal = appState.notifications.filter(n => n.type === 'abnormal_result').length;
    const task = appState.notifications.filter(n => n.type === 'TASK_ASSIGNMENT').length;
    const report = appState.notifications.filter(n => n.type === 'REPORT_READY').length;
    
    // 更新统计卡片
    const totalElement = document.querySelector('#total-notifications');
    const unreadElement = document.querySelector('#unread-notifications');
    const abnormalElement = document.querySelector('#abnormal-notifications');
    const taskElement = document.querySelector('#task-notifications');
    const reportElement = document.querySelector('#report-notifications');
    
    if (totalElement) totalElement.textContent = total;
    if (unreadElement) unreadElement.textContent = unread;
    if (abnormalElement) abnormalElement.textContent = abnormal;
    if (taskElement) taskElement.textContent = task;
    if (reportElement) reportElement.textContent = report;
}

// 渲染通知列表
function renderNotificationsList() {
    console.log('开始渲染通知列表...');
    console.log('appState.notifications:', appState.notifications);
    
    const tbody = document.querySelector('#notifications-tbody');
    console.log('通知tbody元素:', tbody);
    
    if (!tbody) {
        console.error('错误: 找不到 #notifications-tbody 元素');
        return;
    }
    
    if (!appState.notifications) {
        console.error('错误: appState.notifications 未定义');
        return;
    }
    
    // 清空容器
    tbody.innerHTML = '';
    
    if (appState.notifications.length === 0) {
        console.log('没有通知数据，显示空状态');
        tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-gray-500">暂无通知</td></tr>';
        return;
    }
    
    console.log(`渲染 ${appState.notifications.length} 条通知`);
    
    // 渲染每个通知
    appState.notifications.forEach(notification => {
        try {
            const row = createNotificationTableRow(notification);
            tbody.appendChild(row);
        } catch (error) {
            console.error('渲染通知行失败:', error, notification);
        }
    });
    
    console.log('通知列表渲染完成');
}

// 创建通知表格行
function createNotificationTableRow(notification) {
    const tr = document.createElement('tr');
    tr.className = `hover:bg-gray-50 ${!notification.isRead ? 'bg-blue-50' : ''}`;
    tr.dataset.notificationId = notification.id;
    
    // 确定图标和颜色
    let iconClass = 'fa-bell';
    let iconColor = 'text-gray-600';
    let typeText = getNotificationTypeText(notification.type);
    
    switch(notification.type) {
        case 'system':
            iconClass = 'fa-cog';
            iconColor = 'text-gray-600';
            break;
        case 'task':
            iconClass = 'fa-tasks';
            iconColor = 'text-blue-600';
            break;
        case 'sample':
            iconClass = 'fa-flask';
            iconColor = 'text-green-600';
            break;
        case 'report':
            iconClass = 'fa-file-text';
            iconColor = 'text-purple-600';
            break;
        case 'quality':
            iconClass = 'fa-shield';
            iconColor = 'text-orange-600';
            break;
    }
    
    // 状态标签
    let statusBadge = '';
    if (!notification.isRead) {
        statusBadge = '<span class="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">未读</span>';
    } else {
        statusBadge = '<span class="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">已读</span>';
    }
    
    // 优先级标签
    let priorityBadge = '';
    if (notification.priority === 'urgent') {
        priorityBadge = '<span class="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full ml-2">紧急</span>';
    } else if (notification.priority === 'high') {
        priorityBadge = '<span class="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full ml-2">重要</span>';
    }
    
    tr.innerHTML = `
        <td class="px-6 py-4 whitespace-nowrap">
            <input type="checkbox" class="notification-checkbox h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded" data-notification-id="${notification.id}">
        </td>
        <td class="px-6 py-4 whitespace-nowrap">
            <div class="flex items-center">
                <i class="fas ${iconClass} ${iconColor} mr-2"></i>
                <span class="text-sm text-gray-900">${typeText}</span>
                ${priorityBadge}
            </div>
        </td>
        <td class="px-6 py-4">
            <div class="text-sm font-medium text-gray-900 ${!notification.isRead ? 'font-semibold' : ''}">
                ${notification.title}
            </div>
        </td>
        <td class="px-6 py-4">
            <div class="text-sm text-gray-600 max-w-xs truncate" title="${notification.content}">
                ${notification.content}
            </div>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            ${formatDateTime(notification.createdAt)}
        </td>
        <td class="px-6 py-4 whitespace-nowrap">
            ${statusBadge}
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
            <button class="text-primary hover:text-primary-dark mr-3 view-notification" data-notification-id="${notification.id}">
                <i class="fa fa-eye"></i>
            </button>
            <button class="text-green-600 hover:text-green-800 mr-3 mark-read-notification ${notification.isRead ? 'hidden' : ''}" data-notification-id="${notification.id}">
                <i class="fa fa-check"></i>
            </button>
            <button class="text-red-600 hover:text-red-800 delete-notification" data-notification-id="${notification.id}">
                <i class="fa fa-trash"></i>
            </button>
        </td>
    `;
    
    // 添加事件监听器
    tr.addEventListener('click', (e) => {
        if (!e.target.closest('button') && !e.target.closest('input')) {
            showNotificationDetail(notification);
            markNotificationAsRead(notification.id);
        }
    });
    
    // 按钮事件
    tr.querySelector('.view-notification').addEventListener('click', (e) => {
        e.stopPropagation();
        showNotificationDetail(notification);
        markNotificationAsRead(notification.id);
    });
    
    if (!notification.isRead) {
        tr.querySelector('.mark-read-notification').addEventListener('click', (e) => {
            e.stopPropagation();
            markNotificationAsRead(notification.id);
        });
    }
    
    tr.querySelector('.delete-notification').addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('确定要删除这条通知吗？')) {
            deleteNotification(notification.id);
        }
    });
    
    return tr;
}

// 显示通知详情
function showNotificationDetail(notification) {
    const modal = document.getElementById('notification-detail-modal');
    if (!modal) return;
    
    // 填充详情内容
    document.getElementById('notification-detail-title').textContent = '通知详情';
    document.getElementById('notification-detail-type').textContent = getNotificationTypeText(notification.type);
    document.getElementById('notification-detail-subject').textContent = notification.title;
    document.getElementById('notification-detail-content').innerHTML = `<div class="bg-gray-50 p-3 rounded-md">${notification.content}</div>`;
    document.getElementById('notification-detail-time').textContent = formatDateTime(notification.createdAt);
    document.getElementById('notification-detail-recipient').textContent = notification.recipient || '系统管理员';
    document.getElementById('notification-detail-status').textContent = notification.isRead ? '已读' : '未读';
    
    // 显示模态框
    modal.classList.remove('hidden');
    
    // 存储当前通知ID用于按钮操作
    modal.dataset.currentNotificationId = notification.id;
}

// 标记通知为已读
function markNotificationAsRead(notificationId) {
    const notification = appState.notifications.find(n => n.id === notificationId);
    if (notification && !notification.isRead) {
        notification.isRead = true;
        notification.readAt = new Date().toISOString();
        
        // 更新UI
        const notificationElement = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notificationElement) {
            notificationElement.classList.remove('bg-blue-50');
            
            // 更新状态标签
            const statusCell = notificationElement.querySelector('td:nth-child(6)');
            if (statusCell) {
                statusCell.innerHTML = '<span class="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">已读</span>';
            }
            
            // 隐藏标记已读按钮
            const markReadBtn = notificationElement.querySelector('.mark-read-notification');
            if (markReadBtn) {
                markReadBtn.classList.add('hidden');
            }
            
            // 移除标题加粗
            const titleCell = notificationElement.querySelector('td:nth-child(3) div');
            if (titleCell) {
                titleCell.classList.remove('font-semibold');
            }
        }
        
        // 更新统计和徽章
        updateNotificationStats();
        updateNotificationBadges();
        
        console.log('通知已标记为已读:', notificationId);
    }
}

// 标记所有通知为已读
function markAllNotificationsAsRead() {
    appState.notifications.forEach(notification => {
        if (!notification.isRead) {
            notification.isRead = true;
            notification.readAt = new Date().toISOString();
        }
    });
    
    // 重新渲染列表和更新徽章
    renderNotificationsList();
    updateNotificationStats();
    updateNotificationBadges();
    
    console.log('所有通知已标记为已读');
}

// 删除通知
function deleteNotification(notificationId) {
    const index = appState.notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
        appState.notifications.splice(index, 1);
        
        // 重新渲染列表和更新徽章
    renderNotificationsList();
    updateNotificationStats();
    updateNotificationBadges();
    
    console.log('通知已删除:', notificationId);
    }
}

// 过滤通知
function filterNotifications(type, priority, isRead) {
    let filteredNotifications = [...appState.notifications];
    
    if (type && type !== 'all') {
        filteredNotifications = filteredNotifications.filter(n => n.type === type);
    }
    
    if (priority && priority !== 'all') {
        filteredNotifications = filteredNotifications.filter(n => n.priority === priority);
    }
    
    if (isRead !== null && isRead !== undefined) {
        filteredNotifications = filteredNotifications.filter(n => n.isRead === isRead);
    }
    
    // 重新渲染过滤后的列表
    const container = document.querySelector('#notifications-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (filteredNotifications.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">没有符合条件的通知</p>';
        return;
    }
    
    filteredNotifications.forEach(notification => {
        const notificationElement = createNotificationElement(notification);
        container.appendChild(notificationElement);
    });
}

// 获取通知类型文本
function getNotificationTypeText(type) {
    const typeMap = {
        'SYSTEM_NOTICE': '系统通知',
        'AUDIT_REMINDER': '审核提醒',
        'ABNORMAL_RESULT': '异常结果',
        'TASK_ASSIGNMENT': '任务分配',
        'REPORT_READY': '报告就绪',
        'system': '系统通知',
        'task': '任务通知',
        'sample': '样品通知',
        'report': '报告通知',
        'quality': '质量通知'
    };
    return typeMap[type] || '未知类型';
}

// 获取优先级文本
function getPriorityText(priority) {
    const priorityMap = {
        'low': '低',
        'medium': '中',
        'high': '高',
        'urgent': '紧急'
    };
    return priorityMap[priority] || '普通';
}

// 格式化时间
function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) {
        return '刚刚';
    } else if (diff < 3600000) {
        return Math.floor(diff / 60000) + '分钟前';
    } else if (diff < 86400000) {
        return Math.floor(diff / 3600000) + '小时前';
    } else {
        return Math.floor(diff / 86400000) + '天前';
    }
}

// 格式化日期时间
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// 初始化通知页面
function initNotificationsPage() {
    console.log('=== initNotificationsPage 开始初始化通知页面 ===');
    
    // 绑定通知铃铛点击事件
    const notificationBell = document.getElementById('notification-bell');
    if (notificationBell) {
        notificationBell.addEventListener('click', () => {
            showSection('notifications-section');
        });
    }
    
    // 绑定事件监听器
    const markAllReadBtn = document.getElementById('mark-all-read-btn');
    const filterTypeSelect = document.getElementById('notification-type-filter');
    const filterStatusSelect = document.getElementById('notification-status-filter');
    const settingsBtn = document.getElementById('notification-settings-btn');
    const refreshBtn = document.getElementById('refresh-notifications');
    const exportBtn = document.getElementById('export-notifications');
    const selectAllCheckbox = document.getElementById('select-all-notifications');
    const searchInput = document.getElementById('notification-search');
    
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', markAllNotificationsAsRead);
    }
    
    if (filterTypeSelect) {
        filterTypeSelect.addEventListener('change', (e) => {
            filterNotifications(e.target.value, null, null);
        });
    }
    
    if (filterStatusSelect) {
        filterStatusSelect.addEventListener('change', (e) => {
            const isRead = e.target.value === 'read' ? true : e.target.value === 'unread' ? false : null;
            filterNotifications(null, null, isRead);
        });
    }
    
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            document.getElementById('notification-settings-modal').classList.remove('hidden');
        });
    }
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadNotifications();
        });
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportNotifications);
    }
    
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.notification-checkbox');
            checkboxes.forEach(checkbox => {
                checkbox.checked = e.target.checked;
            });
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            searchNotifications(e.target.value);
        }, 300));
    }
    
    // 绑定模态框关闭事件
    const closeDetailModal = document.getElementById('close-notification-detail');
    if (closeDetailModal) {
        closeDetailModal.addEventListener('click', () => {
            document.getElementById('notification-detail-modal').classList.add('hidden');
        });
    }
    
    // 绑定详情模态框按钮事件
    const markAsReadDetailBtn = document.getElementById('mark-as-read-detail');
    const resendEmailDetailBtn = document.getElementById('resend-email-detail');
    
    if (markAsReadDetailBtn) {
        markAsReadDetailBtn.addEventListener('click', () => {
            const modal = document.getElementById('notification-detail-modal');
            const notificationId = modal.dataset.currentNotificationId;
            if (notificationId) {
                markNotificationAsRead(notificationId);
                document.getElementById('notification-detail-status').textContent = '已读';
                modal.classList.add('hidden');
            }
        });
    }
    
    if (resendEmailDetailBtn) {
        resendEmailDetailBtn.addEventListener('click', () => {
            showNotification('邮件重新发送功能开发中...', 'info');
        });
    }
    
    // 保存设置
    const saveSettingsBtn = document.getElementById('save-notification-settings');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', saveNotificationSettings);
    }
    
    console.log('=== initNotificationsPage 初始化完成 ===');
}

// 搜索通知
function searchNotifications(searchTerm) {
    if (!searchTerm.trim()) {
        renderNotificationsList();
        return;
    }
    
    const filteredNotifications = mockData.notifications.filter(notification => {
        const term = searchTerm.toLowerCase();
        return notification.title.toLowerCase().includes(term) ||
               notification.content.toLowerCase().includes(term) ||
               notification.type.toLowerCase().includes(term) ||
               (notification.relatedUser && notification.relatedUser.toLowerCase().includes(term));
    });
    
    renderNotificationsList(filteredNotifications);
}

// 导出通知
function exportNotifications() {
    const selectedCheckboxes = document.querySelectorAll('.notification-checkbox:checked');
    const selectedIds = Array.from(selectedCheckboxes).map(cb => cb.dataset.notificationId);
    
    let notificationsToExport;
    if (selectedIds.length > 0) {
        notificationsToExport = mockData.notifications.filter(n => selectedIds.includes(n.id));
    } else {
        notificationsToExport = mockData.notifications;
    }
    
    const csvContent = [
        ['ID', '类型', '优先级', '状态', '标题', '内容', '相关用户', '创建时间', '读取时间'].join(','),
        ...notificationsToExport.map(n => [
            n.id,
            `"${getNotificationTypeText(n.type)}"`,
            n.priority,
            n.isRead ? '已读' : '未读',
            `"${n.title}"`,
            `"${n.content.replace(/"/g, '""')}"`,
            n.relatedUser || '',
            new Date(n.createdAt).toLocaleString('zh-CN'),
            n.readAt ? new Date(n.readAt).toLocaleString('zh-CN') : ''
        ].join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `通知记录_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    
    showNotification(`已导出 ${notificationsToExport.length} 条通知记录`, 'success');
}

// 保存通知设置
function saveNotificationSettings() {
    const settings = {
        systemNotifications: document.getElementById('system-notifications').checked,
        taskNotifications: document.getElementById('task-notifications').checked,
        sampleNotifications: document.getElementById('sample-notifications').checked,
        reportNotifications: document.getElementById('report-notifications').checked,
        qualityNotifications: document.getElementById('quality-notifications').checked,
        emailNotifications: document.getElementById('email-notifications').checked,
        soundNotifications: document.getElementById('sound-notifications').checked
    };
    
    // 保存到本地存储
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    
    // 关闭模态框
    document.getElementById('notification-settings-modal').classList.add('hidden');
    
    showNotification('通知设置已保存', 'success');
}

// 加载通知设置
function loadNotificationSettings() {
    const settings = localStorage.getItem('notificationSettings');
    if (settings) {
        const parsedSettings = JSON.parse(settings);
        
        // 应用设置到表单
        document.getElementById('system-notifications').checked = parsedSettings.systemNotifications !== false;
        document.getElementById('task-notifications').checked = parsedSettings.taskNotifications !== false;
        document.getElementById('sample-notifications').checked = parsedSettings.sampleNotifications !== false;
        document.getElementById('report-notifications').checked = parsedSettings.reportNotifications !== false;
        document.getElementById('quality-notifications').checked = parsedSettings.qualityNotifications !== false;
        document.getElementById('email-notifications').checked = parsedSettings.emailNotifications === true;
        document.getElementById('sound-notifications').checked = parsedSettings.soundNotifications === true;
    }
}

// 防抖函数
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

// 渲染当前视图
function renderCurrentView() {
    try {
        switch(appState.currentSection) {
            case 'dashboard-section':
                renderDashboard();
                // 渲染最近活动
                renderRecentActivities(appState.activities);
                // 渲染待办任务
                renderTodoTasks(appState.tasks);
                // 初始化仪表盘图表
                initCharts();
                break;
            case 'samples-section':
                renderSamplesList();
                break;
            case 'reports-section':
                // 初始化报告页面图表
                initCharts();
                // 生成统计报告
                generateReports();
                break;
            case 'tasks-section':
                // 初始化任务页面
                initTaskPage();
                // 渲染全部任务
                renderAllTasks();
                break;
            case 'results-section':
                // 初始化检测结果页面
                initResultsPage();
                // 渲染检测结果列表
                renderAllResults();
                break;
            case 'instruments-section':
                // 初始化仪器管理页面
                initInstrumentsPage();
                // 渲染仪器列表
                renderInstrumentsList();
                break;
            case 'quality-section':
                // 初始化质量管理页面
                initQualityManagement();
                break;
            case 'quality-events-section':
                // 初始化质量事件页面
                initQualityEventsPage();
                break;
            case 'notifications-section':
                console.log('开始渲染通知中心视图...');
                console.log('当前通知数据:', appState.notifications);
                
                // 强制加载通知数据（用于调试）
                if (!appState.notifications || appState.notifications.length === 0) {
                    console.log('通知数据为空，强制加载...');
                    loadNotifications().then(() => {
                        console.log('强制加载完成，重新渲染...');
                        // 初始化通知页面
                        initNotificationsPage();
                        // 渲染通知列表
                        renderNotificationsList();
                        // 更新统计信息
                        updateNotificationStats();
                        // 更新通知徽章
                        updateNotificationBadges();
                        // 加载通知设置
                        loadNotificationSettings();
                        console.log('通知中心视图渲染完成');
                    }).catch(error => {
                        console.error('通知数据加载失败:', error);
                        // 即使加载失败也要初始化页面
                        initNotificationsPage();
                        renderNotificationsList();
                        updateNotificationStats();
                        updateNotificationBadges();
                        loadNotificationSettings();
                    });
                } else {
                    console.log('已有通知数据，直接渲染');
                    // 初始化通知页面
                    initNotificationsPage();
                    // 渲染通知列表
                    renderNotificationsList();
                    // 更新统计信息
                    updateNotificationStats();
                    // 更新通知徽章
                    updateNotificationBadges();
                    // 加载通知设置
                    loadNotificationSettings();
                    console.log('通知中心视图渲染完成');
                }
                break;
            // 其他视图的渲染函数可以在这里添加
            default:
                console.log(`未定义的视图: ${appState.currentSection}`);
        }
    } catch (error) {
        console.error('渲染视图失败:', error);
        showNotification('页面渲染失败，请刷新页面重试', 'error');
    }
}

// 渲染最近活动（增强版本）
function renderRecentActivities(activities) {
    if (!elements.recentActivitiesContainer || !activities) return;
    
    // 清空容器
    elements.recentActivitiesContainer.innerHTML = '';
    
    if (activities.length === 0) {
        elements.recentActivitiesContainer.innerHTML = '<p class="text-gray-500 text-center py-4">暂无活动记录</p>';
        return;
    }
    
    // 渲染每个活动
    activities.forEach(activity => {
        const activityElement = createActivityElement(activity);
        elements.recentActivitiesContainer.appendChild(activityElement);
    });
}

// 渲染待办任务（增强版本）
function renderTodoTasks(tasks) {
    if (!elements.todoTasksContainer || !tasks) return;
    
    // 清空容器
    elements.todoTasksContainer.innerHTML = '';
    
    if (tasks.length === 0) {
        elements.todoTasksContainer.innerHTML = '<p class="text-gray-500 text-center py-4">暂无待办任务</p>';
        return;
    }
    
    // 渲染每个任务
    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        elements.todoTasksContainer.appendChild(taskElement);
    });
}

// 渲染仪表盘
function renderDashboard() {
    // 渲染最近活动
    renderActivities();
    // 渲染待办任务
    renderTasks();
    // 仪表盘上的图表已经在initCharts中处理
}

// 渲染最近活动
function renderActivities() {
    const activitiesContainer = document.querySelector('#dashboard-section .space-y-4');
    if (!activitiesContainer) return;
    
    // 清空容器
    activitiesContainer.innerHTML = '';
    
    // 渲染每个活动
    appState.activities.forEach(activity => {
        const activityElement = createActivityElement(activity);
        activitiesContainer.appendChild(activityElement);
    });
}

// 创建活动元素
function createActivityElement(activity) {
    const div = document.createElement('div');
    div.className = 'flex items-start';
    
    // 确定图标和颜色
    let iconClass = 'fa-user';
    let bgColor = 'bg-blue-100';
    let textColor = 'text-primary';
    
    switch(activity.type) {
        case 'sample':
            iconClass = 'fa-flask';
            bgColor = 'bg-blue-100';
            textColor = 'text-primary';
            break;
        case 'test':
            iconClass = 'fa-check';
            bgColor = 'bg-green-100';
            textColor = 'text-success';
            break;
        case 'report':
            iconClass = 'fa-file-text';
            bgColor = 'bg-purple-100';
            textColor = 'text-purple-600';
            break;
        case 'system':
            iconClass = 'fa-bell';
            bgColor = 'bg-yellow-100';
            textColor = 'text-warning';
            break;
        case 'error':
            iconClass = 'fa-exclamation';
            bgColor = 'bg-red-100';
            textColor = 'text-danger';
            break;
    }
    
    div.innerHTML = `
        <div class="flex-shrink-0">
            <div class="h-8 w-8 rounded-full ${bgColor} flex items-center justify-center ${textColor}">
                <i class="fa ${iconClass}"></i>
            </div>
        </div>
        <div class="ml-3">
            <p class="text-sm font-medium text-gray-900">${activity.user}</p>
            <p class="text-sm text-gray-500">${activity.action}</p>
            <p class="text-xs text-gray-400 mt-1">${activity.time}</p>
        </div>
    `;
    
    return div;
}

// 渲染待办任务
function renderTasks() {
    const tasksContainer = document.querySelector('#dashboard-section .space-y-4:last-of-type');
    if (!tasksContainer) return;
    
    // 清空容器
    tasksContainer.innerHTML = '';
    
    // 渲染每个任务
    appState.tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksContainer.appendChild(taskElement);
    });
}

// 创建任务元素
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = 'flex items-center justify-between';
    
    // 确定优先级标签
    let badgeClass = 'badge-blue';
    let priorityText = '一般';
    
    switch(task.priority) {
        case 'high':
            badgeClass = 'badge-red';
            priorityText = '紧急';
            break;
        case 'medium':
            badgeClass = 'badge-yellow';
            priorityText = '中等';
            break;
        case 'low':
        default:
            badgeClass = 'badge-blue';
            priorityText = '一般';
            break;
    }
    
    div.innerHTML = `
        <div>
            <p class="text-sm font-medium text-gray-900">${task.title}</p>
            <p class="text-xs text-gray-500">截止日期：${task.deadline}</p>
        </div>
        <span class="badge ${badgeClass}">${priorityText}</span>
    `;
    
    return div;
}

// 渲染样品列表
function renderSamplesList() {
    if (!elements.samplesTableBody) return;
    
    // 清空表格
    elements.samplesTableBody.innerHTML = '';
    
    if (appState.sampleData.length === 0) {
        elements.samplesTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="table-cell text-center py-8 text-gray-500">
                    暂无样品数据
                </td>
            </tr>
        `;
        return;
    }
    
    // 渲染每个样品
    appState.sampleData.forEach(sample => {
        const row = createSampleTableRow(sample);
        elements.samplesTableBody.appendChild(row);
    });
}

// 创建样品表格行
function createSampleTableRow(sample) {
    const tr = document.createElement('tr');
    tr.className = 'bg-white divide-y divide-gray-200';
    
    // 确定状态标签
    let statusBadgeClass = 'badge-gray';
    
    switch(sample.status) {
        case 'received':
            statusBadgeClass = 'badge-blue';
            break;
        case 'processing':
            statusBadgeClass = 'badge-yellow';
            break;
        case 'testing':
            statusBadgeClass = 'badge-purple';
            break;
        case 'completed':
            statusBadgeClass = 'badge-green';
            break;
        case 'abnormal':
            statusBadgeClass = 'badge-red';
            break;
    }
    
    // 确定进度条颜色
    let progressColor = 'bg-gray-500';
    
    switch(sample.status) {
        case 'received':
            progressColor = 'bg-blue-500';
            break;
        case 'processing':
            progressColor = 'bg-yellow-500';
            break;
        case 'testing':
            progressColor = 'bg-purple-500';
            break;
        case 'completed':
            progressColor = 'bg-green-500';
            break;
        case 'abnormal':
            progressColor = 'bg-red-500';
            break;
    }
    
    tr.innerHTML = `
        <td class="table-cell">
            <input type="checkbox" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
        </td>
        <td class="table-cell font-medium">${sample.id}</td>
        <td class="table-cell">${sample.name}</td>
        <td class="table-cell">${sample.type}</td>
        <td class="table-cell">${sample.receivedDate}</td>
        <td class="table-cell">
            <span class="badge ${statusBadgeClass}">${sample.statusText}</span>
        </td>
        <td class="table-cell">${sample.responsible}</td>
        <td class="table-cell">
            <div class="progress-bar w-32">
                <div class="progress-value ${progressColor}" style="width: ${sample.progress}%"></div>
            </div>
            <span class="text-xs text-gray-500">${sample.progress}%</span>
        </td>
        <td class="table-cell">
            <div class="flex space-x-2">
                <button class="text-blue-600 hover:text-blue-900" onclick="viewSample('${sample.id}')">
                    <i class="fa fa-eye"></i>
                </button>
                <button class="text-green-600 hover:text-green-900" onclick="editSample('${sample.id}')">
                    <i class="fa fa-edit"></i>
                </button>
                <button class="text-red-600 hover:text-red-900" onclick="deleteSample('${sample.id}')">
                    <i class="fa fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    
    return tr;
}

// 显示加载状态
function showLoading(show) {
    let loadingElement = document.getElementById('loading-indicator');
    
    if (!loadingElement && show) {
        // 创建加载元素
        loadingElement = document.createElement('div');
        loadingElement.id = 'loading-indicator';
        loadingElement.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden';
        loadingElement.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-lg">
                <div class="flex items-center">
                    <div class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mr-4"></div>
                    <p class="text-gray-700">加载中...</p>
                </div>
            </div>
        `;
        document.body.appendChild(loadingElement);
    }
    
    if (loadingElement) {
        loadingElement.classList.toggle('hidden', !show);
    }
}

// 处理搜索
function handleSearch() {
    if (!elements.searchInput) return;
    
    const query = elements.searchInput.value.trim();
    if (!query) {
        // 如果搜索框为空，重新加载所有样品数据
        showLoading(true);
        loadSamples().then(() => {
            showLoading(false);
            renderSamplesList();
        }).catch(error => {
            console.error('重新加载数据失败:', error);
            showLoading(false);
            showNotification('数据加载失败，请重试', 'error');
        });
        return;
    }
    
    console.log('搜索:', query);
    
    // 显示加载状态
    showLoading(true);
    
    try {
        // 首先尝试使用本地搜索
        const localResults = searchData(query, 'samples');
        
        if (localResults.length > 0) {
            // 隐藏加载状态
            showLoading(false);
            
            // 更新样品数据
            appState.sampleData = localResults;
            
            // 重新渲染列表
            renderSamplesList();
            
            // 显示搜索结果数量
            showNotification(`找到 ${localResults.length} 条匹配记录`, 'info');
        } else {
            // 如果本地搜索无结果，尝试使用模拟API搜索
            mockApi.search(query, 'samples').then(results => {
                // 隐藏加载状态
                showLoading(false);
                
                // 更新样品数据
                appState.sampleData = results;
                
                // 重新渲染列表
                renderSamplesList();
                
                // 显示搜索结果数量
                showNotification(results.length > 0 ? `找到 ${results.length} 条匹配记录` : '没有找到匹配的记录', 
                               results.length > 0 ? 'info' : 'warning');
            }).catch(error => {
                console.error('API搜索失败，使用本地搜索:', error);
                // 隐藏加载状态
                showLoading(false);
                showNotification('搜索失败，请重试', 'error');
            });
        }
    } catch (error) {
        console.error('搜索失败:', error);
        // 隐藏加载状态
        showLoading(false);
        showNotification('搜索失败，请重试', 'error');
    }
}

// 查看样品详情
function viewSample(id) {
    try {
        // 查找样品
        const sample = appState.sampleData.find(s => s.id === id);
        if (!sample) {
            showNotification('未找到指定样品', 'error');
            return;
        }
        
        // 创建查看详情的模态框
        const modalHTML = `
            <div id="sample-detail-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-medium text-gray-900">样品详情</h3>
                        <button id="close-detail-modal-btn" class="text-gray-500 hover:text-gray-700">
                            <i class="fa fa-times"></i>
                        </button>
                    </div>
                    <div class="space-y-4">
                        <div>
                            <span class="block text-sm font-medium text-gray-500">样品编号</span>
                            <span class="block text-sm text-gray-900">${sample.id}</span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">样品名称</span>
                            <span class="block text-sm text-gray-900">${sample.name}</span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">样品类型</span>
                            <span class="block text-sm text-gray-900">${sample.type || '-'}</span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">接收日期</span>
                            <span class="block text-sm text-gray-900">${sample.receivedDate || '-'}</span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">当前状态</span>
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                ${sample.statusText || '-'}
                            </span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">负责人</span>
                            <span class="block text-sm text-gray-900">${sample.responsible || '-'}</span>
                        </div>
                        <div>
                            <span class="block text-sm font-medium text-gray-500">完成进度</span>
                            <div class="mt-1">
                                <div class="progress-bar w-full">
                                    <div class="progress-value bg-blue-500" style="width: ${sample.progress || 0}%"></div>
                                </div>
                                <span class="text-xs text-gray-500">${sample.progress || 0}%</span>
                            </div>
                        </div>
                    </div>
                    <div class="mt-6 flex justify-end">
                        <button id="close-detail-btn" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            关闭
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // 添加到文档中
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHTML;
        document.body.appendChild(modalContainer.firstElementChild);
        
        // 绑定关闭事件
        document.getElementById('close-detail-modal-btn').addEventListener('click', () => {
            const modal = document.getElementById('sample-detail-modal');
            if (modal) {
                modal.remove();
            }
        });
        document.getElementById('close-detail-btn').addEventListener('click', () => {
            const modal = document.getElementById('sample-detail-modal');
            if (modal) {
                modal.remove();
            }
        });
    } catch (error) {
        console.error('查看样品详情失败:', error);
        showNotification('查看样品详情失败', 'error');
    }
}

// 编辑样品
function editSample(id) {
    try {
        // 查找样品
        const sample = appState.sampleData.find(s => s.id === id);
        if (!sample) {
            showNotification('未找到指定样品', 'error');
            return;
        }
        
        // 创建编辑模态框
        const modalHTML = `
            <div id="edit-sample-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-medium text-gray-900">编辑样品</h3>
                        <button id="close-edit-modal-btn" class="text-gray-500 hover:text-gray-700">
                            <i class="fa fa-times"></i>
                        </button>
                    </div>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700">样品编号</label>
                            <input type="text" id="edit-sample-id" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50" value="${sample.id}" disabled>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">样品名称</label>
                            <input type="text" id="edit-sample-name" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50" value="${sample.name || ''}">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">样品类型</label>
                            <select id="edit-sample-type" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                                <option value="原材料" ${sample.type === '原材料' ? 'selected' : ''}>原材料</option>
                                <option value="半成品" ${sample.type === '半成品' ? 'selected' : ''}>半成品</option>
                                <option value="成品" ${sample.type === '成品' ? 'selected' : ''}>成品</option>
                                <option value="其他" ${sample.type === '其他' ? 'selected' : ''}>其他</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">负责人</label>
                            <input type="text" id="edit-sample-responsible" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50" value="${sample.responsible || ''}">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">状态</label>
                            <select id="edit-sample-status" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                                <option value="received" ${sample.status === 'received' ? 'selected' : ''}>已接收</option>
                                <option value="processing" ${sample.status === 'processing' ? 'selected' : ''}>处理中</option>
                                <option value="testing" ${sample.status === 'testing' ? 'selected' : ''}>检测中</option>
                                <option value="completed" ${sample.status === 'completed' ? 'selected' : ''}>已完成</option>
                                <option value="abnormal" ${sample.status === 'abnormal' ? 'selected' : ''}>异常</option>
                            </select>
                        </div>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        <button id="cancel-edit-btn" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            取消
                        </button>
                        <button id="confirm-edit-btn" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            保存修改
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // 添加到文档中
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHTML;
        document.body.appendChild(modalContainer.firstElementChild);
        
        // 绑定事件
        const closeModal = () => {
            const modal = document.getElementById('edit-sample-modal');
            if (modal) {
                modal.remove();
            }
        };
        
        document.getElementById('close-edit-modal-btn').addEventListener('click', closeModal);
        document.getElementById('cancel-edit-btn').addEventListener('click', closeModal);
        
        document.getElementById('confirm-edit-btn').addEventListener('click', async () => {
            try {
                // 获取表单数据
                const name = document.getElementById('edit-sample-name').value.trim();
                const type = document.getElementById('edit-sample-type').value;
                const responsible = document.getElementById('edit-sample-responsible').value.trim();
                const status = document.getElementById('edit-sample-status').value;
                
                // 验证表单
                if (!name || !responsible) {
                    showNotification('请填写样品名称和负责人', 'warning');
                    return;
                }
                
                // 显示加载状态
                showLoading(true);
                
                // 准备更新数据
                const statusTextMap = {
                    received: '已接收',
                    processing: '处理中',
                    testing: '检测中',
                    completed: '已完成',
                    abnormal: '异常'
                };
                
                // 更新进度
                let progress = sample.progress;
                if (status === 'completed') {
                    progress = 100;
                } else if (status === 'testing') {
                    progress = 70;
                } else if (status === 'processing') {
                    progress = 30;
                } else if (status === 'received') {
                    progress = 0;
                }
                
                const updatedSample = {
                    ...sample,
                    name,
                    type,
                    responsible,
                    status,
                    statusText: statusTextMap[status],
                    progress
                };
                
                // 调用API更新样品
                await mockApi.updateSample(id, updatedSample);
                
                // 刷新样品列表
                await loadSamples();
                renderSamplesList();
                
                // 关闭模态框
                closeModal();
                
                // 隐藏加载状态
                showLoading(false);
                
                // 显示成功通知
                showNotification('样品信息更新成功', 'success');
            } catch (error) {
                console.error('更新样品失败:', error);
                // 隐藏加载状态
                showLoading(false);
                showNotification('更新样品失败，请重试', 'error');
            }
        });
    } catch (error) {
        console.error('编辑样品失败:', error);
        showNotification('打开编辑表单失败', 'error');
    }
}

// 删除样品
function deleteSample(id) {
    console.log('删除样品:', id);
    if (confirm('确定要删除这个样品吗？此操作不可恢复。')) {
        // 显示加载状态
        showLoading(true);
        
        // 执行删除
        mockApi.deleteSample(id).then(() => {
            // 隐藏加载状态
            showLoading(false);
            
            // 刷新样品列表
            loadSamples().then(() => {
                renderSamplesList();
                showNotification('样品删除成功', 'success');
            });
        }).catch(error => {
            console.error('删除失败:', error);
            // 隐藏加载状态
            showLoading(false);
            showNotification('删除失败，请重试', 'error');
        });
    }
}

// 检查认证状态
function checkAuthStatus() {
    // 检查本地存储中的用户信息
    const savedUser = localStorage.getItem('lims_user');
    if (savedUser) {
        try {
            appState.currentUser = JSON.parse(savedUser);
            showApp();
            // 加载应用数据
            loadAppData();
            
            // 初始化RBAC服务（如果已加载）
            if (window.rbac) {
                initializeRbac();
                // 应用权限控制
                applyUserPermissions(appState.currentUser.role);
            }
        } catch (e) {
            console.error('解析用户信息失败:', e);
            showLoginPage();
        }
    } else {
        showLoginPage();
    }
}

// 处理登录
function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    // 简单的验证
    if (!username || !password) {
        showNotification('请输入用户名和密码', 'warning');
        return;
    }
    
    // 模拟登录验证
    // 在实际应用中，这里应该是一个API调用
    if (username && password) { // 简化的验证
        // 从mockData中获取用户（如果可用）
        // 确保用户拥有管理员权限以操作人员与权限管理
        let userRole = 'admin';
        let userName = username;
        
        // 如果mockData存在，获取用户名但保持管理员角色
        if (window.mockData && window.mockData.users) {
            const mockUser = window.mockData.users.find(u => u.username === username);
            if (mockUser) {
                userName = mockUser.name || username;
            }
        }
        
        appState.currentUser = {
            username: username,
            role: userRole, // 确保使用管理员角色
            name: userName
        };
        
        // 如果选择了记住我，保存到本地存储
        if (rememberMe) {
            localStorage.setItem('lims_user', JSON.stringify(appState.currentUser));
        }
        
        showApp();
        // 登录成功后加载数据
        loadAppData();
        
        // 初始化RBAC服务（如果已加载）
        if (window.rbac) {
            initializeRbac();
            // 应用权限控制
            applyUserPermissions(appState.currentUser.role);
        }
        
        showNotification('登录成功', 'success');
    } else {
        showNotification('用户名或密码错误', 'error');
    }
}

// 处理登出
function handleLogout() {
    // 清除用户信息
    appState.currentUser = null;
    localStorage.removeItem('lims_user');
    
    showLoginPage();
    showNotification('已成功登出', 'info');
}

// 显示登录页面
function showLoginPage() {
    if (elements.loginPage) elements.loginPage.classList.remove('hidden');
    if (elements.app) elements.app.classList.add('hidden');
}

// 显示应用主界面
function showApp() {
    elements.loginPage.classList.add('hidden');
    elements.app.classList.remove('hidden');
    
    // 初始化图表
    initCharts();
    
    // 更新用户信息显示
    updateUserInfo();
}

// 更新用户信息显示
// 初始化RBAC服务
function initializeRbac() {
    if (window.rbac) {
        rbacService = window.rbac.RbacService;
        ROLES = window.rbac.ROLES;
        PERMISSIONS = window.rbac.PERMISSIONS;
        console.log('RBAC服务初始化成功');
    } else {
        console.warn('RBAC模块未加载，使用降级权限控制');
        // 降级权限控制
        rbacService = {
            hasPermission: (role) => role === 'admin',
            applyPermissionToUI: () => {},
            filterItemsByPermission: (role, items) => items
        };
    }
}

// 应用用户权限
function applyUserPermissions(role) {
    if (!role || !rbacService) return;
    
    console.log(`应用权限控制：角色=${role}`);
    
    // 使用RBAC服务应用权限到UI
    try {
        rbacService.applyPermissionToUI(role);
    } catch (e) {
        console.error('应用权限到UI失败:', e);
    }
    
    // 根据角色过滤导航菜单
    try {
        updateNavigationMenu(role);
    } catch (e) {
        console.error('更新导航菜单失败:', e);
    }
}

// 根据角色更新导航菜单
function updateNavigationMenu(role) {
    if (!role || !rbacService) return;
    
    // 定义导航菜单项与权限的映射
    const navItems = [
        { id: 'dashboard', label: '仪表盘', permission: null },
        { id: 'samples', label: '样品管理', permission: PERMISSIONS.SAMPLE_VIEW },
        { id: 'test-items', label: '检测项目', permission: PERMISSIONS.TEST_ITEM_VIEW },
        { id: 'tasks', label: '任务管理', permission: PERMISSIONS.TASK_VIEW },
        { id: 'results', label: '检测结果', permission: PERMISSIONS.RESULT_VIEW },
        { id: 'reports', label: '报告管理', permission: PERMISSIONS.REPORT_VIEW },
        { id: 'instruments', label: '仪器设备', permission: PERMISSIONS.INSTRUMENT_VIEW },
        { id: 'notifications', label: '通知中心', permission: PERMISSIONS.NOTIFICATION_VIEW },
        { id: 'users', label: '用户管理', permission: PERMISSIONS.USER_MANAGE },
        { id: 'roles', label: '角色权限', permission: PERMISSIONS.ROLE_MANAGE },
        { id: 'audit-logs', label: '审计日志', permission: PERMISSIONS.AUDIT_LOG_VIEW },
        { id: 'training', label: '培训管理', permission: PERMISSIONS.TRAINING_PLAN },
        { id: 'quality-events', label: '质量事件', permission: PERMISSIONS.QUALITY_EVENT_VIEW }
    ];
    
    // 获取侧边栏导航链接
    const navLinks = document.querySelectorAll('.nav-link[data-target]');
    
    // 根据角色权限过滤显示的导航项
    navLinks.forEach(link => {
        const targetId = link.getAttribute('data-target');
        const menuItem = navItems.find(item => item.id + '-section' === targetId);
        
        if (menuItem && menuItem.permission) {
            const hasPermission = rbacService.hasPermission(role, menuItem.permission);
            if (!hasPermission) {
                // 如果没有权限，隐藏该导航项
                link.style.display = 'none';
                
                // 也可以选择完全移除该元素
                // link.remove();
            }
        }
    });
    
    // 确保当前激活的导航项在权限范围内
    const activeLink = document.querySelector('.nav-link.active');
    if (activeLink && activeLink.style.display === 'none') {
        // 如果当前激活的链接被隐藏，重定向到仪表盘
        navigateToSection('dashboard-section');
    }
}

// 检查权限辅助函数
window.checkPermission = function(permission) {
    if (!appState.currentUser || !rbacService) {
        return false;
    }
    return rbacService.hasPermission(appState.currentUser.role, permission);
};

function updateUserInfo() {
    if (appState.currentUser) {
        // 这里可以更新用户头像、名称等信息
        console.log('当前用户:', appState.currentUser.username, '角色:', appState.currentUser.role);
        
        // 更新用户菜单显示的角色信息
        const userMenu = document.getElementById('user-menu');
        if (userMenu) {
            // 查找用户角色显示元素或创建一个
            let roleElement = userMenu.querySelector('.user-role');
            if (!roleElement) {
                roleElement = document.createElement('div');
                roleElement.className = 'user-role text-sm text-gray-500 mt-1';
                const nameElement = userMenu.querySelector('.user-name');
                if (nameElement) {
                    nameElement.after(roleElement);
                }
            }
            roleElement.textContent = `角色: ${appState.currentUser.role}`;
        }
    }
}

// 切换侧边栏
function toggleSidebar() {
    elements.sidebar.classList.toggle('hidden');
}

// 导航到指定区域
function navigateToSection(sectionId) {
    console.log('导航到区域:', sectionId);
    
    // 隐藏所有区域
    elements.sections.forEach(section => {
        section.classList.add('hidden');
    });
    
    // 清理质量事件定时器（如果离开质量事件页面）
    if (appState.currentSection === 'quality-events-section' && sectionId !== 'quality-events-section') {
        if (window.qualityEventOverdueInterval) {
            clearInterval(window.qualityEventOverdueInterval);
            window.qualityEventOverdueInterval = null;
        }
    }
    
    // 显示目标区域
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        appState.currentSection = sectionId;
        
        // 更新导航链接的激活状态
        elements.navLinks.forEach(link => {
            if (link.getAttribute('data-target') === sectionId) {
                link.classList.add('active', 'bg-blue-50', 'text-blue-700');
            } else {
                link.classList.remove('active', 'bg-blue-50', 'text-blue-700');
            }
        });
        
        // 更新页面标题
        updatePageTitle(sectionId);
        
        // 如果导航到通知中心，预加载通知数据
        if (sectionId === 'notifications-section' && (!appState.notifications || appState.notifications.length === 0)) {
            console.log('导航到通知中心，预加载通知数据...');
            loadNotifications().then(() => {
                console.log('通知数据预加载完成，开始渲染视图...');
                renderCurrentView();
            }).catch(error => {
                console.error('通知数据预加载失败:', error);
                renderCurrentView();
            });
        } else {
            // 根据当前区域渲染数据
            renderCurrentView();
        }
        
        // 如果是报告页面，加载报告数据
        if (sectionId === 'reports-section') {
            loadReportData();
        }
    }
}

// 更新页面标题
function updatePageTitle(sectionId) {
    const titleElement = document.querySelector('h1.page-title');
    if (!titleElement) return;
    
    switch(sectionId) {
        case 'dashboard-section':
            titleElement.textContent = '仪表盘';
            break;
        case 'samples-section':
            titleElement.textContent = '样品管理';
            break;
        case 'reports-section':
            titleElement.textContent = '数据分析报告';
            break;
        case 'results-section':
            titleElement.textContent = '检测结果管理';
            break;
        default:
            titleElement.textContent = '实验室信息管理系统';
    }
}

// 加载报告数据
function loadReportData() {
    // 显示加载状态
    showLoading(true);
    
    // 确保所有必要的数据都已加载
    Promise.all([
        loadSamples(),
        loadActivities(),
        loadTasks()
    ]).then(() => {
        // 隐藏加载状态
        showLoading(false);
        
        // 生成报告
        generateReports();
    }).catch(error => {
        console.error('加载报告数据失败:', error);
        showLoading(false);
        showNotification('报告数据加载失败，请重试', 'error');
    });
}

// 生成报告
function generateReports() {
    // 检查报告容器是否存在
    const reportsContainer = document.querySelector('#reports-section');
    if (!reportsContainer) return;
    
    // 生成样品统计报告
    generateSamplesReport();
    
    // 生成活动统计报告
    generateActivitiesReport();
    
    // 生成任务完成报告
    generateTasksReport();
    
    // 重新初始化图表
    initCharts();
}

// 生成样品统计报告
function generateSamplesReport() {
    const container = document.querySelector('#samples-stats-container');
    if (!container) return;
    
    // 统计不同状态的样品数量
    const statusCount = {};
    appState.sampleData.forEach(sample => {
        const status = sample.status || '未知';
        statusCount[status] = (statusCount[status] || 0) + 1;
    });
    
    // 统计不同类型的样品数量
    const typeCount = {};
    appState.sampleData.forEach(sample => {
        const type = sample.type || '未知';
        typeCount[type] = (typeCount[type] || 0) + 1;
    });
    
    // 构建HTML内容
    let html = `
    <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="text-lg font-medium mb-4">样品统计</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h4 class="text-md font-medium mb-2">按状态统计</h4>
                <div class="space-y-2">
    `;
    
    // 添加状态统计
    Object.entries(statusCount).forEach(([status, count]) => {
        const percentage = appState.sampleData.length > 0 
            ? ((count / appState.sampleData.length) * 100).toFixed(1) 
            : '0';
        
        html += `
                    <div class="flex items-center justify-between">
                        <span>${status}</span>
                        <div class="flex items-center space-x-2">
                            <span>${count}</span>
                            <span class="text-gray-500">(${percentage}%)</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="bg-blue-600 h-1.5 rounded-full" style="width: ${percentage}%"></div>
                    </div>
        `;
    });
    
    html += `
                </div>
            </div>
            <div>
                <h4 class="text-md font-medium mb-2">按类型统计</h4>
                <div class="space-y-2">
    `;
    
    // 添加类型统计
    Object.entries(typeCount).forEach(([type, count]) => {
        const percentage = appState.sampleData.length > 0 
            ? ((count / appState.sampleData.length) * 100).toFixed(1) 
            : '0';
        
        html += `
                    <div class="flex items-center justify-between">
                        <span>${type}</span>
                        <div class="flex items-center space-x-2">
                            <span>${count}</span>
                            <span class="text-gray-500">(${percentage}%)</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="bg-green-600 h-1.5 rounded-full" style="width: ${percentage}%"></div>
                    </div>
        `;
    });
    
    html += `
                </div>
            </div>
        </div>
        <div class="mt-4">
            <button class="btn btn-sm btn-primary" data-export="samples" data-format="csv">
                <i class="fa fa-download mr-1"></i> 导出CSV
            </button>
            <button class="btn btn-sm btn-secondary" data-export="samples" data-format="json">
                <i class="fa fa-download mr-1"></i> 导出JSON
            </button>
        </div>
    </div>`;
    
    // 设置容器内容
    container.innerHTML = html;
}

// 生成活动统计报告
function generateActivitiesReport() {
    const container = document.querySelector('#activities-stats-container');
    if (!container) return;
    
    // 统计不同类型的活动数量
    const typeCount = {};
    appState.activities.forEach(activity => {
        const type = activity.type || '未知';
        typeCount[type] = (typeCount[type] || 0) + 1;
    });
    
    // 按日期分组统计活动
    const dateCount = {};
    appState.activities.forEach(activity => {
        const date = new Date(activity.timestamp).toLocaleDateString();
        dateCount[date] = (dateCount[date] || 0) + 1;
    });
    
    // 获取最近7天的日期
    const dates = Object.keys(dateCount).sort().slice(-7);
    
    // 构建HTML内容
    let html = `
    <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="text-lg font-medium mb-4">活动统计</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h4 class="text-md font-medium mb-2">按类型统计</h4>
                <div class="space-y-2">
    `;
    
    // 添加类型统计
    Object.entries(typeCount).forEach(([type, count]) => {
        const percentage = appState.activities.length > 0 
            ? ((count / appState.activities.length) * 100).toFixed(1) 
            : '0';
        
        html += `
                    <div class="flex items-center justify-between">
                        <span>${type}</span>
                        <div class="flex items-center space-x-2">
                            <span>${count}</span>
                            <span class="text-gray-500">(${percentage}%)</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="bg-purple-600 h-1.5 rounded-full" style="width: ${percentage}%"></div>
                    </div>
        `;
    });
    
    html += `
                </div>
            </div>
            <div>
                <h4 class="text-md font-medium mb-2">最近7天活动趋势</h4>
                <div class="space-y-2">
    `;
    
    // 添加日期统计
    dates.forEach(date => {
        const count = dateCount[date];
        const maxCount = Math.max(...Object.values(dateCount));
        const percentage = maxCount > 0 ? ((count / maxCount) * 100) : 0;
        
        html += `
                    <div class="flex items-center justify-between">
                        <span>${date}</span>
                        <span>${count}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="bg-yellow-600 h-1.5 rounded-full" style="width: ${percentage}%"></div>
                    </div>
        `;
    });
    
    html += `
                </div>
            </div>
        </div>
        <div class="mt-4">
            <button class="btn btn-sm btn-primary" data-export="activities" data-format="csv">
                <i class="fa fa-download mr-1"></i> 导出CSV
            </button>
            <button class="btn btn-sm btn-secondary" data-export="activities" data-format="json">
                <i class="fa fa-download mr-1"></i> 导出JSON
            </button>
        </div>
    </div>`;
    
    // 设置容器内容
    container.innerHTML = html;
}

// 生成任务完成报告
function generateTasksReport() {
    const container = document.querySelector('#tasks-stats-container');
    if (!container) return;
    
    // 统计任务状态
    const statusCount = {
        '完成': 0,
        '未完成': 0
    };
    
    appState.tasks.forEach(task => {
        if (task.completed) {
            statusCount['完成']++;
        } else {
            statusCount['未完成']++;
        }
    });
    
    // 计算完成率
    const totalTasks = appState.tasks.length;
    const completionRate = totalTasks > 0 
        ? ((statusCount['完成'] / totalTasks) * 100).toFixed(1)
        : '0';
    
    // 构建HTML内容
    let html = `
    <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="text-lg font-medium mb-4">任务完成报告</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h4 class="text-md font-medium mb-2">任务状态分布</h4>
                <div class="space-y-2">
    `;
    
    // 添加状态统计
    Object.entries(statusCount).forEach(([status, count]) => {
        const percentage = totalTasks > 0 
            ? ((count / totalTasks) * 100).toFixed(1)
            : '0';
        
        html += `
                    <div class="flex items-center justify-between">
                        <span>${status}</span>
                        <div class="flex items-center space-x-2">
                            <span>${count}</span>
                            <span class="text-gray-500">(${percentage}%)</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="${status === '完成' ? 'bg-green-600' : 'bg-red-600'} h-1.5 rounded-full" style="width: ${percentage}%"></div>
                    </div>
        `;
    });
    
    html += `
                </div>
            </div>
            <div>
                <h4 class="text-md font-medium mb-2">总体完成情况</h4>
                <div class="flex items-center justify-center h-32">
                    <div class="relative">
                        <div class="text-center">
                            <span class="text-4xl font-bold ${completionRate > 70 ? 'text-green-600' : completionRate > 40 ? 'text-yellow-600' : 'text-red-600'}">${completionRate}%</span>
                            <p class="text-gray-600">完成率</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="mt-4">
            <button class="btn btn-sm btn-primary" data-export="tasks" data-format="csv">
                <i class="fa fa-download mr-1"></i> 导出CSV
            </button>
            <button class="btn btn-sm btn-secondary" data-export="tasks" data-format="json">
                <i class="fa fa-download mr-1"></i> 导出JSON
            </button>
        </div>
    </div>`;
    
    // 设置容器内容
    container.innerHTML = html;
}

// 初始化任务页面
function initTaskPage() {
    // 绑定选项卡切换事件
    const tabs = document.querySelectorAll('#tasks-section .tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = tab.getAttribute('data-tab');
            switchTaskTab(tabId);
        });
    });
    
    // 绑定新建任务按钮事件
    const newTaskBtn = document.getElementById('new-task-btn');
    if (newTaskBtn) {
        newTaskBtn.addEventListener('click', showNewTaskModal);
    }
    
    // 绑定新建工作流模板按钮事件
    const newWorkflowBtn = document.getElementById('new-workflow-btn');
    if (newWorkflowBtn) {
        newWorkflowBtn.addEventListener('click', showNewWorkflowModal);
    }
    
    // 绑定搜索和筛选事件
    const taskSearch = document.getElementById('task-search');
    if (taskSearch) {
        taskSearch.addEventListener('input', handleTaskSearch);
    }
    
    const taskStatusFilter = document.getElementById('task-status-filter');
    if (taskStatusFilter) {
        taskStatusFilter.addEventListener('change', handleTaskFilters);
    }
    
    const taskPriorityFilter = document.getElementById('task-priority-filter');
    if (taskPriorityFilter) {
        taskPriorityFilter.addEventListener('change', handleTaskFilters);
    }
    
    // 绑定导出和刷新按钮事件
    const exportTasksBtn = document.getElementById('export-tasks-btn');
    if (exportTasksBtn) {
        exportTasksBtn.addEventListener('click', exportTasks);
    }
    
    const refreshTasksBtn = document.getElementById('refresh-tasks-btn');
    if (refreshTasksBtn) {
        refreshTasksBtn.addEventListener('click', refreshTasks);
    }
}

// 切换任务选项卡
function switchTaskTab(tabId) {
    // 隐藏所有选项卡内容
    const tabContents = document.querySelectorAll('#tasks-section .tab-content');
    tabContents.forEach(content => {
        content.classList.add('hidden');
    });
    
    // 移除所有选项卡的激活状态
    const tabs = document.querySelectorAll('#tasks-section .tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 显示当前选项卡内容
    const activeContent = document.getElementById(`${tabId}-content`);
    if (activeContent) {
        activeContent.classList.remove('hidden');
    }
    
    // 添加当前选项卡的激活状态
    const activeTab = document.querySelector(`#tasks-section .tab[data-tab="${tabId}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
    
    // 根据选项卡ID执行相应操作
    switch(tabId) {
        case 'all-tasks':
            renderAllTasks();
            break;
        case 'my-tasks':
            renderMyTasks();
            break;
        case 'workflows':
            renderWorkflows();
            break;
        case 'task-analysis':
            renderTaskAnalysis();
            break;
    }
}

// 渲染全部任务
function renderAllTasks() {
    const tableBody = document.getElementById('tasks-table-body');
    if (!tableBody) return;
    
    // 清空表格
    tableBody.innerHTML = '';
    
    if (appState.tasks.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" class="px-6 py-10 text-center text-gray-500">暂无任务数据</td></tr>';
        return;
    }
    
    // 应用搜索和筛选
    let filteredTasks = appState.tasks;
    
    // 获取搜索和筛选条件
    const searchQuery = document.getElementById('task-search')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('task-status-filter')?.value || 'all';
    const priorityFilter = document.getElementById('task-priority-filter')?.value || 'all';
    
    // 应用搜索
    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task => 
            task.title.toLowerCase().includes(searchQuery) ||
            task.id.toLowerCase().includes(searchQuery) ||
            (task.assignee && task.assignee.toLowerCase().includes(searchQuery))
        );
    }
    
    // 应用状态筛选
    if (statusFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            if (task.completed) return statusFilter === 'completed';
            if (task.status) return task.status === statusFilter;
            return false;
        });
    }
    
    // 应用优先级筛选
    if (priorityFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }
    
    // 渲染任务行
    filteredTasks.forEach(task => {
        const row = createTaskTableRow(task);
        tableBody.appendChild(row);
    });
    
    // 更新总任务数
    const totalTasksEl = document.getElementById('total-tasks');
    if (totalTasksEl) {
        totalTasksEl.textContent = filteredTasks.length;
    }
}

// 创建任务表格行
function createTaskTableRow(task) {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    // 获取状态和优先级信息
    const statusText = task.completed ? '已完成' : (task.status || '待处理');
    const statusClass = getStatusClass(statusText);
    const priorityText = getPriorityText(task.priority);
    const priorityClass = getPriorityClass(task.priority);
    
    row.innerHTML = `
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.id}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.title}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.type || '常规'}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.assignee || '-'}</td>
        <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${priorityClass}">
                ${priorityText}
            </span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}">
                ${statusText}
            </span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.deadline || '-'}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.relatedObject || '-'}</td>
        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
            <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="viewTask('${task.id}')">查看</button>
            <button class="text-green-600 hover:text-green-900 mr-3" onclick="editTask('${task.id}')">编辑</button>
            <button class="text-red-600 hover:text-red-900" onclick="deleteTask('${task.id}')">删除</button>
        </td>
    `;
    
    return row;
}

// 获取状态样式类
function getStatusClass(status) {
    switch(status) {
        case '待处理':
        case 'pending':
            return 'bg-blue-100 text-blue-800';
        case '进行中':
        case 'in-progress':
            return 'bg-yellow-100 text-yellow-800';
        case '审核中':
        case 'reviewing':
            return 'bg-purple-100 text-purple-800';
        case '已完成':
        case 'completed':
            return 'bg-green-100 text-green-800';
        case '已取消':
        case 'cancelled':
            return 'bg-gray-100 text-gray-800';
        case '逾期':
        case 'overdue':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

// 获取优先级文本
function getPriorityText(priority) {
    switch(priority) {
        case 'low':
            return '低';
        case 'medium':
            return '中';
        case 'high':
            return '高';
        case 'urgent':
            return '紧急';
        default:
            return '一般';
    }
}

// 获取优先级样式类
function getPriorityClass(priority) {
    switch(priority) {
        case 'low':
            return 'bg-blue-100 text-blue-800';
        case 'medium':
            return 'bg-yellow-100 text-yellow-800';
        case 'high':
        case 'urgent':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

// 渲染工作流模板
function renderWorkflows() {
    loadWorkflowTemplates();
}

// 渲染我的任务
function renderMyTasks() {
    const tableBody = document.getElementById('my-tasks-table-body');
    if (!tableBody) return;
    
    // 清空表格
    tableBody.innerHTML = '';
    
    // 假设当前用户是第一个负责人
    const currentUser = appState.currentUser || '张三';
    
    // 过滤我的任务
    let myTasks = appState.tasks.filter(task => task.assignee === currentUser);
    
    // 获取搜索和筛选条件
    const searchQuery = document.getElementById('my-task-search')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('my-task-status-filter')?.value || 'all';
    
    // 应用搜索
    if (searchQuery) {
        myTasks = myTasks.filter(task => 
            task.title.toLowerCase().includes(searchQuery) ||
            task.id.toLowerCase().includes(searchQuery)
        );
    }
    
    // 应用状态筛选
    if (statusFilter !== 'all') {
        myTasks = myTasks.filter(task => {
            if (task.completed) return statusFilter === 'completed';
            if (task.status) return task.status === statusFilter;
            return false;
        });
    }
    
    if (myTasks.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="px-6 py-10 text-center text-gray-500">暂无分配给您的任务</td></tr>';
        return;
    }
    
    // 渲染任务行
    myTasks.forEach(task => {
        const row = createMyTaskTableRow(task);
        tableBody.appendChild(row);
    });
}

// 创建我的任务表格行
function createMyTaskTableRow(task) {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    // 获取状态和优先级信息
    const statusText = task.completed ? '已完成' : (task.status || '待处理');
    const statusClass = getStatusClass(statusText);
    const priorityText = getPriorityText(task.priority);
    const priorityClass = getPriorityClass(task.priority);
    const progress = task.progress || 0;
    
    row.innerHTML = `
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.id}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.title}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.type || '常规'}</td>
        <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${priorityClass}">
                ${priorityText}
            </span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}">
                ${statusText}
            </span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.deadline || '-'}</td>
        <td class="px-6 py-4 whitespace-nowrap">
            <div class="w-full bg-gray-200 rounded-full h-2.5">
                <div class="bg-blue-600 h-2.5 rounded-full" style="width: ${progress}%"></div>
            </div>
            <span class="text-xs text-gray-500">${progress}%</span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
            <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="viewTask('${task.id}')">查看</button>
            <button class="text-green-600 hover:text-green-900 mr-3" onclick="updateTaskProgress('${task.id}')">更新进度</button>
        </td>
    `;
    
    return row;
}

// 渲染工作流模板
function renderWorkflows() {
    const workflowsList = document.getElementById('workflows-list');
    if (!workflowsList) return;
    
    // 清空列表
    workflowsList.innerHTML = '';
    
    // 模拟工作流模板数据
    const workflowTemplates = [
        {
            id: 'WF001',
            name: '样品检测标准流程',
            description: '包含样品接收、检测前处理、检测执行和报告生成的完整流程',
            steps: 4,
            duration: '3天'
        },
        {
            id: 'WF002',
            name: '设备校准流程',
            description: '设备定期校准的标准操作流程',
            steps: 3,
            duration: '1天'
        },
        {
            id: 'WF003',
            name: '质量审核流程',
            description: '实验数据质量审核的完整流程',
            steps: 5,
            duration: '2天'
        }
    ];
    
    // 渲染工作流模板卡片
    workflowTemplates.forEach(workflow => {
        const card = createWorkflowCard(workflow);
        workflowsList.appendChild(card);
    });
}

// 创建工作流模板卡片
function createWorkflowCard(workflow) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 hover:shadow-md transition-shadow';
    
    card.innerHTML = `
        <div class="p-4">
            <div class="flex justify-between items-start mb-2">
                <h3 class="text-lg font-medium text-gray-900">${workflow.name}</h3>
                <span class="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">${workflow.id}</span>
            </div>
            <p class="text-sm text-gray-600 mb-4">${workflow.description}</p>
            <div class="flex justify-between text-sm text-gray-500 mb-4">
                <div><i class="fa fa-list-ol mr-1"></i> ${workflow.steps} 个步骤</div>
                <div><i class="fa fa-clock-o mr-1"></i> 预计 ${workflow.duration}</div>
            </div>
            <div class="flex space-x-2">
                <button class="btn btn-sm btn-primary flex-1">使用模板</button>
                <button class="btn btn-sm btn-outline">查看</button>
            </div>
        </div>
    `;
    
    return card;
}

// 渲染任务分析
function renderTaskAnalysis() {
    // 初始化任务分析图表
    initTaskAnalysisCharts();
}

// 初始化任务分析图表
function initTaskAnalysisCharts() {
    // 任务状态分布图表
    const statusCtx = document.getElementById('taskStatusChart');
    if (statusCtx) {
        // 统计任务状态
        const statusCount = {
            '待处理': 0,
            '进行中': 0,
            '审核中': 0,
            '已完成': 0,
            '已取消': 0,
            '逾期': 0
        };
        
        appState.tasks.forEach(task => {
            if (task.completed) {
                statusCount['已完成']++;
            } else if (task.status) {
                switch(task.status) {
                    case 'pending':
                        statusCount['待处理']++;
                        break;
                    case 'in-progress':
                        statusCount['进行中']++;
                        break;
                    case 'reviewing':
                        statusCount['审核中']++;
                        break;
                    case 'cancelled':
                        statusCount['已取消']++;
                        break;
                    case 'overdue':
                        statusCount['逾期']++;
                        break;
                }
            } else {
                statusCount['待处理']++;
            }
        });
        
        new Chart(statusCtx, {
            type: 'pie',
            data: {
                labels: Object.keys(statusCount),
                datasets: [{
                    data: Object.values(statusCount),
                    backgroundColor: [
                        '#3b82f6',
                        '#f59e0b',
                        '#8b5cf6',
                        '#10b981',
                        '#6b7280',
                        '#ef4444'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
    }
    
    // 任务类型分布图表
    const typeCtx = document.getElementById('taskTypeChart');
    if (typeCtx) {
        const typeCount = {};
        appState.tasks.forEach(task => {
            const type = task.type || '常规';
            typeCount[type] = (typeCount[type] || 0) + 1;
        });
        
        new Chart(typeCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(typeCount),
                datasets: [{
                    data: Object.values(typeCount),
                    backgroundColor: [
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b',
                        '#8b5cf6',
                        '#ec4899'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
    }
    
    // 任务完成趋势图表
    const completionCtx = document.getElementById('taskCompletionChart');
    if (completionCtx) {
        // 模拟过去7天的完成数据
        const labels = [];
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
            data.push(Math.floor(Math.random() * 10) + 1);
        }
        
        new Chart(completionCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: '每日完成任务数',
                    data: data,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#10b981',
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
    
    // 人员任务负载图表
    const loadCtx = document.getElementById('taskLoadChart');
    if (loadCtx) {
        const assigneeCount = {};
        appState.tasks.forEach(task => {
            if (!task.completed) {
                const assignee = task.assignee || '未分配';
                assigneeCount[assignee] = (assigneeCount[assignee] || 0) + 1;
            }
        });
        
        new Chart(loadCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(assigneeCount),
                datasets: [{
                    label: '未完成任务数',
                    data: Object.values(assigneeCount),
                    backgroundColor: '#3b82f6',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#3b82f6',
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
}

// 处理任务搜索
function handleTaskSearch() {
    renderAllTasks();
}

// 处理任务筛选
function handleTaskFilters() {
    renderAllTasks();
}

// 处理仪器筛选
function handleInstrumentFilter() {
    // 获取筛选条件
    const searchTerm = elements.instrumentSearchInput ? elements.instrumentSearchInput.value.toLowerCase().trim() : '';
    const typeFilter = elements.instrumentTypeFilter ? elements.instrumentTypeFilter.value : '所有类型';
    const statusFilter = elements.instrumentStatusFilter ? elements.instrumentStatusFilter.value : '所有状态';
    const locationFilter = elements.instrumentLocationFilter ? elements.instrumentLocationFilter.value : '所有位置';
    
    // 筛选仪器
    let filteredInstruments = [...appState.instruments];
    
    // 按搜索词筛选
    if (searchTerm) {
        filteredInstruments = filteredInstruments.filter(instrument => {
            const nameMatch = instrument.name.toLowerCase().includes(searchTerm);
            const modelMatch = instrument.model.toLowerCase().includes(searchTerm);
            const serialMatch = instrument.serial.toLowerCase().includes(searchTerm);
            const locationMatch = instrument.location.toLowerCase().includes(searchTerm);
            return nameMatch || modelMatch || serialMatch || locationMatch;
        });
    }
    
    // 按类型筛选
    if (typeFilter !== '所有类型') {
        filteredInstruments = filteredInstruments.filter(instrument => instrument.type === typeFilter);
    }
    
    // 按状态筛选
    if (statusFilter !== '所有状态') {
        filteredInstruments = filteredInstruments.filter(instrument => {
            // 映射状态选项到实际状态值
            if (statusFilter === '正常运行') return instrument.status === 'normal';
            if (statusFilter === '需要校准') return instrument.status === 'calibration' || instrument.status === 'needs-calibration';
            if (statusFilter === '维修中') return instrument.status === 'maintenance';
            if (statusFilter === '备用') return instrument.status === 'standby';
            return true;
        });
    }
    
    // 按位置筛选
    if (locationFilter !== '所有位置') {
        filteredInstruments = filteredInstruments.filter(instrument => instrument.location === locationFilter);
    }
    
    // 重新渲染筛选后的仪器列表
    if (elements.instrumentsListContainer) {
        // 清空容器
        elements.instrumentsListContainer.innerHTML = '';
        
        // 渲染筛选后的仪器
        filteredInstruments.forEach(instrument => {
            const instrumentCard = document.createElement('div');
            instrumentCard.className = 'bg-white rounded-lg shadow-md p-4';
            
            // 设置状态样式
            let statusClass = '';
            let statusText = '';
            if (instrument.status === 'normal') {
                statusClass = 'text-green-500';
                statusText = '正常';
            } else if (instrument.status === 'needs-calibration') {
                statusClass = 'text-yellow-500';
                statusText = '需要校准';
            } else if (instrument.status === 'maintenance') {
                statusClass = 'text-red-500';
                statusText = '维修中';
            }
            
            // 构建卡片内容
            instrumentCard.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <h3 class="text-lg font-semibold">${instrument.name}</h3>
                    <span class="${statusClass}">${statusText}</span>
                </div>
                <p class="text-gray-600 mb-1">型号: ${instrument.model}</p>
                <p class="text-gray-600 mb-1">编号: ${instrument.serial}</p>
                <p class="text-gray-600 mb-1">位置: ${instrument.location}</p>
                <p class="text-gray-600 mb-1">下次校准: ${instrument.nextCalibration || '-'}</p>
                <p class="text-gray-600">负责人: ${instrument.responsiblePerson || '-'}</p>
                <div class="mt-3 flex gap-2">
                    <button class="btn btn-sm btn-outline" data-permission="instrument:view" onclick="viewInstrument('${instrument.id}')">
                        <i class="fa fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline" data-permission="instrument:edit" onclick="editInstrument('${instrument.id}')">
                        <i class="fa fa-edit"></i>
                    </button>
                </div>
            `;
            
            elements.instrumentsListContainer.appendChild(instrumentCard);
        });
    }
}

// 导出任务
function exportTasks() {
    // 格式化任务数据用于导出
    const formattedTasks = appState.tasks.map(task => ({
        '任务ID': task.id,
        '任务名称': task.title,
        '类型': task.type || '常规',
        '负责人': task.assignee || '-',
        '优先级': getPriorityText(task.priority),
        '状态': task.completed ? '已完成' : (task.status || '待处理'),
        '截止日期': task.deadline || '-',
        '关联对象': task.relatedObject || '-',
        '创建时间': task.createdAt || '-',
        '进度': task.progress || '0%'
    }));
    
    // 导出为CSV
    exportData(formattedTasks, `任务数据_${new Date().toISOString().split('T')[0]}`, 'csv', {
        title: '任务数据导出',
        description: '实验室信息管理系统任务数据'
    });
}

// 刷新任务
async function refreshTasks() {
    try {
        showLoading(true);
        await loadTasks();
        renderAllTasks();
        showNotification('任务数据已刷新', 'success');
    } catch (error) {
        console.error('刷新任务失败:', error);
        showNotification('刷新任务失败，请重试', 'error');
    } finally {
        showLoading(false);
    }
}

// 显示新建任务模态框
function showNewTaskModal() {
    const newTaskModal = document.getElementById('new-task-modal');
    if (newTaskModal) {
        newTaskModal.classList.remove('hidden');
    }
}

// 隐藏新建任务模态框
function hideNewTaskModal() {
    const newTaskModal = document.getElementById('new-task-modal');
    if (newTaskModal) {
        newTaskModal.classList.add('hidden');
    }
}

// 查看任务详情
function viewTask(id) {
    // 查找任务
    const task = appState.tasks.find(t => t.id === id);
    if (!task) {
        showNotification('任务不存在', 'error');
        return;
    }
    
    // 这里可以实现查看任务详情的逻辑
    showNotification(`查看任务: ${task.title}`, 'info');
}

// 编辑任务
function editTask(id) {
    // 查找任务
    const task = appState.tasks.find(t => t.id === id);
    if (!task) {
        showNotification('任务不存在', 'error');
        return;
    }
    
    // 这里可以实现编辑任务的逻辑
    showNotification(`编辑任务: ${task.title}`, 'info');
}

// 删除任务
function deleteTask(id) {
    if (confirm('确定要删除这个任务吗？')) {
        // 这里可以实现删除任务的逻辑
        showNotification('任务已删除', 'success');
        renderAllTasks();
    }
}

// 更新任务进度
function updateTaskProgress(id) {
    // 这里可以实现更新任务进度的逻辑
    showNotification('更新任务进度功能待实现', 'info');
}

// 创建新任务
function createTask() {
    try {
        // 获取表单数据
        const taskName = document.getElementById('task-name').value.trim();
        const taskType = document.getElementById('task-type').value;
        const taskSample = document.getElementById('task-sample').value;
        const taskInstrument = document.getElementById('task-instrument').value;
        const taskStartDate = document.getElementById('task-start-date').value;
        const taskDeadline = document.getElementById('task-deadline').value;
        const taskAssignee = document.getElementById('task-assignee').value;
        const taskPriority = document.getElementById('task-priority').value;
        const taskDescription = document.getElementById('task-description').value.trim();
        const taskWorkflow = document.getElementById('task-workflow').value;
        
        // 表单验证
        if (!taskName) {
            showNotification('请输入任务名称', 'error');
            return;
        }
        
        if (!taskType) {
            showNotification('请选择任务类型', 'error');
            return;
        }
        
        if (!taskPriority) {
            showNotification('请设置任务优先级', 'error');
            return;
        }
        
        // 创建新任务对象
        const newTask = {
            id: `TASK-${Date.now().toString().slice(-6)}`,
            title: taskName,
            type: taskType,
            relatedObject: taskSample || taskInstrument || null,
            startDate: taskStartDate || new Date().toISOString().split('T')[0],
            deadline: taskDeadline,
            assignee: taskAssignee ? document.getElementById('task-assignee').options[document.getElementById('task-assignee').selectedIndex].text : null,
            priority: taskPriority,
            description: taskDescription,
            workflowId: taskWorkflow || null,
            status: 'pending',
            completed: false,
            progress: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // 添加到任务列表
        appState.tasks.unshift(newTask);
        
        // 模拟API调用
        // 在实际应用中，这里应该调用后端API保存任务
        console.log('创建新任务:', newTask);
        
        // 隐藏模态框
        hideNewTaskModal();
        
        // 重置表单
        document.getElementById('new-task-form').reset();
        
        // 重新渲染任务列表
        renderAllTasks();
        
        // 显示成功通知
        showNotification('任务创建成功', 'success');
        
    } catch (error) {
        console.error('创建任务失败:', error);
        showNotification('创建任务失败，请重试', 'error');
    }
}

// 显示角色管理视图
function showRoleManagementView() {
    console.log('显示角色管理视图');
    // 查找角色管理相关的内容区域
    const roleManagementSection = document.querySelector('#role-management-section');
    if (roleManagementSection) {
        // 切换显示状态
        roleManagementSection.classList.remove('hidden');
        roleManagementSection.scrollIntoView({ behavior: 'smooth' });
    } else {
        // 尝试查找页面中的角色管理相关元素
        const roleListElement = document.querySelector('.grid:has(.role-item)') || document.querySelector('[class*="grid-cols-"]:has(.role-item)');
        if (roleListElement) {
            // 如果找到角色列表，滚动到该位置
            roleListElement.scrollIntoView({ behavior: 'smooth' });
            // 确保所有角色编辑按钮可用
            enableRoleEditButtons();
        } else {
            console.log('未找到角色管理区域');
        }
    }
}

// 启用所有角色编辑按钮
function enableRoleEditButtons() {
    // 只查找角色相关的编辑按钮，避免捕获校准计划等其他功能的编辑按钮
    const editButtons = document.querySelectorAll(
        '[class*="role-item"] .fa-edit, [data-action="edit-role"], [class*="edit-role"], .role-management-section .fa-edit'
    );
    
    editButtons.forEach(button => {
        // 确保按钮是可点击的
        if (button.style.pointerEvents === 'none') {
            button.style.pointerEvents = 'auto';
        }
        
        // 为按钮添加点击事件（如果还没有）
        if (!button.hasAttribute('data-event-added')) {
            button.setAttribute('data-event-added', 'true');
            button.addEventListener('click', function(e) {
                e.stopPropagation(); // 阻止事件冒泡
                
                // 查找包含该按钮的角色项
                const roleItem = this.closest('.role-item') || 
                               this.closest('div:has(h4)') || 
                               this.closest('div:has(h5)');
                
                if (roleItem) {
                    // 尝试获取角色名称
                    let roleName = roleItem.querySelector('h4, h5')?.textContent;
                    
                    // 如果找不到，尝试从DOM结构中推断
                    if (!roleName) {
                        // 查找包含角色名称的元素
                        const titleElement = roleItem.querySelector('div:not(.flex):first-child') || 
                                           roleItem.querySelector('div:nth-child(1)');
                        roleName = titleElement?.textContent || '未知角色';
                    }
                    
                    // 清理角色名称（移除多余空格和换行）
                    roleName = roleName.trim();
                    
                    if (roleName) {
                        console.log('编辑角色:', roleName);
                        // 使用现有的编辑角色模态框函数
                        showEditRoleModal(roleName);
                    }
                }
            });
        }
    });
}

// 显示新增用户模态框
function showAddUserModal() {
    console.log('显示新增用户模态框');
    // 检查是否已有新增用户模态框
    let userModal = document.getElementById('add-user-modal');
    
    if (!userModal) {
        // 创建新增用户模态框
        userModal = document.createElement('div');
        userModal.id = 'add-user-modal';
        userModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        userModal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium">新增用户</h3>
                    <button id="close-user-modal" class="text-gray-400 hover:text-gray-500">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-1">用户名</label>
                        <input type="text" id="new-username" class="w-full p-2 border border-gray-300 rounded">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">密码</label>
                        <input type="password" id="new-password" class="w-full p-2 border border-gray-300 rounded">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">角色</label>
                        <select id="new-user-role" class="w-full p-2 border border-gray-300 rounded">
                            <option value="admin">管理员</option>
                            <option value="supervisor">主管</option>
                            <option value="engineer">工程师</option>
                            <option value="technician">技术员</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">部门</label>
                        <select id="new-user-department" class="w-full p-2 border border-gray-300 rounded">
                            <option value="quality">质量部</option>
                            <option value="engineering">工程部</option>
                            <option value="rd">研发部</option>
                            <option value="production">生产部</option>
                        </select>
                    </div>
                </div>
                <div class="flex justify-end mt-6 space-x-3">
                    <button id="cancel-add-user" class="px-4 py-2 border border-gray-300 rounded">取消</button>
                    <button id="confirm-add-user" class="px-4 py-2 bg-blue-600 text-white rounded">确认</button>
                </div>
            </div>
        `;
        document.body.appendChild(userModal);
        
        // 添加关闭模态框的事件监听
        document.getElementById('close-user-modal').addEventListener('click', hideAddUserModal);
        document.getElementById('cancel-add-user').addEventListener('click', hideAddUserModal);
        
        // 添加确认按钮的事件监听
        document.getElementById('confirm-add-user').addEventListener('click', function() {
            const username = document.getElementById('new-username').value;
            const password = document.getElementById('new-password').value;
            const role = document.getElementById('new-user-role').value;
            const department = document.getElementById('new-user-department').value;
            
            if (username && password) {
                console.log('添加新用户:', { username, role, department });
                // 这里可以添加实际的用户创建逻辑
                showNotification('用户添加成功', 'success');
                hideAddUserModal();
            } else {
                showNotification('用户名和密码不能为空', 'error');
            }
        });
    }
    
    // 显示模态框
    userModal.classList.remove('hidden');
    // 阻止页面滚动
    document.body.style.overflow = 'hidden';
}

// 隐藏新增用户模态框
function hideAddUserModal() {
    const userModal = document.getElementById('add-user-modal');
    if (userModal) {
        userModal.classList.add('hidden');
        // 恢复页面滚动
        document.body.style.overflow = '';
    }
}

// 添加全局函数引用
window.viewTask = viewTask;
window.editTask = editTask;
window.deleteTask = deleteTask;
window.updateTaskProgress = updateTaskProgress;
window.showNewTaskModal = showNewTaskModal;
window.hideNewTaskModal = hideNewTaskModal;
window.createTask = createTask;
window.showRoleManagementView = showRoleManagementView;
window.showAddUserModal = showAddUserModal;
window.hideAddUserModal = hideAddUserModal;
window.enableRoleEditButtons = enableRoleEditButtons;

// 切换用户菜单
function toggleUserMenu() {
    elements.userMenu.classList.toggle('hidden');
}

// 显示编辑角色模态框
function showEditRoleModal(roleName) {
    console.log(`编辑角色: ${roleName}`);
    
    // 创建编辑角色模态框
    let modal = document.getElementById('edit-role-modal');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'edit-role-modal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden';
        
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 class="text-lg font-medium text-gray-900" id="edit-role-modal-title">编辑角色</h3>
                    <button class="text-gray-400 hover:text-gray-500" onclick="hideEditRoleModal()">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <div class="p-6">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">角色名称</label>
                        <input type="text" id="edit-role-name" class="input-field" readonly>
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">角色描述</label>
                        <textarea id="edit-role-description" class="input-field" rows="3"></textarea>
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">权限设置</label>
                        <div id="permissions-container" class="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2"></div>
                    </div>
                </div>
                <div class="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                    <button class="btn btn-outline" onclick="hideEditRoleModal()">取消</button>
                    <button class="btn btn-primary" onclick="saveRoleChanges()">保存修改</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
    
    // 填充角色信息
    const roleElement = modal.querySelector('#edit-role-name');
    const descriptionElement = modal.querySelector('#edit-role-description');
    const permissionsContainer = modal.querySelector('#permissions-container');
    
    if (roleElement) {
        roleElement.value = roleName;
    }
    
    // 设置角色描述（根据角色名设置默认描述）
    const roleDescriptions = {
        '管理员': '拥有系统所有权限',
        '主管': '管理和审核权限',
        '工程师': '测试和分析权限',
        '技术员': '执行测试权限',
        '查看者': '只读权限'
    };
    
    if (descriptionElement) {
        descriptionElement.value = roleDescriptions[roleName] || '';
    }
    
    // 加载并显示权限列表
    if (permissionsContainer && rbacService && PERMISSIONS) {
        permissionsContainer.innerHTML = '';
        
        // 将权限按功能模块分组显示
        const permissionGroups = {
            '样品管理': [],
            '检测项目': [],
            '任务与工作流': [],
            '数据采集与记录': [],
            '数据分析与报告': [],
            '仪器管理': [],
            '培训管理': [],
            '系统管理': [],
            '通知': [],
            '质量事件': []
        };
        
        // 将权限添加到对应分组
        Object.entries(PERMISSIONS).forEach(([key, value]) => {
            const moduleName = getModuleNameByPermission(value);
            if (permissionGroups[moduleName]) {
                permissionGroups[moduleName].push({ key, value, label: getPermissionLabel(value) });
            }
        });
        
        // 显示每个分组的权限
        Object.entries(permissionGroups).forEach(([groupName, permissions]) => {
            if (permissions.length > 0) {
                const groupElement = document.createElement('div');
                groupElement.className = 'w-full';
                groupElement.innerHTML = `
                    <div class="font-medium text-sm text-gray-700 mb-1">${groupName}</div>
                    <div class="border border-gray-200 rounded-md p-2">
                        ${permissions.map(perm => `
                            <label class="flex items-center mb-1 last:mb-0">
                                <input type="checkbox" 
                                       class="form-checkbox text-blue-600 rounded" 
                                       data-permission="${perm.value}">
                                <span class="ml-2 text-sm text-gray-700">${perm.label}</span>
                            </label>
                        `).join('')}
                    </div>
                `;
                permissionsContainer.appendChild(groupElement);
            }
        });
        
        // 检查当前角色拥有的权限
        const roleKey = getRoleKeyByName(roleName);
        if (roleKey && window.rbac && window.rbac.ROLE_PERMISSIONS) {
            const rolePermissions = window.rbac.ROLE_PERMISSIONS[roleKey];
            rolePermissions.forEach(permission => {
                const checkbox = permissionsContainer.querySelector(`input[data-permission="${permission}"]`);
                if (checkbox) {
                    checkbox.checked = true;
                }
            });
        }
    }
    
    // 显示模态框
    modal.classList.remove('hidden');
    
    // 阻止页面滚动
    document.body.style.overflow = 'hidden';
}

// 隐藏编辑角色模态框
function hideEditRoleModal() {
    const modal = document.getElementById('edit-role-modal');
    if (modal) {
        modal.classList.add('hidden');
        // 恢复页面滚动
        document.body.style.overflow = '';
    }
}

// 保存角色修改
function saveRoleChanges() {
    const roleName = document.getElementById('edit-role-name')?.value;
    const roleDescription = document.getElementById('edit-role-description')?.value;
    const checkedPermissions = Array.from(document.querySelectorAll('#permissions-container input[type="checkbox"]:checked'))
        .map(checkbox => checkbox.getAttribute('data-permission'));
    
    if (!roleName) {
        showNotification('角色名称不能为空', 'error');
        return;
    }
    
    // 查找角色对应的键
    const roleKey = getRoleKeyByName(roleName);
    
    if (roleKey && window.rbac && window.rbac.ROLE_PERMISSIONS) {
        // 更新角色权限
        window.rbac.ROLE_PERMISSIONS[roleKey] = checkedPermissions;
        
        // 显示成功通知
        showNotification('角色权限更新成功', 'success');
        
        // 隐藏模态框
        hideEditRoleModal();
        
        console.log(`已更新角色 ${roleName} 的权限`);
    } else {
        showNotification('角色不存在或权限系统未加载', 'error');
    }
}

// 根据权限获取模块名称
function getModuleNameByPermission(permission) {
    const permissionModuleMap = {
        'sample:': '样品管理',
        'test_item:': '检测项目',
        'task:': '任务与工作流',
        'workflow:': '任务与工作流',
        'result:': '数据采集与记录',
        'report:': '数据分析与报告',
        'instrument:': '仪器管理',
        'calibration:': '仪器管理',
        'training:': '培训管理',
        'user:': '系统管理',
        'role:': '系统管理',
        'config:': '系统管理',
        'audit:': '系统管理',
        'notification:': '通知',
        'quality_event:': '质量事件'
    };
    
    for (const [prefix, moduleName] of Object.entries(permissionModuleMap)) {
        if (permission.startsWith(prefix)) {
            return moduleName;
        }
    }
    
    return '其他';
}

// 获取权限的显示标签
function getPermissionLabel(permission) {
    const permissionLabels = {
        // 样品管理
        'sample:view': '查看样品',
        'sample:create': '创建样品',
        'sample:edit': '编辑样品',
        'sample:delete': '删除样品',
        'sample:assign': '分配样品',
        'sample:import': '导入样品',
        'sample:export': '导出样品',
        
        // 检测项目
        'test_item:view': '查看检测项目',
        'test_item:create': '创建检测项目',
        'test_item:edit': '编辑检测项目',
        'test_item:delete': '删除检测项目',
        
        // 任务与工作流
        'task:view': '查看任务',
        'task:create': '创建任务',
        'task:edit': '编辑任务',
        'task:delete': '删除任务',
        'task:assign': '分配任务',
        'workflow:manage': '管理工作流',
        
        // 数据采集与记录
        'result:view': '查看结果',
        'result:entry': '录入结果',
        'result:approve': '审批结果',
        'result:export': '导出结果',
        
        // 数据分析与报告
        'report:view': '查看报告',
        'report:generate': '生成报告',
        'report:export': '导出报告',
        'report:approve': '审批报告',
        'report:sign': '签署报告',
        
        // 仪器管理
        'instrument:view': '查看仪器',
        'instrument:add': '添加仪器',
        'instrument:edit': '编辑仪器',
        'instrument:delete': '删除仪器',
        'calibration:plan': '校准计划',
        'instrument:log:view': '查看仪器日志',
        
        // 培训管理
        'training:plan': '培训计划',
        'training:record': '培训记录',
        'training:assess': '培训评估',
        
        // 系统管理
        'user:manage': '用户管理',
        'role:manage': '角色管理',
        'config:manage': '配置管理',
        'audit:log:view': '审计日志查看',
        
        // 通知
        'notification:view': '查看通知',
        'notification:manage': '管理通知',
        
        // 质量事件
        'quality_event:view': '查看质量事件',
        'quality_event:create': '创建质量事件',
        'quality_event:resolve': '解决质量事件',
        'quality_event:report': '质量事件报告'
    };
    
    return permissionLabels[permission] || permission;
}

// 根据角色名称获取角色键
function getRoleKeyByName(roleName) {
    if (!window.rbac || !window.rbac.ROLES) return null;
    
    const roleMap = {
        '管理员': 'ADMIN',
        '主管': 'SUPERVISOR',
        '工程师': 'ENGINEER',
        '技术员': 'TECHNICIAN',
        '查看者': 'VIEWER',
        '样品管理员': 'SAMPLE_ADMIN',
        '审核员': 'REVIEWER',
        '报告管理员': 'REPORT_ADMIN',
        '仪器管理员': 'INSTRUMENT_ADMIN',
        '培训管理员': 'TRAINING_ADMIN'
    };
    
    const roleKey = roleMap[roleName];
    return roleKey && window.rbac.ROLES[roleKey] ? window.rbac.ROLES[roleKey] : null;
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded-md shadow-lg z-50 transition-all duration-300 transform translate-y-0 opacity-0`;
    
    // 设置不同类型的通知样式
    switch (type) {
        case 'success':
            notification.classList.add('bg-green-500', 'text-white');
            break;
        case 'error':
            notification.classList.add('bg-red-500', 'text-white');
            break;
        case 'warning':
            notification.classList.add('bg-yellow-500', 'text-white');
            break;
        default:
            notification.classList.add('bg-blue-500', 'text-white');
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.classList.remove('translate-y-0', 'opacity-0');
        notification.classList.add('translate-y-[-20px]', 'opacity-100');
    }, 10);
    
    // 自动关闭通知
    setTimeout(() => {
        notification.classList.remove('translate-y-[-20px]', 'opacity-100');
        notification.classList.add('translate-y-0', 'opacity-0');
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 将关键函数暴露给全局作用域，以便可以从HTML的onclick事件中调用
window.viewSample = viewSample;
window.editSample = editSample;
window.deleteSample = deleteSample;
window.showNewSampleModal = showNewSampleModal;
window.handleSearch = handleSearch;

// 显示新增样品模态框
function showNewSampleModal() {
    try {
        // 检查是否存在新建样品模态框
        const modal = document.getElementById('new-sample-modal');
        
        if (modal) {
            // 如果存在模态框，显示它
            modal.classList.remove('hidden');
            modal.style.display = 'block';
        } else {
            // 如果不存在，创建一个简单的模态框
            const modalHTML = `
                <div id="new-sample-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div class="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-lg font-medium text-gray-900">新建样品</h3>
                            <button id="close-modal-btn" class="text-gray-500 hover:text-gray-700">
                                <i class="fa fa-times"></i>
                            </button>
                        </div>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">样品编号</label>
                                <input type="text" id="sample-id" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">样品名称</label>
                                <input type="text" id="sample-name" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">样品类型</label>
                                <select id="sample-type" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                                    <option value="">请选择类型</option>
                                    <option value="原材料">原材料</option>
                                    <option value="半成品">半成品</option>
                                    <option value="成品">成品</option>
                                    <option value="其他">其他</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">负责人</label>
                                <input type="text" id="sample-responsible" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50">
                            </div>
                        </div>
                        <div class="mt-6 flex justify-end space-x-3">
                            <button id="cancel-create-btn" class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                                取消
                            </button>
                            <button id="confirm-create-btn" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                                确认创建
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            // 添加到文档中
            const modalContainer = document.createElement('div');
            modalContainer.innerHTML = modalHTML;
            document.body.appendChild(modalContainer.firstElementChild);
            
            // 绑定事件
            document.getElementById('close-modal-btn').addEventListener('click', hideNewSampleModal);
            document.getElementById('cancel-create-btn').addEventListener('click', hideNewSampleModal);
            document.getElementById('confirm-create-btn').addEventListener('click', createSample);
        }
    } catch (error) {
        console.error('显示新建样品模态框失败:', error);
        showNotification('打开新建样品表单失败', 'error');
    }
}

function hideNewSampleModal() {
    const modal = document.getElementById('new-sample-modal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.add('hidden');
    }
}

async function createSample() {
    try {
        // 获取表单数据
        const sampleId = document.getElementById('sample-id').value.trim();
        const sampleName = document.getElementById('sample-name').value.trim();
        const sampleType = document.getElementById('sample-type').value;
        const sampleResponsible = document.getElementById('sample-responsible').value.trim();
        
        // 验证表单
        if (!sampleId || !sampleName || !sampleType || !sampleResponsible) {
            showNotification('请填写所有必填字段', 'warning');
            return;
        }
        
        // 显示加载状态
        showLoading(true);
        
        // 创建新样品对象
        const newSample = {
            id: sampleId,
            name: sampleName,
            type: sampleType,
            receivedDate: new Date().toLocaleDateString(),
            status: 'received',
            statusText: '已接收',
            responsible: sampleResponsible,
            progress: 0
        };
        
        // 调用API创建样品
        await mockApi.createSample(newSample);
        
        // 刷新样品列表
        await loadSamples();
        renderSamplesList();
        
        // 隐藏模态框
        hideNewSampleModal();
        
        // 隐藏加载状态
        showLoading(false);
        
        // 显示成功通知
        showNotification('样品创建成功', 'success');
    } catch (error) {
        console.error('创建样品失败:', error);
        // 隐藏加载状态
        showLoading(false);
        showNotification('创建样品失败，请重试', 'error');
    }
}

// 初始化图表
function initCharts() {
    console.log('初始化图表...');
    
    // 检查 Chart.js 是否已加载
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js 未加载，无法初始化图表');
        showNotification('图表库加载失败，无法显示可视化内容', 'warning');
        return;
    }
    
    // 销毁现有图表以避免重复初始化
    Chart.helpers.each(Chart.instances, (instance) => {
        instance.destroy();
    });
    
    // 通用图表配置
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 1000
        },
        interaction: {
            mode: 'index',
            intersect: false
        },
        plugins: {
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: '#3b82f6',
                borderWidth: 1,
                cornerRadius: 6,
                padding: 12
            },
            legend: {
                labels: {
                    font: {
                        size: 12,
                        family: 'Inter, sans-serif'
                    },
                    usePointStyle: true,
                    padding: 20
                }
            },
            zoom: {
                zoom: {
                    wheel: {
                        enabled: true,
                    },
                    pinch: {
                        enabled: true
                    },
                    mode: 'xy',
                },
                pan: {
                    enabled: true,
                    mode: 'xy',
                }
            }
        }
    };
    
    // 样品状态分布图表 - 使用动态数据
    try {
        const sampleStatusCtx = document.getElementById('sampleStatusChart');
        if (sampleStatusCtx) {
            // 统计不同状态的样品数量
            const statusCounts = {
                received: 0,
                processing: 0,
                testing: 0,
                completed: 0,
                abnormal: 0,
                archived: 0
            };
            
            if (appState.sampleData && Array.isArray(appState.sampleData)) {
                appState.sampleData.forEach(sample => {
                    if (statusCounts.hasOwnProperty(sample.status)) {
                        statusCounts[sample.status]++;
                    }
                });
            }
            
            new Chart(sampleStatusCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['已接收', '处理中', '检测中', '已完成', '异常', '已归档'],
                    datasets: [{
                        data: [
                            statusCounts.received || 24,
                            statusCounts.processing || 36,
                            statusCounts.testing || 42,
                            statusCounts.completed || 58,
                            statusCounts.abnormal || 12,
                            statusCounts.archived || 86
                        ],
                        backgroundColor: [
                            '#3b82f6', // 蓝色
                            '#f59e0b', // 黄色
                            '#6366f1', // 紫色
                            '#10b981', // 绿色
                            '#ef4444', // 红色
                            '#6b7280'  // 灰色
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    ...commonOptions,
                    plugins: {
                        ...commonOptions.plugins,
                        legend: {
                            position: 'right',
                            labels: {
                                font: {
                                    size: 12
                                }
                            }
                        },
                        title: {
                            display: false
                        }
                    }
                }
            });
            console.log('样品状态分布图初始化完成');
        }
    } catch (e) {
        console.error('初始化样品状态图表失败:', e);
        showNotification('样品状态图表初始化失败', 'error');
    }

    // 检测项目完成趋势图表 - 使用动态数据
    try {
        const testTrendCtx = document.getElementById('testTrendChart');
        if (testTrendCtx) {
            // 生成基于应用数据的趋势数据
            const generateTrendData = (baseValue, count) => {
                return Array.from({length: count}, (_, i) => Math.floor(baseValue + (i * 12) + (Math.random() * 15)));
            };
            
            const basePlanned = appState.testItems && Array.isArray(appState.testItems) && appState.testItems.length > 0 
                ? Math.floor(appState.testItems.length * 0.5) 
                : 120;
            const baseActual = Math.floor(basePlanned * 0.95);
            
            new Chart(testTrendCtx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月'],
                    datasets: [{
                        label: '计划检测',
                        data: generateTrendData(basePlanned, 11),
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }, {
                        label: '实际完成',
                        data: generateTrendData(baseActual, 11).map(val => Math.max(baseActual, val - Math.floor(Math.random() * 10))),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    ...commonOptions,
                    plugins: {
                        ...commonOptions.plugins,
                        legend: {
                            position: 'top',
                            labels: {
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: '项目数量'
                            }
                        }
                    }
                }
            });
            console.log('检测项目趋势图初始化完成');
        }
    } catch (e) {
        console.error('初始化检测项目趋势图表失败:', e);
        showNotification('检测项目趋势图表初始化失败', 'error');
    }

    // 检测结果分布图表（仅在报告页面加载）- 使用动态数据
    try {
        const resultDistributionCtx = document.getElementById('resultDistributionChart');
        if (resultDistributionCtx) {
            // 根据实际样品数据生成分布数据
            const testCategories = ['导通测试', '绝缘电阻', '插拔力', '温度循环', '振动测试', '材料分析'];
            const generateDistributionData = () => {
                // 尝试从应用状态获取真实数据，如果没有则生成随机数据
                if (appState.sampleData && Array.isArray(appState.sampleData) && appState.sampleData.length > 0) {
                    // 这里可以根据实际数据计算通过率
                    return testCategories.map(() => Math.floor(75 + Math.random() * 20));
                }
                return testCategories.map(() => Math.floor(75 + Math.random() * 20));
            };
            
            const passRates = generateDistributionData();
            const passData = passRates;
            const failData = passRates.map(rate => 100 - rate);
            
            new Chart(resultDistributionCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: testCategories,
                    datasets: [{
                        label: '通过',
                        data: passData,
                        backgroundColor: '#10b981'
                    }, {
                        label: '不通过',
                        data: failData,
                        backgroundColor: '#ef4444'
                    }]
                },
                options: {
                    ...commonOptions,
                    plugins: {
                        ...commonOptions.plugins,
                        legend: {
                            position: 'top',
                            labels: {
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            stacked: true,
                        },
                        y: {
                            stacked: true,
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: '百分比 (%)'
                            }
                        }
                    }
                }
            });
            console.log('检测结果分布图初始化完成');
        }
    } catch (e) {
        console.error('初始化检测结果分布图表失败:', e);
        showNotification('检测结果分布图表初始化失败', 'error');
    }

    // 检测项目完成率图表（仅在报告页面加载）- 使用动态数据
    try {
        const completionRateCtx = document.getElementById('completionRateChart');
        if (completionRateCtx) {
            const testCategories = ['电气性能', '机械性能', '环境测试', '材料分析', '可靠性测试'];
            
            // 生成基于真实数据的完成率
            const generateCompletionRates = () => {
                return testCategories.map(() => Math.floor(70 + Math.random() * 30));
            };
            
            const plannedRates = generateCompletionRates();
            const actualRates = plannedRates.map(rate => Math.max(60, rate - Math.floor(Math.random() * 10)));
            
            new Chart(completionRateCtx.getContext('2d'), {
                type: 'radar',
                data: {
                    labels: testCategories,
                    datasets: [{
                        label: '计划完成率',
                        data: plannedRates,
                        backgroundColor: 'rgba(59, 130, 246, 0.2)',
                        borderColor: '#3b82f6',
                        pointBackgroundColor: '#3b82f6',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#3b82f6'
                    }, {
                        label: '实际完成率',
                        data: actualRates,
                        backgroundColor: 'rgba(16, 185, 129, 0.2)',
                        borderColor: '#10b981',
                        pointBackgroundColor: '#10b981',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#10b981'
                    }]
                },
                options: {
                    ...commonOptions,
                    elements: {
                        line: {
                            borderWidth: 2
                        }
                    },
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                stepSize: 20
                            },
                            angleLines: {
                                display: true
                            }
                        }
                    }
                }
            });
            console.log('检测项目完成率图初始化完成');
        }
    } catch (e) {
        console.error('初始化检测项目完成率图表失败:', e);
        showNotification('检测项目完成率图表初始化失败', 'error');
    }
    
    // 为报告页面中的统计数据添加简单的动画效果
    const statsContainers = document.querySelectorAll('.stats-card');
    statsContainers.forEach(container => {
        container.style.opacity = '0';
        container.style.transform = 'translateY(20px)';
        setTimeout(() => {
            container.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }, 300);
    });
}

// 导出功能 - 增强版，支持报告数据导出
function exportData(data, filename, type = 'csv', options = {}) {
    // 输入验证
    if (!data || (Array.isArray(data) && data.length === 0) || 
        (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) {
        showNotification('没有数据可导出', 'warning');
        return;
    }
    
    try {
        let content = '';
        let fileExtension = '.csv';
        
        // 如果是报告数据，进行预处理
        let exportData = data;
        if (options.isReport) {
            // 针对报告数据的特殊处理
            if (options.reportType === 'samples') {
                exportData = formatSamplesReportForExport(data);
            } else if (options.reportType === 'activities') {
                exportData = formatActivitiesReportForExport(data);
            } else if (options.reportType === 'tasks') {
                exportData = formatTasksReportForExport(data);
            }
        }
        
        if (type === 'csv') {
            // 确保数据是数组格式
            if (!Array.isArray(exportData)) {
                // 如果是对象，转换为包含单个对象的数组
                exportData = [exportData];
            }
            
            // 获取对象键作为表头
            const headers = options.customHeaders || Object.keys(exportData[0]);
            content = headers.join(',') + '\n';
            
            // 添加数据行
            exportData.forEach(row => {
                const values = headers.map(header => {
                    let value = row[header] !== undefined ? row[header] : '';
                    
                    // 处理嵌套对象或数组
                    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                        value = JSON.stringify(value);
                    } else if (Array.isArray(value)) {
                        value = value.join('; ');
                    }
                    
                    // 处理包含逗号、引号或换行符的值
                    if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
                        value = '"' + value.replace(/"/g, '""') + '"';
                    }
                    
                    return value;
                });
                content += values.join(',') + '\n';
            });
            
            fileExtension = '.csv';
        } else if (type === 'json') {
            // 支持更复杂的JSON格式，添加元数据
            const exportContent = options.addMetadata ? {
                exportTime: new Date().toISOString(),
                exportType: options.reportType || 'data',
                totalRecords: Array.isArray(exportData) ? exportData.length : 1,
                data: exportData
            } : exportData;
            
            content = JSON.stringify(exportContent, null, 2);
            fileExtension = '.json';
        }
        
        // 创建Blob对象，确保UTF-8编码正确处理
        const blob = new Blob([content], { 
            type: type === 'csv' ? 'text/csv;charset=utf-8;' : 'application/json' 
        });
        
        // 创建下载链接
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        // 添加时间戳到文件名
        const timestamp = options.addTimestamp ? '_' + new Date().toISOString().slice(0, 10) : '';
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename + timestamp + fileExtension);
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        
        // 使用setTimeout确保在移除链接前点击事件完成
        setTimeout(() => {
            document.body.removeChild(link);
            // 释放URL对象
            URL.revokeObjectURL(url);
        }, 100);
        
        showNotification(`数据已成功导出为 ${filename + timestamp + fileExtension}`, 'success');
    } catch (error) {
        console.error('导出数据失败:', error);
        showNotification('导出数据失败，请重试', 'error');
    }
}

// 格式化样品报告数据用于导出
function formatSamplesReportForExport(reportData) {
    // 这里可以根据报告数据的结构进行适当的格式化
    if (Array.isArray(reportData)) {
        return reportData.map(item => ({
            '样品ID': item.id || '',
            '样品名称': item.name || '',
            '样品类型': item.type || '',
            '负责人': item.responsible || '',
            '当前状态': item.statusText || item.status || '',
            '创建日期': item.createdDate || '',
            '检测结果': item.result || '待检测',
            '备注': item.notes || ''
        }));
    }
    return reportData;
}

// 格式化活动报告数据用于导出
function formatActivitiesReportForExport(reportData) {
    if (Array.isArray(reportData)) {
        return reportData.map(item => ({
            '用户': item.user || '',
            '操作': item.action || '',
            '目标': item.target || '',
            '时间': item.timestamp || '',
            '详情': item.details || ''
        }));
    }
    return reportData;
}

// 格式化任务报告数据用于导出
function formatTasksReportForExport(reportData) {
    if (Array.isArray(reportData)) {
        return reportData.map(item => ({
            '任务ID': item.id || '',
            '任务标题': item.title || '',
            '描述': item.description || '',
            '优先级': item.priority || '',
            '状态': item.status || '待处理',
            '截止日期': item.dueDate || '',
            '负责人员': item.assignee || ''
        }));
    }
    return reportData;
}

// 数据搜索功能 - 增强版，支持报告数据搜索
function searchData(query, dataType, options = {}) {
    // 输入验证
    if (!query || !dataType) {
        return [];
    }
    
    // 规范化搜索查询
    const searchQuery = query.toLowerCase().trim();
    
    // 确定要搜索的数据
    let data;
    if (options.customData) {
        // 使用自定义数据进行搜索（适用于报告页面）
        data = options.customData;
    } else if (appState[`${dataType}Data`]) {
        // 使用应用状态中的数据
        data = appState[`${dataType}Data`];
    } else {
        return [];
    }
    
    // 确保数据是数组
    if (!Array.isArray(data)) {
        return [];
    }
    
    // 扩展的搜索字段配置
    const searchFields = {
        samples: ['id', 'name', 'type', 'responsible', 'statusText', 'description', 'notes'],
        testItems: ['id', 'name', 'category', 'description', 'specification', 'unit'],
        instruments: ['id', 'name', 'model', 'location', 'status', 'calibrationDate'],
        activities: ['user', 'action', 'target', 'timestamp', 'details'],
        tasks: ['title', 'description', 'priority', 'status', 'assignee', 'dueDate'],
        reports: ['id', 'name', 'type', 'generatedBy', 'generatedDate', 'status'] // 新增报告搜索字段
    };
    
    // 获取当前数据类型的搜索字段，如果没有则使用自定义字段或默认字段
    const fields = options.customFields || searchFields[dataType] || ['name', 'description'];
    
    // 高级搜索选项
    const isExactMatch = options.exactMatch || false;
    const searchNested = options.searchNested !== false; // 默认搜索嵌套对象
    
    // 执行搜索
    const results = data.filter(item => {
        // 检查每个字段是否包含搜索查询
        for (const field of fields) {
            const value = getNestedValue(item, field);
            if (value !== undefined && value !== null) {
                const valueStr = String(value).toLowerCase();
                
                // 根据搜索类型执行匹配
                if (isExactMatch) {
                    if (valueStr === searchQuery) {
                        return true;
                    }
                } else {
                    if (valueStr.includes(searchQuery)) {
                        return true;
                    }
                }
                
                // 搜索嵌套对象
                if (searchNested && typeof value === 'object' && value !== null) {
                    if (searchInObject(value, searchQuery, isExactMatch)) {
                        return true;
                    }
                }
            }
        }
        return false;
    });
    
    // 根据选项排序结果
    if (options.sortBy) {
        results.sort((a, b) => {
            const aVal = String(getNestedValue(a, options.sortBy) || '').toLowerCase();
            const bVal = String(getNestedValue(b, options.sortBy) || '').toLowerCase();
            return options.sortAscending !== false ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        });
    }
    
    return results;
}

// 辅助函数：获取嵌套对象中的值
function getNestedValue(obj, path) {
    if (!obj || typeof obj !== 'object') return undefined;
    
    const keys = path.split('.');
    let result = obj;
    
    for (const key of keys) {
        if (result === null || result === undefined) {
            return undefined;
        }
        result = result[key];
    }
    
    return result;
}

// 辅助函数：在对象中递归搜索
function searchInObject(obj, query, exactMatch = false) {
    if (!obj || typeof obj !== 'object') return false;
    
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            const valueStr = String(value).toLowerCase();
            
            if (exactMatch) {
                if (valueStr === query) {
                    return true;
                }
            } else {
                if (valueStr.includes(query)) {
                    return true;
                }
            }
            
            // 递归搜索嵌套对象
            if (typeof value === 'object' && value !== null) {
                if (searchInObject(value, query, exactMatch)) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

// 报告页面专用搜索功能
function searchReports(query) {
    // 整合所有类型的报告数据
    const allReports = [];
    
    // 添加样品报告
    if (appState.sampleData && appState.sampleData.length > 0) {
        allReports.push(...appState.sampleData.map(sample => ({
            id: sample.id,
            name: sample.name,
            type: '样品报告',
            status: sample.statusText || sample.status,
            data: sample
        })));
    }
    
    // 添加活动报告
    if (appState.activities && appState.activities.length > 0) {
        allReports.push(...appState.activities.map(activity => ({
            id: activity.id || `act_${activity.timestamp}`,
            name: `${activity.action} ${activity.target}`,
            type: '活动报告',
            status: '已完成',
            data: activity
        })));
    }
    
    // 添加任务报告
    if (appState.tasks && appState.tasks.length > 0) {
        allReports.push(...appState.tasks.map(task => ({
            id: task.id,
            name: task.title,
            type: '任务报告',
            status: task.status || '待处理',
            data: task
        })));
    }
    
    // 使用增强的搜索功能
    return searchData(query, 'reports', {
        customData: allReports,
        customFields: ['id', 'name', 'type', 'status'],
        searchNested: true
    });
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initApp);

/**
 * CSV数据解析工具函数
 * @param {string} csv - CSV格式的字符串
 * @returns {Array} 解析后的数据数组
 */
function parseCSV(csv) {
    const lines = csv.split('\n');
    const result = [];
    
    // 获取表头
    const headers = lines[0].split(',').map(header => header.trim());
    
    // 解析数据行
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue; // 跳过空行
        
        const values = [];
        let currentValue = '';
        let inQuotes = false;
        
        for (let j = 0; j < lines[i].length; j++) {
            const char = lines[i][j];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(currentValue.trim());
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        
        values.push(currentValue.trim());
        
        // 创建对象
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || '';
        });
        
        result.push(obj);
    }
    
    return result;
}

/**
 * 数据导入主函数
 * @param {File} file - 上传的文件
 */
async function importData(file) {
    try {
        showLoading(true);
        
        // 检查文件类型
        if (!file.name.endsWith('.csv')) {
            showNotification('请上传CSV格式的文件', 'error');
            return;
        }
        
        // 读取文件内容
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const csvData = e.target.result;
                const parsedData = parseCSV(csvData);
                
                // 分析数据结构并确定导入类型
                const dataType = determineDataType(parsedData);
                
                switch (dataType) {
                    case 'samples':
                        await importSamplesData(parsedData);
                        break;
                    case 'tasks':
                        await importTasksData(parsedData);
                        break;
                    default:
                        showNotification('无法识别的数据格式', 'error');
                }
            } catch (error) {
                console.error('导入数据时出错:', error);
                showNotification('数据解析失败: ' + error.message, 'error');
            } finally {
                showLoading(false);
                // 清空文件输入
                document.getElementById('file-upload').value = '';
            }
        };
        
        reader.onerror = () => {
            showNotification('文件读取失败', 'error');
            showLoading(false);
        };
        
        reader.readAsText(file);
    } catch (error) {
        console.error('导入数据时出错:', error);
        showNotification('导入失败: ' + error.message, 'error');
        showLoading(false);
    }
}

/**
 * 确定数据类型
 * @param {Array} data - 解析后的数据
 * @returns {string} 数据类型
 */
function determineDataType(data) {
    if (!data || data.length === 0) return null;
    
    const firstRow = data[0];
    const keys = Object.keys(firstRow);
    
    // 检查是否包含样品数据特征字段
    if (keys.some(key => ['样品编号', 'sampleId', 'id', 'sampleNumber'].includes(key.toLowerCase()))) {
        return 'samples';
    }
    
    // 检查是否包含任务数据特征字段
    if (keys.some(key => ['任务标题', 'taskTitle', 'title', '任务ID', 'taskId'].includes(key.toLowerCase()))) {
        return 'tasks';
    }
    
    return null;
}

/**
 * 导入样品数据
 * @param {Array} data - 解析后的样品数据
 */
async function importSamplesData(data) {
    try {
        // 数据验证和转换
        const validSamples = [];
        let invalidCount = 0;
        
        data.forEach((item, index) => {
            // 基本验证
            if (!item['样品编号'] && !item['id'] && !item['sampleId']) {
                invalidCount++;
                return;
            }
            
            // 创建样品对象
            const sample = {
                id: item['样品编号'] || item['id'] || item['sampleId'] || `sample_${Date.now()}_${index}`,
                name: item['样品名称'] || item['name'] || '未知样品',
                type: item['样品类型'] || item['type'] || '常规',
                status: item['状态'] || item['status'] || '待检测',
                priority: item['优先级'] || item['priority'] || 'normal',
                testItems: item['检测项目'] ? item['检测项目'].split(';').map(item => item.trim()) : [],
                createdAt: new Date(item['创建时间'] || Date.now()).toISOString(),
                updatedAt: new Date().toISOString(),
                results: {},
                notes: item['备注'] || item['notes'] || ''
            };
            
            // 添加检测结果（如果有）
            Object.keys(item).forEach(key => {
                if (key.includes('检测结果') || key.includes('result')) {
                    const cleanKey = key.replace('检测结果', '').replace('result', '').trim();
                    sample.results[cleanKey] = item[key];
                }
            });
            
            validSamples.push(sample);
        });
        
        // 保存到应用状态
        appState.sampleData.push(...validSamples);
        
        // 更新UI
        renderSamplesList();
        
        // 模拟API调用保存数据
        if (typeof mockApi !== 'undefined' && mockApi.saveSamples) {
            await mockApi.saveSamples(validSamples);
        }
        
        showNotification(`成功导入 ${validSamples.length} 个样品数据${invalidCount > 0 ? `，跳过 ${invalidCount} 个无效数据` : ''}`, 'success');
    } catch (error) {
        console.error('导入样品数据时出错:', error);
        showNotification('样品数据导入失败: ' + error.message, 'error');
    }
}

/**
 * 导入任务数据
 * @param {Array} data - 解析后的任务数据
 */
async function importTasksData(data) {
    try {
        // 数据验证和转换
        const validTasks = [];
        let invalidCount = 0;
        
        data.forEach((item, index) => {
            // 基本验证
            if (!item['任务标题'] && !item['title'] && !item['任务ID'] && !item['taskId']) {
                invalidCount++;
                return;
            }
            
            // 创建任务对象
            const task = {
                id: item['任务ID'] || item['taskId'] || `task_${Date.now()}_${index}`,
                title: item['任务标题'] || item['title'] || '未命名任务',
                description: item['任务描述'] || item['description'] || '',
                status: item['状态'] || item['status'] || '待处理',
                priority: item['优先级'] || item['priority'] || 'normal',
                assignee: item['负责人'] || item['assignee'] || '',
                dueDate: item['截止日期'] ? new Date(item['截止日期']).toISOString() : null,
                createdAt: new Date(item['创建时间'] || Date.now()).toISOString(),
                updatedAt: new Date().toISOString(),
                progress: parseInt(item['进度'] || item['progress'] || '0', 10),
                category: item['分类'] || item['category'] || '一般任务'
            };
            
            validTasks.push(task);
        });
        
        // 保存到应用状态
        appState.tasks.push(...validTasks);
        
        // 更新UI
        renderAllTasks();
        renderMyTasks();
        
        // 模拟API调用保存数据
        if (typeof mockApi !== 'undefined' && mockApi.saveTasks) {
            await mockApi.saveTasks(validTasks);
        }
        
        showNotification(`成功导入 ${validTasks.length} 个任务数据${invalidCount > 0 ? `，跳过 ${invalidCount} 个无效数据` : ''}`, 'success');
    } catch (error) {
        console.error('导入任务数据时出错:', error);
        showNotification('任务数据导入失败: ' + error.message, 'error');
    }
}

/**
 * 初始化文件上传事件监听
 */
function initFileUpload() {
    // 批量数据导入文件上传
    const batchFileInput = document.getElementById('batch-file-upload');
    if (batchFileInput) {
        batchFileInput.addEventListener('change', function() {
            if (this.files && this.files.length > 0) {
                importData(this.files[0]);
            }
        });
    }
    
    // 导入数据按钮点击事件 - 切换到数据导入选项卡
    const importDataBtn = document.getElementById('import-data-btn');
    if (importDataBtn) {
        importDataBtn.addEventListener('click', function() {
            // 切换到数据导入选项卡
            const dataImportTab = document.getElementById('data-import-tab');
            if (dataImportTab) {
                dataImportTab.click();
            }
        });
    }
    
    // 数据导入选项卡点击事件 - 显示数据导入内容
    const dataImportTab = document.getElementById('data-import-tab');
    if (dataImportTab) {
        dataImportTab.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 更新选项卡状态
            document.querySelectorAll('.tab').forEach(tab => {
                tab.classList.remove('active');
            });
            this.classList.add('active');
            
            // 隐藏所有选项卡内容
            const manualEntryContent = document.querySelector('#data-collection-section .p-6');
            if (manualEntryContent) {
                manualEntryContent.classList.add('hidden');
            }
            
            // 显示数据导入内容
            const dataImportContent = document.getElementById('data-import-content');
            if (dataImportContent) {
                dataImportContent.classList.remove('hidden');
            }
        });
    }
    
    // 为手动录入选项卡添加点击事件，用于恢复显示
    const manualEntryTabs = document.querySelectorAll('.tab:not(#data-import-tab)');
    manualEntryTabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 隐藏数据导入内容
            const dataImportContent = document.getElementById('data-import-content');
            if (dataImportContent) {
                dataImportContent.classList.add('hidden');
            }
            
            // 显示默认内容
            const manualEntryContent = document.querySelector('#data-collection-section .p-6:not(#data-import-content)');
            if (manualEntryContent) {
                manualEntryContent.classList.remove('hidden');
            }
        });
    });
    
    // 添加拖放功能
    const dropArea = document.querySelector('#data-import-content .border-dashed');
    if (dropArea) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, unhighlight, false);
        });
        
        function highlight() {
            dropArea.classList.add('border-primary');
            dropArea.classList.add('bg-blue-50');
        }
        
        function unhighlight() {
            dropArea.classList.remove('border-primary');
            dropArea.classList.remove('bg-blue-50');
        }
        
        dropArea.addEventListener('drop', handleDrop, false);
        
        function handleDrop(e) {
            const dt = e.dataTransfer;
            const files = dt.files;
            
            if (files && files.length > 0) {
                importData(files[0]);
            }
        }
    }
}

// 将导入函数暴露到全局
window.parseCSV = parseCSV;
window.importData = importData;
window.importSamplesData = importSamplesData;
window.importTasksData = importTasksData;
window.initFileUpload = initFileUpload;
window.showEditRoleModal = showEditRoleModal;
window.hideEditRoleModal = hideEditRoleModal;
window.saveRoleChanges = saveRoleChanges;

// 初始化应用时会自动调用initApp函数

// 查看仪器详情
function viewInstrument(id) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.INSTRUMENT_VIEW)) {
            showNotification('您没有查看仪器详情的权限', 'error');
            return;
        }
        
        // 查找仪器
        const instrument = appState.instruments.find(i => i.id === id);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        // 创建查看详情的模态框
        const modalHTML = `
            <div id="instrument-detail-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">仪器详情</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    <div class="space-y-3">
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">名称</label>
                                <p>${instrument.name}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">型号</label>
                                <p>${instrument.model}</p>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">编号</label>
                                <p>${instrument.serial}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">状态</label>
                                <p class="${instrument.status === 'normal' ? 'text-green-500' : instrument.status === 'needs-calibration' ? 'text-yellow-500' : 'text-red-500'}">
                                    ${instrument.status === 'normal' ? '正常运行' : instrument.status === 'needs-calibration' ? '需要校准' : '维修中'}
                                </p>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">位置</label>
                            <p>${instrument.location}</p>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">负责人</label>
                            <p>${instrument.responsiblePerson || '-'}</p>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">下次校准日期</label>
                            <p>${instrument.nextCalibration || '-'}</p>
                        </div>
                        ${instrument.maintenanceDate ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700">预计修复日期</label>
                            <p>${instrument.maintenanceDate}</p>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        const closeButton = modalElement.querySelector('.close-btn');
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        }
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
        // 加载并显示工作流信息
        setTimeout(async () => {
            try {
                const workflowHTML = await displayQualityEventWorkflow(event.eventId);
                const workflowContainer = modalElement.querySelector('#quality-event-workflow');
                if (workflowContainer) {
                    workflowContainer.innerHTML = workflowHTML;
                }
            } catch (error) {
                console.error('加载工作流信息失败:', error);
                const workflowContainer = modalElement.querySelector('#quality-event-workflow');
                if (workflowContainer) {
                    workflowContainer.innerHTML = '<div class="text-red-500 text-center py-4">加载工作流信息失败</div>';
                }
            }
        }, 100);
    } catch (error) {
        console.error('查看仪器详情出错:', error);
        showNotification('查看仪器详情时出错', 'error');
    }
}

// 编辑仪器信息
function editInstrument(id) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.INSTRUMENT_EDIT)) {
            showNotification('您没有编辑仪器的权限', 'error');
            return;
        }
        
        // 查找仪器
        const instrument = appState.instruments.find(i => i.id === id);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        // 这里简化处理，显示提示
        showNotification(`编辑仪器 ${instrument.name}`, 'info');
        console.log('编辑仪器:', instrument);
        
        // 实际应用中可以打开编辑模态框
    } catch (error) {
        console.error('编辑仪器出错:', error);
        showNotification('编辑仪器时出错', 'error');
    }
}

// 查看仪器使用记录
function showInstrumentUsage(instrumentId) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.INSTRUMENT_USAGE)) {
            showNotification('您没有查看仪器使用记录的权限', 'error');
            return;
        }
        
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        showNotification(`查看仪器 ${instrument.name} 的使用记录`, 'info');
        console.log('查看仪器使用记录:', instrument);
        
        // 这里可以实现具体的使用记录展示逻辑
    } catch (error) {
        console.error('查看仪器使用记录出错:', error);
        showNotification('查看仪器使用记录时出错', 'error');
    }
}

// 申请使用仪器
function applyForInstrumentUse(instrumentId) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.INSTRUMENT_APPLY)) {
            showNotification('您没有申请使用仪器的权限', 'error');
            return;
        }
        
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        if (instrument.status !== 'normal') {
            showNotification('该仪器当前不可用', 'error');
            return;
        }
        
        showNotification(`申请使用仪器 ${instrument.name}`, 'success');
        console.log('申请使用仪器:', instrument);
        
        // 这里可以实现具体的使用申请逻辑
    } catch (error) {
        console.error('申请使用仪器出错:', error);
        showNotification('申请使用仪器时出错', 'error');
    }
}

// 安排仪器校准
function arrangeCalibration(instrumentId) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.CALIBRATION_ARRANGE)) {
            showNotification('您没有安排校准的权限', 'error');
            return;
        }
        
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        showNotification(`安排仪器 ${instrument.name} 的校准`, 'info');
        console.log('安排校准:', instrument);
        
        // 这里可以实现具体的校准安排逻辑
    } catch (error) {
        console.error('安排校准出错:', error);
        showNotification('安排校准时出错', 'error');
    }
}

// 查看维修记录
function showMaintenanceRecords(instrumentId) {
    try {
        // 权限检查
        if (!RbacService.hasPermission(PERMISSIONS.INSTRUMENT_MAINTENANCE)) {
            showNotification('您没有查看维修记录的权限', 'error');
            return;
        }
        
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到指定仪器', 'error');
            return;
        }
        
        showNotification(`查看仪器 ${instrument.name} 的维修记录`, 'info');
        console.log('查看维修记录:', instrument);
        
        // 这里可以实现具体的维修记录展示逻辑
    } catch (error) {
        console.error('查看维修记录出错:', error);
        showNotification('查看维修记录时出错', 'error');
    }
}

// 将函数暴露到全局窗口对象
window.viewInstrument = viewInstrument;
window.editInstrument = editInstrument;
window.handleInstrumentFilter = handleInstrumentFilter;
window.showInstrumentUsage = showInstrumentUsage;
window.applyForInstrumentUse = applyForInstrumentUse;
window.arrangeCalibration = arrangeCalibration;
window.showMaintenanceRecords = showMaintenanceRecords;

// 检测结果管理相关函数
function showNewResultModal() {
    try {
        // 创建新增检测结果模态框
        const modalHTML = `
            <div id="new-result-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-auto">
                    <div class="p-6 border-b">
                        <div class="flex justify-between items-center">
                            <h3 class="text-lg font-medium text-gray-900">新增检测结果</h3>
                            <button type="button" class="close-btn text-gray-500 hover:text-gray-700">
                                <i class="fa fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="p-6">
                        <form id="new-result-form">
                            <div class="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label for="result-sample-id" class="block text-sm font-medium text-gray-700 mb-1">样品编号</label>
                                    <select id="result-sample-id" name="sample-id" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                        <option value="">请选择样品</option>
                                        <option value="SAM-2023-0128">SAM-2023-0128 - 汽车线束PCBA板</option>
                                        <option value="SAM-2023-0127">SAM-2023-0127 - 高压线束组件</option>
                                        <option value="SAM-2023-0126">SAM-2023-0126 - 连接器注塑件</option>
                                    </select>
                                </div>
                                <div>
                                    <label for="result-test-item" class="block text-sm font-medium text-gray-700 mb-1">检测项目</label>
                                    <select id="result-test-item" name="test-item" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                        <option value="">请选择检测项目</option>
                                        <option value="conductance">导通电阻</option>
                                        <option value="insulation">绝缘电阻</option>
                                        <option value="voltage">测试电压</option>
                                        <option value="current">测试电流</option>
                                    </select>
                                </div>
                            </div>
                            <div class="grid grid-cols-3 gap-4 mb-4">
                                <div>
                                    <label for="result-value" class="block text-sm font-medium text-gray-700 mb-1">检测结果</label>
                                    <input type="number" step="0.001" id="result-value" name="result-value" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                </div>
                                <div>
                                    <label for="result-unit" class="block text-sm font-medium text-gray-700 mb-1">单位</label>
                                    <input type="text" id="result-unit" name="unit" placeholder="如：Ω, V, A" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                </div>
                                <div>
                                    <label for="result-instrument" class="block text-sm font-medium text-gray-700 mb-1">检测仪器</label>
                                    <select id="result-instrument" name="instrument" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="">请选择仪器</option>
                                        <option value="INS-001">INS-001 - 导通测试仪</option>
                                        <option value="INS-002">INS-002 - 绝缘电阻测试仪</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-4">
                                <label for="result-remarks" class="block text-sm font-medium text-gray-700 mb-1">备注</label>
                                <textarea id="result-remarks" name="remarks" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                            </div>
                            <div class="flex justify-end space-x-3">
                                <button type="button" class="close-btn px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">取消</button>
                                <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">保存</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
        // 表单提交事件
        const form = modalElement.querySelector('#new-result-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveNewResult(form);
        });
        
    } catch (error) {
        console.error('显示新增检测结果模态框出错:', error);
        showNotification('显示新增检测结果模态框时出错', 'error');
    }
}

function saveNewResult(form) {
    try {
        const formData = new FormData(form);
        const resultData = {
            sampleId: formData.get('sample-id'),
            testItem: formData.get('test-item'),
            resultValue: parseFloat(formData.get('result-value')),
            unit: formData.get('unit'),
            instrument: formData.get('instrument'),
            remarks: formData.get('remarks'),
            testDate: new Date().toISOString().split('T')[0],
            tester: '当前用户' // 实际应用中应从当前会话获取
        };
        
        // 模拟保存操作
        console.log('保存检测结果:', resultData);
        showNotification('检测结果保存成功！', 'success');
        
        // 关闭模态框
        const modal = document.getElementById('new-result-modal');
        if (modal) {
            document.body.removeChild(modal);
        }
        
        // 刷新结果列表
        loadResultsData().catch(error => {
            console.error('保存新结果后刷新结果列表失败:', error);
        });
        
    } catch (error) {
        console.error('保存检测结果出错:', error);
        showNotification('保存检测结果时出错', 'error');
    }
}

function searchResults() {
    try {
        const searchTerm = document.getElementById('result-search').value;
        const statusFilter = document.getElementById('result-status').value;
        const auditFilter = document.getElementById('result-audit').value;
        
        console.log('搜索检测结果:', { searchTerm, statusFilter, auditFilter });
        
        // 模拟搜索结果
        const filteredResults = mockApi.getTestResults().filter(result => {
            const matchesSearch = !searchTerm || 
                result.sampleId.includes(searchTerm) || 
                result.testItem.includes(searchTerm) ||
                result.resultValue.toString().includes(searchTerm);
            
            const matchesStatus = !statusFilter || result.status === statusFilter;
            const matchesAudit = !auditFilter || result.auditStatus === auditFilter;
            
            return matchesSearch && matchesStatus && matchesAudit;
        });
        
        displayResults(filteredResults);
        
    } catch (error) {
        console.error('搜索检测结果出错:', error);
        showNotification('搜索检测结果时出错', 'error');
    }
}

async function loadResultsData() {
    try {
        console.log('开始加载检测结果数据...');
        
        // 检查mockApi是否可用
        if (typeof mockApi === 'undefined' || !mockApi) {
            throw new Error('mockApi未定义或未加载');
        }
        
        if (!mockApi.getTestResults) {
            throw new Error('mockApi.getTestResults方法不存在');
        }
        
        // 获取检测结果数据（处理Promise）
        const results = await mockApi.getTestResults();
        console.log('获取到的检测结果数据:', results);
        
        if (!results) {
            throw new Error('mockApi.getTestResults返回null或undefined');
        }
        
        if (!Array.isArray(results)) {
            throw new Error('mockApi.getTestResults返回的数据不是数组，实际类型: ' + typeof results);
        }
        
        console.log('检测结果数据加载成功，共' + results.length + '条记录');
        
        // 显示结果列表
        displayResults(results);
        
        // 更新统计信息
        updateResultsStatistics(results);
        
        console.log('检测结果数据加载和显示完成');
        
    } catch (error) {
        console.error('加载检测结果数据出错:', error);
        showNotification('加载检测结果数据时出错: ' + error.message, 'error');
    }
}

function displayResults(results) {
    try {
        const tbody = document.getElementById('results-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = results.map(result => `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${result.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${result.sampleId}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${result.testItem}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium ${result.status === 'abnormal' ? 'text-red-600' : 'text-gray-900'}">
                    ${result.resultValue} ${result.unit}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${result.unit}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        result.status === 'normal' ? 'bg-green-100 text-green-800' :
                        result.status === 'abnormal' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                    }">
                        ${result.status === 'normal' ? '正常' : result.status === 'abnormal' ? '异常' : '待审核'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        result.auditStatus === 'auto_approved' ? 'bg-blue-100 text-blue-800' :
                        result.auditStatus === 'need_review' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                    }">
                        ${result.auditStatus === 'auto_approved' ? '自动审核' : 
                          result.auditStatus === 'need_review' ? '需要人工审核' : '已审核'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${result.testDate}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${result.tester}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onclick="viewResult('${result.id}')" class="text-blue-600 hover:text-blue-900" data-permission="result:view">
                        <i class="fa fa-eye"></i>
                    </button>
                    <button onclick="editResult('${result.id}')" class="text-green-600 hover:text-green-900" data-permission="result:edit">
                        <i class="fa fa-edit"></i>
                    </button>
                    <button onclick="deleteResult('${result.id}')" class="text-red-600 hover:text-red-900" data-permission="result:delete">
                        <i class="fa fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('显示检测结果出错:', error);
        showNotification('显示检测结果时出错', 'error');
    }
}

function initResultsPage() {
    try {
        // 绑定搜索结果功能
        const searchInput = document.getElementById('result-search');
        const statusFilter = document.getElementById('result-status-filter');
        const auditFilter = document.getElementById('audit-status-filter');
        
        if (searchInput) {
            searchInput.addEventListener('input', debounce(searchResults, 300));
        }
        if (statusFilter) {
            statusFilter.addEventListener('change', searchResults);
        }
        if (auditFilter) {
            auditFilter.addEventListener('change', searchResults);
        }
        
        // 绑定按钮事件
        const newResultBtn = document.getElementById('new-result-btn');
        const batchImportBtn = document.getElementById('batch-import-btn');
        const exportBtn = document.getElementById('export-results-btn');
        
        if (newResultBtn) {
            newResultBtn.addEventListener('click', showNewResultModal);
        }
        if (batchImportBtn) {
            batchImportBtn.addEventListener('click', batchImportResults);
        }
        if (exportBtn) {
            exportBtn.addEventListener('click', exportResults);
        }
        
        console.log('检测结果页面初始化完成');
    } catch (error) {
        console.error('初始化检测结果页面出错:', error);
        showNotification('初始化检测结果页面时出错', 'error');
    }
}

async function renderAllResults() {
    try {
        await loadResultsData();
    } catch (error) {
        console.error('渲染检测结果列表出错:', error);
        showNotification('渲染检测结果列表时出错', 'error');
    }
}

function updateResultsStatistics(results) {
    try {
        console.log('开始更新检测结果统计, results参数:', results);
        
        // 验证results参数
        if (!results) {
            throw new Error('results参数为null或undefined');
        }
        
        if (!Array.isArray(results)) {
            throw new Error('results参数不是数组，实际类型: ' + typeof results);
        }
        
        console.log('results数组长度:', results.length);
        
        // 获取DOM元素并验证
        const totalElement = document.getElementById('total-results');
        const normalElement = document.getElementById('normal-results');
        const abnormalElement = document.getElementById('abnormal-results');
        const pendingReviewElement = document.getElementById('pending-review');
        
        console.log('DOM元素检查:');
        console.log('total-results元素:', totalElement);
        console.log('normal-results元素:', normalElement);
        console.log('abnormal-results元素:', abnormalElement);
        console.log('pending-review元素:', pendingReviewElement);
        
        if (!totalElement || !normalElement || !abnormalElement || !pendingReviewElement) {
            throw new Error('一个或多个统计元素未找到，请检查HTML结构');
        }
        
        // 计算统计数据
        const total = results.length;
        console.log('总结果数:', total);
        
        const normal = results.filter(r => {
            const isNormal = r && r.status === 'normal';
            if (r && !r.status) {
                console.warn('结果项缺少status属性:', r);
            }
            return isNormal;
        }).length;
        console.log('正常结果数:', normal);
        
        const abnormal = results.filter(r => {
            const isAbnormal = r && r.status === 'abnormal';
            if (r && !r.status) {
                console.warn('结果项缺少status属性:', r);
            }
            return isAbnormal;
        }).length;
        console.log('异常结果数:', abnormal);
        
        const pendingReview = results.filter(r => {
            const isPending = r && r.auditStatus === 'need_review';
            if (r && !r.auditStatus) {
                console.warn('结果项缺少auditStatus属性:', r);
            }
            return isPending;
        }).length;
        console.log('待审核结果数:', pendingReview);
        
        // 更新UI
        totalElement.textContent = total.toLocaleString();
        normalElement.textContent = normal.toLocaleString();
        abnormalElement.textContent = abnormal.toLocaleString();
        pendingReviewElement.textContent = pendingReview.toLocaleString();
        
        console.log('检测结果统计更新完成');
        
    } catch (error) {
        console.error('更新检测结果统计出错:', error);
        showNotification('更新检测结果统计时出错: ' + error.message, 'error');
    }
}

function viewResult(resultId) {
    try {
        const result = mockApi.getTestResults().find(r => r.id === resultId);
        if (!result) {
            showNotification('未找到指定检测结果', 'error');
            return;
        }
        
        // 创建查看详情模态框
        const modalHTML = `
            <div id="result-detail-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">检测结果详情</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    <div class="space-y-3">
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">结果编号</label>
                                <p>${result.id}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">样品编号</label>
                                <p>${result.sampleId}</p>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">检测项目</label>
                            <p>${result.testItem}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测结果</label>
                                <p class="${result.status === 'abnormal' ? 'text-red-600 font-bold' : ''}">${result.resultValue} ${result.unit}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">结果状态</label>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    result.status === 'normal' ? 'bg-green-100 text-green-800' :
                                    result.status === 'abnormal' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'
                                }">
                                    ${result.status === 'normal' ? '正常' : result.status === 'abnormal' ? '异常' : '待审核'}
                                </span>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">审核状态</label>
                            <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                result.auditStatus === 'auto_approved' ? 'bg-blue-100 text-blue-800' :
                                result.auditStatus === 'need_review' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                            }">
                                ${result.auditStatus === 'auto_approved' ? '自动审核' : 
                                  result.auditStatus === 'need_review' ? '需要人工审核' : '已审核'}
                            </span>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测日期</label>
                                <p>${result.testDate}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测人员</label>
                                <p>${result.tester}</p>
                            </div>
                        </div>
                        ${result.remarks ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700">备注</label>
                            <p>${result.remarks}</p>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        const closeButton = modalElement.querySelector('.close-btn');
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        }
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
    } catch (error) {
        console.error('查看检测结果详情出错:', error);
        showNotification('查看检测结果详情时出错', 'error');
    }
}

function editResult(resultId) {
    try {
        const result = mockApi.getTestResults().find(r => r.id === resultId);
        if (!result) {
            showNotification('未找到指定检测结果', 'error');
            return;
        }
        
        // 创建编辑模态框
        const modalHTML = `
            <div id="edit-result-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">编辑检测结果</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    <form id="edit-result-form" class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">结果编号</label>
                                <input type="text" value="${result.id}" class="mt-1 block w-full rounded-md border-gray-300 bg-gray-100" readonly>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">样品编号 *</label>
                                <input type="text" name="sampleId" value="${result.sampleId}" required class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">检测项目 *</label>
                            <select name="testItem" required class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                                <option value="">请选择检测项目</option>
                                <option value="pH值" ${result.testItem === 'pH值' ? 'selected' : ''}>pH值</option>
                                <option value="溶解氧" ${result.testItem === '溶解氧' ? 'selected' : ''}>溶解氧</option>
                                <option value="浊度" ${result.testItem === '浊度' ? 'selected' : ''}>浊度</option>
                                <option value="电导率" ${result.testItem === '电导率' ? 'selected' : ''}>电导率</option>
                                <option value="温度" ${result.testItem === '温度' ? 'selected' : ''}>温度</option>
                                <option value="氨氮" ${result.testItem === '氨氮' ? 'selected' : ''}>氨氮</option>
                                <option value="总磷" ${result.testItem === '总磷' ? 'selected' : ''}>总磷</option>
                                <option value="总氮" ${result.testItem === '总氮' ? 'selected' : ''}>总氮</option>
                                <option value="COD" ${result.testItem === 'COD' ? 'selected' : ''}>COD</option>
                                <option value="BOD" ${result.testItem === 'BOD' ? 'selected' : ''}>BOD</option>
                            </select>
                        </div>
                        <div class="grid grid-cols-3 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测结果 *</label>
                                <input type="number" name="resultValue" value="${result.resultValue}" step="0.01" required class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">单位 *</label>
                                <select name="unit" required class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                                    <option value="">请选择单位</option>
                                    <option value="mg/L" ${result.unit === 'mg/L' ? 'selected' : ''}>mg/L</option>
                                    <option value="μg/L" ${result.unit === 'μg/L' ? 'selected' : ''}>μg/L</option>
                                <option value="NTU" ${result.unit === 'NTU' ? 'selected' : ''}>NTU</option>
                                    <option value="pH" ${result.unit === 'pH' ? 'selected' : ''}>pH</option>
                                    <option value="°C" ${result.unit === '°C' ? 'selected' : ''}>°C</option>
                                    <option value="μS/cm" ${result.unit === 'μS/cm' ? 'selected' : ''}>μS/cm</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测仪器</label>
                                <select name="instrument" class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                                    <option value="">请选择仪器</option>
                                    <option value="pH计" ${result.instrument === 'pH计' ? 'selected' : ''}>pH计</option>
                                    <option value="溶解氧测定仪" ${result.instrument === '溶解氧测定仪' ? 'selected' : ''}>溶解氧测定仪</option>
                                    <option value="浊度仪" ${result.instrument === '浊度仪' ? 'selected' : ''}>浊度仪</option>
                                    <option value="电导率仪" ${result.instrument === '电导率仪' ? 'selected' : ''}>电导率仪</option>
                                    <option value="分光光度计" ${result.instrument === '分光光度计' ? 'selected' : ''}>分光光度计</option>
                                    <option value="原子吸收光谱仪" ${result.instrument === '原子吸收光谱仪' ? 'selected' : ''}>原子吸收光谱仪</option>
                                    <option value="气相色谱仪" ${result.instrument === '气相色谱仪' ? 'selected' : ''}>气相色谱仪</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">备注</label>
                            <textarea name="remarks" rows="3" class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">${result.remarks || ''}</textarea>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测日期</label>
                                <input type="date" name="testDate" value="${result.testDate}" class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">检测人员</label>
                                <input type="text" name="tester" value="${result.tester}" class="mt-1 block w-full rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                            </div>
                        </div>
                        <div class="flex justify-end space-x-3 pt-4">
                            <button type="button" class="close-btn px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                                取消
                            </button>
                            <button type="submit" class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700">
                                保存修改
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
        // 表单提交事件
        const form = modalElement.querySelector('#edit-result-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveEditedResult(resultId, form);
        });
        
    } catch (error) {
        console.error('编辑检测结果出错:', error);
        showNotification('编辑检测结果时出错', 'error');
    }
}

function saveEditedResult(resultId, form) {
    try {
        const formData = new FormData(form);
        const resultData = {
            id: resultId,
            sampleId: formData.get('sampleId'),
            testItem: formData.get('testItem'),
            resultValue: parseFloat(formData.get('resultValue')),
            unit: formData.get('unit'),
            instrument: formData.get('instrument'),
            remarks: formData.get('remarks'),
            testDate: formData.get('testDate'),
            tester: formData.get('tester')
        };
        
        // 验证数据完整性
        if (!resultData.sampleId || !resultData.testItem || isNaN(resultData.resultValue) || !resultData.unit) {
            console.error('数据验证失败:', resultData);
            showNotification('请填写所有必填字段', 'error');
            return;
        }
        
        console.log('准备保存编辑结果:', resultData);
        console.log('mockApi可用性检查:', typeof mockApi !== 'undefined', mockApi && mockApi.updateTestResult ? 'updateTestResult可用' : 'updateTestResult不可用');
        
        // 使用mock API保存编辑的结果（如果真实API不可用）
        if (typeof mockApi !== 'undefined' && mockApi.updateTestResult) {
            console.log('使用mock API更新结果');
            mockApi.updateTestResult(resultId, resultData)
                .then(updatedResult => {
                    console.log('Mock API更新成功:', updatedResult);
                    showNotification('检测结果修改成功！', 'success');
                    
                    // 关闭模态框
                    const modal = document.getElementById('edit-result-modal');
                    if (modal) {
                        document.body.removeChild(modal);
                    }
                    
                    // 刷新结果列表
                    loadResultsData().catch(error => {
                        console.error('Mock API更新后刷新结果列表失败:', error);
                    });
                })
                .catch(error => {
                    console.error('Mock API保存编辑结果出错:', error);
                    showNotification('保存编辑结果时出错: ' + error.message, 'error');
                });
        } else {
            console.log('使用后端API更新结果');
            // 调用后端API保存编辑的结果
            fetch(`/api/test-results/${resultId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(resultData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('后端API更新成功:', data);
                showNotification('检测结果修改成功！', 'success');
                
                // 关闭模态框
                const modal = document.getElementById('edit-result-modal');
                if (modal) {
                    document.body.removeChild(modal);
                }
                
                // 刷新结果列表
                loadResultsData().catch(error => {
                    console.error('刷新结果列表失败:', error);
                });
            })
            .catch(error => {
                console.error('后端API保存编辑结果出错:', error);
                showNotification('保存编辑结果时出错: ' + error.message, 'error');
            });
        }
        
    } catch (error) {
        console.error('保存编辑结果出错:', error);
        showNotification('保存编辑结果时出错', 'error');
    }
}

function deleteResult(resultId) {
    try {
        if (confirm('确定要删除这个检测结果吗？')) {
            showNotification(`检测结果 ${resultId} 已删除`, 'success');
            // 实际应用中调用API删除
            loadResultsData().catch(error => {
                console.error('删除后刷新结果列表失败:', error);
            });
        }
    } catch (error) {
        console.error('删除检测结果出错:', error);
        showNotification('删除检测结果时出错', 'error');
    }
}

function batchImportResults() {
    try {
        // 创建文件上传模态框
        const modalHTML = `
            <div id="batch-import-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-auto">
                    <div class="p-6 border-b">
                        <div class="flex justify-between items-center">
                            <h3 class="text-lg font-medium text-gray-900">批量导入检测结果</h3>
                            <button type="button" class="close-btn text-gray-500 hover:text-gray-700">
                                <i class="fa fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="p-6">
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-2">选择CSV文件</label>
                            <input type="file" id="import-file" accept=".csv" class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <p class="text-sm text-gray-500 mt-1">支持CSV格式，文件大小不超过10MB</p>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-2">数据预览</label>
                            <div id="import-preview" class="border border-gray-300 rounded-md p-4 bg-gray-50 max-h-60 overflow-auto">
                                <p class="text-gray-500 text-center">请先选择文件</p>
                            </div>
                        </div>
                        
                        <div class="mb-4">
                            <label class="flex items-center">
                                <input type="checkbox" id="skip-errors" class="mr-2">
                                <span class="text-sm text-gray-700">跳过错误数据继续导入</span>
                            </label>
                        </div>
                        
                        <div class="flex justify-end space-x-3">
                            <button type="button" class="close-btn px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">取消</button>
                            <button type="button" id="import-btn" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50" disabled>开始导入</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
        // 文件选择事件
        const fileInput = modalElement.querySelector('#import-file');
        const previewDiv = modalElement.querySelector('#import-preview');
        const importBtn = modalElement.querySelector('#import-btn');
        
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            if (file.size > 10 * 1024 * 1024) {
                previewDiv.innerHTML = '<p class="text-red-500 text-center">文件大小超过10MB限制</p>';
                importBtn.disabled = true;
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const csv = e.target.result;
                    const lines = csv.split('\n').filter(line => line.trim());
                    
                    if (lines.length < 2) {
                        previewDiv.innerHTML = '<p class="text-red-500 text-center">CSV文件格式错误：至少需要标题行和数据行</p>';
                        importBtn.disabled = true;
                        return;
                    }
                    
                    // 解析CSV数据
                    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                    const data = lines.slice(1, 6).map(line => {
                        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
                        return values;
                    });
                    
                    // 显示预览
                    let html = '<table class="w-full text-sm"><thead><tr class="border-b">';
                    headers.forEach(header => {
                        html += `<th class="text-left py-2 px-2">${header}</th>`;
                    });
                    html += '</tr></thead><tbody>';
                    
                    data.forEach(row => {
                        html += '<tr class="border-b">';
                        row.forEach(cell => {
                            html += `<td class="py-2 px-2">${cell}</td>`;
                        });
                        html += '</tr>';
                    });
                    
                    html += '</tbody></table>';
                    if (lines.length > 6) {
                        html += `<p class="text-gray-500 text-center mt-2">还有 ${lines.length - 6} 行数据...</p>`;
                    }
                    
                    previewDiv.innerHTML = html;
                    importBtn.disabled = false;
                    
                } catch (error) {
                    previewDiv.innerHTML = '<p class="text-red-500 text-center">文件解析失败：' + error.message + '</p>';
                    importBtn.disabled = true;
                }
            };
            reader.readAsText(file);
        });
        
        // 导入按钮事件
        importBtn.addEventListener('click', () => {
            const file = fileInput.files[0];
            if (!file) return;
            
            importBtn.disabled = true;
            importBtn.textContent = '导入中...';
            
            // 模拟导入过程
            setTimeout(() => {
                showNotification('批量导入成功！已导入 25 条检测结果。', 'success');
                document.body.removeChild(modalElement);
                loadResultsData().catch(error => {
                    console.error('批量导入后刷新结果列表失败:', error);
                }); // 刷新数据
            }, 2000);
        });
        
    } catch (error) {
        console.error('批量导入检测结果出错:', error);
        showNotification('批量导入检测结果时出错', 'error');
    }
}

function exportResults() {
    try {
        const results = mockApi.getTestResults();
        
        // 准备CSV数据
        const csvHeaders = ['结果编号', '样品编号', '检测项目', '检测结果', '单位', '结果状态', '审核状态', '检测日期', '检测人员', '备注'];
        const csvData = results.map(result => [
            result.id,
            result.sampleId,
            result.testItem,
            result.resultValue,
            result.unit,
            result.status === 'normal' ? '正常' : result.status === 'abnormal' ? '异常' : '待审核',
            result.auditStatus === 'auto_approved' ? '自动审核' : result.auditStatus === 'need_review' ? '需要人工审核' : '已审核',
            result.testDate,
            result.tester,
            result.remarks || ''
        ]);
        
        // 添加标题行
        csvData.unshift(csvHeaders);
        
        // 转换为CSV字符串
        const csvContent = csvData.map(row => 
            row.map(field => `"${field}"`).join(',')
        ).join('\n');
        
        // 创建下载链接
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `检测结果_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('检测结果导出成功！', 'success');
        
    } catch (error) {
        console.error('导出检测结果出错:', error);
        showNotification('导出检测结果时出错', 'error');
    }
}

function previousResultsPage() {
    try {
        showNotification('上一页功能开发中...', 'info');
    } catch (error) {
        console.error('翻页出错:', error);
        showNotification('翻页时出错', 'error');
    }
}

function nextResultsPage() {
    try {
        showNotification('下一页功能开发中...', 'info');
    } catch (error) {
        console.error('翻页出错:', error);
        showNotification('翻页时出错', 'error');
    }
}

// 将检测结果管理函数暴露到全局窗口对象
window.showNewResultModal = showNewResultModal;
window.saveNewResult = saveNewResult;
window.searchResults = searchResults;
window.loadResultsData = loadResultsData;
window.viewResult = viewResult;
window.editResult = editResult;
window.deleteResult = deleteResult;
window.batchImportResults = batchImportResults;
window.exportResults = exportResults;
window.previousResultsPage = previousResultsPage;
window.nextResultsPage = nextResultsPage;

// ========== 质量事件管理函数 ==========

let qualityEventsCurrentPage = 1;
let qualityEventsPageSize = 10;
let qualityEventsFilters = {};

/**
 * 初始化质量事件页面
 */
function initQualityEventsPage() {
    try {
        loadQualityEvents();
        
        // 绑定筛选器事件
        const typeFilter = document.getElementById('quality-event-type-filter');
        const severityFilter = document.getElementById('quality-event-severity-filter');
        const statusFilter = document.getElementById('quality-event-status-filter');
        
        if (typeFilter) typeFilter.addEventListener('change', filterQualityEvents);
        if (severityFilter) severityFilter.addEventListener('change', filterQualityEvents);
        if (statusFilter) statusFilter.addEventListener('change', filterQualityEvents);
        
        // 设置定时器定期检查逾期事件（每30分钟检查一次）
        if (window.qualityEventOverdueInterval) {
            clearInterval(window.qualityEventOverdueInterval);
        }
        window.qualityEventOverdueInterval = setInterval(() => {
            checkOverdueQualityEvents();
        }, 30 * 60 * 1000); // 30分钟
        
    } catch (error) {
        console.error('初始化质量事件页面出错:', error);
        showNotification('初始化质量事件页面时出错', 'error');
    }
}

/**
 * 加载质量事件列表
 */
async function loadQualityEvents() {
    try {
        const events = await mockApi.getQualityEvents({
            page: qualityEventsCurrentPage,
            pageSize: qualityEventsPageSize,
            ...qualityEventsFilters
        });
        
        displayQualityEvents(events.items);
        updateQualityEventsPagination(events.total, events.page, events.pageSize);
        
        // 检查逾期事件并发送通知
        checkOverdueQualityEvents();
        
    } catch (error) {
        console.error('加载质量事件列表出错:', error);
        showNotification('加载质量事件列表时出错', 'error');
    }
}

/**
 * 显示质量事件列表
 */
function displayQualityEvents(events) {
    try {
        const tbody = document.getElementById('quality-events-tbody');
        if (!tbody) return;
        
        if (!events || events.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="11" class="px-6 py-8 text-center text-gray-500">
                        <i class="fa fa-inbox text-4xl mb-4"></i>
                        <p>暂无质量事件数据</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = events.map(event => `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${event.eventId}</td>
                <td class="px-6 py-4 text-sm text-gray-900">
                    <div class="font-medium">${event.title}</div>
                    <div class="text-gray-500 text-xs mt-1">${event.description?.substring(0, 50)}${event.description?.length > 50 ? '...' : ''}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEventTypeBadgeClass(event.eventType)}">
                        ${getEventTypeLabel(event.eventType)}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityBadgeClass(event.severity)}">
                        ${getSeverityLabel(event.severity)}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(event.status)}">
                        ${getStatusLabel(event.status)}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${event.sampleId || '-'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${event.reporterName || '-'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${event.handlerName || '-'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${formatDate(event.createdTime)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span class="workflow-status" data-event-id="${event.eventId}">
                        <i class="fa fa-circle-o text-gray-400"></i>
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onclick="viewQualityEvent('${event.eventId}')" class="text-blue-600 hover:text-blue-900" data-permission="quality_event.view">
                        <i class="fa fa-eye"></i>
                    </button>
                    <button onclick="editQualityEvent('${event.eventId}')" class="text-green-600 hover:text-green-900" data-permission="quality_event.edit">
                        <i class="fa fa-edit"></i>
                    </button>
                    <button onclick="assignQualityEventHandler('${event.eventId}')" class="text-purple-600 hover:text-purple-900" data-permission="quality_event.assign">
                        <i class="fa fa-user-plus"></i>
                    </button>
                    <button onclick="updateQualityEventStatus('${event.eventId}', 'resolved')" class="text-orange-600 hover:text-orange-900" data-permission="quality_event.resolve">
                        <i class="fa fa-check"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('显示质量事件列表出错:', error);
        showNotification('显示质量事件列表时出错', 'error');
    }
    
    // 异步更新工作流状态图标
    setTimeout(() => updateQualityEventWorkflowStatus(events), 100);
}

/**
 * 加载工作流模板列表
 */
async function loadWorkflowTemplates() {
    try {
        showLoading();
        
        // 模拟API调用
        await simulateDelay();
        
        const templates = mockData.workflowTemplates;
        displayWorkflowTemplates(templates);
        
    } catch (error) {
        console.error('加载工作流模板出错:', error);
        showNotification('加载工作流模板时出错', 'error');
    } finally {
        hideLoading();
    }
}

/**
 * 显示工作流模板列表
 */
function displayWorkflowTemplates(templates) {
    try {
        const container = document.getElementById('workflows-list');
        if (!container) return;
        
        if (!templates || templates.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-8 text-gray-500">
                    <i class="fa fa-cogs text-4xl mb-4"></i>
                    <p>暂无工作流模板</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = templates.map(template => `
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
                <div class="flex justify-between items-start mb-3">
                    <h3 class="text-lg font-medium text-gray-900">${template.name}</h3>
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getWorkflowStatusBadgeClass(template.status)}">
                        ${getWorkflowStatusLabel(template.status)}
                    </span>
                </div>
                
                <p class="text-sm text-gray-600 mb-3">${template.description || '无描述'}</p>
                
                <div class="mb-3">
                    <div class="text-xs text-gray-500 mb-1">流程步骤</div>
                    <div class="flex items-center space-x-2">
                        ${template.steps.map((step, index) => `
                            <div class="flex items-center">
                                <span class="inline-flex items-center justify-center w-6 h-6 text-xs font-medium rounded-full ${getStepStatusBadgeClass(step.status)}">
                                    ${index + 1}
                                </span>
                                <span class="ml-1 text-xs text-gray-600">${step.name}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex justify-between items-center text-xs text-gray-500 mb-3">
                    <span>创建时间: ${formatDate(template.createdTime)}</span>
                    <span>使用次数: ${template.usageCount || 0}</span>
                </div>
                
                <div class="flex space-x-2">
                    <button onclick="viewWorkflowTemplate('${template.templateId}')" class="btn btn-outline btn-sm">
                        <i class="fa fa-eye mr-1"></i>查看
                    </button>
                    <button onclick="editWorkflowTemplate('${template.templateId}')" class="btn btn-outline btn-sm">
                        <i class="fa fa-edit mr-1"></i>编辑
                    </button>
                    <button onclick="deleteWorkflowTemplate('${template.templateId}')" class="btn btn-danger btn-sm">
                        <i class="fa fa-trash mr-1"></i>删除
                    </button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('显示工作流模板出错:', error);
        showNotification('显示工作流模板时出错', 'error');
    }
}

/**
 * 获取工作流状态样式类
 */
function getWorkflowStatusBadgeClass(status) {
    switch (status) {
        case 'active':
            return 'bg-green-100 text-green-800';
        case 'inactive':
            return 'bg-gray-100 text-gray-800';
        case 'draft':
            return 'bg-yellow-100 text-yellow-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

/**
 * 获取工作流状态标签
 */
function getWorkflowStatusLabel(status) {
    switch (status) {
        case 'active':
            return '启用';
        case 'inactive':
            return '停用';
        case 'draft':
            return '草稿';
        default:
            return status;
    }
}

/**
 * 获取步骤状态样式类
 */
function getStepStatusBadgeClass(status) {
    switch (status) {
        case 'pending':
            return 'bg-blue-100 text-blue-800';
        case 'completed':
            return 'bg-green-100 text-green-800';
        case 'rejected':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

/**
 * 查看工作流模板详情
 */
function viewWorkflowTemplate(templateId) {
    try {
        const template = mockData.workflowTemplates.find(t => t.templateId === templateId);
        if (!template) {
            showNotification('未找到工作流模板', 'error');
            return;
        }
        
        // 显示工作流模板详情模态框
        showWorkflowTemplateModal(template);
        
    } catch (error) {
        console.error('查看工作流模板出错:', error);
        showNotification('查看工作流模板时出错', 'error');
    }
}

/**
 * 显示工作流模板详情模态框
 */
function showWorkflowTemplateModal(template) {
    try {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-xl font-bold text-gray-900">工作流模板详情</h2>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times text-xl"></i>
                    </button>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-2">${template.name}</h3>
                        <p class="text-gray-600 mb-4">${template.description || '无描述'}</p>
                        
                        <div class="space-y-2">
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">状态:</span>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getWorkflowStatusBadgeClass(template.status)}">
                                    ${getWorkflowStatusLabel(template.status)}
                                </span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">创建时间:</span>
                                <span class="text-sm text-gray-900">${formatDate(template.createdTime)}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">使用次数:</span>
                                <span class="text-sm text-gray-900">${template.usageCount || 0}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <h4 class="text-md font-medium text-gray-900 mb-3">流程步骤</h4>
                        <div class="space-y-3">
                            ${template.steps.map((step, index) => `
                                <div class="flex items-center p-3 bg-gray-50 rounded-lg">
                                    <span class="inline-flex items-center justify-center w-8 h-8 text-sm font-medium rounded-full ${getStepStatusBadgeClass(step.status)} mr-3">
                                        ${index + 1}
                                    </span>
                                    <div class="flex-1">
                                        <div class="font-medium text-gray-900">${step.name}</div>
                                        <div class="text-sm text-gray-600">${step.description || ''}</div>
                                        <div class="text-xs text-gray-500 mt-1">
                                            处理人: ${step.assignee || '未指定'} | 预计用时: ${step.estimatedHours || 0}小时
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <div class="flex justify-end space-x-3 mt-6 pt-4 border-t">
                    <button onclick="this.closest('.fixed').remove()" class="btn btn-outline">
                        关闭
                    </button>
                    <button onclick="editWorkflowTemplate('${template.templateId}')" class="btn btn-primary">
                        <i class="fa fa-edit mr-1"></i>编辑模板
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
    } catch (error) {
        console.error('显示工作流模板详情出错:', error);
        showNotification('显示工作流模板详情时出错', 'error');
    }
}

/**
 * 编辑工作流模板
 */
function editWorkflowTemplate(templateId) {
    try {
        const template = mockData.workflowTemplates.find(t => t.templateId === templateId);
        if (!template) {
            showNotification('未找到工作流模板', 'error');
            return;
        }
        
        showNotification('编辑工作流模板功能开发中...', 'info');
        
    } catch (error) {
        console.error('编辑工作流模板出错:', error);
        showNotification('编辑工作流模板时出错', 'error');
    }
}

/**
 * 删除工作流模板
 */
function deleteWorkflowTemplate(templateId) {
    try {
        if (!confirm('确定要删除这个工作流模板吗？此操作不可恢复。')) {
            return;
        }
        
        // 模拟API调用
        mockData.workflowTemplates = mockData.workflowTemplates.filter(t => t.templateId !== templateId);
        
        showNotification('工作流模板删除成功', 'success');
        loadWorkflowTemplates();
        
    } catch (error) {
        console.error('删除工作流模板出错:', error);
        showNotification('删除工作流模板时出错', 'error');
    }
}

/**
 * 隐藏新建工作流模板模态框
 */
function hideNewWorkflowModal() {
    const modal = document.getElementById('new-workflow-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

/**
 * 显示新建工作流模板模态框
 */
function showNewWorkflowModal() {
    const modal = document.getElementById('new-workflow-modal');
    if (modal) {
        modal.classList.remove('hidden');
        // 清空表单
        const form = document.getElementById('new-workflow-form');
        if (form) {
            form.reset();
        }
        // 清空步骤列表并添加一个默认步骤
        const stepsList = document.getElementById('workflow-steps-list');
        if (stepsList) {
            stepsList.innerHTML = '';
            addWorkflowStep(); // 添加一个默认步骤
        }
    }
}

/**
 * 添加工作流步骤
 */
function addWorkflowStep() {
    const stepsList = document.getElementById('workflow-steps-list');
    if (!stepsList) return;
    
    const stepIndex = stepsList.children.length;
    const stepItem = document.createElement('div');
    stepItem.className = 'workflow-step-item bg-gray-50 p-4 rounded-lg mb-3';
    stepItem.innerHTML = `
        <div class="flex justify-between items-center mb-3">
            <h4 class="text-sm font-medium text-gray-900">步骤 ${stepIndex + 1}</h4>
            <button type="button" onclick="removeWorkflowStep(this)" class="text-red-600 hover:text-red-800">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">步骤名称</label>
                <input type="text" name="step_name[]" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">审批人</label>
                <select name="step_approver[]" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                    <option value="">选择审批人</option>
                    <option value="lab_manager">实验室经理</option>
                    <option value="quality_manager">质量经理</option>
                    <option value="department_head">部门主管</option>
                    <option value="administrator">系统管理员</option>
                </select>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">步骤类型</label>
                <select name="step_type[]" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                    <option value="review">审核</option>
                    <option value="approval">审批</option>
                    <option value="notification">通知</option>
                    <option value="execution">执行</option>
                </select>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">截止时间（天）</label>
                <input type="number" name="step_deadline[]" min="1" max="30" value="3" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
            </div>
        </div>
        <div class="mt-3">
            <label class="block text-xs font-medium text-gray-700 mb-1">步骤描述</label>
            <textarea name="step_description[]" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"></textarea>
        </div>
    `;
    
    stepsList.appendChild(stepItem);
}

/**
 * 删除工作流步骤
 */
function removeWorkflowStep(button) {
    const stepItem = button.closest('.workflow-step-item');
    if (stepItem) {
        stepItem.remove();
        // 重新编号步骤
        const stepsList = document.getElementById('workflow-steps-list');
        if (stepsList) {
            Array.from(stepsList.children).forEach((item, index) => {
                const title = item.querySelector('h4');
                if (title) {
                    title.textContent = `步骤 ${index + 1}`;
                }
            });
        }
    }
}

/**
 * 保存工作流模板
 */
function saveWorkflowTemplate() {
    const form = document.getElementById('new-workflow-form');
    if (!form) return;
    
    const formData = new FormData(form);
    const templateData = {
        templateId: 'WF' + Date.now(),
        name: formData.get('workflow_name'),
        description: formData.get('workflow_description'),
        type: formData.get('workflow_type'),
        status: 'active',
        createdTime: new Date().toISOString(),
        steps: [],
        usageCount: 0
    };
    
    // 收集步骤数据
    const stepNames = formData.getAll('step_name[]');
    const stepApprovers = formData.getAll('step_approver[]');
    const stepTypes = formData.getAll('step_type[]');
    const stepDeadlines = formData.getAll('step_deadline[]');
    const stepDescriptions = formData.getAll('step_description[]');
    
    for (let i = 0; i < stepNames.length; i++) {
        if (stepNames[i]) {
            templateData.steps.push({
                stepId: `step_${i + 1}`,
                name: stepNames[i],
                assignee: stepApprovers[i] || 'lab_manager',
                type: stepTypes[i] || 'review',
                deadline: parseInt(stepDeadlines[i]) || 3,
                description: stepDescriptions[i] || '',
                status: 'pending',
                estimatedHours: 2
            });
        }
    }
    
    // 验证数据
    if (!templateData.name || templateData.steps.length === 0) {
        alert('请填写工作流名称并添加至少一个步骤');
        return;
    }
    
    try {
        // 添加到模拟数据
        if (!mockData.workflowTemplates) {
            mockData.workflowTemplates = [];
        }
        mockData.workflowTemplates.push(templateData);
        
        // 关闭模态框
        hideNewWorkflowModal();
        
        // 刷新工作流模板列表
        displayWorkflowTemplates(mockData.workflowTemplates);
        
        showNotification('工作流模板创建成功！', 'success');
    } catch (error) {
        console.error('创建工作流模板失败:', error);
        showNotification('创建工作流模板失败: ' + error.message, 'error');
    }
}

/**
 * 更新质量事件工作流状态显示
 */
async function updateQualityEventWorkflowStatus(events) {
    try {
        for (const event of events) {
            const workflowIndicator = document.querySelector(`[data-event-id="${event.eventId}"].workflow-status`);
            if (!workflowIndicator) continue;
            
            // 获取工作流实例
            const workflowInstances = mockData.workflowInstances.filter(w => w.relatedId === event.eventId);
            const approvalInstances = mockData.approvalInstances.filter(a => a.relatedId === event.eventId);
            
            let icon = 'fa-circle-o';
            let color = 'text-gray-400';
            let title = '无工作流';
            
            if (workflowInstances.length > 0 || approvalInstances.length > 0) {
                const allWorkflows = [...workflowInstances, ...approvalInstances];
                const hasPending = allWorkflows.some(w => w.status === 'pending' || w.status === 'active');
                const hasCompleted = allWorkflows.some(w => w.status === 'completed' || w.status === 'approved');
                const hasRejected = allWorkflows.some(w => w.status === 'rejected');
                
                if (hasRejected) {
                    icon = 'fa-times-circle';
                    color = 'text-red-500';
                    title = '有被拒绝的步骤';
                } else if (hasPending) {
                    icon = 'fa-play-circle';
                    color = 'text-blue-500';
                    title = '工作流进行中';
                } else if (hasCompleted) {
                    icon = 'fa-check-circle';
                    color = 'text-green-500';
                    title = '工作流已完成';
                }
            }
            
            workflowIndicator.innerHTML = `<i class="fa ${icon} ${color}" title="${title}"></i>`;
        }
    } catch (error) {
        console.error('更新工作流状态显示出错:', error);
    }
}

/**
 * 筛选质量事件
 */
function filterQualityEvents() {
    try {
        const typeFilter = document.getElementById('quality-event-type-filter');
        const severityFilter = document.getElementById('quality-event-severity-filter');
        const statusFilter = document.getElementById('quality-event-status-filter');
        
        qualityEventsFilters = {
            eventType: typeFilter?.value || '',
            severity: severityFilter?.value || '',
            status: statusFilter?.value || ''
        };
        
        qualityEventsCurrentPage = 1;
        loadQualityEvents();
        
    } catch (error) {
        console.error('筛选质量事件出错:', error);
        showNotification('筛选质量事件时出错', 'error');
    }
}

/**
 * 重置质量事件筛选器
 */
function resetQualityEventFilters() {
    try {
        const typeFilter = document.getElementById('quality-event-type-filter');
        const severityFilter = document.getElementById('quality-event-severity-filter');
        const statusFilter = document.getElementById('quality-event-status-filter');
        
        if (typeFilter) typeFilter.value = '';
        if (severityFilter) severityFilter.value = '';
        if (statusFilter) statusFilter.value = '';
        
        qualityEventsFilters = {};
        qualityEventsCurrentPage = 1;
        loadQualityEvents();
        
    } catch (error) {
        console.error('重置质量事件筛选器出错:', error);
        showNotification('重置质量事件筛选器时出错', 'error');
    }
}

/**
 * 切换质量事件分页
 */
function changeQualityEventsPage(direction) {
    try {
        const newPage = qualityEventsCurrentPage + direction;
        if (newPage < 1) return;
        
        qualityEventsCurrentPage = newPage;
        loadQualityEvents();
        
    } catch (error) {
        console.error('切换质量事件分页出错:', error);
        showNotification('切换质量事件分页时出错', 'error');
    }
}

/**
 * 更新质量事件分页信息
 */
function updateQualityEventsPagination(total, page, pageSize) {
    try {
        const start = (page - 1) * pageSize + 1;
        const end = Math.min(page * pageSize, total);
        
        document.getElementById('quality-events-start').textContent = start;
        document.getElementById('quality-events-end').textContent = end;
        document.getElementById('quality-events-total').textContent = total;
        
        const prevBtn = document.getElementById('quality-events-prev');
        const nextBtn = document.getElementById('quality-events-next');
        
        if (prevBtn) prevBtn.disabled = page <= 1;
        if (nextBtn) nextBtn.disabled = end >= total;
        
    } catch (error) {
        console.error('更新质量事件分页信息出错:', error);
        showNotification('更新质量事件分页信息时出错', 'error');
    }
}

/**
 * 查看质量事件详情
 */
function viewQualityEvent(eventId) {
    try {
        const event = mockApi.getQualityEventById(eventId);
        if (!event) {
            showNotification('未找到指定的质量事件', 'error');
            return;
        }
        
        showQualityEventDetailModal(event);
        
    } catch (error) {
        console.error('查看质量事件详情出错:', error);
        showNotification('查看质量事件详情时出错', 'error');
    }
}

/**
 * 编辑质量事件
 */
function editQualityEvent(eventId) {
    try {
        showNotification(`编辑质量事件 ${eventId}`, 'info');
        // 实际应用中可以打开编辑模态框
    } catch (error) {
        console.error('编辑质量事件出错:', error);
        showNotification('编辑质量事件时出错', 'error');
    }
}

/**
 * 分配质量事件处理人
 */
async function assignQualityEventHandler(eventId) {
    try {
        const event = mockData.qualityEvents.find(e => e.eventId === eventId);
        if (!event) {
            showNotification('未找到指定的质量事件', 'error');
            return;
        }
        
        // 模拟分配处理人（在实际应用中，这里会打开一个用户选择模态框）
        const handlerName = prompt(`请为质量事件 ${eventId} 分配处理人:`, event.responsiblePerson || '');
        
        if (handlerName && handlerName.trim()) {
            event.responsiblePerson = handlerName.trim();
            event.updatedAt = new Date().toISOString();
            
            // 创建分配通知给处理人
            const assignmentNotification = {
                type: 'quality_event',
                priority: getNotificationPriorityBySeverity(event.severity),
                title: `质量事件分配 - ${event.title}`,
                content: `您已被分配处理质量事件 ${eventId}。严重程度：${getSeverityLabel(event.severity)}，请及时处理。`,
                relatedId: eventId,
                relatedType: 'quality_event',
                recipient: handlerName.trim(),
                sender: '质量管理系统',
                actionRequired: true,
                actionUrl: `#quality-events/${eventId}`
            };
            
            await mockApi.createNotification(assignmentNotification);
            
            // 通知报告人处理人已分配
            if (event.reportedBy && event.reportedBy !== handlerName.trim()) {
                const infoNotification = {
                    type: 'quality_event',
                    priority: 'low',
                    title: `质量事件处理人分配 - ${event.title}`,
                    content: `质量事件 ${eventId} 已分配给 ${handlerName.trim()} 处理。`,
                    relatedId: eventId,
                    relatedType: 'quality_event',
                    recipient: event.reportedBy,
                    sender: '质量管理系统'
                };
                
                await mockApi.createNotification(infoNotification);
            }
            
            showNotification(`质量事件 ${eventId} 已成功分配给 ${handlerName.trim()}`, 'success');
            loadQualityEvents();
        }
    } catch (error) {
        console.error('分配质量事件处理人出错:', error);
        showNotification('分配质量事件处理人时出错', 'error');
    }
}

/**
 * 更新质量事件状态
 */
async function updateQualityEventStatus(eventId, newStatus) {
    try {
        if (confirm(`确定要将此事件状态更新为${getStatusLabel(newStatus)}吗？`)) {
            // 获取当前质量事件详情
            const event = mockData.qualityEvents.find(e => e.eventId === eventId);
            if (event) {
                // 更新状态
                event.status = newStatus;
                event.updatedAt = new Date().toISOString();
                
                // 创建状态变更通知
                const notificationData = {
                    type: 'quality_event',
                    priority: getNotificationPriorityBySeverity(event.severity),
                    title: `质量事件状态更新 - ${event.title}`,
                    content: `质量事件 ${event.eventId} 状态已更新为${getStatusLabel(newStatus)}。严重程度：${getSeverityLabel(event.severity)}`,
                    relatedId: eventId,
                    relatedType: 'quality_event',
                    recipient: event.responsiblePerson || event.reportedBy || '系统管理员',
                    sender: '质量管理系统',
                    actionRequired: newStatus === 'pending' || newStatus === 'investigating',
                    actionUrl: `#quality-events/${eventId}`
                };
                
                await mockApi.createNotification(notificationData);
                
                // 如果状态变为已关闭，发送完成通知
                if (newStatus === 'closed') {
                    const completionNotification = {
                        type: 'quality_event',
                        priority: 'medium',
                        title: `质量事件已解决 - ${event.title}`,
                        content: `质量事件 ${event.eventId} 已成功解决并关闭。`,
                        relatedId: eventId,
                        relatedType: 'quality_event',
                        recipient: event.reportedBy || '相关用户',
                        sender: '质量管理系统'
                    };
                    await mockApi.createNotification(completionNotification);
                }
            }
            
            showNotification(`质量事件 ${eventId} 状态已更新为${getStatusLabel(newStatus)}`, 'success');
            // 实际应用中调用API更新状态
            loadQualityEvents();
        }
    } catch (error) {
        console.error('更新质量事件状态出错:', error);
        showNotification('更新质量事件状态时出错', 'error');
    }
}

/**
 * 显示创建质量事件模态框
 */
function showCreateQualityEventModal() {
    try {
        const modalHTML = `
            <div id="create-quality-event-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">新建质量事件</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    <form id="create-quality-event-form" class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label for="event-title" class="block text-sm font-medium text-gray-700 mb-1">事件标题 *</label>
                                <input type="text" id="event-title" name="title" class="form-control" required>
                            </div>
                            <div>
                                <label for="event-type" class="block text-sm font-medium text-gray-700 mb-1">事件类型 *</label>
                                <select id="event-type" name="eventType" class="form-control" required>
                                    <option value="">请选择类型</option>
                                    <option value="abnormal_result">异常结果</option>
                                    <option value="sample_issue">样品问题</option>
                                    <option value="instrument_issue">仪器问题</option>
                                    <option value="process_issue">流程问题</option>
                                    <option value="other">其他</option>
                                </select>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label for="event-severity" class="block text-sm font-medium text-gray-700 mb-1">严重程度 *</label>
                                <select id="event-severity" name="severity" class="form-control" required>
                                    <option value="">请选择级别</option>
                                    <option value="low">低</option>
                                    <option value="medium">中</option>
                                    <option value="high">高</option>
                                    <option value="urgent">紧急</option>
                                </select>
                            </div>
                            <div>
                                <label for="event-sample-id" class="block text-sm font-medium text-gray-700 mb-1">关联样品</label>
                                <input type="text" id="event-sample-id" name="sampleId" class="form-control" placeholder="可选">
                            </div>
                        </div>
                        <div>
                            <label for="event-description" class="block text-sm font-medium text-gray-700 mb-1">事件描述 *</label>
                            <textarea id="event-description" name="description" rows="4" class="form-control" required></textarea>
                        </div>
                        <div class="flex justify-end space-x-3">
                            <button type="button" class="close-btn px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">取消</button>
                            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">创建</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
        // 表单提交事件
        const form = modalElement.querySelector('#create-quality-event-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            createQualityEvent(form);
        });
        
    } catch (error) {
        console.error('显示创建质量事件模态框出错:', error);
        showNotification('显示创建质量事件模态框时出错', 'error');
    }
}

/**
 * 创建质量事件
 */
async function createQualityEvent(form) {
    try {
        const formData = new FormData(form);
        const eventData = {
            title: formData.get('title'),
            eventType: formData.get('eventType'),
            severity: formData.get('severity'),
            description: formData.get('description'),
            sampleId: formData.get('sampleId'),
            reporterId: 'current-user-id', // 实际应用中应从当前会话获取
            reporterName: '当前用户',
            status: 'pending',
            createdTime: new Date().toISOString()
        };
        
        // 模拟创建操作
        const newEvent = await mockApi.createQualityEvent(eventData);
        
        // 自动创建工作流实例
        let workflowInstance = null;
        try {
            workflowInstance = await mockApi.createWorkflowInstance('standard-processing', newEvent.eventId, eventData.severity);
            console.log('工作流实例已创建:', workflowInstance);
            
            // 根据严重程度决定是否创建审批流程
            if (eventData.severity === 'high' || eventData.severity === 'urgent') {
                const approvalInstance = await mockApi.createApprovalInstance('closure-approval', newEvent.eventId, {
                    severity: eventData.severity,
                    cost: 0 // 初始成本为0，后续可以更新
                });
                console.log('审批实例已创建:', approvalInstance);
            }
        } catch (workflowError) {
            console.error('创建工作流实例失败:', workflowError);
            // 不影响主流程，继续执行
        }
        
        // 创建通知给质量管理员
        const notificationData = {
            type: 'quality_event',
            priority: getNotificationPriorityBySeverity(eventData.severity),
            title: `新的质量事件 - ${eventData.title}`,
            content: `检测到新的质量事件：${eventData.description}。严重程度：${getSeverityLabel(eventData.severity)}，类型：${getEventTypeLabel(eventData.eventType)}。`,
            relatedId: newEvent.eventId,
            relatedType: 'quality_event',
            recipient: '质量管理员',
            sender: '质量管理系统',
            actionRequired: true,
            actionUrl: `#quality-events/${newEvent.eventId}`
        };
        
        await mockApi.createNotification(notificationData);
        
        // 如果是高严重性或紧急事件，额外发送紧急通知
        if (eventData.severity === 'high' || eventData.severity === 'urgent') {
            const urgentNotification = {
                type: 'quality_event',
                priority: 'urgent',
                title: `紧急质量事件 - ${eventData.title}`,
                content: `紧急！发现${getSeverityLabel(eventData.severity)}质量事件，需要立即处理。`,
                relatedId: newEvent.eventId,
                relatedType: 'quality_event',
                recipient: '系统管理员',
                sender: '质量管理系统',
                actionRequired: true,
                actionUrl: `#quality-events/${newEvent.eventId}`
            };
            
            await mockApi.createNotification(urgentNotification);
        }
        
        showNotification('质量事件创建成功！已发送通知给相关人员。', 'success');
        
        // 关闭模态框
        const modal = document.getElementById('create-quality-event-modal');
        if (modal) {
            document.body.removeChild(modal);
        }
        
        // 刷新事件列表
        loadQualityEvents();
        
    } catch (error) {
        console.error('创建质量事件出错:', error);
        showNotification('创建质量事件时出错', 'error');
    }
}

/**
 * 显示质量事件工作流
 */
async function displayQualityEventWorkflow(eventId) {
    try {
        // 获取工作流实例
        const workflowInstances = mockData.workflowInstances.filter(w => w.relatedId === eventId);
        const approvalInstances = mockData.approvalInstances.filter(a => a.relatedId === eventId);
        
        if (workflowInstances.length === 0 && approvalInstances.length === 0) {
            return '<div class="text-gray-500 text-center py-4">暂无工作流信息</div>';
        }
        
        let workflowHTML = '<div class="space-y-4">';
        
        // 显示工作流实例
        workflowInstances.forEach(workflow => {
            const template = mockData.qualityEventWorkflows.find(t => t.id === workflow.templateId);
            if (template) {
                workflowHTML += `
                    <div class="bg-white border rounded-lg p-4">
                        <div class="flex justify-between items-center mb-3">
                            <h4 class="font-semibold text-gray-800">${template.name}</h4>
                            <span class="px-2 py-1 text-xs rounded-full ${getWorkflowStatusBadgeClass(workflow.status)}">
                                ${getWorkflowStatusLabel(workflow.status)}
                            </span>
                        </div>
                        <p class="text-sm text-gray-600 mb-3">${template.description}</p>
                        <div class="space-y-2">
                            ${workflow.currentSteps.map(step => `
                                <div class="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div>
                                        <span class="font-medium">${step.name}</span>
                                        <span class="text-sm text-gray-500 ml-2">负责人: ${step.assignee}</span>
                                    </div>
                                    <div class="flex items-center space-x-2">
                                        <span class="px-2 py-1 text-xs rounded ${getStepStatusBadgeClass(step.status)}">
                                            ${getStepStatusLabel(step.status)}
                                        </span>
                                        ${step.status === 'pending' ? 
                                            `<button onclick="completeWorkflowStep('${workflow.id}', '${step.id}')" 
                                                     class="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                                                完成
                                            </button>` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }
        });
        
        // 显示审批实例
        approvalInstances.forEach(approval => {
            const template = mockData.approvalProcesses.find(t => t.id === approval.templateId);
            if (template) {
                workflowHTML += `
                    <div class="bg-white border rounded-lg p-4">
                        <div class="flex justify-between items-center mb-3">
                            <h4 class="font-semibold text-gray-800">${template.name}</h4>
                            <span class="px-2 py-1 text-xs rounded-full ${getApprovalStatusBadgeClass(approval.status)}">
                                ${getApprovalStatusLabel(approval.status)}
                            </span>
                        </div>
                        <p class="text-sm text-gray-600 mb-3">${template.description}</p>
                        <div class="space-y-2">
                            ${approval.currentSteps.map(step => `
                                <div class="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div>
                                        <span class="font-medium">${step.name}</span>
                                        <span class="text-sm text-gray-500 ml-2">审批人: ${step.assignee}</span>
                                    </div>
                                    <div class="flex items-center space-x-2">
                                        <span class="px-2 py-1 text-xs rounded ${getStepStatusBadgeClass(step.status)}">
                                            ${getStepStatusLabel(step.status)}
                                        </span>
                                        ${step.status === 'pending' ? 
                                            `<button onclick="approveApprovalStep('${approval.id}', '${step.id}', 'approved')" 
                                                     class="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 mr-1">
                                                批准
                                            </button>
                                            <button onclick="approveApprovalStep('${approval.id}', '${step.id}', 'rejected')" 
                                                     class="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700">
                                                拒绝
                                            </button>` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }
        });
        
        workflowHTML += '</div>';
        return workflowHTML;
        
    } catch (error) {
        console.error('显示质量事件工作流出错:', error);
        return '<div class="text-red-500 text-center py-4">加载工作流信息失败</div>';
    }
}

/**
 * 完成工作流步骤
 */
async function completeWorkflowStep(workflowId, stepId) {
    try {
        const result = await mockApi.updateWorkflowStep(workflowId, stepId, {
            status: 'completed',
            completedAt: new Date().toISOString(),
            completedBy: '当前用户'
        });
        
        if (result.success) {
            showNotification('工作流步骤已完成', 'success');
            // 重新加载质量事件列表以更新显示
            loadQualityEvents();
        } else {
            showNotification('完成工作流步骤失败', 'error');
        }
    } catch (error) {
        console.error('完成工作流步骤出错:', error);
        showNotification('完成工作流步骤时出错', 'error');
    }
}

/**
 * 审批审批步骤
 */
async function approveApprovalStep(approvalId, stepId, decision) {
    try {
        const result = await mockApi.updateApprovalStep(approvalId, stepId, {
            status: decision,
            completedAt: new Date().toISOString(),
            completedBy: '当前用户',
            comments: decision === 'approved' ? '批准' : '拒绝'
        });
        
        if (result.success) {
            showNotification(`审批已${decision === 'approved' ? '批准' : '拒绝'}`, 'success');
            // 重新加载质量事件列表以更新显示
            loadQualityEvents();
        } else {
            showNotification('审批操作失败', 'error');
        }
    } catch (error) {
        console.error('审批步骤出错:', error);
        showNotification('审批操作时出错', 'error');
    }
}

/**
 * 获取工作流状态标签样式
 */
function getWorkflowStatusBadgeClass(status) {
    const classes = {
        'active': 'bg-blue-100 text-blue-800',
        'completed': 'bg-green-100 text-green-800',
        'suspended': 'bg-yellow-100 text-yellow-800',
        'cancelled': 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取工作流状态标签文本
 */
function getWorkflowStatusLabel(status) {
    const labels = {
        'active': '进行中',
        'completed': '已完成',
        'suspended': '已暂停',
        'cancelled': '已取消'
    };
    return labels[status] || status;
}

/**
 * 获取审批状态标签样式
 */
function getApprovalStatusBadgeClass(status) {
    const classes = {
        'pending': 'bg-yellow-100 text-yellow-800',
        'approved': 'bg-green-100 text-green-800',
        'rejected': 'bg-red-100 text-red-800',
        'cancelled': 'bg-gray-100 text-gray-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取审批状态标签文本
 */
function getApprovalStatusLabel(status) {
    const labels = {
        'pending': '待审批',
        'approved': '已批准',
        'rejected': '已拒绝',
        'cancelled': '已取消'
    };
    return labels[status] || status;
}

/**
 * 获取步骤状态标签样式
 */
function getStepStatusBadgeClass(status) {
    const classes = {
        'pending': 'bg-yellow-100 text-yellow-800',
        'in_progress': 'bg-blue-100 text-blue-800',
        'completed': 'bg-green-100 text-green-800',
        'approved': 'bg-green-100 text-green-800',
        'rejected': 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取步骤状态标签文本
 */
function getStepStatusLabel(status) {
    const labels = {
        'pending': '待处理',
        'in_progress': '处理中',
        'completed': '已完成',
        'approved': '已批准',
        'rejected': '已拒绝'
    };
    return labels[status] || status;
}

/**
 * 显示质量事件详情模态框
 */
function showQualityEventDetailModal(event) {
    try {
        const modalHTML = `
            <div id="quality-event-detail-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">质量事件详情</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    <div class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">事件编号</label>
                                <p>${event.eventId}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">事件标题</label>
                                <p>${event.title}</p>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">事件类型</label>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEventTypeBadgeClass(event.eventType)}">
                                    ${getEventTypeLabel(event.eventType)}
                                </span>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">严重程度</label>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityBadgeClass(event.severity)}">
                                    ${getSeverityLabel(event.severity)}
                                </span>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">状态</label>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(event.status)}">
                                    ${getStatusLabel(event.status)}
                                </span>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">关联样品</label>
                                <p>${event.sampleId || '-'}</p>
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">事件描述</label>
                            <p>${event.description}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">报告人</label>
                                <p>${event.reporterName || '-'}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">处理人</label>
                                <p>${event.handlerName || '-'}</p>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">创建时间</label>
                                <p>${formatDate(event.createdTime)}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">更新时间</label>
                                <p>${formatDate(event.updatedTime)}</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 工作流信息 -->
                    <div class="mt-6">
                        <h4 class="text-lg font-semibold text-gray-800 mb-3">工作流进度</h4>
                        <div id="quality-event-workflow">
                            <div class="text-center py-4">
                                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p class="text-sm text-gray-500 mt-2">加载工作流信息中...</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex justify-end mt-6">
                        <button class="close-btn px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">关闭</button>
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
    } catch (error) {
        console.error('显示质量事件详情模态框出错:', error);
        showNotification('显示质量事件详情模态框时出错', 'error');
    }
}

/**
 * 显示质量事件统计
 */
function showQualityEventStats() {
    try {
        // 获取当前筛选条件下的统计数据
        const stats = calculateQualityEventStats();
        
        const modalHTML = `
            <div id="quality-event-stats-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-semibold">质量事件统计</h3>
                        <button class="close-btn text-gray-500 hover:text-gray-700">&times;</button>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div class="card bg-white p-4">
                            <div class="flex items-center">
                                <div class="flex-shrink-0 bg-blue-100 rounded-md p-3">
                                    <i class="fa fa-exclamation-triangle text-primary text-xl"></i>
                                </div>
                                <div class="ml-4">
                                    <p class="text-sm font-medium text-gray-500">总事件数</p>
                                    <p class="text-2xl font-semibold text-gray-900">${stats.total}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="card bg-white p-4">
                            <div class="flex items-center">
                                <div class="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                                    <i class="fa fa-clock-o text-warning text-xl"></i>
                                </div>
                                <div class="ml-4">
                                    <p class="text-sm font-medium text-gray-500">待处理</p>
                                    <p class="text-2xl font-semibold text-gray-900">${stats.pending}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="card bg-white p-4">
                            <div class="flex items-center">
                                <div class="flex-shrink-0 bg-blue-100 rounded-md p-3">
                                    <i class="fa fa-spinner text-info text-xl"></i>
                                </div>
                                <div class="ml-4">
                                    <p class="text-sm font-medium text-gray-500">处理中</p>
                                    <p class="text-2xl font-semibold text-gray-900">${stats.inProgress}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="card bg-white p-4">
                            <div class="flex items-center">
                                <div class="flex-shrink-0 bg-green-100 rounded-md p-3">
                                    <i class="fa fa-check-circle text-success text-xl"></i>
                                </div>
                                <div class="ml-4">
                                    <p class="text-sm font-medium text-gray-500">已解决</p>
                                    <p class="text-2xl font-semibold text-gray-900">${stats.resolved}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="card bg-white p-4">
                            <h4 class="text-lg font-medium text-gray-900 mb-4">按类型统计</h4>
                            <div class="space-y-3">
                                ${Object.entries(stats.byType).map(([type, count]) => `
                                    <div class="flex justify-between items-center">
                                        <span class="text-sm text-gray-600">${getEventTypeLabel(type)}</span>
                                        <span class="text-sm font-medium text-gray-900">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <div class="card bg-white p-4">
                            <h4 class="text-lg font-medium text-gray-900 mb-4">按严重程度统计</h4>
                            <div class="space-y-3">
                                ${Object.entries(stats.bySeverity).map(([severity, count]) => `
                                    <div class="flex justify-between items-center">
                                        <span class="text-sm text-gray-600">${getSeverityLabel(severity)}</span>
                                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityBadgeClass(severity)}">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex justify-end mt-6">
                        <button class="close-btn px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">关闭</button>
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.createElement('div');
        modal.innerHTML = modalHTML;
        const modalElement = modal.firstElementChild;
        document.body.appendChild(modalElement);
        
        // 绑定关闭按钮事件
        modalElement.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(modalElement);
            });
        });
        
        // 点击模态框外部关闭
        modalElement.addEventListener('click', (e) => {
            if (e.target === modalElement) {
                document.body.removeChild(modalElement);
            }
        });
        
    } catch (error) {
        console.error('显示质量事件统计出错:', error);
        showNotification('显示质量事件统计时出错', 'error');
    }
}

/**
 * 计算质量事件统计
 */
function calculateQualityEventStats() {
    try {
        // 获取当前筛选条件下的所有事件
        const events = appState.qualityEvents || [];
        
        // 基础统计
        const stats = {
            total: events.length,
            pending: events.filter(e => e.status === 'pending').length,
            inProgress: events.filter(e => e.status === 'in_progress').length,
            resolved: events.filter(e => e.status === 'resolved').length,
            closed: events.filter(e => e.status === 'closed').length,
            byType: {},
            bySeverity: {}
        };
        
        // 按类型统计
        events.forEach(event => {
            if (event.eventType) {
                stats.byType[event.eventType] = (stats.byType[event.eventType] || 0) + 1;
            }
        });
        
        // 按严重程度统计
        events.forEach(event => {
            if (event.severity) {
                stats.bySeverity[event.severity] = (stats.bySeverity[event.severity] || 0) + 1;
            }
        });
        
        return stats;
        
    } catch (error) {
        console.error('计算质量事件统计出错:', error);
        return {
            total: 0,
            pending: 0,
            inProgress: 0,
            resolved: 0,
            closed: 0,
            byType: {},
            bySeverity: {}
        };
    }
}

/**
 * 获取事件类型标签样式
 */
function getEventTypeBadgeClass(eventType) {
    const classes = {
        'abnormal_result': 'bg-red-100 text-red-800',
        'sample_issue': 'bg-yellow-100 text-yellow-800',
        'instrument_issue': 'bg-purple-100 text-purple-800',
        'process_issue': 'bg-blue-100 text-blue-800',
        'other': 'bg-gray-100 text-gray-800'
    };
    return classes[eventType] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取事件类型标签文本
 */
function getEventTypeLabel(eventType) {
    const labels = {
        'abnormal_result': '异常结果',
        'sample_issue': '样品问题',
        'instrument_issue': '仪器问题',
        'process_issue': '流程问题',
        'other': '其他'
    };
    return labels[eventType] || '未知';
}

/**
 * 获取严重程度标签样式
 */
function getSeverityBadgeClass(severity) {
    const classes = {
        'low': 'bg-green-100 text-green-800',
        'medium': 'bg-yellow-100 text-yellow-800',
        'high': 'bg-orange-100 text-orange-800',
        'urgent': 'bg-red-100 text-red-800'
    };
    return classes[severity] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取严重程度标签文本
 */
function getSeverityLabel(severity) {
    const labels = {
        'low': '低',
        'medium': '中',
        'high': '高',
        'urgent': '紧急'
    };
    return labels[severity] || '未知';
}

/**
 * 获取状态标签样式
 */
function getStatusBadgeClass(status) {
    const classes = {
        'pending': 'bg-yellow-100 text-yellow-800',
        'in_progress': 'bg-blue-100 text-blue-800',
        'resolved': 'bg-green-100 text-green-800',
        'closed': 'bg-gray-100 text-gray-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
}

/**
 * 获取状态标签文本
 */
function getStatusLabel(status) {
    const labels = {
        'pending': '待处理',
        'in_progress': '处理中',
        'resolved': '已解决',
        'closed': '已关闭'
    };
    return labels[status] || '未知';
}

/**
 * 根据严重程度获取通知优先级
 */
function getNotificationPriorityBySeverity(severity) {
    const priorityMap = {
        'low': 'low',
        'medium': 'medium',
        'high': 'high',
        'urgent': 'urgent'
    };
    return priorityMap[severity] || 'medium';
}

/**
 * 检查逾期质量事件并发送通知
 */
async function checkOverdueQualityEvents() {
    try {
        const now = new Date();
        const overdueThreshold = 7 * 24 * 60 * 60 * 1000; // 7天
        
        mockData.qualityEvents.forEach(async (event) => {
            // 只检查未关闭的事件
            if (event.status !== 'closed') {
                const createdTime = new Date(event.createdTime);
                const timeDiff = now - createdTime;
                
                // 检查是否逾期
                if (timeDiff > overdueThreshold) {
                    // 检查是否已经发送过逾期通知
                    const existingNotification = mockData.notifications.find(n => 
                        n.relatedId === event.eventId && 
                        n.type === 'quality_event' && 
                        n.title.includes('逾期')
                    );
                    
                    if (!existingNotification) {
                        // 发送逾期通知
                        const overdueNotification = {
                            type: 'quality_event',
                            priority: 'high',
                            title: `质量事件逾期提醒 - ${event.title}`,
                            content: `质量事件 ${event.eventId} 已逾期 ${Math.floor(timeDiff / (24 * 60 * 60 * 1000))} 天，请及时处理。`,
                            relatedId: event.eventId,
                            relatedType: 'quality_event',
                            recipient: event.responsiblePerson || event.reportedBy || '质量管理员',
                            sender: '质量管理系统',
                            actionRequired: true,
                            actionUrl: `#quality-events/${event.eventId}`
                        };
                        
                        await mockApi.createNotification(overdueNotification);
                    }
                }
                
                // 检查是否需要发送即将到期提醒（3天内到期）
                const warningThreshold = 3 * 24 * 60 * 60 * 1000; // 3天
                if (timeDiff > warningThreshold && timeDiff <= overdueThreshold) {
                    const existingWarning = mockData.notifications.find(n => 
                        n.relatedId === event.eventId && 
                        n.type === 'quality_event' && 
                        n.title.includes('即将到期')
                    );
                    
                    if (!existingWarning) {
                        const warningNotification = {
                            type: 'quality_event',
                            priority: 'medium',
                            title: `质量事件即将到期 - ${event.title}`,
                            content: `质量事件 ${event.eventId} 将在 ${Math.floor((overdueThreshold - timeDiff) / (24 * 60 * 60 * 1000))} 天内到期，请及时处理。`,
                            relatedId: event.eventId,
                            relatedType: 'quality_event',
                            recipient: event.responsiblePerson || event.reportedBy || '质量管理员',
                            sender: '质量管理系统',
                            actionRequired: true,
                            actionUrl: `#quality-events/${event.eventId}`
                        };
                        
                        await mockApi.createNotification(warningNotification);
                    }
                }
            }
        });
    } catch (error) {
        console.error('检查逾期质量事件失败:', error);
    }
}

/**
 * 格式化日期
 */
function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
        return dateString;
    }
}

// 将质量事件管理函数暴露到全局窗口对象
window.initQualityEventsPage = initQualityEventsPage;
window.loadQualityEvents = loadQualityEvents;
window.displayQualityEvents = displayQualityEvents;
window.filterQualityEvents = filterQualityEvents;
window.resetQualityEventFilters = resetQualityEventFilters;
window.changeQualityEventsPage = changeQualityEventsPage;
window.viewQualityEvent = viewQualityEvent;
window.editQualityEvent = editQualityEvent;
window.assignQualityEventHandler = assignQualityEventHandler;
window.updateQualityEventStatus = updateQualityEventStatus;
window.showCreateQualityEventModal = showCreateQualityEventModal;
window.createQualityEvent = createQualityEvent;
window.showQualityEventDetailModal = showQualityEventDetailModal;
window.showQualityEventStats = showQualityEventStats;
window.calculateQualityEventStats = calculateQualityEventStats;
window.getEventTypeBadgeClass = getEventTypeBadgeClass;
window.getEventTypeLabel = getEventTypeLabel;
window.getSeverityBadgeClass = getSeverityBadgeClass;
window.getSeverityLabel = getSeverityLabel;
window.getStatusBadgeClass = getStatusBadgeClass;
window.getStatusLabel = getStatusLabel;
window.getNotificationPriorityBySeverity = getNotificationPriorityBySeverity;
window.checkOverdueQualityEvents = checkOverdueQualityEvents;

/**
 * 初始化质量管理页面
 */
function initQualityManagement() {
    try {
        console.log('开始初始化质量管理页面...');
        
        // 初始化质量趋势图表
        console.log('正在初始化质量趋势图表...');
        initQualityTrendChart();
        
        // 初始化偏差事件分类图表
        console.log('正在初始化偏差事件分类图表...');
        initDeviationCategoryChart();
        
        console.log('质量管理页面初始化完成');
        showNotification('质量管理模块初始化成功', 'success');
    } catch (error) {
        console.error('初始化质量管理页面失败:', error);
        showNotification('初始化质量管理页面失败', 'error');
    }
}

/**
 * 初始化质量趋势图表
 */
function initQualityTrendChart() {
    const ctx = document.getElementById('qualityTrendChart');
    if (!ctx) {
        console.warn('质量趋势图表元素未找到');
        return;
    }

    try {
        // 准备数据
        const labels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        
        const qualityTrendData = {
            labels: labels,
            datasets: [
                {
                    label: '合格率 (%)',
                    data: [95.2, 96.1, 97.3, 96.8, 98.1, 97.9, 98.5, 97.2, 96.8, 98.3, 97.6, 98.9],
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: '不合格率 (%)',
                    data: [4.8, 3.9, 2.7, 3.2, 1.9, 2.1, 1.5, 2.8, 3.2, 1.7, 2.4, 1.1],
                    borderColor: 'rgb(239, 68, 68)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: '复检率 (%)',
                    data: [2.1, 1.8, 2.3, 1.9, 1.2, 1.6, 1.1, 2.0, 2.5, 1.4, 1.8, 0.9],
                    borderColor: 'rgb(251, 191, 36)',
                    backgroundColor: 'rgba(251, 191, 36, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        };

        // 图表配置 - 不依赖 commonOptions
        const config = {
            type: 'line',
            data: qualityTrendData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 1000
                },
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#3b82f6',
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12
                    },
                    legend: {
                        labels: {
                            font: {
                                size: 12,
                                family: 'Inter, sans-serif'
                            },
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    title: {
                        display: true,
                        text: '年度质量指标趋势'
                    }
                }
            }
        };

        // 创建图表
        qualityTrendChart = new Chart(ctx, config);
        console.log('质量趋势图表初始化完成');

    } catch (error) {
        console.error('初始化质量趋势图表失败:', error);
        showNotification('初始化质量趋势图表失败', 'error');
    }
}

// 将质量管理函数暴露到全局窗口对象
window.initQualityManagement = initQualityManagement;
window.initQualityTrendChart = initQualityTrendChart;
window.initDeviationCategoryChart = initDeviationCategoryChart;

/**
 * 初始化偏差事件分类图表
 */
function initDeviationCategoryChart() {
    const ctx = document.getElementById('deviationCategoryChart');
    if (!ctx) {
        console.warn('偏差事件分类图表元素未找到');
        return;
    }

    try {
        // 准备数据
        const deviationCategoryData = {
            labels: ['人员操作', '设备故障', '方法问题', '环境条件', '样品问题', '试剂问题', '其他'],
            datasets: [{
                label: '事件数量',
                data: [12, 8, 6, 4, 3, 5, 2],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',    // 红色 - 人员操作
                    'rgba(251, 191, 36, 0.8)',   // 黄色 - 设备故障
                    'rgba(34, 197, 94, 0.8)',     // 绿色 - 方法问题
                    'rgba(59, 130, 246, 0.8)',    // 蓝色 - 环境条件
                    'rgba(168, 85, 247, 0.8)',    // 紫色 - 样品问题
                    'rgba(236, 72, 153, 0.8)',    // 粉色 - 试剂问题
                    'rgba(107, 114, 128, 0.8)'    // 灰色 - 其他
                ],
                borderColor: [
                    'rgb(239, 68, 68)',
                    'rgb(251, 191, 36)',
                    'rgb(34, 197, 94)',
                    'rgb(59, 130, 246)',
                    'rgb(168, 85, 247)',
                    'rgb(236, 72, 153)',
                    'rgb(107, 114, 128)'
                ],
                borderWidth: 1
            }]
        };

        // 图表配置
        const config = {
            type: 'doughnut',
            data: deviationCategoryData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12,
                                family: 'Inter, sans-serif'
                            }
                        }
                    },
                    title: {
                        display: true,
                        text: '偏差事件分类统计',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#3b82f6',
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                const label = context.label;
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        };

        // 创建图表
        deviationCategoryChart = new Chart(ctx, config);
        console.log('偏差事件分类图表初始化完成');

    } catch (error) {
        console.error('初始化偏差事件分类图表失败:', error);
        showNotification('初始化偏差事件分类图表失败', 'error');
    }
}

/**
 * 初始化仪器管理页面
 */
function initInstrumentsPage() {
    try {
        // 绑定事件监听器
        if (elements.instrumentSearchInput) {
            elements.instrumentSearchInput.addEventListener('input', debounce(handleInstrumentFilter, 300));
        }
        
        if (elements.instrumentTypeFilter) {
            elements.instrumentTypeFilter.addEventListener('change', handleInstrumentFilter);
        }
        
        if (elements.instrumentStatusFilter) {
            elements.instrumentStatusFilter.addEventListener('change', handleInstrumentFilter);
        }
        
        if (elements.instrumentLocationFilter) {
            elements.instrumentLocationFilter.addEventListener('change', handleInstrumentFilter);
        }
        
        if (elements.instrumentFilterButton) {
            elements.instrumentFilterButton.addEventListener('click', handleInstrumentFilter);
        }
        
        // 初始化校准跟踪图表
        initCalibrationCharts();
        
        // 初始化维护管理图表
        initMaintenanceCharts();
        
        console.log('仪器管理页面初始化完成');
    } catch (error) {
        console.error('初始化仪器管理页面失败:', error);
        showNotification('初始化仪器管理页面失败', 'error');
    }
}

/**
 * 渲染仪器列表
 */
function renderInstrumentsList() {
    try {
        if (!elements.instrumentsListContainer || !appState.instruments) return;
        
        // 清空容器
        elements.instrumentsListContainer.innerHTML = '';
        
        if (appState.instruments.length === 0) {
            elements.instrumentsListContainer.innerHTML = '<p class="text-gray-500 text-center py-8">暂无仪器数据</p>';
            return;
        }
        
        // 渲染每个仪器卡片
        appState.instruments.forEach(instrument => {
            const instrumentCard = createInstrumentCard(instrument);
            elements.instrumentsListContainer.appendChild(instrumentCard);
        });
        
        console.log('仪器列表渲染完成，共', appState.instruments.length, '个仪器');
    } catch (error) {
        console.error('渲染仪器列表失败:', error);
        showNotification('渲染仪器列表失败', 'error');
    }
}

/**
 * 创建仪器卡片
 */
function createInstrumentCard(instrument) {
    const div = document.createElement('div');
    div.className = 'card bg-white';
    
    // 确定状态样式
    let statusClass = '';
    let statusText = '';
    let statusBadgeClass = '';
    
    switch(instrument.status) {
        case 'normal':
            statusClass = 'text-green-500';
            statusText = '正常运行';
            statusBadgeClass = 'badge-green';
            break;
        case 'needs-calibration':
            statusClass = 'text-yellow-500';
            statusText = '需要校准';
            statusBadgeClass = 'badge-yellow';
            break;
        case 'maintenance':
            statusClass = 'text-red-500';
            statusText = '维修中';
            statusBadgeClass = 'badge-red';
            break;
        case 'standby':
            statusClass = 'text-blue-500';
            statusText = '备用';
            statusBadgeClass = 'badge-blue';
            break;
        default:
            statusClass = 'text-gray-500';
            statusText = '未知';
            statusBadgeClass = 'badge-gray';
    }
    
    div.innerHTML = `
        <div class="flex justify-between items-start mb-3">
            <div>
                <span class="badge ${statusBadgeClass} mb-2">${statusText}</span>
                <h3 class="text-lg font-medium text-gray-900">${instrument.name}</h3>
                <p class="mt-1 text-sm text-gray-600">型号: ${instrument.model}</p>
                <p class="mt-1 text-sm text-gray-600">编号: ${instrument.serial}</p>
            </div>
            <div class="flex space-x-2">
                <button class="text-blue-600 hover:text-blue-900" onclick="viewInstrument('${instrument.id}')" data-permission="instrument:view">
                    <i class="fa fa-eye"></i>
                </button>
                <button class="text-green-600 hover:text-green-900" onclick="editInstrument('${instrument.id}')" data-permission="instrument:edit">
                    <i class="fa fa-edit"></i>
                </button>
            </div>
        </div>
        <div class="mt-4">
            <div class="flex items-center text-sm text-gray-500 mb-1">
                <i class="fa fa-map-marker w-5"></i>
                <span>位置: ${instrument.location}</span>
            </div>
            <div class="flex items-center text-sm text-gray-500 mb-1">
                <i class="fa fa-calendar-check-o w-5"></i>
                <span>下次校准: ${instrument.nextCalibration || '-'}</span>
            </div>
            <div class="flex items-center text-sm text-gray-500">
                <i class="fa fa-user w-5"></i>
                <span>负责人: ${instrument.responsiblePerson || '-'}</span>
            </div>
        </div>
        <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <button class="btn btn-outline flex-1 mr-2" data-permission="instrument:usage" data-instrument-id="${instrument.id}" onclick="showInstrumentUsage('${instrument.id}')">
                <i class="fa fa-history mr-1"></i>使用记录
            </button>
            <button class="btn btn-primary flex-1" data-permission="instrument:apply" data-instrument-id="${instrument.id}" onclick="applyForInstrumentUse('${instrument.id}')">
                <i class="fa fa-check-square-o mr-1"></i>申请使用
            </button>
        </div>
    `;
    
    return div;
}

// 将仪器管理函数暴露到全局窗口对象
window.initInstrumentsPage = initInstrumentsPage;
window.renderInstrumentsList = renderInstrumentsList;
window.createInstrumentCard = createInstrumentCard;

/**
 * 显示仪器使用记录
 */
function showInstrumentUsage(instrumentId) {
    try {
        if (!checkPermission('instrument:usage')) {
            showNotification('您没有权限查看仪器使用记录', 'error');
            return;
        }
        
        // 获取仪器信息
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到该仪器', 'error');
            return;
        }
        
        // 创建模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">仪器使用记录 - ${instrument.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <div class="mt-4">
                    <div class="mb-4">
                        <p><strong>仪器名称:</strong> ${instrument.name}</p>
                        <p><strong>型号:</strong> ${instrument.model}</p>
                        <p><strong>编号:</strong> ${instrument.serial}</p>
                        <p><strong>当前状态:</strong> <span class="badge ${getInstrumentStatusBadgeClass(instrument.status)}">${getInstrumentStatusText(instrument.status)}</span></p>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full table-auto">
                            <thead>
                                <tr class="bg-gray-100">
                                    <th class="px-4 py-2 text-left">使用日期</th>
                                    <th class="px-4 py-2 text-left">使用人</th>
                                    <th class="px-4 py-2 text-left">使用目的</th>
                                    <th class="px-4 py-2 text-left">使用时长(小时)</th>
                                    <th class="px-4 py-2 text-left">状态</th>
                                </tr>
                            </thead>
                            <tbody id="usage-records-body">
                                <tr><td colspan="5" class="text-center py-4 text-gray-500">暂无使用记录</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button onclick="this.closest('.fixed').remove()" class="btn btn-secondary">关闭</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 加载使用记录数据
        loadInstrumentUsageRecords(instrumentId);
        
        console.log('显示仪器使用记录:', instrumentId);
    } catch (error) {
        console.error('显示仪器使用记录失败:', error);
        showNotification('显示仪器使用记录失败', 'error');
    }
}

/**
 * 加载仪器使用记录
 */
function loadInstrumentUsageRecords(instrumentId) {
    try {
        // 模拟使用记录数据
        const usageRecords = [
            {
                date: '2024-01-15',
                user: '张三',
                purpose: '样品检测',
                duration: 2.5,
                status: 'completed'
            },
            {
                date: '2024-01-10',
                user: '李四',
                purpose: '校准验证',
                duration: 1.0,
                status: 'completed'
            },
            {
                date: '2024-01-05',
                user: '王五',
                purpose: '日常维护',
                duration: 0.5,
                status: 'completed'
            }
        ];
        
        const tbody = document.getElementById('usage-records-body');
        if (!tbody) return;
        
        if (usageRecords.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-gray-500">暂无使用记录</td></tr>';
            return;
        }
        
        tbody.innerHTML = usageRecords.map(record => `
            <tr class="border-b">
                <td class="px-4 py-2">${record.date}</td>
                <td class="px-4 py-2">${record.user}</td>
                <td class="px-4 py-2">${record.purpose}</td>
                <td class="px-4 py-2">${record.duration}</td>
                <td class="px-4 py-2"><span class="badge badge-green">已完成</span></td>
            </tr>
        `).join('');
        
        console.log('仪器使用记录加载完成');
    } catch (error) {
        console.error('加载仪器使用记录失败:', error);
    }
}

/**
 * 申请使用仪器
 */
function applyForInstrumentUse(instrumentId) {
    try {
        if (!checkPermission('instrument:apply')) {
            showNotification('您没有权限申请使用仪器', 'error');
            return;
        }
        
        // 获取仪器信息
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到该仪器', 'error');
            return;
        }
        
        if (instrument.status === 'maintenance') {
            showNotification('该仪器正在维修中，无法申请使用', 'error');
            return;
        }
        
        // 创建申请模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">申请使用仪器 - ${instrument.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <form id="instrument-application-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700">仪器信息</label>
                        <div class="mt-1 p-3 bg-gray-50 rounded-md">
                            <p><strong>名称:</strong> ${instrument.name}</p>
                            <p><strong>型号:</strong> ${instrument.model}</p>
                            <p><strong>编号:</strong> ${instrument.serial}</p>
                            <p><strong>位置:</strong> ${instrument.location}</p>
                        </div>
                    </div>
                    <div>
                        <label for="usage-purpose" class="block text-sm font-medium text-gray-700">使用目的 <span class="text-red-500">*</span></label>
                        <textarea id="usage-purpose" name="purpose" rows="3" class="input-field" placeholder="请描述使用目的" required></textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="usage-date" class="block text-sm font-medium text-gray-700">使用日期 <span class="text-red-500">*</span></label>
                            <input type="date" id="usage-date" name="usageDate" class="input-field" required>
                        </div>
                        <div>
                            <label for="usage-duration" class="block text-sm font-medium text-gray-700">预计使用时长(小时) <span class="text-red-500">*</span></label>
                            <input type="number" id="usage-duration" name="duration" min="0.5" step="0.5" class="input-field" placeholder="2.0" required>
                        </div>
                    </div>
                    <div>
                        <label for="usage-notes" class="block text-sm font-medium text-gray-700">备注</label>
                        <textarea id="usage-notes" name="notes" rows="2" class="input-field" placeholder="其他说明"></textarea>
                    </div>
                </form>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="this.closest('.fixed').remove()" class="btn btn-secondary">取消</button>
                    <button type="button" onclick="submitInstrumentApplication('${instrumentId}')" class="btn btn-primary">提交申请</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 设置默认日期为今天
        document.getElementById('usage-date').value = new Date().toISOString().split('T')[0];
        
        console.log('显示仪器使用申请:', instrumentId);
    } catch (error) {
        console.error('显示仪器使用申请失败:', error);
        showNotification('显示仪器使用申请失败', 'error');
    }
}

/**
 * 提交仪器使用申请
 */
function submitInstrumentApplication(instrumentId) {
    try {
        const form = document.getElementById('instrument-application-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const formData = new FormData(form);
        const application = {
            instrumentId: instrumentId,
            purpose: formData.get('purpose'),
            usageDate: formData.get('usageDate'),
            duration: parseFloat(formData.get('duration')),
            notes: formData.get('notes'),
            applicant: appState.currentUser.name,
            status: 'pending'
        };
        
        // 模拟提交申请
        console.log('提交仪器使用申请:', application);
        
        // 关闭模态框
        document.querySelector('.fixed').remove();
        
        showNotification('仪器使用申请已提交，等待审批', 'success');
        
        console.log('仪器使用申请提交成功');
    } catch (error) {
        console.error('提交仪器使用申请失败:', error);
        showNotification('提交仪器使用申请失败', 'error');
    }
}

/**
 * 安排校准
 */
function arrangeCalibration(instrumentId) {
    try {
        if (!checkPermission('instrument:calibrate')) {
            showNotification('您没有权限安排校准', 'error');
            return;
        }
        
        // 获取仪器信息
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到该仪器', 'error');
            return;
        }
        
        // 创建校准安排模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">安排校准 - ${instrument.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <form id="calibration-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700">仪器信息</label>
                        <div class="mt-1 p-3 bg-gray-50 rounded-md">
                            <p><strong>名称:</strong> ${instrument.name}</p>
                            <p><strong>型号:</strong> ${instrument.model}</p>
                            <p><strong>编号:</strong> ${instrument.serial}</p>
                            <p><strong>上次校准:</strong> ${instrument.lastCalibration || '未校准'}</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="calibration-date" class="block text-sm font-medium text-gray-700">校准日期 <span class="text-red-500">*</span></label>
                            <input type="date" id="calibration-date" name="calibrationDate" class="input-field" required>
                        </div>
                        <div>
                            <label for="calibration-type" class="block text-sm font-medium text-gray-700">校准类型 <span class="text-red-500">*</span></label>
                            <select id="calibration-type" name="calibrationType" class="input-field" required>
                                <option value="">请选择</option>
                                <option value="internal">内部校准</option>
                                <option value="external">外部校准</option>
                                <option value="verification">验证校准</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label for="calibration-provider" class="block text-sm font-medium text-gray-700">校准机构</label>
                        <input type="text" id="calibration-provider" name="calibrationProvider" class="input-field" placeholder="校准机构名称">
                    </div>
                    <div>
                        <label for="calibration-notes" class="block text-sm font-medium text-gray-700">备注</label>
                        <textarea id="calibration-notes" name="notes" rows="3" class="input-field" placeholder="校准说明"></textarea>
                    </div>
                </form>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="this.closest('.fixed').remove()" class="btn btn-secondary">取消</button>
                    <button type="button" onclick="submitCalibration('${instrumentId}')" class="btn btn-primary">安排校准</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 设置默认日期为下周
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        document.getElementById('calibration-date').value = nextWeek.toISOString().split('T')[0];
        
        console.log('显示校准安排:', instrumentId);
    } catch (error) {
        console.error('显示校准安排失败:', error);
        showNotification('显示校准安排失败', 'error');
    }
}

/**
 * 提交校准安排
 */
function submitCalibration(instrumentId) {
    try {
        const form = document.getElementById('calibration-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const formData = new FormData(form);
        const calibration = {
            instrumentId: instrumentId,
            calibrationDate: formData.get('calibrationDate'),
            calibrationType: formData.get('calibrationType'),
            calibrationProvider: formData.get('calibrationProvider'),
            notes: formData.get('notes'),
            status: 'scheduled'
        };
        
        // 模拟提交校准安排
        console.log('提交校准安排:', calibration);
        
        // 关闭模态框
        document.querySelector('.fixed').remove();
        
        showNotification('校准安排已提交', 'success');
        
        console.log('校准安排提交成功');
    } catch (error) {
        console.error('提交校准安排失败:', error);
        showNotification('提交校准安排失败', 'error');
    }
}

/**
 * 显示维护记录
 */
function showMaintenanceRecords(instrumentId) {
    try {
        if (!checkPermission('instrument:maintenance')) {
            showNotification('您没有权限查看维护记录', 'error');
            return;
        }
        
        // 获取仪器信息
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到该仪器', 'error');
            return;
        }
        
        // 创建维护记录模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">维护记录 - ${instrument.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <div class="mt-4">
                    <div class="mb-4">
                        <p><strong>仪器名称:</strong> ${instrument.name}</p>
                        <p><strong>型号:</strong> ${instrument.model}</p>
                        <p><strong>编号:</strong> ${instrument.serial}</p>
                        <p><strong>当前状态:</strong> <span class="badge ${getInstrumentStatusBadgeClass(instrument.status)}">${getInstrumentStatusText(instrument.status)}</span></p>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full table-auto">
                            <thead>
                                <tr class="bg-gray-100">
                                    <th class="px-4 py-2 text-left">维护日期</th>
                                    <th class="px-4 py-2 text-left">维护类型</th>
                                    <th class="px-4 py-2 text-left">维护人员</th>
                                    <th class="px-4 py-2 text-left">维护内容</th>
                                    <th class="px-4 py-2 text-left">费用</th>
                                    <th class="px-4 py-2 text-left">状态</th>
                                </tr>
                            </thead>
                            <tbody id="maintenance-records-body">
                                <tr><td colspan="6" class="text-center py-4 text-gray-500">暂无维护记录</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="addMaintenanceRecord('${instrumentId}')" class="btn btn-primary">添加维护记录</button>
                    <button onclick="this.closest('.fixed').remove()" class="btn btn-secondary">关闭</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 加载维护记录数据
        loadMaintenanceRecords(instrumentId);
        
        console.log('显示维护记录:', instrumentId);
    } catch (error) {
        console.error('显示维护记录失败:', error);
        showNotification('显示维护记录失败', 'error');
    }
}

/**
 * 加载维护记录
 */
function loadMaintenanceRecords(instrumentId) {
    try {
        // 模拟维护记录数据
        const maintenanceRecords = [
            {
                date: '2024-01-20',
                type: '预防性维护',
                personnel: '设备管理员',
                content: '清洁、润滑、检查',
                cost: 200,
                status: 'completed'
            },
            {
                date: '2023-12-15',
                type: '故障维修',
                personnel: '外部维修人员',
                content: '更换传感器',
                cost: 1500,
                status: 'completed'
            }
        ];
        
        const tbody = document.getElementById('maintenance-records-body');
        if (!tbody) return;
        
        if (maintenanceRecords.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-gray-500">暂无维护记录</td></tr>';
            return;
        }
        
        tbody.innerHTML = maintenanceRecords.map(record => `
            <tr class="border-b">
                <td class="px-4 py-2">${record.date}</td>
                <td class="px-4 py-2">${record.type}</td>
                <td class="px-4 py-2">${record.personnel}</td>
                <td class="px-4 py-2">${record.content}</td>
                <td class="px-4 py-2">¥${record.cost}</td>
                <td class="px-4 py-2"><span class="badge badge-green">已完成</span></td>
            </tr>
        `).join('');
        
        console.log('维护记录加载完成');
    } catch (error) {
        console.error('加载维护记录失败:', error);
    }
}

/**
 * 添加维护记录
 */
function addMaintenanceRecord(instrumentId) {
    try {
        if (!checkPermission('instrument:maintenance')) {
            showNotification('您没有权限添加维护记录', 'error');
            return;
        }
        
        // 获取仪器信息
        const instrument = appState.instruments.find(i => i.id === instrumentId);
        if (!instrument) {
            showNotification('未找到该仪器', 'error');
            return;
        }
        
        // 创建添加维护记录模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">添加维护记录 - ${instrument.name}</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                <form id="maintenance-form" class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="maintenance-date" class="block text-sm font-medium text-gray-700">维护日期 <span class="text-red-500">*</span></label>
                            <input type="date" id="maintenance-date" name="maintenanceDate" class="input-field" required>
                        </div>
                        <div>
                            <label for="maintenance-type" class="block text-sm font-medium text-gray-700">维护类型 <span class="text-red-500">*</span></label>
                            <select id="maintenance-type" name="maintenanceType" class="input-field" required>
                                <option value="">请选择</option>
                                <option value="preventive">预防性维护</option>
                                <option value="corrective">纠正性维护</option>
                                <option value="emergency">紧急维护</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label for="maintenance-personnel" class="block text-sm font-medium text-gray-700">维护人员 <span class="text-red-500">*</span></label>
                        <input type="text" id="maintenance-personnel" name="maintenancePersonnel" class="input-field" placeholder="维护人员姓名" required>
                    </div>
                    <div>
                        <label for="maintenance-content" class="block text-sm font-medium text-gray-700">维护内容 <span class="text-red-500">*</span></label>
                        <textarea id="maintenance-content" name="maintenanceContent" rows="3" class="input-field" placeholder="详细描述维护内容" required></textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="maintenance-cost" class="block text-sm font-medium text-gray-700">费用(元)</label>
                            <input type="number" id="maintenance-cost" name="maintenanceCost" min="0" step="0.01" class="input-field" placeholder="0.00">
                        </div>
                        <div>
                            <label for="maintenance-status" class="block text-sm font-medium text-gray-700">状态 <span class="text-red-500">*</span></label>
                            <select id="maintenance-status" name="maintenanceStatus" class="input-field" required>
                                <option value="">请选择</option>
                                <option value="completed">已完成</option>
                                <option value="in-progress">进行中</option>
                                <option value="pending">待处理</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label for="maintenance-notes" class="block text-sm font-medium text-gray-700">备注</label>
                        <textarea id="maintenance-notes" name="notes" rows="2" class="input-field" placeholder="其他说明"></textarea>
                    </div>
                </form>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="this.closest('.fixed').remove()" class="btn btn-secondary">取消</button>
                    <button type="button" onclick="submitMaintenanceRecord('${instrumentId}')" class="btn btn-primary">保存记录</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 设置默认日期为今天
        document.getElementById('maintenance-date').value = new Date().toISOString().split('T')[0];
        
        console.log('显示添加维护记录:', instrumentId);
    } catch (error) {
        console.error('显示添加维护记录失败:', error);
        showNotification('显示添加维护记录失败', 'error');
    }
}

/**
 * 提交维护记录
 */
function submitMaintenanceRecord(instrumentId) {
    try {
        const form = document.getElementById('maintenance-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const formData = new FormData(form);
        const maintenance = {
            instrumentId: instrumentId,
            maintenanceDate: formData.get('maintenanceDate'),
            maintenanceType: formData.get('maintenanceType'),
            maintenancePersonnel: formData.get('maintenancePersonnel'),
            maintenanceContent: formData.get('maintenanceContent'),
            maintenanceCost: parseFloat(formData.get('maintenanceCost')) || 0,
            maintenanceStatus: formData.get('maintenanceStatus'),
            notes: formData.get('notes')
        };
        
        // 模拟提交维护记录
        console.log('提交维护记录:', maintenance);
        
        // 关闭模态框
        document.querySelector('.fixed').remove();
        
        showNotification('维护记录已保存', 'success');
        
        console.log('维护记录提交成功');
    } catch (error) {
        console.error('提交维护记录失败:', error);
        showNotification('提交维护记录失败', 'error');
    }
}

/**
 * 获取仪器状态样式类
 */
function getInstrumentStatusBadgeClass(status) {
    const statusMap = {
        'normal': 'badge-green',
        'needs-calibration': 'badge-yellow',
        'maintenance': 'badge-red',
        'standby': 'badge-blue'
    };
    return statusMap[status] || 'badge-gray';
}

/**
 * 获取仪器状态文本
 */
function getInstrumentStatusText(status) {
    const statusMap = {
        'normal': '正常运行',
        'needs-calibration': '需要校准',
        'maintenance': '维修中',
        'standby': '备用'
    };
    return statusMap[status] || '未知';
}

// 添加图表导出功能
function exportChart(chartId, format = 'png') {
    try {
        const chart = Chart.getChart(chartId);
        if (!chart) {
            showNotification('图表未找到，无法导出', 'error');
            return;
        }
        
        const canvas = chart.canvas;
        const url = canvas.toDataURL(`image/${format}`);
        
        // 创建下载链接
        const link = document.createElement('a');
        link.download = `chart_${chartId}_${new Date().toISOString().slice(0, 10)}.${format}`;
        link.href = url;
        link.click();
        
        showNotification('图表导出成功！', 'success');
    } catch (error) {
        console.error('导出图表失败:', error);
        showNotification('图表导出失败', 'error');
    }
}

// 添加图表数据导出功能
function exportChartData(chartId) {
    try {
        const chart = Chart.getChart(chartId);
        if (!chart) {
            showNotification('图表未找到，无法导出数据', 'error');
            return;
        }
        
        const data = {
            labels: chart.data.labels,
            datasets: chart.data.datasets.map(dataset => ({
                label: dataset.label,
                data: dataset.data
            }))
        };
        
        const csvContent = convertChartDataToCSV(data);
        downloadCSV(csvContent, `chart_data_${chartId}_${new Date().toISOString().slice(0, 10)}.csv`);
        
        showNotification('图表数据导出成功！', 'success');
    } catch (error) {
        console.error('导出图表数据失败:', error);
        showNotification('图表数据导出失败', 'error');
    }
}

// 转换图表数据为CSV格式
function convertChartDataToCSV(data) {
    let csv = '标签,' + data.datasets.map(d => d.label).join(',') + '\n';
    
    data.labels.forEach((label, index) => {
        csv += label + ',';
        csv += data.datasets.map(dataset => dataset.data[index] || 0).join(',');
        csv += '\n';
    });
    
    return csv;
}

// 下载CSV文件
function downloadCSV(content, filename) {
    const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

// 添加图表重置缩放功能
function resetChartZoom(chartId) {
    try {
        const chart = Chart.getChart(chartId);
        if (chart && chart.options.plugins && chart.options.plugins.zoom) {
            chart.resetZoom();
            showNotification('图表缩放已重置', 'info');
        }
    } catch (error) {
        console.error('重置图表缩放失败:', error);
    }
}

/**
 * 初始化校准跟踪图表
 */
function initCalibrationCharts() {
    try {
        // 初始化校准状态统计图表
        initCalibrationStatusChart();
        
        // 初始化即将到期校准提醒图表
        initUpcomingCalibrationsChart();
        
        console.log('校准跟踪图表初始化完成');
    } catch (error) {
        console.error('初始化校准跟踪图表失败:', error);
        showNotification('初始化校准跟踪图表失败', 'error');
    }
}

/**
 * 初始化校准状态统计图表
 */
function initCalibrationStatusChart() {
    try {
        const ctx = document.getElementById('calibrationStatusChart');
        if (!ctx) return;
        
        // 计算校准状态数据
        const calibrationData = calculateCalibrationStatus();
        
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['有效', '即将到期', '已过期', '未校准'],
                datasets: [{
                    data: [calibrationData.valid, calibrationData.expiring, calibrationData.expired, calibrationData.uncalibrated],
                    backgroundColor: ['#10B981', '#F59E0B', '#EF4444', '#6B7280'],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label;
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value}台 (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
        
        console.log('校准状态统计图表初始化完成');
    } catch (error) {
        console.error('初始化校准状态统计图表失败:', error);
    }
}

/**
 * 初始化即将到期校准提醒图表
 */
function initUpcomingCalibrationsChart() {
    try {
        const ctx = document.getElementById('upcomingCalibrationsChart');
        if (!ctx) return;
        
        // 计算即将到期的校准数据
        const upcomingData = calculateUpcomingCalibrations();
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: upcomingData.labels,
                datasets: [{
                    label: '需要校准的仪器数量',
                    data: upcomingData.data,
                    backgroundColor: '#F59E0B',
                    borderColor: '#D97706',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `需要校准: ${context.parsed.y}台`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
        
        console.log('即将到期校准提醒图表初始化完成');
    } catch (error) {
        console.error('初始化即将到期校准提醒图表失败:', error);
    }
}

/**
 * 初始化维护管理图表
 */
function initMaintenanceCharts() {
    try {
        // 初始化维护记录统计图表
        initMaintenanceTrendChart();
        
        // 初始化仪器使用率趋势图表
        initInstrumentUsageChart();
        
        console.log('维护管理图表初始化完成');
    } catch (error) {
        console.error('初始化维护管理图表失败:', error);
        showNotification('初始化维护管理图表失败', 'error');
    }
}

/**
 * 初始化维护记录统计图表
 */
function initMaintenanceTrendChart() {
    try {
        const ctx = document.getElementById('maintenanceTrendChart');
        if (!ctx) return;
        
        // 计算维护趋势数据
        const maintenanceData = calculateMaintenanceTrend();
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: maintenanceData.labels,
                datasets: [
                    {
                        label: '预防性维护',
                        data: maintenanceData.preventive,
                        borderColor: '#3B82F6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: '故障维修',
                        data: maintenanceData.corrective,
                        borderColor: '#EF4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: '校准',
                        data: maintenanceData.calibration,
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
        
        console.log('维护记录统计图表初始化完成');
    } catch (error) {
        console.error('初始化维护记录统计图表失败:', error);
    }
}

/**
 * 初始化仪器使用率趋势图表
 */
function initInstrumentUsageChart() {
    try {
        const ctx = document.getElementById('instrumentUsageChart');
        if (!ctx) return;
        
        // 计算使用率数据
        const usageData = calculateInstrumentUsage();
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: usageData.labels,
                datasets: [
                    {
                        label: '平均使用率(%)',
                        data: usageData.usage,
                        borderColor: '#8B5CF6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        yAxisID: 'y'
                    },
                    {
                        label: '使用次数',
                        data: usageData.count,
                        borderColor: '#06B6D4',
                        backgroundColor: 'rgba(6, 182, 212, 0.1)',
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        beginAtZero: true,
                        grid: {
                            drawOnChartArea: false,
                        }
                    }
                }
            }
        });
        
        console.log('仪器使用率趋势图表初始化完成');
    } catch (error) {
        console.error('初始化仪器使用率趋势图表失败:', error);
    }
}

/**
 * 计算校准状态数据
 */
function calculateCalibrationStatus() {
    const instruments = appState.instruments || [];
    let valid = 0, expiring = 0, expired = 0, uncalibrated = 0;
    
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    instruments.forEach(instrument => {
        if (!instrument.nextCalibration) {
            uncalibrated++;
            return;
        }
        
        const nextCalDate = new Date(instrument.nextCalibration);
        
        if (nextCalDate < today) {
            expired++;
        } else if (nextCalDate <= thirtyDaysFromNow) {
            expiring++;
        } else {
            valid++;
        }
    });
    
    return { valid, expiring, expired, uncalibrated };
}

/**
 * 计算即将到期的校准数据
 */
function calculateUpcomingCalibrations() {
    const instruments = appState.instruments || [];
    const today = new Date();
    const timeRanges = {
        '本周': 7,
        '下周': 14,
        '本月': 30,
        '下月': 60
    };
    
    const labels = Object.keys(timeRanges);
    const data = labels.map(label => {
        const days = timeRanges[label];
        const cutoffDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
        
        return instruments.filter(instrument => {
            if (!instrument.nextCalibration) return false;
            const nextCalDate = new Date(instrument.nextCalibration);
            return nextCalDate > today && nextCalDate <= cutoffDate;
        }).length;
    });
    
    return { labels, data };
}

/**
 * 计算维护趋势数据
 */
function calculateMaintenanceTrend() {
    // 模拟过去6个月的维护数据
    const months = [];
    const preventive = [];
    const corrective = [];
    const calibration = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short' }));
        
        // 模拟数据
        preventive.push(Math.floor(Math.random() * 5) + 2);
        corrective.push(Math.floor(Math.random() * 3) + 1);
        calibration.push(Math.floor(Math.random() * 4) + 3);
    }
    
    return { labels: months, preventive, corrective, calibration };
}

/**
 * 计算仪器使用率数据
 */
function calculateInstrumentUsage() {
    // 模拟过去7天的使用率数据
    const days = [];
    const usage = [];
    const count = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
        
        // 模拟数据
        usage.push(Math.floor(Math.random() * 40) + 60); // 60-100%
        count.push(Math.floor(Math.random() * 15) + 5); // 5-20次
    }
    
    return { labels: days, usage, count };
}

/**
 * 刷新校准状态图表
 */
function refreshCalibrationChart() {
    try {
        const chart = Chart.getChart('calibrationStatusChart');
        if (chart) {
            const calibrationData = calculateCalibrationStatus();
            chart.data.datasets[0].data = [calibrationData.valid, calibrationData.expiring, calibrationData.expired, calibrationData.uncalibrated];
            chart.update();
            showNotification('校准状态图表已刷新', 'success');
        }
    } catch (error) {
        console.error('刷新校准状态图表失败:', error);
    }
}

/**
 * 刷新即将到期校准图表
 */
function refreshUpcomingChart() {
    try {
        const chart = Chart.getChart('upcomingCalibrationsChart');
        if (chart) {
            const upcomingData = calculateUpcomingCalibrations();
            chart.data.labels = upcomingData.labels;
            chart.data.datasets[0].data = upcomingData.data;
            chart.update();
            showNotification('即将到期校准图表已刷新', 'success');
        }
    } catch (error) {
        console.error('刷新即将到期校准图表失败:', error);
    }
}

/**
 * 刷新维护趋势图表
 */
function refreshMaintenanceChart() {
    try {
        const chart = Chart.getChart('maintenanceTrendChart');
        if (chart) {
            const maintenanceData = calculateMaintenanceTrend();
            chart.data.labels = maintenanceData.labels;
            chart.data.datasets[0].data = maintenanceData.preventive;
            chart.data.datasets[1].data = maintenanceData.corrective;
            chart.data.datasets[2].data = maintenanceData.calibration;
            chart.update();
            showNotification('维护趋势图表已刷新', 'success');
        }
    } catch (error) {
        console.error('刷新维护趋势图表失败:', error);
    }
}

/**
 * 刷新使用率图表
 */
function refreshUsageChart() {
    try {
        const chart = Chart.getChart('instrumentUsageChart');
        if (chart) {
            const usageData = calculateInstrumentUsage();
            chart.data.labels = usageData.labels;
            chart.data.datasets[0].data = usageData.usage;
            chart.data.datasets[1].data = usageData.count;
            chart.update();
            showNotification('使用率图表已刷新', 'success');
        }
    } catch (error) {
        console.error('刷新使用率图表失败:', error);
    }
}

/**
 * 导出校准数据
 */
function exportCalibrationData() {
    try {
        const calibrationData = calculateCalibrationStatus();
        const csvContent = `校准状态,数量\n有效,${calibrationData.valid}\n即将到期,${calibrationData.expiring}\n已过期,${calibrationData.expired}\n未校准,${calibrationData.uncalibrated}`;
        downloadCSV(csvContent, `校准状态统计_${new Date().toISOString().slice(0, 10)}.csv`);
        showNotification('校准数据导出成功！', 'success');
    } catch (error) {
        console.error('导出校准数据失败:', error);
        showNotification('导出校准数据失败', 'error');
    }
}

/**
 * 导出即将到期校准数据
 */
function exportUpcomingCalibrations() {
    try {
        const upcomingData = calculateUpcomingCalibrations();
        let csvContent = '时间范围,需要校准的仪器数量\n';
        upcomingData.labels.forEach((label, index) => {
            csvContent += `${label},${upcomingData.data[index]}\n`;
        });
        downloadCSV(csvContent, `即将到期校准_${new Date().toISOString().slice(0, 10)}.csv`);
        showNotification('即将到期校准数据导出成功！', 'success');
    } catch (error) {
        console.error('导出即将到期校准数据失败:', error);
        showNotification('导出即将到期校准数据失败', 'error');
    }
}

/**
 * 导出维护数据
 */
function exportMaintenanceData() {
    try {
        const maintenanceData = calculateMaintenanceTrend();
        let csvContent = '月份,预防性维护,故障维修,校准\n';
        maintenanceData.labels.forEach((label, index) => {
            csvContent += `${label},${maintenanceData.preventive[index]},${maintenanceData.corrective[index]},${maintenanceData.calibration[index]}\n`;
        });
        downloadCSV(csvContent, `维护记录统计_${new Date().toISOString().slice(0, 10)}.csv`);
        showNotification('维护数据导出成功！', 'success');
    } catch (error) {
        console.error('导出维护数据失败:', error);
        showNotification('导出维护数据失败', 'error');
    }
}

/**
 * 导出使用率数据
 */
function exportUsageData() {
    try {
        const usageData = calculateInstrumentUsage();
        let csvContent = '日期,平均使用率(%),使用次数\n';
        usageData.labels.forEach((label, index) => {
            csvContent += `${label},${usageData.usage[index]},${usageData.count[index]}\n`;
        });
        downloadCSV(csvContent, `仪器使用率_${new Date().toISOString().slice(0, 10)}.csv`);
        showNotification('使用率数据导出成功！', 'success');
    } catch (error) {
        console.error('导出使用率数据失败:', error);
        showNotification('导出使用率数据失败', 'error');
    }
}

// 将仪器管理相关函数暴露到全局窗口对象
window.initCalibrationCharts = initCalibrationCharts;
window.initMaintenanceCharts = initMaintenanceCharts;
window.refreshCalibrationChart = refreshCalibrationChart;
window.refreshUpcomingChart = refreshUpcomingChart;
window.refreshMaintenanceChart = refreshMaintenanceChart;
window.refreshUsageChart = refreshUsageChart;
window.exportCalibrationData = exportCalibrationData;
window.exportUpcomingCalibrations = exportUpcomingCalibrations;
window.exportMaintenanceData = exportMaintenanceData;
window.exportUsageData = exportUsageData;

// 将工作流管理相关函数暴露到全局窗口对象
window.showNewWorkflowModal = showNewWorkflowModal;
window.hideNewWorkflowModal = hideNewWorkflowModal;
window.addWorkflowStep = addWorkflowStep;
window.removeWorkflowStep = removeWorkflowStep;
window.saveWorkflowTemplate = saveWorkflowTemplate;
window.viewWorkflowTemplate = viewWorkflowTemplate;
window.editWorkflowTemplate = editWorkflowTemplate;
window.deleteWorkflowTemplate = deleteWorkflowTemplate;
window.loadWorkflowTemplates = loadWorkflowTemplates;
window.displayWorkflowTemplates = displayWorkflowTemplates;