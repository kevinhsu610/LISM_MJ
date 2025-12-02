// RBAC权限控制系统 - 基于角色的访问控制

// 为了支持浏览器环境下的直接引用，将rbac对象挂载到window上
(function() {
    // 角色定义
    const ROLES = {
        ADMIN: 'admin',              // 系统管理员
        SUPERVISOR: 'supervisor',    // 主管
        ENGINEER: 'engineer',        // 工程师
        TECHNICIAN: 'technician',    // 技术员
        VIEWER: 'viewer',            // 查看者
        SAMPLE_ADMIN: 'sample_admin',// 样品管理员
        REVIEWER: 'reviewer',        // 审核员
        REPORT_ADMIN: 'report_admin',// 报告管理员
        INSTRUMENT_ADMIN: 'instrument_admin', // 仪器管理员
        TRAINING_ADMIN: 'training_admin' // 培训管理员
    };

    // 权限定义
    const PERMISSIONS = {
    // 样品管理权限
    SAMPLE_VIEW: 'sample:view',
    SAMPLE_CREATE: 'sample:create',
    SAMPLE_EDIT: 'sample:edit',
    SAMPLE_DELETE: 'sample:delete',
    SAMPLE_ASSIGN: 'sample:assign',
    SAMPLE_IMPORT: 'sample:import',
    SAMPLE_EXPORT: 'sample:export',
    
    // 检测项目权限
    TEST_ITEM_VIEW: 'test_item:view',
    TEST_ITEM_CREATE: 'test_item:create',
    TEST_ITEM_EDIT: 'test_item:edit',
    TEST_ITEM_DELETE: 'test_item:delete',
    
    // 任务与工作流权限
    TASK_VIEW: 'task:view',
    TASK_CREATE: 'task:create',
    TASK_EDIT: 'task:edit',
    TASK_DELETE: 'task:delete',
    TASK_ASSIGN: 'task:assign',
    WORKFLOW_MANAGE: 'workflow:manage',
    
    // 数据采集与记录权限
    RESULT_VIEW: 'result:view',
    RESULT_CREATE: 'result:create',
    RESULT_ENTRY: 'result:entry',
    RESULT_EDIT: 'result:edit',
    RESULT_DELETE: 'result:delete',
    RESULT_APPROVE: 'result:approve',
    RESULT_EXPORT: 'result:export',
    RESULT_IMPORT: 'result:import',
    
    // 数据分析与报告权限
    REPORT_VIEW: 'report:view',
    REPORT_GENERATE: 'report:generate',
    REPORT_EXPORT: 'report:export',
    REPORT_APPROVE: 'report:approve',
    REPORT_SIGN: 'report:sign',
    
    // 仪器管理权限
    INSTRUMENT_VIEW: 'instrument:view',
    INSTRUMENT_CREATE: 'instrument:create',
    INSTRUMENT_EDIT: 'instrument:edit',
    INSTRUMENT_DELETE: 'instrument:delete',
    INSTRUMENT_USAGE: 'instrument:usage',
    INSTRUMENT_APPLY: 'instrument:apply',
    INSTRUMENT_MAINTENANCE: 'instrument:maintenance',
    CALIBRATION_VIEW: 'calibration:view',
    CALIBRATION_EDIT: 'calibration:edit',
    CALIBRATION_PLAN: 'calibration:plan',
    CALIBRATION_ARRANGE: 'calibration:arrange',
    INSTRUMENT_LOG_VIEW: 'instrument:log:view',
    
    // 培训管理权限
    TRAINING_PLAN: 'training:plan',
    TRAINING_RECORD: 'training:record',
    TRAINING_ASSESS: 'training:assess',
    
    // 系统管理权限
    USER_MANAGE: 'user:manage',
    ROLE_MANAGE: 'role:manage',
    CONFIG_MANAGE: 'config:manage',
    AUDIT_LOG_VIEW: 'audit:log:view',
    
    // 通知权限
    NOTIFICATION_VIEW: 'notification:view',
    NOTIFICATION_MANAGE: 'notification:manage',
    
    // 质量事件权限
    QUALITY_EVENT_VIEW: 'quality_event:view',
    QUALITY_EVENT_CREATE: 'quality_event:create',
    QUALITY_EVENT_RESOLVE: 'quality_event:resolve',
    QUALITY_EVENT_REPORT: 'quality_event:report'
};

    // 角色-权限映射
    const ROLE_PERMISSIONS = {
    // 系统管理员 - 所有权限
    [ROLES.ADMIN]: Object.values(PERMISSIONS),
    
    // 主管 - 管理和审核权限
    [ROLES.SUPERVISOR]: [
        // 样品管理
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.SAMPLE_CREATE,
        PERMISSIONS.SAMPLE_EDIT,
        PERMISSIONS.SAMPLE_ASSIGN,
        PERMISSIONS.SAMPLE_IMPORT,
        PERMISSIONS.SAMPLE_EXPORT,
        
        // 检测项目
        PERMISSIONS.TEST_ITEM_VIEW,
        PERMISSIONS.TEST_ITEM_CREATE,
        PERMISSIONS.TEST_ITEM_EDIT,
        
        // 任务与工作流
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.TASK_CREATE,
        PERMISSIONS.TASK_EDIT,
        PERMISSIONS.TASK_ASSIGN,
        PERMISSIONS.WORKFLOW_MANAGE,
        
        // 数据采集与记录
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.RESULT_CREATE,
        PERMISSIONS.RESULT_ENTRY,
        PERMISSIONS.RESULT_EDIT,
        PERMISSIONS.RESULT_DELETE,
        PERMISSIONS.RESULT_APPROVE,
        PERMISSIONS.RESULT_EXPORT,
        PERMISSIONS.RESULT_IMPORT,
        
        // 数据分析与报告
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_GENERATE,
        PERMISSIONS.REPORT_EXPORT,
        PERMISSIONS.REPORT_APPROVE,
        PERMISSIONS.REPORT_SIGN,
        
        // 仪器管理
        PERMISSIONS.INSTRUMENT_VIEW,
        PERMISSIONS.INSTRUMENT_CREATE,
        PERMISSIONS.INSTRUMENT_EDIT,
        PERMISSIONS.INSTRUMENT_DELETE,
        PERMISSIONS.INSTRUMENT_USAGE,
        PERMISSIONS.INSTRUMENT_APPLY,
        PERMISSIONS.INSTRUMENT_MAINTENANCE,
        PERMISSIONS.CALIBRATION_VIEW,
        PERMISSIONS.CALIBRATION_EDIT,
        PERMISSIONS.CALIBRATION_PLAN,
        PERMISSIONS.CALIBRATION_ARRANGE,
        PERMISSIONS.INSTRUMENT_LOG_VIEW,
        
        // 培训管理
        PERMISSIONS.TRAINING_PLAN,
        PERMISSIONS.TRAINING_RECORD,
        
        // 通知
        PERMISSIONS.NOTIFICATION_VIEW,
        PERMISSIONS.NOTIFICATION_MANAGE,
        
        // 质量事件
        PERMISSIONS.QUALITY_EVENT_VIEW,
        PERMISSIONS.QUALITY_EVENT_CREATE,
        PERMISSIONS.QUALITY_EVENT_RESOLVE,
        PERMISSIONS.QUALITY_EVENT_REPORT
    ],
    
    // 工程师 - 测试和分析权限
    [ROLES.ENGINEER]: [
        // 样品管理
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.SAMPLE_EDIT,
        PERMISSIONS.SAMPLE_EXPORT,
        
        // 检测项目
        PERMISSIONS.TEST_ITEM_VIEW,
        PERMISSIONS.TEST_ITEM_EDIT,
        
        // 任务与工作流
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.TASK_CREATE,
        PERMISSIONS.TASK_EDIT,
        
        // 数据采集与记录
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.RESULT_CREATE,
        PERMISSIONS.RESULT_ENTRY,
        PERMISSIONS.RESULT_EDIT,
        PERMISSIONS.RESULT_DELETE,
        PERMISSIONS.RESULT_APPROVE,
        PERMISSIONS.RESULT_EXPORT,
        PERMISSIONS.RESULT_IMPORT,
        
        // 数据分析与报告
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_GENERATE,
        PERMISSIONS.REPORT_EXPORT,
        
        // 仪器管理
        PERMISSIONS.INSTRUMENT_VIEW,
        PERMISSIONS.INSTRUMENT_CREATE,
        PERMISSIONS.INSTRUMENT_EDIT,
        PERMISSIONS.INSTRUMENT_USAGE,
        PERMISSIONS.INSTRUMENT_APPLY,
        PERMISSIONS.CALIBRATION_VIEW,
        PERMISSIONS.CALIBRATION_PLAN,
        PERMISSIONS.CALIBRATION_ARRANGE,
        PERMISSIONS.INSTRUMENT_LOG_VIEW,
        
        // 通知
        PERMISSIONS.NOTIFICATION_VIEW,
        
        // 质量事件
        PERMISSIONS.QUALITY_EVENT_VIEW,
        PERMISSIONS.QUALITY_EVENT_CREATE
    ],
    
    // 技术员 - 基本操作权限
    [ROLES.TECHNICIAN]: [
        // 样品管理
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.SAMPLE_EXPORT,
        
        // 检测项目
        PERMISSIONS.TEST_ITEM_VIEW,
        
        // 任务与工作流
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.TASK_EDIT,
        
        // 数据采集与记录
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.RESULT_ENTRY,
        
        // 数据分析与报告
        PERMISSIONS.REPORT_VIEW,
        
        // 仪器管理
        PERMISSIONS.INSTRUMENT_VIEW,
        PERMISSIONS.INSTRUMENT_USAGE,
        PERMISSIONS.INSTRUMENT_APPLY,
        PERMISSIONS.CALIBRATION_VIEW,
        PERMISSIONS.INSTRUMENT_LOG_VIEW,
        
        // 通知
        PERMISSIONS.NOTIFICATION_VIEW,
        
        // 质量事件
        PERMISSIONS.QUALITY_EVENT_VIEW,
        PERMISSIONS.QUALITY_EVENT_CREATE
    ],
    
    // 查看者 - 只读权限
    [ROLES.VIEWER]: [
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.TEST_ITEM_VIEW,
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.INSTRUMENT_VIEW,
        PERMISSIONS.NOTIFICATION_VIEW,
        PERMISSIONS.QUALITY_EVENT_VIEW
    ],
    
    // 样品管理员 - 样品相关权限
    [ROLES.SAMPLE_ADMIN]: [
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.SAMPLE_CREATE,
        PERMISSIONS.SAMPLE_EDIT,
        PERMISSIONS.SAMPLE_ASSIGN,
        PERMISSIONS.SAMPLE_IMPORT,
        PERMISSIONS.SAMPLE_EXPORT,
        PERMISSIONS.TEST_ITEM_VIEW,
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.NOTIFICATION_VIEW
    ],
    
    // 审核员 - 审核相关权限
    [ROLES.REVIEWER]: [
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.TEST_ITEM_VIEW,
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.RESULT_APPROVE,
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_APPROVE,
        PERMISSIONS.QUALITY_EVENT_VIEW,
        PERMISSIONS.QUALITY_EVENT_RESOLVE,
        PERMISSIONS.NOTIFICATION_VIEW
    ],
    
    // 报告管理员 - 报告相关权限
    [ROLES.REPORT_ADMIN]: [
        PERMISSIONS.SAMPLE_VIEW,
        PERMISSIONS.RESULT_VIEW,
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_GENERATE,
        PERMISSIONS.REPORT_EXPORT,
        PERMISSIONS.REPORT_APPROVE,
        PERMISSIONS.REPORT_SIGN,
        PERMISSIONS.NOTIFICATION_VIEW
    ],
    
    // 仪器管理员 - 仪器相关权限
    [ROLES.INSTRUMENT_ADMIN]: [
        PERMISSIONS.INSTRUMENT_VIEW,
        PERMISSIONS.INSTRUMENT_CREATE,
        PERMISSIONS.INSTRUMENT_EDIT,
        PERMISSIONS.INSTRUMENT_DELETE,
        PERMISSIONS.INSTRUMENT_USAGE,
        PERMISSIONS.INSTRUMENT_APPLY,
        PERMISSIONS.INSTRUMENT_MAINTENANCE,
        PERMISSIONS.CALIBRATION_VIEW,
        PERMISSIONS.CALIBRATION_EDIT,
        PERMISSIONS.CALIBRATION_PLAN,
        PERMISSIONS.CALIBRATION_ARRANGE,
        PERMISSIONS.INSTRUMENT_LOG_VIEW,
        PERMISSIONS.TASK_VIEW,
        PERMISSIONS.NOTIFICATION_VIEW
    ],
    
    // 培训管理员 - 培训相关权限
    [ROLES.TRAINING_ADMIN]: [
        PERMISSIONS.TRAINING_PLAN,
        PERMISSIONS.TRAINING_RECORD,
        PERMISSIONS.TRAINING_ASSESS,
        PERMISSIONS.USER_MANAGE,
        PERMISSIONS.NOTIFICATION_VIEW
    ]
};

    // 权限检查工具类
    class RbacService {
    /**
     * 检查用户是否具有指定权限
     * @param {string} role - 用户角色
     * @param {string} permission - 要检查的权限
     * @returns {boolean} - 是否具有权限
     */
    static hasPermission(role, permission) {
        if (!role || !ROLE_PERMISSIONS[role]) {
            return false;
        }
        return ROLE_PERMISSIONS[role].includes(permission);
    }
    
    /**
     * 检查用户是否具有多个权限中的任意一个
     * @param {string} role - 用户角色
     * @param {Array<string>} permissions - 权限数组
     * @returns {boolean} - 是否具有任意一个权限
     */
    static hasAnyPermission(role, permissions) {
        if (!role || !ROLE_PERMISSIONS[role]) {
            return false;
        }
        return permissions.some(permission => ROLE_PERMISSIONS[role].includes(permission));
    }
    
    /**
     * 检查用户是否具有所有指定权限
     * @param {string} role - 用户角色
     * @param {Array<string>} permissions - 权限数组
     * @returns {boolean} - 是否具有所有权限
     */
    static hasAllPermissions(role, permissions) {
        if (!role || !ROLE_PERMISSIONS[role]) {
            return false;
        }
        return permissions.every(permission => ROLE_PERMISSIONS[role].includes(permission));
    }
    
    /**
     * 获取用户的所有权限
     * @param {string} role - 用户角色
     * @returns {Array<string>} - 权限数组
     */
    static getUserPermissions(role) {
        if (!role || !ROLE_PERMISSIONS[role]) {
            return [];
        }
        return [...ROLE_PERMISSIONS[role]];
    }
    
    /**
     * 根据角色过滤功能按钮或菜单项
     * @param {string} role - 用户角色
     * @param {Array} items - 菜单项或按钮数组，每项需包含permission属性
     * @returns {Array} - 过滤后的项目数组
     */
    static filterItemsByPermission(role, items) {
        if (!role || !items || !Array.isArray(items)) {
            return [];
        }
        return items.filter(item => {
            // 如果项目没有指定权限，则默认显示
            if (!item.permission) {
                return true;
            }
            // 如果指定了多个权限，则检查是否具有任意一个
            if (Array.isArray(item.permission)) {
                return this.hasAnyPermission(role, item.permission);
            }
            // 检查单个权限
            return this.hasPermission(role, item.permission);
        });
    }
    
    /**
     * 基于权限控制DOM元素的显示/隐藏
     * @param {string} role - 用户角色
     */
    static applyPermissionToUI(role) {
        // 查找所有带有data-permission属性的元素
        const permissionElements = document.querySelectorAll('[data-permission]');
        
        permissionElements.forEach(element => {
            const requiredPermission = element.getAttribute('data-permission');
            const hasAccess = this.hasPermission(role, requiredPermission);
            
            if (!hasAccess) {
                // 根据元素类型决定如何处理
                if (element.tagName === 'A' || element.tagName === 'BUTTON') {
                    element.style.display = 'none';
                } else {
                    element.classList.add('hidden');
                }
            }
        });
        
        // 处理需要多个权限的元素
        const multiPermissionElements = document.querySelectorAll('[data-permissions]');
        
        multiPermissionElements.forEach(element => {
            const permissions = element.getAttribute('data-permissions').split(',');
            const hasAccess = this.hasAnyPermission(role, permissions);
            
            if (!hasAccess) {
                if (element.tagName === 'A' || element.tagName === 'BUTTON') {
                    element.style.display = 'none';
                } else {
                    element.classList.add('hidden');
                }
            }
        });
    }
    
    /**
     * 检查用户是否可以访问某个模块
     * @param {string} role - 用户角色
     * @param {string} module - 模块名称
     * @returns {boolean} - 是否可以访问
     */
    static canAccessModule(role, module) {
        // 这里可以根据模块名称检查相应的权限
        const modulePermissions = {
            samples: PERMISSIONS.SAMPLE_VIEW,
            testItems: PERMISSIONS.TEST_ITEM_VIEW,
            tasks: PERMISSIONS.TASK_VIEW,
            results: PERMISSIONS.RESULT_VIEW,
            reports: PERMISSIONS.REPORT_VIEW,
            instruments: PERMISSIONS.INSTRUMENT_VIEW,
            users: PERMISSIONS.USER_MANAGE,
            roles: PERMISSIONS.ROLE_MANAGE,
            notifications: PERMISSIONS.NOTIFICATION_VIEW,
            qualityEvents: PERMISSIONS.QUALITY_EVENT_VIEW,
            training: PERMISSIONS.TRAINING_PLAN
        };
        
        const requiredPermission = modulePermissions[module];
        return requiredPermission ? this.hasPermission(role, requiredPermission) : true;
    }
}

// 创建默认对象
    const rbac = {
        ROLES,
        PERMISSIONS,
        ROLE_PERMISSIONS,
        RbacService
    };
    
    // 导出到window对象，使其可以在全局访问
    window.rbac = rbac;
    
    // 如果支持ES模块导出
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = rbac;
    }
})();