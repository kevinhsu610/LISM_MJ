package com.lims.controller;

import com.lims.model.Notification;
import com.lims.model.TestResult;
import com.lims.repository.NotificationRepository;
import com.lims.service.NotificationService;
import com.lims.service.TestResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * 通知控制器
 * 提供通知相关的REST API接口，用于测试和调试通知系统
 */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static final Logger logger = Logger.getLogger(NotificationController.class.getName());

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private TestResultService testResultService;

    /**
     * 获取用户的所有通知
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getUserNotifications(@PathVariable String userId) {
        logger.info("获取用户通知: userId=" + userId);
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedTimeDesc(userId);
        return ResponseEntity.ok(notifications);
    }

    /**
     * 获取用户的未读通知
     */
    @GetMapping("/user/{userId}/unread")
    public ResponseEntity<List<Notification>> getUserUnreadNotifications(@PathVariable String userId) {
        logger.info("获取用户未读通知: userId=" + userId);
        List<Notification> notifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedTimeDesc(userId);
        return ResponseEntity.ok(notifications);
    }

    /**
     * 标记通知为已读
     */
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Void> markNotificationAsRead(@PathVariable Long notificationId) {
        logger.info("标记通知为已读: notificationId=" + notificationId);
        notificationService.markNotificationAsRead(notificationId);
        return ResponseEntity.ok().build();
    }

    /**
     * 获取通知详情
     */
    @GetMapping("/{notificationId}")
    public ResponseEntity<Notification> getNotification(@PathVariable Long notificationId) {
        logger.info("获取通知详情: notificationId=" + notificationId);
        Optional<Notification> notification = notificationRepository.findById(notificationId);
        return notification.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * 创建测试通知（用于调试）
     */
    @PostMapping("/test")
    public ResponseEntity<Notification> createTestNotification(@RequestBody TestNotificationRequest request) {
        logger.info("创建测试通知: type=" + request.getType() + ", userId=" + request.getUserId());
        
        try {
            Notification notification = new Notification();
            notification.setUserId(request.getUserId());
            notification.setUserEmail(request.getUserEmail());
            notification.setNotificationType(request.getType());
            notification.setTitle(request.getTitle());
            notification.setContent(request.getContent());
            notification.setRelatedId(request.getRelatedId());
            notification.setRelatedType(request.getRelatedType());
            
            Notification savedNotification = notificationRepository.save(notification);
            logger.info("测试通知创建成功: id=" + savedNotification.getId());
            
            // 如果请求发送邮件，则异步发送
            if (request.isSendEmail()) {
                logger.info("触发异步邮件发送: notificationId=" + savedNotification.getId());
                notificationService.sendEmailNotification(savedNotification);
            }
            
            return ResponseEntity.ok(savedNotification);
        } catch (Exception e) {
            logger.severe("创建测试通知失败: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * 重新发送通知邮件（用于调试）
     */
    @PostMapping("/{notificationId}/resend-email")
    public ResponseEntity<String> resendNotificationEmail(@PathVariable Long notificationId) {
        logger.info("重新发送通知邮件: notificationId=" + notificationId);
        
        try {
            Optional<Notification> notificationOpt = notificationRepository.findById(notificationId);
            if (notificationOpt.isPresent()) {
                Notification notification = notificationOpt.get();
                logger.info("找到通知，准备发送邮件: userId=" + notification.getUserId() + ", email=" + notification.getUserEmail());
                notificationService.sendEmailNotification(notification);
                return ResponseEntity.ok("邮件发送任务已触发");
            } else {
                logger.warning("通知不存在: notificationId=" + notificationId);
                return ResponseEntity.status(404).body("通知不存在");
            }
        } catch (Exception e) {
            logger.severe("重新发送邮件失败: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("发送失败: " + e.getMessage());
        }
    }

    /**
     * 根据类型获取通知
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Notification>> getNotificationsByType(@PathVariable String type) {
        logger.info("根据类型获取通知: type=" + type);
        
        try {
            Notification.NotificationType notificationType = Notification.NotificationType.valueOf(type);
            List<Notification> notifications = notificationRepository.findByNotificationTypeOrderByCreatedTimeDesc(notificationType);
            return ResponseEntity.ok(notifications);
        } catch (IllegalArgumentException e) {
            logger.warning("无效的通知类型: " + type);
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * 创建异常结果测试通知（用于调试自动审核流程）
     */
    @PostMapping("/test/abnormal-result")
    public ResponseEntity<TestResult> createTestAbnormalResultNotification() {
        logger.info("创建测试异常结果通知");
        
        try {
            // 创建一个测试用的异常结果
            TestResult testResult = new TestResult();
            testResult.setSampleId("TEST-SAMPLE-" + System.currentTimeMillis());
            testResult.setTestItemId("TEST-001"); // 假设这个测试项目已有标准
            testResult.setTestValue(999.9); // 明显异常的值
            testResult.setUnit("mg/L");
            testResult.setTestBy("DEBUG-USER");
            
            logger.info("准备保存并自动审核测试结果: sampleId=" + testResult.getSampleId() + ", testItemId=" + testResult.getTestItemId());
            
            // 保存并自动审核，这将触发通知
            TestResult savedResult = testResultService.saveAndAutoAuditTestResult(testResult);
            
            logger.info("测试结果处理完成: id=" + savedResult.getId() + ", status=" + savedResult.getStatus() + ", auditStatus=" + savedResult.getAuditStatus());
            
            return ResponseEntity.ok(savedResult);
        } catch (Exception e) {
            logger.severe("创建测试异常结果失败: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * 获取所有通知（用于调试）
     */
    @GetMapping("/all")
    public ResponseEntity<List<Notification>> getAllNotifications() {
        logger.info("获取所有通知");
        List<Notification> notifications = notificationRepository.findAll();
        return ResponseEntity.ok(notifications);
    }
    
    /**
     * 删除通知（用于调试）
     */
    @DeleteMapping("/{notificationId}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long notificationId) {
        logger.info("删除通知: notificationId=" + notificationId);
        try {
            notificationRepository.deleteById(notificationId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.severe("删除通知失败: " + e.getMessage());
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * 测试通知请求类
     */
    public static class TestNotificationRequest {
        private String userId;
        private String userEmail;
        private Notification.NotificationType type;
        private String title;
        private String content;
        private Long relatedId;
        private String relatedType;
        private boolean sendEmail = false;
        
        // Getters and Setters
        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        public Notification.NotificationType getType() { return type; }
        public void setType(Notification.NotificationType type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public Long getRelatedId() { return relatedId; }
        public void setRelatedId(Long relatedId) { this.relatedId = relatedId; }
        public String getRelatedType() { return relatedType; }
        public void setRelatedType(String relatedType) { this.relatedType = relatedType; }
        public boolean isSendEmail() { return sendEmail; }
        public void setSendEmail(boolean sendEmail) { this.sendEmail = sendEmail; }
    }
}