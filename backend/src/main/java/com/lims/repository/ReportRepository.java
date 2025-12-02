package com.lims.repository;

import com.lims.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 报告数据访问接口
 */
@Repository
public interface ReportRepository extends JpaRepository<Report, String> {
    
    /**
     * 根据样品ID查询报告
     */
    List<Report> findBySampleId(String sampleId);
    
    /**
     * 根据报告状态查询报告
     */
    List<Report> findByStatus(Report.ReportStatus status);
    
    /**
     * 根据报告作者查询报告
     */
    List<Report> findByAuthorId(String authorId);
    
    /**
     * 根据报告审核人查询报告
     */
    List<Report> findByReviewerId(String reviewerId);
    
    /**
     * 查询最新的报告
     */
    @Query("SELECT r FROM Report r ORDER BY r.createdTime DESC LIMIT ?1")
    List<Report> findLatestReports(int limit);
    
    /**
     * 根据样品ID查询最新的一份报告
     */
    @Query("SELECT r FROM Report r WHERE r.sampleId = ?1 ORDER BY r.createdTime DESC LIMIT 1")
    Optional<Report> findLatestReportBySampleId(String sampleId);
    
    /**
     * 根据状态统计报告数量
     */
    long countByStatus(Report.ReportStatus status);
}