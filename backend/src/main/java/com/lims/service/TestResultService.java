package com.lims.service;

import com.lims.model.TestResult;
import com.lims.model.TestStandard;
import com.lims.repository.TestResultRepository;
import com.lims.repository.TestStandardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * 测试结果服务类
 * 包含检测数据的自动审核逻辑
 */
@Service
public class TestResultService {
    
    private static final Logger logger = Logger.getLogger(TestResultService.class.getName());
    
    @Autowired
    private TestResultRepository testResultRepository;
    
    @Autowired
    private TestStandardRepository testStandardRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    /**
     * 保存测试结果并进行自动审核
     */
    @Transactional
    public TestResult saveAndAutoAuditTestResult(TestResult testResult) {
        logger.info("开始处理测试结果保存和自动审核流程: 样品ID=" + testResult.getSampleId() + ", 检测项目ID=" + testResult.getTestItemId());
        
        // 参数验证
        if (testResult.getSampleId() == null || testResult.getSampleId().isEmpty()) {
            logger.severe("测试结果保存失败: 样品ID为空");
            throw new IllegalArgumentException("样品ID不能为空");
        }
        
        if (testResult.getTestItemId() == null || testResult.getTestItemId().isEmpty()) {
            logger.severe("测试结果保存失败: 检测项目ID为空");
            throw new IllegalArgumentException("检测项目ID不能为空");
        }
        
        if (testResult.getTestValue() == null) {
            logger.severe("测试结果保存失败: 检测值为空");
            throw new IllegalArgumentException("检测值不能为空");
        }
        
        try {
            // 执行自动审核
            autoAuditTestResult(testResult);
            
            // 设置时间戳
            testResult.setTestTime(LocalDateTime.now());
            testResult.setUpdatedTime(LocalDateTime.now());
            
            // 保存结果
            TestResult savedResult = testResultRepository.save(testResult);
            logger.info("测试结果保存成功，ID: " + savedResult.getId() + ", 状态: " + savedResult.getStatus() + ", 审核状态: " + savedResult.getAuditStatus());
            
            // 如果是异常结果，发送通知
            if (TestResult.ResultStatus.ABNORMAL.equals(testResult.getStatus())) {
                logger.info("检测到异常结果，准备发送通知: ID=" + savedResult.getId());
                notificationService.sendAbnormalResultNotification(savedResult);
                logger.info("异常结果通知已触发");
            } else {
                logger.info("测试结果正常，无需发送异常通知");
            }
            
            return savedResult;
        } catch (Exception e) {
            logger.severe("测试结果保存和审核过程中发生错误: " + e.getMessage());
            logger.severe("错误详情: " + e.getClass().getName());
            e.printStackTrace();
            throw e; // 重新抛出异常以确保事务回滚
        }
    }
    
    /**
     * 自动审核测试结果
     */
    private void autoAuditTestResult(TestResult testResult) {
        logger.info("开始自动审核测试结果: 样品ID=" + testResult.getSampleId() + ", 检测项目ID=" + testResult.getTestItemId());
        
        // 获取对应的测试标准
        Optional<TestStandard> standardOpt = testStandardRepository.findByTestItemIdAndIsActiveTrue(
                testResult.getTestItemId());
        
        if (standardOpt.isPresent()) {
            TestStandard standard = standardOpt.get();
            Double testValue = testResult.getTestValue();
            
            logger.info("找到对应测试标准: ID=" + standard.getId() + ", 检测值=" + testValue + ", 标准单位=" + standard.getUnit());
            
            // 根据标准判断结果是否正常
            boolean isNormal = judgeIfNormal(testValue, standard);
            
            // 设置结果状态
            testResult.setStatus(isNormal ? TestResult.ResultStatus.NORMAL : TestResult.ResultStatus.ABNORMAL);
            
            // 设置审核状态
            if (isNormal) {
                // 正常结果自动通过审核
                testResult.setAuditStatus(TestResult.AuditStatus.AUTO_APPROVED);
                testResult.setAuditTime(LocalDateTime.now());
                testResult.setAuditedBy("SYSTEM");
                logger.info("测试结果自动审核通过: 样品ID=" + testResult.getSampleId() + ", 检测项目ID=" + testResult.getTestItemId());
            } else {
                // 异常结果需要人工审核
                testResult.setAuditStatus(TestResult.AuditStatus.NEED_REVIEW);
                String reason = generateAbnormalityReason(testValue, standard);
                testResult.setReasonForAbnormality(reason);
                logger.warning("测试结果异常，需要人工审核: 样品ID=" + testResult.getSampleId() + 
                        ", 检测项目ID=" + testResult.getTestItemId() + ", 原因: " + reason);
            }
        } else {
            // 没有找到对应标准，默认为需要审核
            testResult.setStatus(TestResult.ResultStatus.PENDING);
            testResult.setAuditStatus(TestResult.AuditStatus.NEED_REVIEW);
            testResult.setReasonForAbnormality("未找到对应的测试标准，需要人工审核");
            logger.warning("未找到测试项目的标准: " + testResult.getTestItemId());
        }
        
        logger.info("自动审核完成，结果状态: " + testResult.getStatus() + ", 审核状态: " + testResult.getAuditStatus());
    }
    
    /**
     * 判断测试值是否在标准范围内
     */
    private boolean judgeIfNormal(Double testValue, TestStandard standard) {
        if (standard.getExactValue() != null) {
            // 有精确值要求的情况
            if (standard.getTolerance() != null) {
                // 考虑公差
                double lowerBound = standard.getExactValue() - standard.getTolerance();
                double upperBound = standard.getExactValue() + standard.getTolerance();
                return testValue >= lowerBound && testValue <= upperBound;
            } else {
                // 没有公差，必须完全相等
                return Math.abs(testValue - standard.getExactValue()) < 1e-9;
            }
        } else {
            // 有范围要求的情况
            if (standard.getMinValue() != null && testValue < standard.getMinValue()) {
                return false;
            }
            if (standard.getMaxValue() != null && testValue > standard.getMaxValue()) {
                return false;
            }
            return true;
        }
    }
    
    /**
     * 生成异常原因说明
     */
    private String generateAbnormalityReason(Double testValue, TestStandard standard) {
        if (standard.getExactValue() != null) {
            if (standard.getTolerance() != null) {
                return String.format("测试值 %.4f 超出了标准值 %.4f 的公差范围 (±%.4f)",
                        testValue, standard.getExactValue(), standard.getTolerance());
            } else {
                return String.format("测试值 %.4f 不等于标准值 %.4f",
                        testValue, standard.getExactValue());
            }
        } else {
            StringBuilder reason = new StringBuilder("测试值超出标准范围");
            if (standard.getMinValue() != null && testValue < standard.getMinValue()) {
                reason.append(String.format(": %.4f < 最小值 %.4f", testValue, standard.getMinValue()));
            }
            if (standard.getMaxValue() != null && testValue > standard.getMaxValue()) {
                reason.append(String.format(": %.4f > 最大值 %.4f", testValue, standard.getMaxValue()));
            }
            return reason.toString();
        }
    }
    
    /**
     * 获取需要人工审核的结果
     */
    public List<TestResult> getResultsNeedReview() {
        return testResultRepository.findByAuditStatus(TestResult.AuditStatus.NEED_REVIEW);
    }
    
    /**
     * 人工审核测试结果
     */
    @Transactional
    public TestResult reviewTestResult(Long id, String reviewer, TestResult.AuditStatus auditStatus, String comments) {
        Optional<TestResult> resultOpt = testResultRepository.findById(id);
        if (resultOpt.isPresent()) {
            TestResult result = resultOpt.get();
            result.setAuditStatus(auditStatus);
            result.setAuditedBy(reviewer);
            result.setAuditTime(LocalDateTime.now());
            if (comments != null && !comments.isEmpty()) {
                result.setReasonForAbnormality(comments);
            }
            return testResultRepository.save(result);
        }
        throw new RuntimeException("测试结果不存在: " + id);
    }
    
    /**
     * 获取测试结果详情
     */
    public Optional<TestResult> getTestResultById(Long id) {
        return testResultRepository.findById(id);
    }
    
    /**
     * 更新测试结果
     * 重新进行自动审核
     */
    @Transactional
    public TestResult updateTestResult(Long id, TestResult updatedTestResult) {
        logger.info("开始更新测试结果: ID=" + id);
        
        Optional<TestResult> existingResultOpt = testResultRepository.findById(id);
        if (existingResultOpt.isEmpty()) {
            logger.warning("测试结果不存在: ID=" + id);
            return null;
        }
        
        TestResult existingResult = existingResultOpt.get();
        
        // 更新基本信息
        existingResult.setSampleId(updatedTestResult.getSampleId());
        existingResult.setTestItemId(updatedTestResult.getTestItemId());
        existingResult.setTestValue(updatedTestResult.getTestValue());
        existingResult.setUnit(updatedTestResult.getUnit());
        existingResult.setInstrument(updatedTestResult.getInstrument());
        existingResult.setRemarks(updatedTestResult.getRemarks());
        existingResult.setTestTime(updatedTestResult.getTestTime());
        existingResult.setTester(updatedTestResult.getTester());
        existingResult.setUpdatedTime(LocalDateTime.now());
        
        // 重新进行自动审核
        autoAuditTestResult(existingResult);
        
        // 保存更新后的结果
        TestResult savedResult = testResultRepository.save(existingResult);
        logger.info("测试结果更新成功: ID=" + savedResult.getId() + ", 状态: " + savedResult.getStatus() + ", 审核状态: " + savedResult.getAuditStatus());
        
        // 如果是异常结果，发送通知
        if (TestResult.ResultStatus.ABNORMAL.equals(savedResult.getStatus())) {
            logger.info("检测到更新后的异常结果，准备发送通知: ID=" + savedResult.getId());
            notificationService.sendAbnormalResultNotification(savedResult);
            logger.info("异常结果通知已触发");
        }
        
        return savedResult;
    }
}