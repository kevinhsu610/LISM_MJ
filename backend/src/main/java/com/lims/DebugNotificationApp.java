package com.lims;

import com.lims.model.Notification;
import com.lims.model.TestResult;
import com.lims.repository.NotificationRepository;
import com.lims.service.NotificationService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;

import java.util.List;
import java.util.logging.Logger;

/**
 * 通知系统调试工具类
 * 用于直接调试通知系统功能
 */
@SpringBootApplication
@Profile("debug")
public class DebugNotificationApp {

    private static final Logger logger = Logger.getLogger(DebugNotificationApp.class.getName());

    public static void main(String[] args) {
        logger.info("===== 启动通知系统调试工具 =====");
        
        ApplicationContext context = SpringApplication.run(DebugNotificationApp.class, args);
        
        try {
            // 获取服务和仓库实例
            NotificationService notificationService = context.getBean(NotificationService.class);
            NotificationRepository notificationRepository = context.getBean(NotificationRepository.class);
            
            // 1. 测试创建系统通知
            logger.info("测试1: 创建系统通知");
            Notification systemNotification = notificationService.createSystemNotification(
                    "admin", 
                    "调试通知", 
                    "这是一个用于调试的系统通知，时间: " + System.currentTimeMillis());
            logger.info("系统通知创建成功，ID: " + systemNotification.getId());
            
            // 2. 测试发送邮件通知
            logger.info("测试2: 发送邮件通知");
            Notification emailNotification = new Notification();
            emailNotification.setUserId("admin");
            emailNotification.setUserEmail("admin@lims.com"); // 可以修改为实际测试邮箱
            emailNotification.setNotificationType(Notification.NotificationType.SYSTEM_NOTICE);
            emailNotification.setTitle("邮件测试通知");
            emailNotification.setContent("这是一封测试邮件，用于调试SMTP配置");
            
            // 先保存通知
            emailNotification = notificationRepository.save(emailNotification);
            logger.info("邮件通知创建成功，ID: " + emailNotification.getId());
            
            // 发送邮件
            notificationService.sendEmailNotification(emailNotification);
            logger.info("邮件发送任务已触发，请查看日志确认是否成功");
            
            // 3. 查看所有未读通知
            logger.info("测试3: 查询未读通知");
            List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedTimeDesc("admin");
            logger.info("管理员未读通知数量: " + unreadNotifications.size());
            
            for (Notification notif : unreadNotifications) {
                logger.info("未读通知: ID=" + notif.getId() + ", 类型=" + notif.getNotificationType() + ", 标题=" + notif.getTitle());
            }
            
            // 4. 测试标记通知为已读
            if (!unreadNotifications.isEmpty()) {
                Notification firstUnread = unreadNotifications.get(0);
                logger.info("测试4: 标记通知为已读: ID=" + firstUnread.getId());
                notificationService.markNotificationAsRead(firstUnread.getId());
                logger.info("通知已标记为已读");
            }
            
            // 5. 查看所有通知类型
            logger.info("测试5: 可用的通知类型");
            for (Notification.NotificationType type : Notification.NotificationType.values()) {
                logger.info("通知类型: " + type.name());
            }
            
            logger.info("===== 通知系统调试完成 =====");
            
        } catch (Exception e) {
            logger.severe("调试过程中发生错误: " + e.getMessage());
            e.printStackTrace();
        }
        
        // 为了观察异步邮件发送的日志，延迟退出
        logger.info("程序将在10秒后退出，请查看控制台日志以确认邮件发送状态");
        try {
            Thread.sleep(10000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}