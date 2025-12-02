package com.lims.repository;

import com.lims.model.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 测试结果数据访问接口
 */
@Repository
public interface TestResultRepository extends JpaRepository<TestResult, Long> {
    
    /**
     * 根据样品ID查询测试结果
     */
    List<TestResult> findBySampleId(String sampleId);
    
    /**
     * 根据审核状态查询测试结果
     */
    List<TestResult> findByAuditStatus(TestResult.AuditStatus auditStatus);
    
    /**
     * 根据结果状态和审核状态查询测试结果
     */
    List<TestResult> findByStatusAndAuditStatus(TestResult.ResultStatus status, TestResult.AuditStatus auditStatus);
    
    /**
     * 查询需要审核的异常结果
     */
    @Query("SELECT tr FROM TestResult tr WHERE tr.status = 'ABNORMAL' AND tr.auditStatus = 'NEED_REVIEW'")
    List<TestResult> findAbnormalResultsNeedReview();
    
    /**
     * 根据测试项目ID查询最新的测试结果
     */
    List<TestResult> findTop10ByTestItemIdOrderByTestTimeDesc(String testItemId);
}