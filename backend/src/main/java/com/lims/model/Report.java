package com.lims.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.Date;

/**
 * 报告模型类
 * 用于存储检测报告信息
 */
@Data
@Entity
@Table(name = "reports")
public class Report {
    @Id
    @Column(name = "report_id", nullable = false)
    private String reportId;
    
    @Column(name = "sample_id", nullable = false)
    private String sampleId;
    
    @Column(name = "sample_name", nullable = false)
    private String sampleName;
    
    @Column(name = "test_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date testDate;
    
    @Column(name = "report_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date reportDate;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private ReportStatus status = ReportStatus.PENDING;
    
    @Column(name = "author_id")
    private String authorId;
    
    @Column(name = "reviewer_id")
    private String reviewerId;
    
    @Column(name = "approval_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime approvalTime;
    
    @Column(name = "remarks")
    private String remarks;
    
    @Column(name = "file_path")
    private String filePath;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "created_time")
    private LocalDateTime createdTime = LocalDateTime.now();
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "updated_time")
    private LocalDateTime updatedTime = LocalDateTime.now();
    
    // 报告状态枚举
    public enum ReportStatus {
        PENDING,  // 待生成
        APPROVED, // 已批准
        REJECTED  // 已拒绝
    }
}