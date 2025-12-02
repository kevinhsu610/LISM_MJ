package com.lims.service;

import com.lims.model.*;
import com.lims.repository.ReportRepository;
import com.lims.repository.TestResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.FileCopyUtils;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.logging.Logger;

/**
 * 报告服务类
 * 处理报告生成、审核和管理相关业务逻辑
 */
@Service
public class ReportService {
    
    private static final Logger logger = Logger.getLogger(ReportService.class.getName());
    
    @Autowired
    private ReportRepository reportRepository;
    
    @Autowired
    private TestResultRepository testResultRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    @Value("${lims.report.templates.path:classpath:/templates/reports}")
    private String reportTemplatesPath;
    
    @Value("${lims.report.output.path:/reports}")
    private String reportOutputPath;
    
    @Value("${lims.system.url:http://localhost:8080}")
    private String systemUrl;
    
    /**
     * 为指定样品生成报告
     * @param sampleId 样品ID
     * @param userId 用户ID
     * @return 生成的报告对象
     */
    @Transactional
    public Report generateReport(String sampleId, String userId) {
        logger.info("开始为样品生成报告: sampleId=" + sampleId + ", userId=" + userId);
        
        try {
            // 检查样品是否存在检测结果
            List<TestResult> testResults = testResultRepository.findBySampleId(sampleId);
            if (testResults.isEmpty()) {
                logger.warning("无法为样品生成报告：未找到检测结果，sampleId=" + sampleId);
                throw new RuntimeException("未找到该样品的检测结果，无法生成报告");
            }
            
            // 创建报告对象
            Report report = createReportObject(sampleId, userId, testResults.get(0).getSampleId());
            
            // 生成报告文件
            String filePath = generateReportFile(report, testResults);
            report.setFilePath(filePath);
            report.setStatus(Report.ReportStatus.APPROVED); // 自动审批
            
            // 保存报告
            Report savedReport = reportRepository.save(report);
            logger.info("报告生成成功: reportId=" + savedReport.getReportId() + ", filePath=" + filePath);
            
            // 发送报告生成通知
            sendReportReadyNotification(savedReport, userId);
            
            return savedReport;
        } catch (Exception e) {
            logger.severe("报告生成失败: sampleId=" + sampleId + ", error=" + e.getMessage());
            throw new RuntimeException("报告生成失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 创建报告对象
     */
    private Report createReportObject(String sampleId, String userId, String sampleName) {
        Report report = new Report();
        report.setReportId(generateReportId());
        report.setSampleId(sampleId);
        report.setSampleName(sampleName);
        report.setTestDate(new Date());
        report.setReportDate(new Date());
        report.setAuthorId(userId);
        report.setStatus(Report.ReportStatus.PENDING);
        report.setCreatedTime(LocalDateTime.now());
        report.setUpdatedTime(LocalDateTime.now());
        return report;
    }
    
    /**
     * 生成报告文件
     * 注意：这里使用简单实现，实际项目中应使用模板引擎（如Freemarker）生成HTML，再转换为PDF
     */
    private String generateReportFile(Report report, List<TestResult> testResults) throws Exception {
        // 确保报告输出目录存在
        Path outputDir = Paths.get(reportOutputPath);
        if (!Files.exists(outputDir)) {
            Files.createDirectories(outputDir);
        }
        
        // 生成报告文件名
        String fileName = "Report_" + report.getReportId() + ".pdf";
        String fullPath = outputDir.resolve(fileName).toString();
        
        // 在实际项目中，这里应该使用模板引擎生成报告内容
        // 为了简化示例，这里创建一个简单的文本文件
        File reportFile = new File(fullPath);
        try (OutputStream out = new FileOutputStream(reportFile)) {
            StringBuilder reportContent = new StringBuilder();
            reportContent.append("=== 检测报告 ===\n");
            reportContent.append("报告ID: " + report.getReportId() + "\n");
            reportContent.append("样品ID: " + report.getSampleId() + "\n");
            reportContent.append("样品名称: " + report.getSampleName() + "\n");
            reportContent.append("测试日期: " + report.getTestDate() + "\n");
            reportContent.append("报告日期: " + report.getReportDate() + "\n");
            reportContent.append("报告作者: " + report.getAuthorId() + "\n\n");
            
            reportContent.append("=== 检测结果 ===\n");
            for (TestResult result : testResults) {
                reportContent.append("检测项目ID: " + result.getTestItemId() + "\n");
                reportContent.append("检测值: " + result.getTestValue() + " " + (result.getUnit() != null ? result.getUnit() : "") + "\n");
                reportContent.append("状态: " + result.getStatus() + "\n");
                reportContent.append("审核状态: " + result.getAuditStatus() + "\n");
                if (result.getReasonForAbnormality() != null) {
                    reportContent.append("异常原因: " + result.getReasonForAbnormality() + "\n");
                }
                reportContent.append("------------------------\n");
            }
            
            out.write(reportContent.toString().getBytes("UTF-8"));
        }
        
        return fullPath;
    }
    
    /**
     * 生成报告ID
     */
    private String generateReportId() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        return "RPT-" + timestamp + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
    }
    
    /**
     * 发送报告生成通知
     */
    private void sendReportReadyNotification(Report report, String userId) {
        try {
            Notification notification = new Notification();
            notification.setUserId(userId);
            // 这里应该从用户服务获取用户邮箱，但为了简化示例，使用固定邮箱
            notification.setUserEmail("user@lims.com");
            notification.setNotificationType(Notification.NotificationType.REPORT_READY);
            notification.setTitle("报告生成完成 - " + report.getSampleName());
            notification.setContent(String.format(
                    "您请求的报告已生成完成：\n\n报告ID: %s\n样品名称: %s\n生成时间: %s\n\n请登录系统查看完整报告。",
                    report.getReportId(),
                    report.getSampleName(),
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))
            ));
            notification.setRelatedId(report.getReportId().hashCode()); // 使用字符串哈希作为关联ID
            notification.setRelatedType("Report");
            
            // 保存通知并发送邮件
            notificationService.saveAndSendNotification(notification);
            logger.info("报告生成通知已发送: reportId=" + report.getReportId() + ", userId=" + userId);
        } catch (Exception e) {
            logger.warning("发送报告通知失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据ID获取报告
     */
    public Optional<Report> getReportById(String reportId) {
        return reportRepository.findById(reportId);
    }
    
    /**
     * 根据样品ID获取报告列表
     */
    public List<Report> getReportsBySampleId(String sampleId) {
        return reportRepository.findBySampleId(sampleId);
    }
    
    /**
     * 获取最新的报告
     */
    public List<Report> getLatestReports(int limit) {
        return reportRepository.findLatestReports(limit);
    }
    
    /**
     * 审核报告
     */
    @Transactional
    public Report reviewReport(String reportId, String reviewerId, boolean approved, String remarks) {
        Report report = findById(reportId);
        if (report == null) {
            throw new RuntimeException("报告不存在: " + reportId);
        }
        
        report.setStatus(approved ? Report.ReportStatus.APPROVED : Report.ReportStatus.REJECTED);
        report.setReviewerId(reviewerId);
        report.setReviewTime(LocalDateTime.now());
        report.setReviewRemarks(remarks);
        report.setUpdatedTime(LocalDateTime.now());
        
        return reportRepository.save(report);
    }
    
    /**
     * 删除报告
     * @return 是否成功
     */
    @Transactional
    public boolean deleteReport(String reportId) {
        Report report = findById(reportId);
        if (report == null) {
            return false;
        }
        
        // 删除报告文件
        if (report.getFilePath() != null) {
            try {
                Files.deleteIfExists(Paths.get(report.getFilePath()));
                logger.info("报告文件已删除: " + report.getFilePath());
            } catch (Exception e) {
                logger.warning("删除报告文件失败: " + e.getMessage());
            }
        }
        
        reportRepository.delete(report);
        logger.info("报告已删除: " + reportId);
        return true;
    }
    
    /**
     * 获取报告统计信息
     * @return 各种状态的报告数量统计
     */
    public Map<String, Long> getReportStats() {
        Map<String, Long> stats = new HashMap<>();
        
        // 统计各种状态的报告数量
        stats.put("total", reportRepository.count());
        stats.put("draft", reportRepository.countByStatus(Report.ReportStatus.DRAFT));
        stats.put("pending", reportRepository.countByStatus(Report.ReportStatus.PENDING));
        stats.put("approved", reportRepository.countByStatus(Report.ReportStatus.APPROVED));
        stats.put("rejected", reportRepository.countByStatus(Report.ReportStatus.REJECTED));
        
        return stats;
    }
    
    /**
     * 重新生成报告
     * @param reportId 原报告ID
     * @param userId 用户ID
     * @return 新生成的报告
     */
    public Report regenerateReport(String reportId, String userId) {
        Report originalReport = findById(reportId);
        if (originalReport == null) {
            throw new IllegalArgumentException("原报告不存在: " + reportId);
        }
        
        // 使用原报告的样品ID重新生成报告
        return generateReport(originalReport.getSampleId(), userId);
    }
    
    /**
     * 根据ID查找报告
     */
    private Report findById(String reportId) {
        return reportRepository.findById(reportId).orElse(null);
    }
    
    /**
     * 获取报告文件的完整路径
     * @param report 报告对象
     * @return 完整的文件路径
     */
    public String getReportFilePath(Report report) {
        if (report == null || report.getFilePath() == null) {
            return null;
        }
        
        // 检查是否为绝对路径
        if (new File(report.getFilePath()).isAbsolute()) {
            return report.getFilePath();
        }
        
        // 相对路径则拼接存储目录
        return reportStoragePath + File.separator + report.getFilePath();
    }
}