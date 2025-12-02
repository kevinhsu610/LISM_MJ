# LIMS 系统后端 - 检测数据自动审核功能

## 项目概述

本项目实现了实验室信息管理系统(LIMS)的检测数据自动审核功能，能够对检测结果进行自动判断与标记，并通过系统通知和邮件提醒相关审核人员。

## 技术栈

- 后端框架：Spring Boot 2.7.x
- 数据持久层：Spring Data JPA
- 数据库：MySQL 8.0
- 邮件服务：Spring Mail
- 构建工具：Maven

## 功能特性

1. **自动审核功能**
   - 根据预设标准自动判断检测结果是否在正常范围内
   - 自动标记异常结果并生成异常原因说明
   - 正常结果自动通过审核，异常结果标记为需要人工审核

2. **通知提醒系统**
   - 异常结果自动发送系统通知给审核人
   - 支持邮件提醒功能
   - 可配置通知接收人和邮件服务器

3. **RESTful API接口**
   - 提供完整的测试结果管理接口
   - 支持单个和批量测试结果的提交与审核

## 项目结构

```
src/main/java/com/lims/
├── LimsApplication.java        # 应用主类
├── model/                      # 数据模型
│   ├── TestResult.java         # 测试结果模型
│   ├── TestStandard.java       # 测试标准模型
│   └── Notification.java       # 通知模型
├── repository/                 # 数据访问层
│   ├── TestResultRepository.java
│   ├── TestStandardRepository.java
│   └── NotificationRepository.java
├── service/                    # 业务逻辑层
│   ├── TestResultService.java  # 测试结果服务（包含自动审核逻辑）
│   └── NotificationService.java # 通知服务（系统通知和邮件发送）
├── controller/                 # 控制器
│   └── TestResultController.java
└── config/                     # 配置类
```

## API接口说明

### 1. 提交测试结果（自动审核）

**POST** `/api/test-results`

请求体示例：
```json
{
  "sampleId": "SAM-2023-0128",
  "testItemId": "TI-001",
  "testValue": 12.5,
  "unit": "Ω",
  "testBy": "张工程师"
}
```

### 2. 批量提交测试结果

**POST** `/api/test-results/batch`

请求体：TestResult对象数组

### 3. 获取需要审核的测试结果

**GET** `/api/test-results/review-needed`

### 4. 人工审核测试结果

**PUT** `/api/test-results/{id}/review`

请求体示例：
```json
{
  "reviewer": "李主管",
  "auditStatus": "REVIEWED",
  "comments": "异常结果已确认，属于正常波动范围"
}
```

## 自动审核逻辑说明

1. **标准比对**：系统将测试结果与预设标准进行比对，判断结果是否正常
2. **状态设置**：
   - 正常结果：自动设置为NORMAL状态，并自动审核通过(AUTO_APPROVED)
   - 异常结果：设置为ABNORMAL状态，标记为需要人工审核(NEED_REVIEW)
3. **通知生成**：异常结果自动生成通知并发送给审核人

## 配置说明

在 `application.properties` 中配置以下关键参数：

1. **数据库连接**：
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/lims?useSSL=false&serverTimezone=UTC
   spring.datasource.username=root
   spring.datasource.password=123456
   ```

2. **邮件服务器**（可选）：
   ```properties
   spring.mail.host=smtp.example.com
   spring.mail.port=587
   spring.mail.username=lims@example.com
   spring.mail.password=password
   ```

## 使用步骤

1. 确保MySQL数据库已安装并创建名为`lims`的数据库
2. 修改`application.properties`中的数据库连接信息
3. 启动应用（自动创建数据表）
4. 通过API接口提交测试结果，系统将自动审核并发送通知

## 注意事项

1. 系统会根据`test_standards`表中的标准值进行自动审核，使用前需确保已配置相关测试项目的标准
2. 邮件功能需要正确配置SMTP服务器信息，否则仅发送系统内部通知
3. 异常结果的通知默认发送给系统管理员，可根据需要修改`NotificationService`中的相关逻辑