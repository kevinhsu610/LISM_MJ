package com.lims.service;

import com.lims.model.Notification;
import com.lims.model.TestResult;
import com.lims.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.logging.Logger;

/**
 * 通知服务类
 * 处理系统内通知和邮件发送
 */
@Service
public class NotificationService {
    
    private static final Logger logger = Logger.getLogger(NotificationService.class.getName());
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired(required = false)
    private JavaMailSender mailSender;
    
    @Value("${spring.mail.username:lims@example.com}")
    private String fromEmail;
    
    @Value("${lims.system.url:http://localhost:8080}")
    private String systemUrl;
    
    /**
     * 发送异常结果通知
     */
    public void sendAbnormalResultNotification(TestResult testResult) {
        logger.info("开始创建异常结果通知，测试结果ID: " + testResult.getId() + ", 样品ID: " + testResult.getSampleId());
        
        // 创建系统通知
        Notification notification = new Notification();
        notification.setUserId("admin"); // 默认通知管理员，可以根据业务需求调整
        notification.setUserEmail("admin@lims.com"); // 默认管理员邮箱
        notification.setNotificationType(Notification.NotificationType.ABNORMAL_RESULT);
        notification.setTitle("异常检测结果提醒 - 样品 " + testResult.getSampleId());
        notification.setContent(String.format(
                "检测项目ID: %s\n检测值: %s %s\n异常原因: %s\n检测人: %s\n",
                testResult.getTestItemId(),
                testResult.getTestValue(),
                testResult.getUnit(),
                testResult.getReasonForAbnormality() != null ? testResult.getReasonForAbnormality() : "未提供",
                testResult.getTestBy() != null ? testResult.getTestBy() : "系统"
        ));
        notification.setRelatedId(testResult.getId());
        notification.setRelatedType("TestResult");
        
        // 保存通知
        Notification savedNotification = notificationRepository.save(notification);
        logger.info("已创建异常结果通知: " + savedNotification.getId() + ", 关联测试结果ID: " + savedNotification.getRelatedId());
        
        // 异步发送邮件
        sendEmailNotification(savedNotification);
    }
    
    /**
     * 发送审核提醒通知
     */
    public void sendAuditReminder(String userId, String userEmail, TestResult testResult) {
        logger.info("开始创建审核提醒通知，用户ID: " + userId + ", 测试结果ID: " + testResult.getId());
        
        // 参数验证
        if (userId == null || userId.isEmpty()) {
            logger.warning("无法创建审核提醒: 用户ID为空");
            return;
        }
        
        // 创建系统通知
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setUserEmail(userEmail);
        notification.setNotificationType(Notification.NotificationType.AUDIT_REMINDER);
        notification.setTitle("检测结果审核提醒 - 样品 " + testResult.getSampleId());
        notification.setContent(String.format(
                "您好，有一条检测结果需要您审核:\n\n检测项目ID: %s\n检测值: %s %s\n结果状态: %s\n检测人: %s\n\n请尽快登录系统进行审核。",
                testResult.getTestItemId(),
                testResult.getTestValue(),
                testResult.getUnit() != null ? testResult.getUnit() : "",
                testResult.getStatus() != null ? testResult.getStatus().name() : "未知",
                testResult.getTestBy() != null ? testResult.getTestBy() : "系统"
        ));
        notification.setRelatedId(testResult.getId());
        notification.setRelatedType("TestResult");
        
        // 保存通知
        Notification savedNotification = notificationRepository.save(notification);
        logger.info("已创建审核提醒通知: " + savedNotification.getId() + ", 目标用户: " + userId);
        
        // 异步发送邮件
        sendEmailNotification(savedNotification);
    }
    
    /**
     * 异步发送邮件通知
     */
    @Async
    public void sendEmailNotification(Notification notification) {
        logger.info("开始处理邮件通知，ID: " + notification.getId() + ", 类型: " + notification.getNotificationType() + ", 邮箱: " + notification.getUserEmail());
        
        if (mailSender == null) {
            logger.severe("无法发送邮件通知(ID: " + notification.getId() + "): JavaMailSender未配置，请检查应用配置");
            return;
        }
        
        if (notification.getUserEmail() == null || notification.getUserEmail().isEmpty()) {
            logger.warning("无法发送邮件通知(ID: " + notification.getId() + "): 目标邮箱地址为空");
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(notification.getUserEmail());
            message.setSubject(notification.getTitle());
            
            // 邮件内容增加系统链接
            String emailContent = notification.getContent() + "\n\n查看详情: " + 
                    systemUrl + "/#/test-results/" + notification.getRelatedId();
            message.setText(emailContent);
            
            logger.info("准备发送邮件到: " + notification.getUserEmail() + ", 主题: " + notification.getTitle());
            // 发送邮件
            mailSender.send(message);
            
            // 更新通知状态
            notification.setIsEmailSent(true);
            notificationRepository.save(notification);
            
            logger.info("邮件通知发送成功: " + notification.getId() + "，目标邮箱: " + notification.getUserEmail());
        } catch (Exception e) {
            logger.severe("发送邮件通知失败(ID: " + notification.getId() + "): " + e.getMessage());
            logger.severe("错误详情: " + e.getClass().getName() + ", StackTrace: " + java.util.Arrays.toString(e.getStackTrace()));
            // 不抛出异常，避免影响主流程
        }
    }
    
    /**
     * 创建系统通知
     */
    public Notification createSystemNotification(String userId, String title, String content) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setNotificationType(Notification.NotificationType.SYSTEM_NOTICE);
        notification.setTitle(title);
        notification.setContent(content);
        
        return notificationRepository.save(notification);
    }
    
    /**
     * 保存并发送通知
     */
    public Notification saveAndSendNotification(Notification notification) {
        // 保存通知
        Notification savedNotification = notificationRepository.save(notification);
        
        // 异步发送邮件通知
        sendEmailNotification(savedNotification);
        
        return savedNotification;
    }
    
    /**
     * 标记通知为已读
     */
    public void markNotificationAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        });
    }
}