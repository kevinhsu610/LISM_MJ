package com.lims.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 通知模型类
 * 用于处理系统内的消息通知和审核提醒
 */
@Data
@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private String userId;
    
    @Column(name = "user_email")
    private String userEmail;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false)
    private NotificationType notificationType;
    
    @Column(name = "title", nullable = false)
    private String title;
    
    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;
    
    @Column(name = "related_id")
    private Long relatedId; // 关联的实体ID，如测试结果ID
    
    @Column(name = "related_type")
    private String relatedType; // 关联的实体类型
    
    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;
    
    @Column(name = "is_email_sent")
    private Boolean isEmailSent = false;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "created_time")
    private LocalDateTime createdTime = LocalDateTime.now();
    
    // 通知类型枚举
    public enum NotificationType {
        AUDIT_REMINDER, // 审核提醒
        ABNORMAL_RESULT, // 异常结果提醒
        SYSTEM_NOTICE, // 系统通知
        TASK_ASSIGNMENT, // 任务分配通知
        REPORT_READY // 报告生成通知
    }
}