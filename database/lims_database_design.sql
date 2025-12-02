-- LIMS系统数据库设计 - MySQL实现

-- 创建数据库
CREATE DATABASE IF NOT EXISTS lims CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lims;

-- 1. 角色表 (roles)
-- 存储系统中的角色定义
CREATE TABLE IF NOT EXISTS roles (
    role_id VARCHAR(20) PRIMARY KEY COMMENT '角色ID',
    role_name VARCHAR(50) NOT NULL UNIQUE COMMENT '角色名称',
    description VARCHAR(255) COMMENT '角色描述',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统角色表';

-- 2. 用户表 (users)
-- 存储系统用户信息
CREATE TABLE IF NOT EXISTS users (
    user_id VARCHAR(20) PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
    name VARCHAR(100) NOT NULL COMMENT '真实姓名',
    email VARCHAR(100) UNIQUE COMMENT '电子邮箱',
    phone VARCHAR(20) COMMENT '手机号码',
    department VARCHAR(100) COMMENT '所属部门',
    position VARCHAR(100) COMMENT '职位',
    status VARCHAR(20) DEFAULT 'active' COMMENT '状态：active/inactive',
    last_login DATETIME COMMENT '最后登录时间',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- 3. 用户角色关联表 (user_roles)
-- 建立用户和角色的多对多关系
CREATE TABLE IF NOT EXISTS user_roles (
    user_id VARCHAR(20) NOT NULL COMMENT '用户ID',
    role_id VARCHAR(20) NOT NULL COMMENT '角色ID',
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 4. 样品类型表 (sample_types)
-- 存储样品类型信息
CREATE TABLE IF NOT EXISTS sample_types (
    type_id VARCHAR(20) PRIMARY KEY COMMENT '类型ID',
    type_name VARCHAR(100) NOT NULL UNIQUE COMMENT '类型名称',
    description VARCHAR(255) COMMENT '类型描述'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='样品类型表';

-- 5. 样品表 (samples)
-- 存储样品基本信息
CREATE TABLE IF NOT EXISTS samples (
    sample_id VARCHAR(20) PRIMARY KEY COMMENT '样品ID',
    sample_name VARCHAR(200) NOT NULL COMMENT '样品名称',
    type_id VARCHAR(20) COMMENT '样品类型ID',
    received_date DATE COMMENT '接收日期',
    status VARCHAR(30) NOT NULL COMMENT '状态：pending/processing/testing/completed/rejected',
    priority VARCHAR(20) DEFAULT 'normal' COMMENT '优先级：low/normal/high',
    responsible_user_id VARCHAR(20) COMMENT '负责人ID',
    progress INT DEFAULT 0 COMMENT '进度百分比',
    description TEXT COMMENT '样品描述',
    storage_location VARCHAR(255) COMMENT '存储位置',
    created_by VARCHAR(20) COMMENT '创建人',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (type_id) REFERENCES sample_types(type_id),
    FOREIGN KEY (responsible_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='样品表';

-- 6. 检测项目表 (test_items)
-- 存储检测项目信息
CREATE TABLE IF NOT EXISTS test_items (
    test_item_id VARCHAR(20) PRIMARY KEY COMMENT '检测项目ID',
    name VARCHAR(100) NOT NULL UNIQUE COMMENT '项目名称',
    category VARCHAR(50) NOT NULL COMMENT '项目类别',
    description TEXT COMMENT '项目描述',
    unit VARCHAR(20) COMMENT '单位',
    default_instrument_id VARCHAR(20) COMMENT '默认使用仪器ID',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检测项目表';

-- 7. 样品检测项目关联表 (sample_test_items)
-- 建立样品和检测项目的多对多关系
CREATE TABLE IF NOT EXISTS sample_test_items (
    sample_id VARCHAR(20) NOT NULL COMMENT '样品ID',
    test_item_id VARCHAR(20) NOT NULL COMMENT '检测项目ID',
    assigned_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '分配时间',
    assigned_by VARCHAR(20) COMMENT '分配人',
    PRIMARY KEY (sample_id, test_item_id),
    FOREIGN KEY (sample_id) REFERENCES samples(sample_id) ON DELETE CASCADE,
    FOREIGN KEY (test_item_id) REFERENCES test_items(test_item_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='样品检测项目关联表';

-- 8. 检测标准表 (test_standards)
-- 存储检测项目的标准值范围
CREATE TABLE IF NOT EXISTS test_standards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '标准ID',
    test_item_id VARCHAR(20) NOT NULL UNIQUE COMMENT '检测项目ID',
    min_value DOUBLE COMMENT '最小值',
    max_value DOUBLE COMMENT '最大值',
    exact_value DOUBLE COMMENT '精确值',
    unit VARCHAR(20) NOT NULL COMMENT '单位',
    tolerance DOUBLE COMMENT '公差值',
    standard_name VARCHAR(100) NOT NULL COMMENT '标准名称',
    description TEXT COMMENT '标准描述',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (test_item_id) REFERENCES test_items(test_item_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检测标准表';

-- 9. 仪器设备表 (instruments)
-- 存储实验室仪器设备信息
CREATE TABLE IF NOT EXISTS instruments (
    instrument_id VARCHAR(20) PRIMARY KEY COMMENT '仪器ID',
    name VARCHAR(100) NOT NULL COMMENT '仪器名称',
    type VARCHAR(50) NOT NULL COMMENT '仪器类型',
    model VARCHAR(100) COMMENT '型号',
    serial_number VARCHAR(100) COMMENT '序列号',
    status VARCHAR(30) DEFAULT 'normal' COMMENT '状态：normal/warning/maintenance',
    location VARCHAR(255) COMMENT '存放位置',
    last_calibration DATE COMMENT '最后校准日期',
    next_calibration DATE COMMENT '下次校准日期',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仪器设备表';

-- 10. 检测结果表 (test_results)
-- 存储检测结果数据
CREATE TABLE IF NOT EXISTS test_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '结果ID',
    sample_id VARCHAR(20) NOT NULL COMMENT '样品ID',
    test_item_id VARCHAR(20) NOT NULL COMMENT '检测项目ID',
    test_value DOUBLE NOT NULL COMMENT '检测值',
    unit VARCHAR(20) COMMENT '单位',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT '结果状态：PENDING/NORMAL/ABNORMAL',
    audit_status VARCHAR(20) DEFAULT 'PENDING' COMMENT '审核状态：PENDING/AUTO_APPROVED/NEED_REVIEW/REVIEWED',
    reason_for_abnormality TEXT COMMENT '异常原因',
    test_by VARCHAR(20) COMMENT '检测人',
    instrument_id VARCHAR(20) COMMENT '使用仪器ID',
    audited_by VARCHAR(20) COMMENT '审核人',
    audit_comments TEXT COMMENT '审核意见',
    test_time DATETIME COMMENT '检测时间',
    audit_time DATETIME COMMENT '审核时间',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (sample_id) REFERENCES samples(sample_id) ON DELETE CASCADE,
    FOREIGN KEY (test_item_id) REFERENCES test_items(test_item_id),
    FOREIGN KEY (test_by) REFERENCES users(user_id),
    FOREIGN KEY (audited_by) REFERENCES users(user_id),
    FOREIGN KEY (instrument_id) REFERENCES instruments(instrument_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检测结果表';

-- 11. 通知表 (notifications)
-- 存储系统通知信息
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '通知ID',
    user_id VARCHAR(20) NOT NULL COMMENT '接收用户ID',
    user_email VARCHAR(100) COMMENT '接收用户邮箱',
    notification_type VARCHAR(50) NOT NULL COMMENT '通知类型',
    title VARCHAR(200) NOT NULL COMMENT '通知标题',
    content TEXT NOT NULL COMMENT '通知内容',
    related_id BIGINT COMMENT '关联实体ID',
    related_type VARCHAR(50) COMMENT '关联实体类型',
    is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
    is_email_sent BOOLEAN DEFAULT FALSE COMMENT '邮件是否发送',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知表';

-- 12. 任务表 (tasks)
-- 存储系统任务信息
CREATE TABLE IF NOT EXISTS tasks (
    task_id VARCHAR(20) PRIMARY KEY COMMENT '任务ID',
    title VARCHAR(200) NOT NULL COMMENT '任务标题',
    description TEXT COMMENT '任务描述',
    status VARCHAR(30) DEFAULT 'pending' COMMENT '状态：pending/in_progress/completed',
    priority VARCHAR(20) DEFAULT 'normal' COMMENT '优先级：low/normal/high',
    assignee_user_id VARCHAR(20) COMMENT '负责人ID',
    deadline DATETIME COMMENT '截止时间',
    progress INT DEFAULT 0 COMMENT '进度百分比',
    task_type VARCHAR(50) COMMENT '任务类型',
    created_by VARCHAR(20) COMMENT '创建人',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (assignee_user_id) REFERENCES users(user_id),
    FOREIGN KEY (created_by) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';

-- 13. 活动记录表 (activities)
-- 存储系统活动记录
CREATE TABLE IF NOT EXISTS activities (
    activity_id VARCHAR(20) PRIMARY KEY COMMENT '活动ID',
    user_id VARCHAR(20) COMMENT '操作人ID',
    user_name VARCHAR(100) COMMENT '操作人名称',
    action TEXT NOT NULL COMMENT '操作内容',
    action_type VARCHAR(50) COMMENT '操作类型',
    target_id VARCHAR(20) COMMENT '目标对象ID',
    target_type VARCHAR(50) COMMENT '目标对象类型',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动记录表';

-- 14. 报告表 (reports)
-- 存储检测报告信息
CREATE TABLE IF NOT EXISTS reports (
    report_id VARCHAR(20) PRIMARY KEY COMMENT '报告ID',
    sample_id VARCHAR(20) NOT NULL COMMENT '样品ID',
    sample_name VARCHAR(200) NOT NULL COMMENT '样品名称',
    test_date DATE COMMENT '测试日期',
    report_date DATE COMMENT '报告日期',
    status VARCHAR(30) DEFAULT 'pending' COMMENT '状态：pending/approved/rejected',
    author_id VARCHAR(20) COMMENT '报告作者',
    reviewer_id VARCHAR(20) COMMENT '报告审核人',
    approval_time DATETIME COMMENT '审核时间',
    remarks TEXT COMMENT '备注',
    file_path VARCHAR(255) COMMENT '报告文件路径',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (sample_id) REFERENCES samples(sample_id),
    FOREIGN KEY (author_id) REFERENCES users(user_id),
    FOREIGN KEY (reviewer_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报告表';

-- 15. 系统配置表 (system_configs)
-- 存储系统配置信息
CREATE TABLE IF NOT EXISTS system_configs (
    config_key VARCHAR(100) PRIMARY KEY COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    description VARCHAR(255) COMMENT '配置描述',
    updated_by VARCHAR(20) COMMENT '更新人',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (updated_by) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 16. 质量事件表 (quality_events)
-- 存储系统中的质量事件信息
CREATE TABLE IF NOT EXISTS quality_events (
    event_id VARCHAR(20) PRIMARY KEY COMMENT '质量事件ID',
    sample_id VARCHAR(20) COMMENT '关联的样品ID',
    result_id BIGINT COMMENT '关联的检测结果ID',
    title VARCHAR(200) NOT NULL COMMENT '事件标题',
    description TEXT COMMENT '事件描述',
    event_type VARCHAR(50) NOT NULL COMMENT '事件类型：abnormal_result/sample_issue/instrument_issue/process_issue/other',
    severity VARCHAR(20) NOT NULL COMMENT '严重程度：low/medium/high/urgent',
    status VARCHAR(30) DEFAULT 'pending' COMMENT '状态：pending/in_progress/resolved/closed',
    reporter_id VARCHAR(20) NOT NULL COMMENT '发现人ID',
    handler_id VARCHAR(20) COMMENT '负责人ID',
    expected_complete_time DATETIME COMMENT '预计完成时间',
    actual_complete_time DATETIME COMMENT '实际完成时间',
    solution TEXT COMMENT '处理方案',
    preventive_action TEXT COMMENT '预防措施',
    remarks TEXT COMMENT '备注',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (sample_id) REFERENCES samples(sample_id),
    FOREIGN KEY (result_id) REFERENCES test_results(id),
    FOREIGN KEY (reporter_id) REFERENCES users(user_id),
    FOREIGN KEY (handler_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质量事件表';

-- 插入初始数据
-- 1. 插入角色数据
INSERT INTO roles (role_id, role_name, description) VALUES
('ADMIN', '系统管理员', '系统最高权限用户'),
('ENGINEER', '工程师', '负责样品检测和报告生成'),
('TECHNICIAN', '技术员', '执行具体检测任务'),
('AUDITOR', '审核员', '负责审核检测结果和报告'),
('MANAGER', '部门经理', '管理部门人员和任务');

-- 2. 插入样品类型数据
INSERT INTO sample_types (type_id, type_name, description) VALUES
('PCBA', 'PCBA板', '印刷电路板组件'),
('CABLE', '线缆', '各类电线电缆'),
('CONN', '连接器', '各类电子连接器'),
('MOLD', '注塑件', '塑料注塑产品'),
('METAL', '金属件', '金属材质产品');

-- 3. 插入检测项目数据
INSERT INTO test_items (test_item_id, name, category, description, unit) VALUES
('TI-001', '导通测试', '电气性能', '测试电路的导通状态', 'Ω'),
('TI-002', '绝缘电阻', '电气性能', '测试绝缘材料的电阻值', 'MΩ'),
('TI-003', '插拔力', '机械性能', '测试连接器的插拔力', 'N'),
('TI-004', '温度循环', '环境测试', '测试样品在不同温度下的性能', '℃'),
('TI-005', '振动测试', '环境测试', '测试样品在振动环境下的性能', 'G'),
('TI-006', '防水测试', '环境测试', '测试样品的防水性能', 'IP等级'),
('TI-007', '盐雾测试', '环境测试', '测试样品的耐腐蚀性能', '小时'),
('TI-008', '材料分析', '材料测试', '分析样品材料的成分和性能', '无');

-- 4. 插入检测标准数据
INSERT INTO test_standards (test_item_id, min_value, max_value, unit, tolerance, standard_name, description) VALUES
('TI-001', 0.0, 5.0, 'Ω', 0.1, '导通测试标准', '导体电阻应小于5欧姆'),
('TI-002', 100.0, NULL, 'MΩ', NULL, '绝缘电阻标准', '绝缘电阻应大于100兆欧姆'),
('TI-003', 20.0, 50.0, 'N', 2.0, '插拔力标准', '插拔力应在20-50牛之间'),
('TI-004', -40.0, 125.0, '℃', NULL, '温度循环标准', '温度范围应符合-40℃~125℃'),
('TI-007', NULL, NULL, '小时', NULL, '盐雾测试标准', '盐雾测试时间应符合标准要求');

-- 数据库索引优化
-- 为常用查询字段创建索引
CREATE INDEX idx_samples_status ON samples(status);
CREATE INDEX idx_samples_received_date ON samples(received_date);
CREATE INDEX idx_test_results_sample_id ON test_results(sample_id);
CREATE INDEX idx_test_results_test_item_id ON test_results(test_item_id);
CREATE INDEX idx_test_results_status ON test_results(status);
CREATE INDEX idx_test_results_audit_status ON test_results(audit_status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_tasks_assignee_user_id ON tasks(assignee_user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_created_time ON activities(created_time);
CREATE INDEX idx_quality_events_status ON quality_events(status);
CREATE INDEX idx_quality_events_event_type ON quality_events(event_type);
CREATE INDEX idx_quality_events_severity ON quality_events(severity);
CREATE INDEX idx_quality_events_reporter_id ON quality_events(reporter_id);
CREATE INDEX idx_quality_events_handler_id ON quality_events(handler_id);
CREATE INDEX idx_quality_events_sample_id ON quality_events(sample_id);
CREATE INDEX idx_quality_events_result_id ON quality_events(result_id);
CREATE INDEX idx_quality_events_created_time ON quality_events(created_time);

-- 数据库权限设置（可选，根据实际部署需要配置）
-- CREATE USER 'lims_user'@'%' IDENTIFIED BY 'lims_password';
-- GRANT ALL PRIVILEGES ON lims.* TO 'lims_user'@'%';
-- FLUSH PRIVILEGES;