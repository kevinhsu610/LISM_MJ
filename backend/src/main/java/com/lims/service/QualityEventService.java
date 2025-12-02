package com.lims.service;

import com.lims.model.QualityEvent;
import com.lims.repository.QualityEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 质量事件服务层实现
 */
@Service
public class QualityEventService {
    
    @Autowired
    private QualityEventRepository qualityEventRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private SequenceService sequenceService;
    
    /**
     * 创建质量事件
     * @param qualityEvent 质量事件对象
     * @return 创建后的质量事件
     */
    @Transactional
    public QualityEvent createQualityEvent(QualityEvent qualityEvent) {
        // 生成事件ID
        String eventId = generateEventId();
        qualityEvent.setEventId(eventId);
        
        // 设置默认状态为待处理
        if (qualityEvent.getStatus() == null) {
            qualityEvent.setStatus(QualityEvent.EventStatus.PENDING.getCode());
        }
        
        // 设置创建时间和更新时间
        Date now = new Date();
        qualityEvent.setCreatedTime(now);
        qualityEvent.setUpdatedTime(now);
        
        // 保存到数据库
        qualityEventRepository.createQualityEvent(qualityEvent);
        
        // 发送通知
        sendCreationNotification(qualityEvent);
        
        return qualityEvent;
    }
    
    /**
     * 获取质量事件详情
     * @param eventId 事件ID
     * @return 质量事件对象
     */
    public QualityEvent getQualityEventById(String eventId) {
        return qualityEventRepository.findById(eventId);
    }
    
    /**
     * 查询质量事件列表
     * @param params 查询参数
     * @return 质量事件列表
     */
    public List<QualityEvent> findQualityEvents(Map<String, Object> params) {
        return qualityEventRepository.findByConditions(params);
    }
    
    /**
     * 更新质量事件
     * @param qualityEvent 质量事件对象
     * @return 更新后的质量事件
     */
    @Transactional
    public QualityEvent updateQualityEvent(QualityEvent qualityEvent) {
        qualityEvent.setUpdatedTime(new Date());
        qualityEventRepository.updateQualityEvent(qualityEvent);
        return qualityEvent;
    }
    
    /**
     * 更新质量事件状态
     * @param eventId 事件ID
     * @param status 新状态
     * @return 更新结果
     */
    @Transactional
    public boolean updateStatus(String eventId, String status) {
        QualityEvent event = getQualityEventById(eventId);
        if (event == null) {
            return false;
        }
        
        // 如果状态变为已解决，记录完成时间
        if (QualityEvent.EventStatus.RESOLVED.getCode().equals(status)) {
            event.setActualCompleteTime(new Date());
            qualityEventRepository.updateQualityEvent(event);
        }
        
        int result = qualityEventRepository.updateStatus(eventId, status);
        
        // 发送状态变更通知
        sendStatusChangeNotification(event, status);
        
        return result > 0;
    }
    
    /**
     * 分配质量事件负责人
     * @param eventId 事件ID
     * @param handlerId 负责人ID
     * @return 分配结果
     */
    @Transactional
    public boolean assignHandler(String eventId, String handlerId) {
        int result = qualityEventRepository.assignHandler(eventId, handlerId);
        
        if (result > 0) {
            QualityEvent event = getQualityEventById(eventId);
            // 发送分配通知
            sendAssignmentNotification(event);
        }
        
        return result > 0;
    }
    
    /**
     * 根据样品ID查询质量事件
     * @param sampleId 样品ID
     * @return 质量事件列表
     */
    public List<QualityEvent> findBySampleId(String sampleId) {
        return qualityEventRepository.findBySampleId(sampleId);
    }
    
    /**
     * 根据检测结果ID查询质量事件
     * @param resultId 检测结果ID
     * @return 质量事件列表
     */
    public List<QualityEvent> findByResultId(Long resultId) {
        return qualityEventRepository.findByResultId(resultId);
    }
    
    /**
     * 获取质量事件统计信息
     * @return 统计信息
     */
    public Map<String, Integer> getEventStats() {
        Map<String, Integer> stats = new HashMap<>();
        
        // 统计各状态的事件数量
        for (QualityEvent.EventStatus status : QualityEvent.EventStatus.values()) {
            stats.put(status.getCode(), qualityEventRepository.countByStatus(status.getCode()));
        }
        
        // 统计各类型的事件数量
        for (QualityEvent.EventType type : QualityEvent.EventType.values()) {
            stats.put("type_" + type.getCode(), qualityEventRepository.countByEventType(type.getCode()));
        }
        
        return stats;
    }
    
    /**
     * 获取最近的质量事件
     * @param limit 查询数量
     * @return 质量事件列表
     */
    public List<QualityEvent> getRecentEvents(int limit) {
        return qualityEventRepository.findRecentEvents(limit);
    }
    
    /**
     * 生成质量事件ID
     * @return 事件ID
     */
    private String generateEventId() {
        String sequence = sequenceService.generateSequence("quality_event");
        return "QE-" + sequence;
    }
    
    /**
     * 发送创建通知
     * @param event 质量事件
     */
    private void sendCreationNotification(QualityEvent event) {
        String title = "新建质量事件：" + event.getTitle();
        String content = String.format("质量事件已创建\n事件ID：%s\n标题：%s\n类型：%s\n严重程度：%s",
                event.getEventId(), event.getTitle(), event.getEventType(), event.getSeverity());
        
        notificationService.saveNotification(event.getReporterId(), "quality_event_creation", 
                title, content, null, "quality_event");
    }
    
    /**
     * 发送状态变更通知
     * @param event 质量事件
     * @param newStatus 新状态
     */
    private void sendStatusChangeNotification(QualityEvent event, String newStatus) {
        String title = "质量事件状态变更：" + event.getTitle();
        String content = String.format("质量事件状态已变更\n事件ID：%s\n标题：%s\n新状态：%s",
                event.getEventId(), event.getTitle(), newStatus);
        
        // 通知报告人和负责人
        Set<String> userIds = new HashSet<>();
        userIds.add(event.getReporterId());
        if (event.getHandlerId() != null) {
            userIds.add(event.getHandlerId());
        }
        
        for (String userId : userIds) {
            notificationService.saveNotification(userId, "quality_event_status_change", 
                    title, content, null, "quality_event");
        }
    }
    
    /**
     * 发送分配通知
     * @param event 质量事件
     */
    private void sendAssignmentNotification(QualityEvent event) {
        if (event.getHandlerId() != null) {
            String title = "质量事件分配通知：" + event.getTitle();
            String content = String.format("您有新的质量事件需要处理\n事件ID：%s\n标题：%s\n严重程度：%s",
                    event.getEventId(), event.getTitle(), event.getSeverity());
            
            notificationService.saveNotification(event.getHandlerId(), "quality_event_assignment", 
                    title, content, null, "quality_event");
        }
    }
}