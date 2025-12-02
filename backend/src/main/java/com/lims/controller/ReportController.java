package com.lims.controller;

import com.lims.model.Report;
import com.lims.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * 报告控制器
 * 提供报告相关的REST API接口
 */
@RestController
@RequestMapping("/api/reports")
public class ReportController {
    
    private static final Logger logger = Logger.getLogger(ReportController.class.getName());
    
    @Autowired
    private ReportService reportService;
    
    /**
     * 为指定样品生成报告
     */
    @PostMapping("/generate")
    public ResponseEntity<?> generateReport(@RequestBody GenerateReportRequest request) {
        try {
            logger.info("收到生成报告请求: sampleId=" + request.getSampleId() + ", userId=" + request.getUserId());
            
            // 验证参数
            if (request.getSampleId() == null || request.getSampleId().isEmpty()) {
                return ResponseEntity.badRequest().body("样品ID不能为空");
            }
            if (request.getUserId() == null || request.getUserId().isEmpty()) {
                return ResponseEntity.badRequest().body("用户ID不能为空");
            }
            
            // 生成报告
            Report report = reportService.generateReport(request.getSampleId(), request.getUserId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("report", report);
            response.put("message", "报告生成成功");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.severe("生成报告失败: " + e.getMessage());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "报告生成失败: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * 根据ID获取报告详情
     */
    @GetMapping("/{reportId}")
    public ResponseEntity<?> getReportById(@PathVariable String reportId) {
        try {
            Optional<Report> report = reportService.getReportById(reportId);
            
            if (report.isPresent()) {
                return ResponseEntity.ok(report.get());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("报告不存在");
            }
        } catch (Exception e) {
            logger.severe("获取报告详情失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("获取报告详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据样品ID获取报告列表
     */
    @GetMapping("/sample/{sampleId}")
    public ResponseEntity<?> getReportsBySampleId(@PathVariable String sampleId) {
        try {
            List<Report> reports = reportService.getReportsBySampleId(sampleId);
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.severe("获取样品报告列表失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("获取样品报告列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取最新的报告列表
     */
    @GetMapping("/latest")
    public ResponseEntity<?> getLatestReports(@RequestParam(defaultValue = "10") int limit) {
        try {
            List<Report> reports = reportService.getLatestReports(limit);
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            logger.severe("获取最新报告列表失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("获取最新报告列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 审核报告
     */
    @PostMapping("/{reportId}/review")
    public ResponseEntity<?> reviewReport(@PathVariable String reportId, @RequestBody ReviewReportRequest request) {
        try {
            logger.info("收到审核报告请求: reportId=" + reportId + ", approved=" + request.isApproved());
            
            // 验证参数
            if (request.getReviewerId() == null || request.getReviewerId().isEmpty()) {
                return ResponseEntity.badRequest().body("审核人ID不能为空");
            }
            
            // 审核报告
            Report report = reportService.reviewReport(
                    reportId,
                    request.getReviewerId(),
                    request.isApproved(),
                    request.getRemarks()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("report", report);
            response.put("message", "报告审核成功");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
            }
            logger.severe("审核报告失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("审核报告失败: " + e.getMessage());
        } catch (Exception e) {
            logger.severe("审核报告失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("审核报告失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除报告
     */
    @DeleteMapping("/{reportId}")
    public ResponseEntity<?> deleteReport(@PathVariable String reportId) {
        try {
            logger.info("收到删除报告请求: reportId=" + reportId);
            
            reportService.deleteReport(reportId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "报告删除成功");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
            }
            logger.severe("删除报告失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("删除报告失败: " + e.getMessage());
        } catch (Exception e) {
            logger.severe("删除报告失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("删除报告失败: " + e.getMessage());
        }
    }
    
    // 请求数据类定义
    static class GenerateReportRequest {
        private String sampleId;
        private String userId;
        
        // Getters and Setters
        public String getSampleId() { return sampleId; }
        public void setSampleId(String sampleId) { this.sampleId = sampleId; }
        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
    }
    
    static class ReviewReportRequest {
        private String reviewerId;
        private boolean approved;
        private String remarks;
        
        // Getters and Setters
        public String getReviewerId() { return reviewerId; }
        public void setReviewerId(String reviewerId) { this.reviewerId = reviewerId; }
        public boolean isApproved() { return approved; }
        public void setApproved(boolean approved) { this.approved = approved; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }
}