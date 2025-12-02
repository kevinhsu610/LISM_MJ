package com.lims.repository;

import com.lims.model.TestStandard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * 测试标准数据访问接口
 */
@Repository
public interface TestStandardRepository extends JpaRepository<TestStandard, Long> {
    
    /**
     * 根据测试项目ID获取测试标准
     */
    Optional<TestStandard> findByTestItemId(String testItemId);
    
    /**
     * 根据测试项目ID和激活状态获取测试标准
     */
    Optional<TestStandard> findByTestItemIdAndIsActiveTrue(String testItemId);
    
    /**
     * 检查指定测试项目ID是否存在
     */
    boolean existsByTestItemId(String testItemId);
}