package com.lims.controller;

import com.lims.model.Report;
import com.lims.model.TestResult;
import com.lims.service.ReportService;
import com.lims.service.TestResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 报告调试控制器
 * 提供报告生成调试相关的API接口
 */
@RestController
@RequestMapping("/api/debug/reports")
public class ReportDebugController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private TestResultService testResultService;

    /**
     * 生成测试报告
     * @param request 生成报告请求
     * @return 生成结果
     */
    @PostMapping("/generate-test-report")
    public ResponseEntity<?> generateTestReport(@RequestBody GenerateTestReportRequest request) {
        try {
            // 验证样品ID
            List<TestResult> testResults = testResultService.findBySampleId(request.getSampleId());
            if (testResults.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "未找到样品对应的测试结果",
                        "sampleId", request.getSampleId()
                ));
            }

            // 生成测试报告
            Report report = reportService.generateReport(request.getSampleId(), request.getUserId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "测试报告生成成功");
            response.put("report", report);
            response.put("testResultsCount", testResults.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "生成测试报告失败",
                    "details", e.getMessage()
            ));
        }
    }

    /**
     * 获取测试报告详情
     * @param reportId 报告ID
     * @return 报告详情
     */
    @GetMapping("/{reportId}")
    public ResponseEntity<?> getReportDetails(@PathVariable String reportId) {
        try {
            Report report = reportService.findById(reportId);
            if (report == null) {
                return ResponseEntity.notFound().build();
            }

            // 获取相关测试结果
            List<TestResult> testResults = testResultService.findBySampleId(report.getSampleId());

            Map<String, Object> response = new HashMap<>();
            response.put("report", report);
            response.put("testResults", testResults);
            response.put("reportPath", reportService.getReportFilePath(report));
            response.put("debugInfo", Map.of(
                    "reportAge", LocalDateTime.now().minus(report.getCreatedTime()).toMinutes() + "分钟",
                    "statusText", getStatusText(report.getStatus())
            ));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "获取报告详情失败",
                    "details", e.getMessage()
            ));
        }
    }

    /**
     * 模拟报告生成（不实际写入文件）
     * @param request 生成报告请求
     * @return 模拟生成结果
     */
    @PostMapping("/simulate-generation")
    public ResponseEntity<?> simulateReportGeneration(@RequestBody GenerateTestReportRequest request) {
        try {
            // 验证样品ID
            List<TestResult> testResults = testResultService.findBySampleId(request.getSampleId());
            if (testResults.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "未找到样品对应的测试结果",
                        "sampleId", request.getSampleId()
                ));
            }

            // 模拟报告生成过程
            Map<String, Object> simulationResult = new HashMap<>();
            simulationResult.put("sampleId", request.getSampleId());
            simulationResult.put("userId", request.getUserId());
            simulationResult.put("timestamp", LocalDateTime.now());
            simulationResult.put("testResultsFound", testResults.size());
            simulationResult.put("estimatedReportSize", estimateReportSize(testResults));
            simulationResult.put("reportStructure", generateSampleReportStructure(testResults));
            simulationResult.put("wouldBeGenerated", true);
            simulationResult.put("generatedReportId", UUID.randomUUID().toString().substring(0, 8).toUpperCase());

            return ResponseEntity.ok(simulationResult);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "模拟生成失败",
                    "details", e.getMessage()
            ));
        }
    }

    /**
     * 获取报告统计信息
     * @return 统计信息
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getReportStats() {
        try {
            Map<String, Long> stats = reportService.getReportStats();
            
            Map<String, Object> response = new HashMap<>();
            response.put("totalReports", stats.getOrDefault("total", 0L));
            response.put("draftReports", stats.getOrDefault("draft", 0L));
            response.put("pendingReports", stats.getOrDefault("pending", 0L));
            response.put("approvedReports", stats.getOrDefault("approved", 0L));
            response.put("rejectedReports", stats.getOrDefault("rejected", 0L));
            response.put("statsRetrievedAt", LocalDateTime.now());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "获取统计信息失败",
                    "details", e.getMessage()
            ));
        }
    }

    /**
     * 重新生成报告
     * @param reportId 报告ID
     * @return 重新生成结果
     */
    @PostMapping("/{reportId}/regenerate")
    public ResponseEntity<?> regenerateReport(@PathVariable String reportId) {
        try {
            Report oldReport = reportService.findById(reportId);
            if (oldReport == null) {
                return ResponseEntity.notFound().build();
            }

            // 重新生成报告
            Report newReport = reportService.regenerateReport(reportId, "system-debug");
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "报告重新生成成功");
            response.put("oldReportId", reportId);
            response.put("newReportId", newReport.getReportId());
            response.put("oldFilePath", reportService.getReportFilePath(oldReport));
            response.put("newFilePath", reportService.getReportFilePath(newReport));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "error", "重新生成报告失败",
                    "details", e.getMessage()
            ));
        }
    }

    /**
     * 辅助方法：获取状态文本
     */
    private String getStatusText(Report.ReportStatus status) {
        switch (status) {
            case DRAFT:
                return "草稿";
            case PENDING_REVIEW:
                return "待审核";
            case APPROVED:
                return "已批准";
            case REJECTED:
                return "已拒绝";
            default:
                return "未知状态";
        }
    }

    /**
     * 辅助方法：估算报告大小
     */
    private int estimateReportSize(List<TestResult> testResults) {
        // 简单估算：每个测试结果约500字节
        return testResults.size() * 500 + 2000; // 基础2000字节 + 每个结果500字节
    }

    /**
     * 辅助方法：生成样本报告结构
     */
    private Map<String, Object> generateSampleReportStructure(List<TestResult> testResults) {
        Map<String, Object> structure = new HashMap<>();
        structure.put("header", true);
        structure.put("sampleInfo", true);
        structure.put("testSummary", true);
        structure.put("testResults", testResults.size());
        structure.put("footer", true);
        
        // 统计不同测试项目
        long uniqueTestItems = testResults.stream().map(TestResult::getTestItemId).distinct().count();
        structure.put("uniqueTestItems", uniqueTestItems);
        
        return structure;
    }

    /**
     * 生成测试报告请求类
     */
    public static class GenerateTestReportRequest {
        private String sampleId;
        private String userId;

        // Getters and Setters
        public String getSampleId() {
            return sampleId;
        }

        public void setSampleId(String sampleId) {
            this.sampleId = sampleId;
        }

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }
    }
}