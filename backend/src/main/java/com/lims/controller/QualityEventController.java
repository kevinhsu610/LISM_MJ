package com.lims.controller;

import com.lims.model.QualityEvent;
import com.lims.service.QualityEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 质量事件控制器
 * 提供质量事件相关的REST API接口
 */
@RestController
@RequestMapping("/api/quality-events")
public class QualityEventController {
    
    @Autowired
    private QualityEventService qualityEventService;
    
    /**
     * 创建质量事件
     * @param request 创建质量事件请求
     * @return 创建的质量事件
     */
    @PostMapping
    public ResponseEntity<QualityEvent> createQualityEvent(@RequestBody CreateQualityEventRequest request) {
        QualityEvent qualityEvent = new QualityEvent();
        
        // 设置请求参数
        qualityEvent.setTitle(request.getTitle());
        qualityEvent.setDescription(request.getDescription());
        qualityEvent.setSampleId(request.getSampleId());
        qualityEvent.setResultId(request.getResultId());
        qualityEvent.setEventType(request.getEventType());
        qualityEvent.setSeverity(request.getSeverity());
        qualityEvent.setReporterId(request.getReporterId());
        qualityEvent.setExpectedCompleteTime(request.getExpectedCompleteTime());
        
        QualityEvent createdEvent = qualityEventService.createQualityEvent(qualityEvent);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdEvent);
    }
    
    /**
     * 获取质量事件详情
     * @param eventId 事件ID
     * @return 质量事件
     */
    @GetMapping("/{eventId}")
    public ResponseEntity<QualityEvent> getQualityEvent(@PathVariable String eventId) {
        QualityEvent event = qualityEventService.getQualityEventById(eventId);
        if (event == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(event);
    }
    
    /**
     * 查询质量事件列表
     * @param status 状态
     * @param eventType 事件类型
     * @param severity 严重程度
     * @param reporterId 报告人ID
     * @param handlerId 负责人ID
     * @param sampleId 样品ID
     * @return 质量事件列表
     */
    @GetMapping
    public ResponseEntity<List<QualityEvent>> queryQualityEvents(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String reporterId,
            @RequestParam(required = false) String handlerId,
            @RequestParam(required = false) String sampleId) {
        
        Map<String, Object> params = new HashMap<>();
        if (status != null) params.put("status", status);
        if (eventType != null) params.put("eventType", eventType);
        if (severity != null) params.put("severity", severity);
        if (reporterId != null) params.put("reporterId", reporterId);
        if (handlerId != null) params.put("handlerId", handlerId);
        if (sampleId != null) params.put("sampleId", sampleId);
        
        List<QualityEvent> events = qualityEventService.findQualityEvents(params);
        return ResponseEntity.ok(events);
    }
    
    /**
     * 更新质量事件
     * @param eventId 事件ID
     * @param request 更新请求
     * @return 更新后的质量事件
     */
    @PutMapping("/{eventId}")
    public ResponseEntity<QualityEvent> updateQualityEvent(
            @PathVariable String eventId, 
            @RequestBody UpdateQualityEventRequest request) {
        
        QualityEvent existingEvent = qualityEventService.getQualityEventById(eventId);
        if (existingEvent == null) {
            return ResponseEntity.notFound().build();
        }
        
        // 更新字段
        if (request.getTitle() != null) existingEvent.setTitle(request.getTitle());
        if (request.getDescription() != null) existingEvent.setDescription(request.getDescription());
        if (request.getEventType() != null) existingEvent.setEventType(request.getEventType());
        if (request.getSeverity() != null) existingEvent.setSeverity(request.getSeverity());
        if (request.getHandlerId() != null) existingEvent.setHandlerId(request.getHandlerId());
        if (request.getExpectedCompleteTime() != null) existingEvent.setExpectedCompleteTime(request.getExpectedCompleteTime());
        if (request.getSolution() != null) existingEvent.setSolution(request.getSolution());
        if (request.getPreventiveAction() != null) existingEvent.setPreventiveAction(request.getPreventiveAction());
        if (request.getRemarks() != null) existingEvent.setRemarks(request.getRemarks());
        
        QualityEvent updatedEvent = qualityEventService.updateQualityEvent(existingEvent);
        return ResponseEntity.ok(updatedEvent);
    }
    
    /**
     * 更新质量事件状态
     * @param eventId 事件ID
     * @param request 状态更新请求
     * @return 更新结果
     */
    @PatchMapping("/{eventId}/status")
    public ResponseEntity<Map<String, Boolean>> updateStatus(
            @PathVariable String eventId, 
            @RequestBody StatusUpdateRequest request) {
        
        boolean success = qualityEventService.updateStatus(eventId, request.getStatus());
        if (!success) {
            return ResponseEntity.notFound().build();
        }
        
        Map<String, Boolean> response = new HashMap<>();
        response.put("success", true);
        return ResponseEntity.ok(response);
    }
    
    /**
     * 分配质量事件负责人
     * @param eventId 事件ID
     * @param request 分配请求
     * @return 分配结果
     */
    @PatchMapping("/{eventId}/assign")
    public ResponseEntity<Map<String, Boolean>> assignHandler(
            @PathVariable String eventId, 
            @RequestBody AssignHandlerRequest request) {
        
        boolean success = qualityEventService.assignHandler(eventId, request.getHandlerId());
        if (!success) {
            return ResponseEntity.notFound().build();
        }
        
        Map<String, Boolean> response = new HashMap<>();
        response.put("success", true);
        return ResponseEntity.ok(response);
    }
    
    /**
     * 获取质量事件统计信息
     * @return 统计信息
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Integer>> getEventStats() {
        Map<String, Integer> stats = qualityEventService.getEventStats();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * 获取最近的质量事件
     * @param limit 查询数量
     * @return 质量事件列表
     */
    @GetMapping("/recent")
    public ResponseEntity<List<QualityEvent>> getRecentEvents(
            @RequestParam(defaultValue = "10") int limit) {
        
        List<QualityEvent> events = qualityEventService.getRecentEvents(limit);
        return ResponseEntity.ok(events);
    }
    
    // 请求数据类
    
    /**
     * 创建质量事件请求
     */
    public static class CreateQualityEventRequest {
        private String title;
        private String description;
        private String sampleId;
        private Long resultId;
        private String eventType;
        private String severity;
        private String reporterId;
        private Date expectedCompleteTime;
        
        // Getters and Setters
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getSampleId() { return sampleId; }
        public void setSampleId(String sampleId) { this.sampleId = sampleId; }
        public Long getResultId() { return resultId; }
        public void setResultId(Long resultId) { this.resultId = resultId; }
        public String getEventType() { return eventType; }
        public void setEventType(String eventType) { this.eventType = eventType; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getReporterId() { return reporterId; }
        public void setReporterId(String reporterId) { this.reporterId = reporterId; }
        public Date getExpectedCompleteTime() { return expectedCompleteTime; }
        public void setExpectedCompleteTime(Date expectedCompleteTime) { this.expectedCompleteTime = expectedCompleteTime; }
    }
    
    /**
     * 更新质量事件请求
     */
    public static class UpdateQualityEventRequest {
        private String title;
        private String description;
        private String eventType;
        private String severity;
        private String handlerId;
        private Date expectedCompleteTime;
        private String solution;
        private String preventiveAction;
        private String remarks;
        
        // Getters and Setters
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getEventType() { return eventType; }
        public void setEventType(String eventType) { this.eventType = eventType; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getHandlerId() { return handlerId; }
        public void setHandlerId(String handlerId) { this.handlerId = handlerId; }
        public Date getExpectedCompleteTime() { return expectedCompleteTime; }
        public void setExpectedCompleteTime(Date expectedCompleteTime) { this.expectedCompleteTime = expectedCompleteTime; }
        public String getSolution() { return solution; }
        public void setSolution(String solution) { this.solution = solution; }
        public String getPreventiveAction() { return preventiveAction; }
        public void setPreventiveAction(String preventiveAction) { this.preventiveAction = preventiveAction; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }
    
    /**
     * 状态更新请求
     */
    public static class StatusUpdateRequest {
        private String status;
        
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
    
    /**
     * 分配负责人请求
     */
    public static class AssignHandlerRequest {
        private String handlerId;
        
        public String getHandlerId() { return handlerId; }
        public void setHandlerId(String handlerId) { this.handlerId = handlerId; }
    }
}