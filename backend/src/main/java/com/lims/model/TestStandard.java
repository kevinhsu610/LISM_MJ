package com.lims.model;

import lombok.Data;

import javax.persistence.*;

/**
 * 测试标准模型类
 * 用于存储各检测项目的标准值范围，供自动审核功能使用
 */
@Data
@Entity
@Table(name = "test_standards")
public class TestStandard {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "test_item_id", nullable = false, unique = true)
    private String testItemId;
    
    @Column(name = "min_value")
    private Double minValue;
    
    @Column(name = "max_value")
    private Double maxValue;
    
    @Column(name = "exact_value")
    private Double exactValue;
    
    @Column(name = "unit", nullable = false)
    private String unit;
    
    @Column(name = "tolerance")
    private Double tolerance; // 公差值
    
    @Column(name = "standard_name", nullable = false)
    private String standardName; // 标准名称
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
}