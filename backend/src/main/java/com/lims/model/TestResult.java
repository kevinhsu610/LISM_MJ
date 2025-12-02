package com.lims.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 测试结果模型类
 */
@Data
@Entity
@Table(name = "test_results")
public class TestResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "sample_id", nullable = false)
    private String sampleId;
    
    @Column(name = "test_item_id", nullable = false)
    private String testItemId;
    
    @Column(name = "test_value", nullable = false)
    private Double testValue;
    
    @Column(name = "unit")
    private String unit;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private ResultStatus status = ResultStatus.PENDING;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "audit_status")
    private AuditStatus auditStatus = AuditStatus.PENDING;
    
    @Column(name = "reason_for_abnormality")
    private String reasonForAbnormality;
    
    @Column(name = "test_by")
    private String testBy;
    
    @Column(name = "audited_by")
    private String auditedBy;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "test_time")
    private LocalDateTime testTime;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "audit_time")
    private LocalDateTime auditTime;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "created_time")
    private LocalDateTime createdTime = LocalDateTime.now();
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "updated_time")
    private LocalDateTime updatedTime = LocalDateTime.now();
    
    // 枚举类型定义
    public enum ResultStatus {
        PENDING, NORMAL, ABNORMAL
    }
    
    public enum AuditStatus {
        PENDING, AUTO_APPROVED, NEED_REVIEW, REVIEWED
    }
}