package com.lims.controller;

import com.lims.model.Notification;
import com.lims.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 通知调试控制器，提供测试通知功能的API接口
 * 用于配合notification-debug.html页面进行调试
 */
@RestController
@RequestMapping("/api/notifications")
public class NotificationDebugController {

    @Autowired
    private NotificationService notificationService;

    /**
     * 获取用户通知列表
     */
    @GetMapping
    public ResponseEntity<List<Notification>> getUserNotifications(@RequestParam String userId) {
        try {
            List<Notification> notifications = notificationService.getNotificationsByUserId(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(null);
        }
    }

    /**
     * 获取用户未读通知
     */
    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(@RequestParam String userId) {
        try {
            List<Notification> notifications = notificationService.getUnreadNotificationsByUserId(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(null);
        }
    }

    /**
     * 获取所有通知（管理员功能）
     */
    @GetMapping("/all")
    public ResponseEntity<List<Notification>> getAllNotifications() {
        try {
            // 这里应该添加管理员权限检查
            List<Notification> notifications = notificationService.getAllNotifications();
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(null);
        }
    }

    /**
     * 标记通知为已读
     */
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Map<String, String>> markAsRead(@PathVariable Long notificationId) {
        try {
            notificationService.markAsRead(notificationId);
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "通知已标记为已读");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 重新发送邮件通知
     */
    @PostMapping("/{notificationId}/resend-email")
    public ResponseEntity<Map<String, String>> resendEmail(@PathVariable Long notificationId) {
        try {
            notificationService.resendEmailNotification(notificationId);
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "邮件重新发送请求已提交");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 创建测试通知（调试接口）
     */
    @PostMapping("/test")
    public ResponseEntity<Map<String, Object>> createTestNotification(@RequestBody TestNotificationRequest request) {
        try {
            // 创建通知
            Notification notification = new Notification();
            notification.setUserId(request.getUserId());
            notification.setTitle(request.getTitle());
            notification.setContent(request.getContent());
            notification.setNotificationType(request.getType());
            
            // 保存通知
            Notification savedNotification = notificationService.saveNotification(notification);
            
            // 如果需要发送邮件
            if (request.isSendEmail() && request.getUserEmail() != null) {
                notificationService.sendEmailNotification(
                    request.getUserEmail(), 
                    request.getTitle(), 
                    request.getContent()
                );
                savedNotification.setEmailSent(true);
                notificationService.updateNotification(savedNotification);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("notification", savedNotification);
            response.put("message", "测试通知创建成功");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 测试邮件发送（调试接口）
     */
    @PostMapping("/test-email")
    public ResponseEntity<Map<String, String>> testSendEmail(@RequestBody EmailRequest request) {
        try {
            notificationService.sendEmailNotification(
                request.getEmail(), 
                request.getSubject(), 
                request.getContent()
            );
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "测试邮件发送请求已提交");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 测试异常结果通知（调试接口）
     */
    @PostMapping("/test-abnormal-result")
    public ResponseEntity<Map<String, Object>> testAbnormalResultNotification(@RequestBody AbnormalResultRequest request) {
        try {
            // 创建异常结果通知
            Notification notification = notificationService.createAbnormalResultNotification(
                request.getTestResultId(),
                request.getSampleId(),
                request.getTestItemId(),
                request.getTestValue(),
                request.getUnit(),
                request.getReasonForAbnormality(),
                request.getTestBy()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("notification", notification);
            response.put("message", "异常结果通知创建成功");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // 请求数据类定义
    static class TestNotificationRequest {
        private String userId;
        private String userEmail;
        private String type;
        private String title;
        private String content;
        private boolean sendEmail;
        
        // Getters and Setters
        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public boolean isSendEmail() { return sendEmail; }
        public void setSendEmail(boolean sendEmail) { this.sendEmail = sendEmail; }
    }

    static class EmailRequest {
        private String email;
        private String subject;
        private String content;
        
        // Getters and Setters
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }

    static class AbnormalResultRequest {
        private String testResultId;
        private String sampleId;
        private String testItemId;
        private String testValue;
        private String unit;
        private String reasonForAbnormality;
        private String testBy;
        
        // Getters and Setters
        public String getTestResultId() { return testResultId; }
        public void setTestResultId(String testResultId) { this.testResultId = testResultId; }
        public String getSampleId() { return sampleId; }
        public void setSampleId(String sampleId) { this.sampleId = sampleId; }
        public String getTestItemId() { return testItemId; }
        public void setTestItemId(String testItemId) { this.testItemId = testItemId; }
        public String getTestValue() { return testValue; }
        public void setTestValue(String testValue) { this.testValue = testValue; }
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
        public String getReasonForAbnormality() { return reasonForAbnormality; }
        public void setReasonForAbnormality(String reasonForAbnormality) { this.reasonForAbnormality = reasonForAbnormality; }
        public String getTestBy() { return testBy; }
        public void setTestBy(String testBy) { this.testBy = testBy; }
    }
}