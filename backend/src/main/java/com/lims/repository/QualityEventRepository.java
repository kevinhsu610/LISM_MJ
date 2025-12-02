package com.lims.repository;

import com.lims.model.QualityEvent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * 质量事件数据访问层接口
 */
@Mapper
public interface QualityEventRepository {
    
    /**
     * 创建质量事件
     * @param qualityEvent 质量事件对象
     * @return 受影响的行数
     */
    int createQualityEvent(QualityEvent qualityEvent);
    
    /**
     * 根据ID获取质量事件
     * @param eventId 质量事件ID
     * @return 质量事件对象
     */
    QualityEvent findById(String eventId);
    
    /**
     * 根据条件查询质量事件列表
     * @param params 查询参数
     * @return 质量事件列表
     */
    List<QualityEvent> findByConditions(Map<String, Object> params);
    
    /**
     * 更新质量事件
     * @param qualityEvent 质量事件对象
     * @return 受影响的行数
     */
    int updateQualityEvent(QualityEvent qualityEvent);
    
    /**
     * 更新质量事件状态
     * @param eventId 质量事件ID
     * @param status 新状态
     * @return 受影响的行数
     */
    int updateStatus(@Param("eventId") String eventId, @Param("status") String status);
    
    /**
     * 分配质量事件负责人
     * @param eventId 质量事件ID
     * @param handlerId 负责人ID
     * @return 受影响的行数
     */
    int assignHandler(@Param("eventId") String eventId, @Param("handlerId") String handlerId);
    
    /**
     * 根据样品ID查询相关质量事件
     * @param sampleId 样品ID
     * @return 质量事件列表
     */
    List<QualityEvent> findBySampleId(String sampleId);
    
    /**
     * 根据检测结果ID查询相关质量事件
     * @param resultId 检测结果ID
     * @return 质量事件列表
     */
    List<QualityEvent> findByResultId(Long resultId);
    
    /**
     * 根据状态统计质量事件数量
     * @param status 事件状态
     * @return 事件数量
     */
    int countByStatus(String status);
    
    /**
     * 根据类型统计质量事件数量
     * @param eventType 事件类型
     * @return 事件数量
     */
    int countByEventType(String eventType);
    
    /**
     * 获取最近的质量事件
     * @param limit 查询数量
     * @return 质量事件列表
     */
    List<QualityEvent> findRecentEvents(int limit);
}