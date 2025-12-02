package com.lims.model;

import lombok.Data;
import java.util.Date;

/**
 * 质量事件实体类
 * 对应数据库中的quality_events表
 */
@Data
public class QualityEvent {
    /**
     * 质量事件ID
     */
    private String eventId;
    
    /**
     * 关联的样品ID
     */
    private String sampleId;
    
    /**
     * 关联的检测结果ID
     */
    private Long resultId;
    
    /**
     * 事件标题
     */
    private String title;
    
    /**
     * 事件描述
     */
    private String description;
    
    /**
     * 事件类型：异常检测结果/样品问题/设备问题/其他
     */
    private String eventType;
    
    /**
     * 严重程度：低/中/高/紧急
     */
    private String severity;
    
    /**
     * 事件状态：待处理/处理中/已解决/已关闭
     */
    private String status;
    
    /**
     * 发现人ID
     */
    private String reporterId;
    
    /**
     * 负责人ID
     */
    private String handlerId;
    
    /**
     * 预计完成时间
     */
    private Date expectedCompleteTime;
    
    /**
     * 实际完成时间
     */
    private Date actualCompleteTime;
    
    /**
     * 处理方案
     */
    private String solution;
    
    /**
     * 预防措施
     */
    private String preventiveAction;
    
    /**
     * 备注
     */
    private String remarks;
    
    /**
     * 创建时间
     */
    private Date createdTime;
    
    /**
     * 更新时间
     */
    private Date updatedTime;
    
    /**
     * 事件状态枚举
     */
    public enum EventStatus {
        PENDING("pending", "待处理"),
        IN_PROGRESS("in_progress", "处理中"),
        RESOLVED("resolved", "已解决"),
        CLOSED("closed", "已关闭");
        
        private final String code;
        private final String description;
        
        EventStatus(String code, String description) {
            this.code = code;
            this.description = description;
        }
        
        public String getCode() {
            return code;
        }
        
        public String getDescription() {
            return description;
        }
    }
    
    /**
     * 事件类型枚举
     */
    public enum EventType {
        ABNORMAL_RESULT("abnormal_result", "异常检测结果"),
        SAMPLE_ISSUE("sample_issue", "样品问题"),
        INSTRUMENT_ISSUE("instrument_issue", "设备问题"),
        PROCESS_ISSUE("process_issue", "流程问题"),
        OTHER("other", "其他问题");
        
        private final String code;
        private final String description;
        
        EventType(String code, String description) {
            this.code = code;
            this.description = description;
        }
        
        public String getCode() {
            return code;
        }
        
        public String getDescription() {
            return description;
        }
    }
    
    /**
     * 严重程度枚举
     */
    public enum SeverityLevel {
        LOW("low", "低"),
        MEDIUM("medium", "中"),
        HIGH("high", "高"),
        URGENT("urgent", "紧急");
        
        private final String code;
        private final String description;
        
        SeverityLevel(String code, String description) {
            this.code = code;
            this.description = description;
        }
        
        public String getCode() {
            return code;
        }
        
        public String getDescription() {
            return description;
        }
    }
}