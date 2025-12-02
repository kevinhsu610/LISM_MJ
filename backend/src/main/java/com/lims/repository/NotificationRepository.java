package com.lims.repository;

import com.lims.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 通知数据访问接口
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    /**
     * 根据用户ID查询通知
     */
    List<Notification> findByUserIdOrderByCreatedTimeDesc(String userId);
    
    /**
     * 根据用户ID和未读状态查询通知
     */
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedTimeDesc(String userId);
    
    /**
     * 根据通知类型查询通知
     */
    List<Notification> findByNotificationTypeOrderByCreatedTimeDesc(Notification.NotificationType notificationType);
    
    /**
     * 查询需要发送邮件的通知
     */
    List<Notification> findByIsEmailSentFalseAndUserEmailIsNotNull();
    
    /**
     * 根据关联ID和类型查询通知
     */
    List<Notification> findByRelatedIdAndRelatedType(Long relatedId, String relatedType);
}