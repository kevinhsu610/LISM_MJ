-- 质量事件表 (quality_events)
-- 存储系统中的质量事件信息
CREATE TABLE IF NOT EXISTS quality_events (
    event_id VARCHAR(20) PRIMARY KEY COMMENT '质量事件ID',
    sample_id VARCHAR(20) COMMENT '关联的样品ID',
    result_id BIGINT COMMENT '关联的检测结果ID',
    title VARCHAR(200) NOT NULL COMMENT '事件标题',
    description TEXT COMMENT '事件描述',
    event_type VARCHAR(50) NOT NULL COMMENT '事件类型：abnormal_result/sample_issue/instrument_issue/process_issue/other',
    severity VARCHAR(20) NOT NULL COMMENT '严重程度：low/medium/high/urgent',
    status VARCHAR(30) DEFAULT 'pending' COMMENT '状态：pending/in_progress/resolved/closed',
    reporter_id VARCHAR(20) NOT NULL COMMENT '发现人ID',
    handler_id VARCHAR(20) COMMENT '负责人ID',
    expected_complete_time DATETIME COMMENT '预计完成时间',
    actual_complete_time DATETIME COMMENT '实际完成时间',
    solution TEXT COMMENT '处理方案',
    preventive_action TEXT COMMENT '预防措施',
    remarks TEXT COMMENT '备注',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (sample_id) REFERENCES samples(sample_id),
    FOREIGN KEY (result_id) REFERENCES test_results(id),
    FOREIGN KEY (reporter_id) REFERENCES users(user_id),
    FOREIGN KEY (handler_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质量事件表';

-- 为常用查询字段创建索引
CREATE INDEX idx_quality_events_status ON quality_events(status);
CREATE INDEX idx_quality_events_event_type ON quality_events(event_type);
CREATE INDEX idx_quality_events_severity ON quality_events(severity);
CREATE INDEX idx_quality_events_reporter_id ON quality_events(reporter_id);
CREATE INDEX idx_quality_events_handler_id ON quality_events(handler_id);
CREATE INDEX idx_quality_events_sample_id ON quality_events(sample_id);
CREATE INDEX idx_quality_events_result_id ON quality_events(result_id);
CREATE INDEX idx_quality_events_created_time ON quality_events(created_time);