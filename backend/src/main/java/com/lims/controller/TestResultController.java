package com.lims.controller;

import com.lims.model.TestResult;
import com.lims.service.TestResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 测试结果控制器
 * 提供测试结果相关的RESTful API
 */
@RestController
@RequestMapping("/api/test-results")
public class TestResultController {
    
    @Autowired
    private TestResultService testResultService;
    
    /**
     * 保存测试结果并自动审核
     */
    @PostMapping
    public ResponseEntity<TestResult> saveTestResult(@RequestBody TestResult testResult) {
        try {
            TestResult savedResult = testResultService.saveAndAutoAuditTestResult(testResult);
            return new ResponseEntity<>(savedResult, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * 获取测试结果详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<TestResult> getTestResultById(@PathVariable Long id) {
        Optional<TestResult> testResult = testResultService.getTestResultById(id);
        return testResult.map(result -> new ResponseEntity<>(result, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
    
    /**
     * 获取需要人工审核的测试结果列表
     */
    @GetMapping("/review-needed")
    public ResponseEntity<List<TestResult>> getResultsNeedReview() {
        try {
            List<TestResult> results = testResultService.getResultsNeedReview();
            return new ResponseEntity<>(results, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * 人工审核测试结果
     */
    @PutMapping("/{id}/review")
    public ResponseEntity<TestResult> reviewTestResult(
            @PathVariable Long id,
            @RequestBody Map<String, Object> reviewData) {
        try {
            String reviewer = (String) reviewData.get("reviewer");
            String auditStatusStr = (String) reviewData.get("auditStatus");
            String comments = (String) reviewData.get("comments");
            
            TestResult.AuditStatus auditStatus = TestResult.AuditStatus.valueOf(auditStatusStr.toUpperCase());
            
            TestResult reviewedResult = testResultService.reviewTestResult(id, reviewer, auditStatus, comments);
            return new ResponseEntity<>(reviewedResult, HttpStatus.OK);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * 批量保存测试结果并自动审核
     */
    @PostMapping("/batch")
    public ResponseEntity<List<TestResult>> batchSaveTestResults(@RequestBody List<TestResult> testResults) {
        try {
            List<TestResult> savedResults = testResults.stream()
                    .map(testResultService::saveAndAutoAuditTestResult)
                    .toList();
            return new ResponseEntity<>(savedResults, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * 更新测试结果
     */
    @PutMapping("/{id}")
    public ResponseEntity<TestResult> updateTestResult(
            @PathVariable Long id,
            @RequestBody TestResult testResult) {
        try {
            TestResult updatedResult = testResultService.updateTestResult(id, testResult);
            return updatedResult != null 
                ? new ResponseEntity<>(updatedResult, HttpStatus.OK)
                : new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}