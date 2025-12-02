# LIMS系统数据库设计

## 设计概述

本数据库设计基于实验室信息管理系统(LIMS)的核心需求，采用关系型数据库模型，支持样品管理、检测项目管理、检测结果管理、用户权限管理等核心功能。设计遵循第三范式，确保数据一致性和减少数据冗余。

## 数据库表结构

### 1. 用户与权限管理模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `roles` | 角色定义 | role_id, role_name, description | 一对多关联users表 |
| `users` | 用户信息 | user_id, username, name, email, department | 一对多关联多个业务表 |
| `user_roles` | 用户角色关联 | user_id, role_id | 多对多关联users和roles |

### 2. 样品管理模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `sample_types` | 样品类型 | type_id, type_name | 一对多关联samples表 |
| `samples` | 样品信息 | sample_id, sample_name, type_id, status, responsible_user_id | 核心业务表，关联多个表 |
| `sample_test_items` | 样品-检测项目关联 | sample_id, test_item_id | 多对多关联samples和test_items |

### 3. 检测项目与标准模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `test_items` | 检测项目 | test_item_id, name, category, description, unit | 核心业务表，关联多个表 |
| `test_standards` | 检测标准 | id, test_item_id, min_value, max_value, tolerance | 一对一关联test_items表 |

### 4. 检测执行模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `instruments` | 仪器设备 | instrument_id, name, type, status, location | 关联test_results表 |
| `test_results` | 检测结果 | id, sample_id, test_item_id, test_value, status, audit_status | 核心业务表，关联多个表 |

### 5. 通知与任务模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `notifications` | 系统通知 | id, user_id, notification_type, title, content | 关联users表 |
| `tasks` | 任务管理 | task_id, title, status, priority, assignee_user_id | 关联users表 |

### 6. 系统管理模块

| 表名 | 主要功能 | 关键字段 | 关联关系 |
|------|---------|---------|----------|
| `activities` | 活动记录 | activity_id, user_id, action, action_type | 关联users表 |
| `reports` | 检测报告 | report_id, sample_id, status, author_id, reviewer_id | 关联samples和users表 |
| `system_configs` | 系统配置 | config_key, config_value, description | 关联users表 |

## ER关系图说明

### 核心实体关系

1. **用户与角色**
   - 一个用户可以拥有多个角色
   - 一个角色可以分配给多个用户
   - 关系：多对多（通过user_roles表关联）

2. **样品与检测项目**
   - 一个样品可以进行多个检测项目
   - 一个检测项目可以应用于多个样品
   - 关系：多对多（通过sample_test_items表关联）

3. **样品与检测结果**
   - 一个样品可以有多个检测结果
   - 一个检测结果属于一个样品
   - 关系：一对多

4. **检测项目与检测结果**
   - 一个检测项目可以有多个检测结果
   - 一个检测结果对应一个检测项目
   - 关系：一对多

5. **检测项目与检测标准**
   - 一个检测项目有一个检测标准
   - 一个检测标准对应一个检测项目
   - 关系：一对一

6. **用户与任务**
   - 一个用户可以有多个任务
   - 一个任务分配给一个用户
   - 关系：一对多

7. **用户与通知**
   - 一个用户可以收到多个通知
   - 一个通知发给一个用户
   - 关系：一对多

### 业务流程关系

1. **样品检测流程**
   - 样品(samples) → 样品-检测项目关联(sample_test_items) → 检测结果(test_results) → 检测报告(reports)

2. **自动审核流程**
   - 检测结果(test_results) → 检测标准(test_standards) → 审核状态更新 → 通知(notifications)

3. **任务管理流程**
   - 任务创建(tasks) → 分配给用户(users) → 执行 → 更新状态 → 活动记录(activities)

## 设计特点

1. **模块化设计**
   - 数据库结构按照功能模块清晰划分
   - 各模块之间通过外键关联，保持数据完整性

2. **扩展性考虑**
   - 采用松散耦合的设计，便于后续功能扩展
   - 核心业务表设计预留了扩展字段

3. **性能优化**
   - 为常用查询字段创建了索引
   - 使用适当的数据类型，减少存储空间

4. **数据完整性**
   - 外键约束确保数据一致性
   - 唯一约束防止数据重复

5. **安全考虑**
   - 密码使用哈希存储
   - 权限体系基于角色进行管理

## 数据字典

### 1. 用户状态 (users.status)
- `active`: 活跃
- `inactive`: 非活跃

### 2. 样品状态 (samples.status)
- `pending`: 待处理
- `processing`: 处理中
- `testing`: 检测中
- `completed`: 已完成
- `rejected`: 已拒绝

### 3. 样品优先级 (samples.priority, tasks.priority)
- `low`: 低优先级
- `normal`: 正常优先级
- `high`: 高优先级

### 4. 检测结果状态 (test_results.status)
- `PENDING`: 待审核
- `NORMAL`: 正常
- `ABNORMAL`: 异常

### 5. 审核状态 (test_results.audit_status)
- `PENDING`: 待审核
- `AUTO_APPROVED`: 自动通过
- `NEED_REVIEW`: 需要人工审核
- `REVIEWED`: 已审核

### 6. 仪器状态 (instruments.status)
- `normal`: 正常
- `warning`: 警告
- `maintenance`: 维护中

### 7. 任务状态 (tasks.status)
- `pending`: 待处理
- `in_progress`: 进行中
- `completed`: 已完成

### 8. 报告状态 (reports.status)
- `pending`: 待审核
- `approved`: 已批准
- `rejected`: 已拒绝

## 使用说明

1. **数据库初始化**
   - 使用提供的SQL脚本创建数据库和表结构
   - 脚本中包含了初始数据插入，可以根据实际需求调整

2. **表数据插入顺序**
   - 先插入基础数据（角色、样品类型、检测项目等）
   - 再插入业务数据（样品、检测结果等）

3. **索引管理**
   - 脚本中已创建常用索引
   - 根据实际查询需求可以添加更多索引

4. **权限设置**
   - 脚本末尾提供了数据库用户创建示例
   - 生产环境中建议使用最小权限原则配置数据库用户

## 扩展建议

1. **历史数据管理**
   - 对于频繁更新的数据，可以考虑添加历史表记录变更
   - 实现数据版本控制，支持数据回溯

2. **大数据量处理**
   - 对于大量检测结果数据，可以考虑按时间分区
   - 实现数据归档策略，优化查询性能

3. **自定义字段支持**
   - 为核心业务表添加自定义字段支持
   - 实现灵活的业务需求适配

4. **数据同步机制**
   - 实现与其他系统的数据同步接口
   - 支持数据导入导出功能