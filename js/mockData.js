// 实验室信息管理系统 (LIMS) - 模拟数据

// 模拟数据存储
const mockData = {
    // 样品数据
    samples: [
        {
            id: 'SAM-2023-0128',
            name: '汽车线束PCBA板',
            type: 'PCBA',
            receivedDate: '2023-11-06',
            status: 'processing',
            statusText: '处理中',
            responsible: '张工程师',
            progress: 45,
            description: '用于汽车电子系统的控制板，需要进行电气性能和环境适应性测试',
            testItems: ['导通测试', '绝缘电阻', '温度循环'],
            results: {}
        },
        {
            id: 'SAM-2023-0127',
            name: '高压线束组件',
            type: '线材',
            receivedDate: '2023-11-05',
            status: 'testing',
            statusText: '检测中',
            responsible: '李技术员',
            progress: 75,
            description: '电动汽车用高压线束，需要进行耐压测试和绝缘性能测试',
            testItems: ['导通测试', '绝缘电阻', '插拔力'],
            results: {}
        },
        {
            id: 'SAM-2023-0126',
            name: '低压注塑连接器',
            type: '低压注塑',
            receivedDate: '2023-11-04',
            status: 'completed',
            statusText: '已完成',
            responsible: '王技术员',
            progress: 100,
            description: '防水型低压注塑连接器，需要进行防水测试和机械性能测试',
            testItems: ['插拔力', '温度循环', '振动测试'],
            results: {
                '插拔力': { passed: true, value: '15N', standard: '10-20N' },
                '温度循环': { passed: true, value: '-40°C to 125°C', standard: '-40°C to 125°C' },
                '振动测试': { passed: true, value: '10-2000Hz', standard: '10-2000Hz' }
            }
        },
        {
            id: 'SAM-2023-0125',
            name: '新能源电池管理系统PCBA',
            type: 'PCBA',
            receivedDate: '2023-11-03',
            status: 'abnormal',
            statusText: '异常',
            responsible: '赵工程师',
            progress: 60,
            description: '新能源汽车电池管理系统控制板，出现异常情况需要进一步分析',
            testItems: ['导通测试', '绝缘电阻', '材料分析'],
            results: {
                '导通测试': { passed: true },
                '绝缘电阻': { passed: false, reason: '部分区域绝缘电阻低于标准值' }
            }
        },
        {
            id: 'SAM-2023-0124',
            name: '防水连接器样品',
            type: '低压注塑',
            receivedDate: '2023-11-02',
            status: 'received',
            statusText: '已接收',
            responsible: '刘技术员',
            progress: 10,
            description: 'IP67级防水连接器样品，需要进行防水性能测试',
            testItems: ['防水测试', '插拔力', '振动测试'],
            results: {}
        }
    ],
    
    // 检测项目数据
    testItems: [
        { id: 'TI-001', name: '导通测试', category: '电气性能', description: '测试电路的导通状态' },
        { id: 'TI-002', name: '绝缘电阻', category: '电气性能', description: '测试绝缘材料的电阻值' },
        { id: 'TI-003', name: '插拔力', category: '机械性能', description: '测试连接器的插拔力' },
        { id: 'TI-004', name: '温度循环', category: '环境测试', description: '测试样品在不同温度下的性能' },
        { id: 'TI-005', name: '振动测试', category: '环境测试', description: '测试样品在振动环境下的性能' },
        { id: 'TI-006', name: '材料分析', category: '材料测试', description: '分析样品材料的成分和性能' },
        { id: 'TI-007', name: '防水测试', category: '环境测试', description: '测试样品的防水性能' },
        { id: 'TI-008', name: '盐雾测试', category: '环境测试', description: '测试样品的耐腐蚀性能' }
    ],
    
    // 用户数据
    users: [
        { id: 'U-001', username: 'admin', name: '系统管理员', role: 'admin', email: 'admin@lims.com' },
        { id: 'U-002', username: 'zhang', name: '张工程师', role: 'engineer', email: 'zhang@lims.com' },
        { id: 'U-003', username: 'li', name: '李技术员', role: 'technician', email: 'li@lims.com' },
        { id: 'U-004', username: 'wang', name: '王技术员', role: 'technician', email: 'wang@lims.com' },
        { id: 'U-005', username: 'zhao', name: '赵工程师', role: 'engineer', email: 'zhao@lims.com' }
    ],
    
    // 仪器设备数据
    instruments: [
        { id: 'INS-001', name: '数字万用表', type: '电气测试', status: 'normal', lastCalibration: '2023-10-15' },
        { id: 'INS-002', name: '绝缘电阻测试仪', type: '电气测试', status: 'normal', lastCalibration: '2023-10-20' },
        { id: 'INS-003', name: '插拔力测试仪', type: '机械测试', status: 'maintenance', lastCalibration: '2023-09-10' },
        { id: 'INS-004', name: '恒温恒湿箱', type: '环境测试', status: 'normal', lastCalibration: '2023-10-05' },
        { id: 'INS-005', name: '振动试验台', type: '环境测试', status: 'warning', lastCalibration: '2023-08-20' },
        { id: 'INS-006', name: '盐雾试验箱', type: '环境测试', status: 'normal', lastCalibration: '2023-10-10' }
    ],
    
    // 最近活动数据
    activities: [
        { id: 'ACT-001', user: '张工程师', action: '提交了新样品 #SAM-2023-0128', time: '10分钟前', type: 'sample' },
        { id: 'ACT-002', user: '李主管', action: '审核通过了报告 #REP-2023-0356', time: '30分钟前', type: 'report' },
        { id: 'ACT-003', user: '王技术员', action: '标记样品 #SAM-2023-0125 为异常', time: '1小时前', type: 'sample' },
        { id: 'ACT-004', user: '系统', action: '提醒：仪器 #INS-005 需要校准', time: '2小时前', type: 'system' },
        { id: 'ACT-005', user: '赵工程师', action: '完成了样品 #SAM-2023-0126 的检测', time: '3小时前', type: 'test' }
    ],
    
    // 待办任务数据
    tasks: [
        { id: 'TASK-001', title: '样品 #SAM-2023-0126 检测', deadline: '今天 18:00', priority: 'high', status: 'pending' },
        { id: 'TASK-002', title: '报告 #REP-2023-0355 审核', deadline: '明天 12:00', priority: 'medium', status: 'pending' },
        { id: 'TASK-003', title: '仪器 #INS-003 维护', deadline: '后天 10:00', priority: 'low', status: 'pending' },
        { id: 'TASK-004', title: '实验室安全检查', deadline: '周五 14:00', priority: 'low', status: 'pending' },
        { id: 'TASK-005', title: '新员工培训', deadline: '下周一 09:00', priority: 'medium', status: 'pending' }
    ],
    
    // 报告数据
    reports: [
        { id: 'REP-2023-0356', sampleId: 'SAM-2023-0123', sampleName: 'PCB样品', testDate: '2023-11-01', status: 'approved', author: '张工程师', reviewer: '李主管' },
        { id: 'REP-2023-0355', sampleId: 'SAM-2023-0122', sampleName: '连接器样品', testDate: '2023-10-30', status: 'pending', author: '李技术员', reviewer: null },
        { id: 'REP-2023-0354', sampleId: 'SAM-2023-0121', sampleName: '线束样品', testDate: '2023-10-28', status: 'rejected', author: '王技术员', reviewer: '赵工程师' },
        { id: 'REP-2023-0353', sampleId: 'SAM-2023-0120', sampleName: '注塑样品', testDate: '2023-10-25', status: 'approved', author: '刘技术员', reviewer: '张工程师' }
    ],
    
    // 检测结果数据
    testResults: [
        {
            id: 'RES-2023-1001',
            sampleId: 'SAM-2023-0128',
            testItem: '导通电阻',
            resultValue: 0.005,
            unit: 'Ω',
            status: 'normal',
            auditStatus: 'auto_approved',
            testDate: '2023-11-06',
            tester: '张工程师',
            remarks: '导通性能良好'
        },
        {
            id: 'RES-2023-1002',
            sampleId: 'SAM-2023-0128',
            testItem: '绝缘电阻',
            resultValue: 500,
            unit: 'MΩ',
            status: 'normal',
            auditStatus: 'auto_approved',
            testDate: '2023-11-06',
            tester: '张工程师',
            remarks: '绝缘性能符合要求'
        },
        {
            id: 'RES-2023-1003',
            sampleId: 'SAM-2023-0127',
            testItem: '导通电阻',
            resultValue: 0.003,
            unit: 'Ω',
            status: 'normal',
            auditStatus: 'auto_approved',
            testDate: '2023-11-05',
            tester: '李技术员',
            remarks: '导通性能正常'
        },
        {
            id: 'RES-2023-1004',
            sampleId: 'SAM-2023-0127',
            testItem: '绝缘电阻',
            resultValue: 0.8,
            unit: 'MΩ',
            status: 'abnormal',
            auditStatus: 'need_review',
            testDate: '2023-11-05',
            tester: '李技术员',
            remarks: '绝缘电阻偏低，需要进一步分析'
        },
        {
            id: 'RES-2023-1005',
            sampleId: 'SAM-2023-0126',
            testItem: '插拔力',
            resultValue: 15,
            unit: 'N',
            status: 'normal',
            auditStatus: 'reviewed',
            testDate: '2023-11-04',
            tester: '王技术员',
            remarks: '插拔力在标准范围内'
        },
        {
            id: 'RES-2023-1006',
            sampleId: 'SAM-2023-0126',
            testItem: '温度循环',
            resultValue: 125,
            unit: '°C',
            status: 'normal',
            auditStatus: 'reviewed',
            testDate: '2023-11-04',
            tester: '王技术员',
            remarks: '温度循环测试通过'
        },
        {
            id: 'RES-2023-1007',
            sampleId: 'SAM-2023-0125',
            testItem: '导通测试',
            resultValue: 0.002,
            unit: 'Ω',
            status: 'normal',
            auditStatus: 'auto_approved',
            testDate: '2023-11-03',
            tester: '赵工程师',
            remarks: '导通性能良好'
        },
        {
            id: 'RES-2023-1008',
            sampleId: 'SAM-2023-0125',
            testItem: '绝缘电阻',
            resultValue: 0.5,
            unit: 'MΩ',
            status: 'abnormal',
            auditStatus: 'need_review',
            testDate: '2023-11-03',
            tester: '赵工程师',
            remarks: '绝缘电阻严重偏低，样品异常'
        },
        {
            id: 'RES-2023-1009',
            sampleId: 'SAM-2023-0124',
            testItem: '插拔力',
            resultValue: 18,
            unit: 'N',
            status: 'normal',
            auditStatus: 'pending',
            testDate: '2023-11-02',
            tester: '刘技术员',
            remarks: '待审核'
        },
        {
            id: 'RES-2023-1010',
            sampleId: 'SAM-2023-0124',
            testItem: '防水测试',
            resultValue: 30,
            unit: 'min',
            status: 'normal',
            auditStatus: 'pending',
            testDate: '2023-11-02',
            tester: '刘技术员',
            remarks: '防水测试通过'
        }
    ],
    
    // 质量事件数据
    qualityEvents: [
        {
            id: 'QE-2023-1001',
            eventNumber: 'QE-2023-1001',
            type: 'abnormal_result',
            typeText: '异常结果',
            severity: 'high',
            severityText: '高',
            status: 'investigating',
            statusText: '调查中',
            sampleId: 'SAM-2023-0125',
            sampleName: '连接器样品',
            testItem: '绝缘电阻',
            description: '绝缘电阻测试结果异常偏低，仅为0.5MΩ，远低于标准要求',
            reportedBy: '赵工程师',
            reportedDate: '2023-11-03',
            responsiblePerson: '李主管',
            dueDate: '2023-11-10',
            investigation: '初步调查可能是样品本身质量问题或测试环境影响',
            correctiveAction: '需要重新测试并检查测试环境',
            preventiveAction: '加强样品接收检验和测试环境监控',
            createdAt: '2023-11-03T10:30:00Z',
            updatedAt: '2023-11-03T14:20:00Z',
            createdTime: '2023-11-03T10:30:00Z',
            updatedTime: '2023-11-03T14:20:00Z',
            resolvedTime: null,
            reporterId: 'USER-001',
            reporterName: '赵工程师',
            resolvedBy: null,
            resolutionTime: null,
            department: '测试部',
            cost: 0,
            impact: 'medium'
        },
    ],
    
    // 质量事件工作流模板
    qualityEventWorkflows: [
        {
            id: 'QEW-001',
            name: '标准质量事件处理流程',
            description: '适用于一般质量事件的标准处理流程',
            steps: [
                {
                    id: 'step-1',
                    name: '事件报告',
                    type: 'report',
                    required: true,
                    assignee: 'reporter',
                    status: 'pending',
                    dueHours: 2
                },
                {
                    id: 'step-2',
                    name: '初步评估',
                    type: 'assessment',
                    required: true,
                    assignee: 'quality_manager',
                    status: 'pending',
                    dueHours: 4
                },
                {
                    id: 'step-3',
                    name: '调查分析',
                    type: 'investigation',
                    required: true,
                    assignee: 'investigator',
                    status: 'pending',
                    dueHours: 24
                },
                {
                    id: 'step-4',
                    name: '纠正措施',
                    type: 'corrective_action',
                    required: true,
                    assignee: 'responsible_person',
                    status: 'pending',
                    dueHours: 48
                },
                {
                    id: 'step-5',
                    name: '效果验证',
                    type: 'verification',
                    required: true,
                    assignee: 'verifier',
                    status: 'pending',
                    dueHours: 24
                },
                {
                    id: 'step-6',
                    name: '关闭审核',
                    type: 'closure',
                    required: true,
                    assignee: 'quality_manager',
                    status: 'pending',
                    dueHours: 8
                }
            ],
            severityMapping: {
                'low': ['step-1', 'step-2', 'step-4', 'step-6'],
                'medium': ['step-1', 'step-2', 'step-3', 'step-4', 'step-6'],
                'high': ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6'],
                'critical': ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6']
            },
            isActive: true
        },
        {
            id: 'QEW-002',
            name: '紧急质量事件处理流程',
            description: '适用于紧急和严重质量事件的快速处理流程',
            steps: [
                {
                    id: 'step-1',
                    name: '紧急报告',
                    type: 'emergency_report',
                    required: true,
                    assignee: 'reporter',
                    status: 'pending',
                    dueHours: 1
                },
                {
                    id: 'step-2',
                    name: '紧急评估',
                    type: 'emergency_assessment',
                    required: true,
                    assignee: 'quality_manager',
                    status: 'pending',
                    dueHours: 2
                },
                {
                    id: 'step-3',
                    name: '立即行动',
                    type: 'immediate_action',
                    required: true,
                    assignee: 'emergency_team',
                    status: 'pending',
                    dueHours: 4
                },
                {
                    id: 'step-4',
                    name: '详细调查',
                    type: 'detailed_investigation',
                    required: true,
                    assignee: 'investigation_team',
                    status: 'pending',
                    dueHours: 24
                },
                {
                    id: 'step-5',
                    name: '根因分析',
                    type: 'root_cause_analysis',
                    required: true,
                    assignee: 'analysis_team',
                    status: 'pending',
                    dueHours: 48
                },
                {
                    id: 'step-6',
                    name: '系统改进',
                    type: 'system_improvement',
                    required: true,
                    assignee: 'improvement_team',
                    status: 'pending',
                    dueHours: 72
                }
            ],
            severityMapping: {
                'high': ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6'],
                'critical': ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6']
            },
            isActive: true
        }
    ],
    
    // 工作流模板
    workflowTemplates: [
        {
            templateId: 'WT-001',
            name: '标准检测流程',
            description: '适用于常规检测项目的标准工作流模板',
            category: '检测流程',
            steps: [
                {
                    id: 'step-1',
                    name: '样品接收',
                    description: '接收并登记样品信息',
                    assignee: 'lab_technician',
                    dueHours: 2,
                    required: true
                },
                {
                    id: 'step-2',
                    name: '检测准备',
                    description: '准备检测设备和环境',
                    assignee: 'lab_technician',
                    dueHours: 4,
                    required: true
                },
                {
                    id: 'step-3',
                    name: '执行检测',
                    description: '按照标准执行检测',
                    assignee: 'test_engineer',
                    dueHours: 24,
                    required: true
                },
                {
                    id: 'step-4',
                    name: '结果审核',
                    description: '审核检测结果',
                    assignee: 'senior_engineer',
                    dueHours: 8,
                    required: true
                },
                {
                    id: 'step-5',
                    name: '报告生成',
                    description: '生成检测报告',
                    assignee: 'report_specialist',
                    dueHours: 4,
                    required: true
                }
            ],
            createdAt: '2023-01-15T08:00:00Z',
            createdBy: '系统管理员',
            isActive: true
        },
        {
            templateId: 'WT-002',
            name: '紧急检测流程',
            description: '适用于紧急检测需求的快速工作流模板',
            category: '紧急流程',
            steps: [
                {
                    id: 'step-1',
                    name: '快速接收',
                    description: '快速接收紧急样品',
                    assignee: 'lab_technician',
                    dueHours: 1,
                    required: true
                },
                {
                    id: 'step-2',
                    name: '优先准备',
                    description: '优先准备检测设备',
                    assignee: 'lab_technician',
                    dueHours: 2,
                    required: true
                },
                {
                    id: 'step-3',
                    name: '并行检测',
                    description: '多项目并行检测',
                    assignee: 'test_engineer',
                    dueHours: 12,
                    required: true
                },
                {
                    id: 'step-4',
                    name: '快速审核',
                    description: '快速审核检测结果',
                    assignee: 'senior_engineer',
                    dueHours: 4,
                    required: true
                }
            ],
            createdAt: '2023-02-20T10:30:00Z',
            createdBy: '质量经理',
            isActive: true
        }
    ],
    
    // 审批流程定义
    approvalProcesses: [
        {
            id: 'AP-001',
            name: '质量事件关闭审批',
            type: 'quality_event_closure',
            description: '质量事件关闭前的最终审批流程',
            steps: [
                {
                    id: 'approval-1',
                    name: '责任人确认',
                    type: 'responsible_confirmation',
                    required: true,
                    approver: 'responsible_person',
                    status: 'pending',
                    dueHours: 24
                },
                {
                    id: 'approval-2',
                    name: '质量经理审核',
                    type: 'quality_manager_review',
                    required: true,
                    approver: 'quality_manager',
                    status: 'pending',
                    dueHours: 48
                },
                {
                    id: 'approval-3',
                    name: '部门主管批准',
                    type: 'department_head_approval',
                    required: false,
                    approver: 'department_head',
                    status: 'pending',
                    dueHours: 72,
                    condition: 'severity == "high" || cost > 5000'
                }
            ],
            isActive: true
        },
        {
            id: 'AP-002',
            name: '纠正措施审批',
            type: 'corrective_action_approval',
            description: '纠正措施实施前的审批流程',
            steps: [
                {
                    id: 'approval-1',
                    name: '技术审核',
                    type: 'technical_review',
                    required: true,
                    approver: 'technical_reviewer',
                    status: 'pending',
                    dueHours: 24
                },
                {
                    id: 'approval-2',
                    name: '成本评估',
                    type: 'cost_assessment',
                    required: true,
                    approver: 'cost_controller',
                    status: 'pending',
                    dueHours: 48
                },
                {
                    id: 'approval-3',
                    name: '管理层批准',
                    type: 'management_approval',
                    required: false,
                    approver: 'management',
                    status: 'pending',
                    dueHours: 72,
                    condition: 'cost > 10000'
                }
            ],
            isActive: true
        }
    ],
    
    // 工作流实例
    workflowInstances: [
        {
            id: 'WI-001',
            workflowId: 'QEW-001',
            eventId: 'QE-2023-1001',
            currentStep: 'step-2',
            status: 'in_progress',
            startedAt: '2023-11-03T10:30:00Z',
            currentStepStartedAt: '2023-11-03T12:30:00Z',
            dueAt: '2023-11-03T16:30:00Z',
            completedAt: null,
            steps: [
                {
                    id: 'step-1',
                    name: '事件报告',
                    status: 'completed',
                    completedAt: '2023-11-03T12:30:00Z',
                    completedBy: '赵工程师',
                    comments: '事件已报告，需要进一步调查'
                },
                {
                    id: 'step-2',
                    name: '初步评估',
                    status: 'in_progress',
                    assignedTo: '李主管',
                    assignedAt: '2023-11-03T12:30:00Z',
                    dueAt: '2023-11-03T16:30:00Z',
                    comments: null
                }
            ]
        },
        {
            id: 'WI-002',
            workflowId: 'QEW-002',
            eventId: 'QE-2023-1003',
            currentStep: 'step-6',
            status: 'completed',
            startedAt: '2023-11-02T08:00:00Z',
            currentStepStartedAt: '2023-11-03T10:00:00Z',
            dueAt: '2023-11-05T08:00:00Z',
            completedAt: '2023-11-03T16:45:00Z',
            steps: [
                {
                    id: 'step-1',
                    name: '紧急报告',
                    status: 'completed',
                    completedAt: '2023-11-02T08:15:00Z',
                    completedBy: '刘技术员',
                    comments: '仪器校准过期，需要立即处理'
                },
                {
                    id: 'step-2',
                    name: '紧急评估',
                    status: 'completed',
                    completedAt: '2023-11-02T09:30:00Z',
                    completedBy: '质量经理',
                    comments: '评估为高风险，需要立即校准'
                },
                {
                    id: 'step-3',
                    name: '立即行动',
                    status: 'completed',
                    completedAt: '2023-11-02T14:00:00Z',
                    completedBy: '设备管理员',
                    comments: '已联系校准服务商'
                },
                {
                    id: 'step-4',
                    name: '详细调查',
                    status: 'completed',
                    completedAt: '2023-11-03T10:00:00Z',
                    completedBy: '设备管理员',
                    comments: '调查发现管理流程存在漏洞'
                },
                {
                    id: 'step-5',
                    name: '根因分析',
                    status: 'completed',
                    completedAt: '2023-11-03T14:30:00Z',
                    completedBy: '分析团队',
                    comments: '根因为校准提醒系统缺失'
                },
                {
                    id: 'step-6',
                    name: '系统改进',
                    status: 'completed',
                    completedAt: '2023-11-03T16:45:00Z',
                    completedBy: '系统管理员',
                    comments: '已建立自动提醒系统'
                }
            ]
        }
    ],
    
    // 审批实例
    approvalInstances: [
        {
            id: 'AI-001',
            processId: 'AP-001',
            eventId: 'QE-2023-1003',
            currentStep: 'approval-2',
            status: 'in_progress',
            startedAt: '2023-11-03T16:45:00Z',
            currentStepStartedAt: '2023-11-03T16:45:00Z',
            dueAt: '2023-11-05T16:45:00Z',
            completedAt: null,
            steps: [
                {
                    id: 'approval-1',
                    name: '责任人确认',
                    status: 'completed',
                    completedAt: '2023-11-03T16:45:00Z',
                    completedBy: '设备管理员',
                    comments: '确认问题已解决',
                    approved: true
                },
                {
                    id: 'approval-2',
                    name: '质量经理审核',
                    status: 'pending',
                    assignedTo: '质量经理',
                    assignedAt: '2023-11-03T16:45:00Z',
                    dueAt: '2023-11-05T16:45:00Z',
                    comments: null
                }
            ]
        }
    ],
    
    // 质量事件
    qualityEvents: [
        {
            id: 'QE-2023-1002',
            eventNumber: 'QE-2023-1002',
            type: 'sample_issue',
            typeText: '样品问题',
            severity: 'medium',
            severityText: '中',
            status: 'processing',
            statusText: '处理中',
            sampleId: 'SAM-2023-0126',
            sampleName: '线束样品',
            testItem: '外观检查',
            description: '样品外观存在明显划痕和污染，可能影响测试结果',
            reportedBy: '王技术员',
            reportedDate: '2023-11-04',
            responsiblePerson: '张工程师',
            dueDate: '2023-11-08',
            investigation: '样品在运输或存储过程中受到损坏',
            correctiveAction: '重新准备样品并进行外观检查',
            preventiveAction: '改善样品包装和存储条件',
            createdAt: '2023-11-04T09:15:00Z',
            updatedAt: '2023-11-04T11:30:00Z',
            createdTime: '2023-11-04T09:15:00Z',
            updatedTime: '2023-11-04T11:30:00Z',
            resolvedTime: null,
            reporterId: 'USER-002',
            reporterName: '王技术员',
            resolvedBy: null,
            resolutionTime: null,
            department: '样品部',
            cost: 1500,
            impact: 'low'
        },
        {
            id: 'QE-2023-1003',
            eventNumber: 'QE-2023-1003',
            type: 'instrument_issue',
            typeText: '仪器问题',
            severity: 'high',
            severityText: '高',
            status: 'closed',
            statusText: '已关闭',
            sampleId: null,
            sampleName: null,
            testItem: null,
            description: '绝缘电阻测试仪校准过期，可能影响测试精度',
            reportedBy: '刘技术员',
            reportedDate: '2023-11-02',
            responsiblePerson: '设备管理员',
            dueDate: '2023-11-05',
            investigation: '检查发现测试仪校准证书已过期两周',
            correctiveAction: '立即安排测试仪重新校准',
            preventiveAction: '建立设备校准提醒系统',
            createdAt: '2023-11-02T08:00:00Z',
            updatedAt: '2023-11-03T16:45:00Z',
            createdTime: '2023-11-02T08:00:00Z',
            updatedTime: '2023-11-03T16:45:00Z',
            resolvedTime: '2023-11-03T16:45:00Z',
            reporterId: 'USER-003',
            reporterName: '刘技术员',
            resolvedBy: '设备管理员',
            resolutionTime: '2023-11-03T16:45:00Z',
            department: '设备部',
            cost: 800,
            impact: 'high'
        },
        {
            id: 'QE-2023-1004',
            eventNumber: 'QE-2023-1004',
            type: 'process_issue',
            typeText: '流程问题',
            severity: 'low',
            severityText: '低',
            status: 'verifying',
            statusText: '验证中',
            sampleId: 'SAM-2023-0127',
            sampleName: 'PCB样品',
            testItem: '导通测试',
            description: '测试流程文档版本不一致，可能导致操作差异',
            reportedBy: '李技术员',
            reportedDate: '2023-11-05',
            responsiblePerson: '质量主管',
            dueDate: '2023-11-12',
            investigation: '发现现场使用的流程文档与最新版本不一致',
            correctiveAction: '更新现场流程文档并培训操作人员',
            preventiveAction: '建立文档版本控制和管理制度',
            createdAt: '2023-11-05T13:20:00Z',
            updatedAt: '2023-11-06T09:10:00Z',
            createdTime: '2023-11-05T13:20:00Z',
            updatedTime: '2023-11-06T09:10:00Z',
            resolvedTime: null,
            reporterId: 'USER-004',
            reporterName: '李技术员',
            resolvedBy: null,
            resolutionTime: null,
            department: '质量部',
            cost: 500,
            impact: 'low'
        },
        {
            id: 'QE-2023-1005',
            eventNumber: 'QE-2023-1005',
            type: 'sample_issue',
            typeText: '样品问题',
            severity: 'medium',
            severityText: '中',
            status: 'closed',
            statusText: '已关闭',
            sampleId: 'SAM-2023-0128',
            sampleName: '注塑样品',
            testItem: '尺寸测量',
            description: '样品尺寸超出公差范围，不符合技术要求',
            reportedBy: '张工程师',
            reportedDate: '2023-11-06',
            responsiblePerson: '供应商管理',
            dueDate: '2023-11-09',
            investigation: '供应商生产工艺控制不当导致尺寸偏差',
            correctiveAction: '要求供应商重新生产并加强检验',
            preventiveAction: '加强供应商质量审核和样品确认',
            createdAt: '2023-11-06T15:45:00Z',
            updatedAt: '2023-11-07T10:20:00Z',
            createdTime: '2023-11-06T15:45:00Z',
            updatedTime: '2023-11-07T10:20:00Z',
            resolvedTime: '2023-11-07T10:20:00Z',
            reporterId: 'USER-005',
            reporterName: '张工程师',
            resolvedBy: '供应商管理',
            resolutionTime: '2023-11-07T10:20:00Z',
            department: '采购部',
            cost: 3000,
            impact: 'medium'
        },
        {
            id: 'QE-2023-1006',
            eventNumber: 'QE-2023-1006',
            type: 'environmental_issue',
            typeText: '环境问题',
            severity: 'medium',
            severityText: '中',
            status: 'investigating',
            statusText: '调查中',
            sampleId: 'SAM-2023-0129',
            sampleName: '电子元件',
            testItem: '温湿度测试',
            description: '实验室温湿度超出设定范围，可能影响测试结果准确性',
            reportedBy: '陈实验员',
            reportedDate: '2023-11-07',
            responsiblePerson: '实验室主管',
            dueDate: '2023-11-14',
            investigation: '空调系统故障导致温湿度控制失效',
            correctiveAction: '联系维修人员检修空调系统',
            preventiveAction: '安装温湿度监控系统，设置报警机制',
            createdAt: '2023-11-07T08:30:00Z',
            updatedAt: '2023-11-07T12:15:00Z',
            createdTime: '2023-11-07T08:30:00Z',
            updatedTime: '2023-11-07T12:15:00Z',
            resolvedTime: null,
            reporterId: 'USER-006',
            reporterName: '陈实验员',
            resolvedBy: null,
            resolutionTime: null,
            department: '实验室',
            cost: 0,
            impact: 'medium'
        },
        {
            id: 'QE-2023-1007',
            eventNumber: 'QE-2023-1007',
            type: 'data_integrity',
            typeText: '数据完整性',
            severity: 'high',
            severityText: '高',
            status: 'processing',
            statusText: '处理中',
            sampleId: 'SAM-2023-0130',
            sampleName: '材料样品',
            testItem: '成分分析',
            description: '测试数据记录不完整，缺少关键参数信息',
            reportedBy: '林分析师',
            reportedDate: '2023-11-08',
            responsiblePerson: '数据管理员',
            dueDate: '2023-11-15',
            investigation: '操作人员未按照SOP要求记录所有必要参数',
            correctiveAction: '重新进行测试并完整记录数据',
            preventiveAction: '加强操作人员培训和数据审核',
            createdAt: '2023-11-08T14:20:00Z',
            updatedAt: '2023-11-08T16:45:00Z',
            createdTime: '2023-11-08T14:20:00Z',
            updatedTime: '2023-11-08T16:45:00Z',
            resolvedTime: null,
            reporterId: 'USER-007',
            reporterName: '林分析师',
            resolvedBy: null,
            resolutionTime: null,
            department: '分析部',
            cost: 2500,
            impact: 'high'
        },
        {
            id: 'QE-2023-1008',
            eventNumber: 'QE-2023-1008',
            type: 'personnel_issue',
            typeText: '人员问题',
            severity: 'low',
            severityText: '低',
            status: 'closed',
            statusText: '已关闭',
            sampleId: null,
            sampleName: null,
            testItem: null,
            description: '新入职员工操作不规范，需要额外培训',
            reportedBy: '王组长',
            reportedDate: '2023-11-09',
            responsiblePerson: '培训主管',
            dueDate: '2023-11-16',
            investigation: '新员工对测试流程和设备操作不熟悉',
            correctiveAction: '安排一对一导师指导和专项培训',
            preventiveAction: '完善新员工培训计划和考核机制',
            createdAt: '2023-11-09T09:00:00Z',
            updatedAt: '2023-11-10T15:30:00Z',
            createdTime: '2023-11-09T09:00:00Z',
            updatedTime: '2023-11-10T15:30:00Z',
            resolvedTime: '2023-11-10T15:30:00Z',
            reporterId: 'USER-008',
            reporterName: '王组长',
            resolvedBy: '培训主管',
            resolutionTime: '2023-11-10T15:30:00Z',
            department: '人力资源',
            cost: 1200,
            impact: 'low'
        }
    ],
    
    // 仪器管理数据
    instruments: [
        {
            id: 'INS-2023-1001',
            instrumentNumber: 'INS-2023-1001',
            name: '绝缘电阻测试仪',
            model: 'MIT1025',
            manufacturer: 'Megger',
            serialNumber: 'MIT1025-2023-001',
            location: '实验室A区',
            status: 'active',
            statusText: '正常',
            calibrationStatus: 'valid',
            calibrationStatusText: '有效',
            lastCalibrationDate: '2023-09-15',
            nextCalibrationDate: '2024-03-15',
            calibrationCycle: 180, // 校准周期（天）
            maintenanceStatus: 'normal',
            maintenanceStatusText: '正常',
            lastMaintenanceDate: '2023-10-01',
            nextMaintenanceDate: '2024-01-01',
            maintenanceCycle: 90, // 维护周期（天）
            responsiblePerson: '设备管理员',
            usageCount: 1250,
            totalUsageTime: 450, // 总使用时长（小时）
            purchaseDate: '2023-01-15',
            warrantyExpiryDate: '2025-01-15',
            remarks: '高精度绝缘电阻测试仪，用于电气安全测试',
            specifications: {
                testVoltage: '250V-10kV',
                resistanceRange: '10kΩ-10TΩ',
                accuracy: '±5%'
            },
            createdAt: '2023-01-15T08:00:00Z',
            updatedAt: '2023-11-01T14:30:00Z'
        },
        {
            id: 'INS-2023-1002',
            instrumentNumber: 'INS-2023-1002',
            name: '数字万用表',
            model: '34465A',
            manufacturer: 'Keysight',
            serialNumber: '34465A-2023-002',
            location: '实验室B区',
            status: 'active',
            statusText: '正常',
            calibrationStatus: 'expired',
            calibrationStatusText: '过期',
            lastCalibrationDate: '2023-06-01',
            nextCalibrationDate: '2023-12-01',
            calibrationCycle: 180,
            maintenanceStatus: 'overdue',
            maintenanceStatusText: '逾期',
            lastMaintenanceDate: '2023-07-15',
            nextMaintenanceDate: '2023-10-15',
            maintenanceCycle: 90,
            responsiblePerson: '电子测试组',
            usageCount: 2890,
            totalUsageTime: 720,
            purchaseDate: '2023-02-01',
            warrantyExpiryDate: '2025-02-01',
            remarks: '高精度数字万用表，用于电气参数测量',
            specifications: {
                voltageRange: '100mV-1000V',
                currentRange: '1μA-10A',
                resistanceRange: '1Ω-1GΩ',
                accuracy: '±0.0035%'
            },
            createdAt: '2023-02-01T09:00:00Z',
            updatedAt: '2023-11-05T16:45:00Z'
        },
        {
            id: 'INS-2023-1003',
            instrumentNumber: 'INS-2023-1003',
            name: '环境试验箱',
            model: 'TH-1000',
            manufacturer: 'ESPEC',
            serialNumber: 'TH1000-2023-003',
            location: '环境实验室',
            status: 'maintenance',
            statusText: '维护中',
            calibrationStatus: 'valid',
            calibrationStatusText: '有效',
            lastCalibrationDate: '2023-08-20',
            nextCalibrationDate: '2024-02-20',
            calibrationCycle: 180,
            maintenanceStatus: 'in_progress',
            maintenanceStatusText: '维护中',
            lastMaintenanceDate: '2023-11-01',
            nextMaintenanceDate: '2024-02-01',
            maintenanceCycle: 90,
            responsiblePerson: '环境测试组',
            usageCount: 580,
            totalUsageTime: 2400,
            purchaseDate: '2023-03-01',
            warrantyExpiryDate: '2025-03-01',
            remarks: '温湿度环境试验箱，用于环境适应性测试',
            specifications: {
                temperatureRange: '-70°C to +180°C',
                humidityRange: '10% to 98% RH',
                temperatureAccuracy: '±0.5°C',
                humidityAccuracy: '±2% RH'
            },
            createdAt: '2023-03-01T10:00:00Z',
            updatedAt: '2023-11-06T11:20:00Z'
        },
        {
            id: 'INS-2023-1004',
            instrumentNumber: 'INS-2023-1004',
            name: '振动试验台',
            model: 'V850',
            manufacturer: 'Ling',
            serialNumber: 'V850-2023-004',
            location: '振动实验室',
            status: 'inactive',
            statusText: '停用',
            calibrationStatus: 'valid',
            calibrationStatusText: '有效',
            lastCalibrationDate: '2023-07-10',
            nextCalibrationDate: '2024-01-10',
            calibrationCycle: 180,
            maintenanceStatus: 'normal',
            maintenanceStatusText: '正常',
            lastMaintenanceDate: '2023-10-20',
            nextMaintenanceDate: '2024-01-20',
            maintenanceCycle: 90,
            responsiblePerson: '机械测试组',
            usageCount: 320,
            totalUsageTime: 180,
            purchaseDate: '2023-04-01',
            warrantyExpiryDate: '2025-04-01',
            remarks: '电磁振动试验台，用于振动和冲击测试，目前停用待维修',
            specifications: {
                frequencyRange: '1-3000 Hz',
                maxForce: '5000N',
                maxAcceleration: '100g',
                maxDisplacement: '50mm'
            },
            createdAt: '2023-04-01T11:00:00Z',
            updatedAt: '2023-10-25T15:30:00Z'
        },
        {
            id: 'INS-2023-1005',
            instrumentNumber: 'INS-2023-1005',
            name: '光谱分析仪',
            model: 'OSA-2020',
            manufacturer: 'Yokogawa',
            serialNumber: 'OSA2020-2023-005',
            location: '光学实验室',
            status: 'active',
            statusText: '正常',
            calibrationStatus: 'valid',
            calibrationStatusText: '有效',
            lastCalibrationDate: '2023-10-01',
            nextCalibrationDate: '2024-04-01',
            calibrationCycle: 180,
            maintenanceStatus: 'normal',
            maintenanceStatusText: '正常',
            lastMaintenanceDate: '2023-10-15',
            nextMaintenanceDate: '2024-01-15',
            maintenanceCycle: 90,
            responsiblePerson: '光学测试组',
            usageCount: 420,
            totalUsageTime: 320,
            purchaseDate: '2023-05-01',
            warrantyExpiryDate: '2025-05-01',
            remarks: '高精度光谱分析仪，用于光学性能测试',
            specifications: {
                wavelengthRange: '1200-2400 nm',
                wavelengthAccuracy: '±0.02 nm',
                resolution: '0.02 nm',
                dynamicRange: '55 dB'
            },
            createdAt: '2023-05-01T12:00:00Z',
            updatedAt: '2023-11-03T09:15:00Z'
        }
    ],
    
    // 校准记录数据
    calibrationRecords: [
        {
            id: 'CAL-2023-1001',
            calibrationNumber: 'CAL-2023-1001',
            instrumentId: 'INS-2023-1001',
            instrumentName: '绝缘电阻测试仪',
            calibrationDate: '2023-09-15',
            calibrationDueDate: '2024-03-15',
            calibrationCompany: '第三方校准机构',
            calibrationCertificate: 'CAL-2023-MIT1025-001',
            calibrationResult: 'passed',
            calibrationResultText: '通过',
            calibrationStatus: 'valid',
            calibrationStatusText: '有效',
            calibrationCost: 1500,
            calibrationType: 'external',
            calibrationTypeText: '外部校准',
            responsiblePerson: '设备管理员',
            nextCalibrationReminder: '2024-02-15',
            remarks: '标准校准，所有参数符合要求',
            createdAt: '2023-09-15T14:00:00Z',
            updatedAt: '2023-09-15T16:30:00Z'
        },
        {
            id: 'CAL-2023-1002',
            calibrationNumber: 'CAL-2023-1002',
            instrumentId: 'INS-2023-1002',
            instrumentName: '数字万用表',
            calibrationDate: '2023-06-01',
            calibrationDueDate: '2023-12-01',
            calibrationCompany: '内部校准',
            calibrationCertificate: 'CAL-2023-34465A-002',
            calibrationResult: 'passed',
            calibrationResultText: '通过',
            calibrationStatus: 'expired',
            calibrationStatusText: '过期',
            calibrationCost: 800,
            calibrationType: 'internal',
            calibrationTypeText: '内部校准',
            responsiblePerson: '电子测试组',
            nextCalibrationReminder: '2023-11-01',
            remarks: '内部校准完成，精度符合要求',
            createdAt: '2023-06-01T10:00:00Z',
            updatedAt: '2023-06-01T12:00:00Z'
        }
    ],
    
    // 维护记录数据
    maintenanceRecords: [
        {
            id: 'MAINT-2023-1001',
            maintenanceNumber: 'MAINT-2023-1001',
            instrumentId: 'INS-2023-1001',
            instrumentName: '绝缘电阻测试仪',
            maintenanceDate: '2023-10-01',
            maintenanceType: 'preventive',
            maintenanceTypeText: '预防性维护',
            maintenanceContent: '清洁仪器、检查连接线、校准基本参数',
            maintenanceResult: 'completed',
            maintenanceResultText: '已完成',
            maintenanceStatus: 'normal',
            maintenanceStatusText: '正常',
            maintenanceCost: 300,
            maintenanceCompany: '内部维护',
            maintenancePersonnel: '设备管理员',
            nextMaintenanceDate: '2024-01-01',
            nextMaintenanceReminder: '2023-12-15',
            remarks: '定期预防性维护，仪器状态良好',
            createdAt: '2023-10-01T09:00:00Z',
            updatedAt: '2023-10-01T11:30:00Z'
        },
        {
            id: 'MAINT-2023-1002',
            maintenanceNumber: 'MAINT-2023-1002',
            instrumentId: 'INS-2023-1002',
            instrumentName: '数字万用表',
            maintenanceDate: '2023-07-15',
            maintenanceType: 'corrective',
            maintenanceTypeText: '纠正性维护',
            maintenanceContent: '更换保险丝、清洁内部灰尘、检查测量精度',
            maintenanceResult: 'completed',
            maintenanceResultText: '已完成',
            maintenanceStatus: 'overdue',
            maintenanceStatusText: '逾期',
            maintenanceCost: 450,
            maintenanceCompany: '外部维修',
            maintenancePersonnel: '外部技师',
            nextMaintenanceDate: '2023-10-15',
            nextMaintenanceReminder: '2023-10-01',
            remarks: '修复测量精度偏差问题',
            createdAt: '2023-07-15T13:00:00Z',
            updatedAt: '2023-07-15T15:45:00Z'
        }
    ],
    
    // 通知数据
    notifications: [
        {
            id: 'NOTIF-2023-1001',
            notificationNumber: 'NOTIF-2023-1001',
            type: 'task_assigned',
            typeText: '任务分配',
            priority: 'high',
            priorityText: '高',
            status: 'unread',
            statusText: '未读',
            title: '新任务分配：样品SAM-2023-0128检测',
            content: '您被分配了新的检测任务：对样品SAM-2023-0128（汽车线束PCBA板）进行导通测试和绝缘电阻测试。请在今天18:00前完成。',
            relatedId: 'SAM-2023-0128',
            relatedType: 'sample',
            recipient: '张工程师',
            sender: '系统',
            createdAt: '2023-11-06T09:30:00Z',
            readAt: null,
            expiresAt: '2023-11-06T18:00:00Z',
            remarks: '紧急任务，需要优先处理',
            actionRequired: true,
            actionUrl: '/samples/SAM-2023-0128'
        },
        {
            id: 'NOTIF-2023-1002',
            notificationNumber: 'NOTIF-2023-1002',
            type: 'result_approved',
            typeText: '结果审核',
            priority: 'medium',
            priorityText: '中',
            status: 'unread',
            statusText: '未读',
            title: '检测结果已通过审核',
            content: '您提交的样品SAM-2023-0126（低压注塑连接器）的检测结果已通过李主管的审核，报告已生成。',
            relatedId: 'SAM-2023-0126',
            relatedType: 'sample',
            recipient: '王技术员',
            sender: '系统',
            createdAt: '2023-11-06T11:15:00Z',
            readAt: null,
            expiresAt: null,
            remarks: '审核通过，可以归档',
            actionRequired: false,
            actionUrl: '/reports/SAM-2023-0126'
        },
        {
            id: 'NOTIF-2023-1003',
            notificationNumber: 'NOTIF-2023-1003',
            type: 'instrument_calibration',
            typeText: '仪器校准',
            priority: 'urgent',
            priorityText: '紧急',
            status: 'unread',
            statusText: '未读',
            title: '仪器校准提醒：数字万用表校准已过期',
            content: '仪器INS-2023-1002（数字万用表）的校准已过期5天，请立即安排重新校准，以免影响测试结果准确性。',
            relatedId: 'INS-2023-1002',
            relatedType: 'instrument',
            recipient: '设备管理员',
            sender: '系统',
            createdAt: '2023-11-06T08:00:00Z',
            readAt: null,
            expiresAt: '2023-11-07T17:00:00Z',
            remarks: '紧急校准，需要立即处理',
            actionRequired: true,
            actionUrl: '/instruments/INS-2023-1002'
        },
        {
            id: 'NOTIF-2023-1004',
            notificationNumber: 'NOTIF-2023-1004',
            type: 'quality_event',
            typeText: '质量事件',
            priority: 'high',
            priorityText: '高',
            status: 'read',
            statusText: '已读',
            title: '质量事件报告：绝缘电阻异常',
            content: '检测到新的质量事件QE-2023-1001：样品SAM-2023-0125的绝缘电阻测试结果异常偏低，需要立即调查处理。',
            relatedId: 'QE-2023-1001',
            relatedType: 'quality_event',
            recipient: '质量主管',
            sender: '系统',
            createdAt: '2023-11-05T16:30:00Z',
            readAt: '2023-11-05T17:45:00Z',
            expiresAt: '2023-11-10T17:00:00Z',
            remarks: '需要质量团队关注',
            actionRequired: true,
            actionUrl: '/quality-events/QE-2023-1001'
        },
        {
            id: 'NOTIF-2023-1005',
            notificationNumber: 'NOTIF-2023-1005',
            type: 'deadline_reminder',
            typeText: '截止日期提醒',
            priority: 'medium',
            priorityText: '中',
            status: 'read',
            statusText: '已读',
            title: '任务截止日期提醒',
            content: '您有3个任务即将到期：TASK-001（今天18:00）、TASK-002（明天12:00）、TASK-003（后天10:00），请及时处理。',
            relatedId: null,
            relatedType: 'task',
            recipient: '当前用户',
            sender: '系统',
            createdAt: '2023-11-06T07:00:00Z',
            readAt: '2023-11-06T09:15:00Z',
            expiresAt: null,
            remarks: '批量任务提醒',
            actionRequired: false,
            actionUrl: '/tasks'
        },
        {
            id: 'NOTIF-2023-1006',
            notificationNumber: 'NOTIF-2023-1006',
            type: 'task_completed',
            typeText: '任务完成',
            priority: 'low',
            priorityText: '低',
            status: 'archived',
            statusText: '已归档',
            title: '任务已完成：样品SAM-2023-0124防水测试',
            content: '刘技术员已完成样品SAM-2023-0124（防水连接器样品）的防水测试，测试结果符合要求。',
            relatedId: 'SAM-2023-0124',
            relatedType: 'sample',
            recipient: '张工程师',
            sender: '系统',
            createdAt: '2023-11-05T14:20:00Z',
            readAt: '2023-11-05T14:25:00Z',
            expiresAt: null,
            remarks: '任务正常完成',
            actionRequired: false,
            actionUrl: '/samples/SAM-2023-0124'
        }
    ]
};

// API 模拟函数
const mockApi = {
    // 获取所有样品
    getSamples: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.samples);
            }, 300);
        });
    },
    
    // 根据ID获取样品
    getSampleById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const sample = mockData.samples.find(s => s.id === id);
                if (sample) {
                    resolve(sample);
                } else {
                    reject(new Error('样品不存在'));
                }
            }, 300);
        });
    },
    
    // 添加新样品
    addSample: function(sampleData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 生成新的样品ID
                const year = new Date().getFullYear();
                const month = String(new Date().getMonth() + 1).padStart(2, '0');
                const day = String(new Date().getDate()).padStart(2, '0');
                const newId = `SAM-${year}-${month}${day}-${String(mockData.samples.length + 1).padStart(3, '0')}`;
                
                const newSample = {
                    id: newId,
                    status: 'received',
                    statusText: '已接收',
                    progress: 0,
                    results: {},
                    ...sampleData,
                    receivedDate: sampleData.receivedDate || new Date().toISOString().split('T')[0]
                };
                
                mockData.samples.unshift(newSample);
                resolve(newSample);
            }, 500);
        });
    },
    
    // 更新样品
    updateSample: function(id, sampleData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.samples.findIndex(s => s.id === id);
                if (index !== -1) {
                    mockData.samples[index] = { ...mockData.samples[index], ...sampleData };
                    resolve(mockData.samples[index]);
                } else {
                    reject(new Error('样品不存在'));
                }
            }, 500);
        });
    },
    
    // 删除样品
    deleteSample: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.samples.findIndex(s => s.id === id);
                if (index !== -1) {
                    mockData.samples.splice(index, 1);
                    resolve({ success: true });
                } else {
                    reject(new Error('样品不存在'));
                }
            }, 500);
        });
    },
    
    // 获取所有检测项目
    getTestItems: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.testItems);
            }, 300);
        });
    },
    
    // 获取所有用户
    getUsers: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.users);
            }, 300);
        });
    },
    
    // 获取所有仪器设备
    getInstruments: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.instruments);
            }, 300);
        });
    },
    
    // 添加新仪器
    addInstrument: function(instrumentData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的仪器ID
                    const lastId = mockData.instruments.reduce((maxId, instrument) => {
                        const idNum = parseInt(instrument.id.split('-')[1]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `INS-${String(lastId + 1).padStart(3, '0')}`;
                    
                    // 创建新仪器对象
                    const newInstrument = {
                        id: newId,
                        name: instrumentData.name,
                        type: instrumentData.type,
                        status: instrumentData.status || 'normal',
                        lastCalibration: instrumentData.lastCalibration || null
                    };
                    
                    // 添加到数据中
                    mockData.instruments.push(newInstrument);
                    
                    console.log('新仪器已添加:', newInstrument);
                    resolve(newInstrument);
                } catch (error) {
                    console.error('添加仪器失败:', error);
                    reject(error);
                }
            }, 300);
        });
    },
    
    // 获取最近活动
    getActivities: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.activities);
            }, 300);
        });
    },
    
    // 获取待办任务
    getTasks: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.tasks);
            }, 300);
        });
    },
    
    // 获取所有报告
    getReports: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.reports);
            }, 300);
        });
    },
    
    // 根据ID获取报告
    getReportById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const report = mockData.reports.find(r => r.id === id);
                if (report) {
                    resolve(report);
                } else {
                    reject(new Error('报告不存在'));
                }
            }, 300);
        });
    },
    
    // 更新报告状态
    updateReportStatus: function(id, status) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.reports.findIndex(r => r.id === id);
                if (index !== -1) {
                    mockData.reports[index].status = status;
                    resolve(mockData.reports[index]);
                } else {
                    reject(new Error('报告不存在'));
                }
            }, 500);
        });
    },
    
    // 保存多个样品数据（用于批量导入）
    saveSamples: function(samples) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 添加或更新样品
                samples.forEach(sample => {
                    const existingIndex = mockData.samples.findIndex(s => s.id === sample.id);
                    if (existingIndex !== -1) {
                        // 更新现有样品
                        mockData.samples[existingIndex] = { ...mockData.samples[existingIndex], ...sample };
                    } else {
                        // 添加新样品
                        mockData.samples.push(sample);
                    }
                });
                resolve({ success: true, count: samples.length });
            }, 500);
        });
    },
    
    // 保存多个任务数据（用于批量导入）
    saveTasks: function(tasks) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 添加或更新任务
                tasks.forEach(task => {
                    const existingIndex = mockData.tasks.findIndex(t => t.id === task.id);
                    if (existingIndex !== -1) {
                        // 更新现有任务
                        mockData.tasks[existingIndex] = { ...mockData.tasks[existingIndex], ...task };
                    } else {
                        // 添加新任务
                        mockData.tasks.push(task);
                    }
                });
                resolve({ success: true, count: tasks.length });
            }, 500);
        });
    },
    
    // 搜索功能
    search: function(query, type) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let results = [];
                const lowerQuery = query.toLowerCase();
                
                switch(type) {
                    case 'samples':
                        results = mockData.samples.filter(sample => 
                            sample.id.toLowerCase().includes(lowerQuery) ||
                            sample.name.toLowerCase().includes(lowerQuery) ||
                            sample.description.toLowerCase().includes(lowerQuery)
                        );
                        break;
                    case 'reports':
                        results = mockData.reports.filter(report => 
                            report.id.toLowerCase().includes(lowerQuery) ||
                            report.sampleName.toLowerCase().includes(lowerQuery)
                        );
                        break;
                    case 'all':
                    default:
                        // 搜索所有类型
                        results = [
                            ...mockData.samples.filter(sample => 
                                sample.id.toLowerCase().includes(lowerQuery) ||
                                sample.name.toLowerCase().includes(lowerQuery)
                            ),
                            ...mockData.reports.filter(report => 
                                report.id.toLowerCase().includes(lowerQuery) ||
                                report.sampleName.toLowerCase().includes(lowerQuery)
                            )
                        ];
                        break;
                }
                
                resolve(results);
            }, 300);
        });
    },
    
    // 获取所有检测结果
    getTestResults: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.testResults);
            }, 300);
        });
    },
    
    // 根据ID获取检测结果
    getTestResultById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const result = mockData.testResults.find(r => r.id === id);
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error('检测结果不存在'));
                }
            }, 300);
        });
    },
    
    // 保存检测结果
    saveTestResult: function(resultData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的结果ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.testResults.reduce((maxId, result) => {
                        const idNum = parseInt(result.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `RES-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 创建新结果对象
                    const newResult = {
                        id: newId,
                        sampleId: resultData.sampleId,
                        testItem: resultData.testItem,
                        resultValue: parseFloat(resultData.resultValue),
                        unit: resultData.unit,
                        status: resultData.status || 'normal',
                        auditStatus: resultData.auditStatus || 'pending',
                        testDate: resultData.testDate || new Date().toISOString().split('T')[0],
                        tester: resultData.tester || '当前用户',
                        remarks: resultData.remarks || ''
                    };
                    
                    // 添加到数据中
                    mockData.testResults.unshift(newResult);
                    
                    console.log('新检测结果已添加:', newResult);
                    resolve(newResult);
                } catch (error) {
                    console.error('保存检测结果失败:', error);
                    reject(error);
                }
            }, 500);
        });
    },
    
    // 更新检测结果状态
    updateTestResultStatus: function(id, status, auditStatus) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.testResults.findIndex(r => r.id === id);
                if (index !== -1) {
                    if (status) mockData.testResults[index].status = status;
                    if (auditStatus) mockData.testResults[index].auditStatus = auditStatus;
                    resolve(mockData.testResults[index]);
                } else {
                    reject(new Error('检测结果不存在'));
                }
            }, 500);
        });
    },
    
    // 更新检测结果（完整更新）
    updateTestResult: function(id, resultData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.testResults.findIndex(r => r.id === id);
                if (index !== -1) {
                    // 更新所有字段
                    mockData.testResults[index] = {
                        ...mockData.testResults[index],
                        ...resultData,
                        id: id, // 保持ID不变
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 重新进行自动审核逻辑
                    const result = mockData.testResults[index];
                    
                    // 模拟自动审核
                    if (result.testItem === 'pH值') {
                        if (result.resultValue >= 6.5 && result.resultValue <= 8.5) {
                            result.status = '正常';
                            result.auditStatus = '已通过';
                        } else {
                            result.status = '异常';
                            result.auditStatus = '待审核';
                        }
                    } else if (result.testItem === '溶解氧') {
                        if (result.resultValue >= 5.0) {
                            result.status = '正常';
                            result.auditStatus = '已通过';
                        } else {
                            result.status = '异常';
                            result.auditStatus = '待审核';
                        }
                    } else if (['浊度', '氨氮', '总磷', '总氮', 'COD'].includes(result.testItem)) {
                        if (result.resultValue <= 1.0) {
                            result.status = '正常';
                            result.auditStatus = '已通过';
                        } else {
                            result.status = '异常';
                            result.auditStatus = '待审核';
                        }
                    } else {
                        result.status = '正常';
                        result.auditStatus = '已通过';
                    }
                    
                    console.log('检测结果已更新:', mockData.testResults[index]);
                    resolve(mockData.testResults[index]);
                } else {
                    reject(new Error('检测结果不存在'));
                }
            }, 500);
        });
    },
    
    // 批量保存检测结果
    saveTestResults: function(results) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 添加或更新检测结果
                results.forEach(result => {
                    const existingIndex = mockData.testResults.findIndex(r => r.id === result.id);
                    if (existingIndex !== -1) {
                        // 更新现有结果
                        mockData.testResults[existingIndex] = { ...mockData.testResults[existingIndex], ...result };
                    } else {
                        // 添加新结果
                        mockData.testResults.push(result);
                    }
                });
                resolve({ success: true, count: results.length });
            }, 500);
        });
    },
    
    // 获取所有质量事件
    getQualityEvents: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.qualityEvents);
            }, 300);
        });
    },
    
    // 根据ID获取质量事件
    getQualityEventById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const event = mockData.qualityEvents.find(e => e.id === id);
                if (event) {
                    resolve(event);
                } else {
                    reject(new Error('质量事件不存在'));
                }
            }, 300);
        });
    },
    
    // 创建质量事件
    createQualityEvent: function(eventData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的事件ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.qualityEvents.reduce((maxId, event) => {
                        const idNum = parseInt(event.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `QE-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 获取类型和严重程度的文本描述
                    const typeMap = {
                        'abnormal_result': '异常结果',
                        'sample_issue': '样品问题',
                        'instrument_issue': '仪器问题',
                        'process_issue': '流程问题',
                        'environmental_issue': '环境问题',
                        'personnel_issue': '人员问题'
                    };
                    
                    const severityMap = {
                        'low': '低',
                        'medium': '中',
                        'high': '高',
                        'critical': '严重'
                    };
                    
                    const statusMap = {
                        'open': '待处理',
                        'investigating': '调查中',
                        'processing': '处理中',
                        'verifying': '验证中',
                        'closed': '已关闭'
                    };
                    
                    // 创建新事件对象
                    const newEvent = {
                        id: newId,
                        eventNumber: newId,
                        type: eventData.type,
                        typeText: typeMap[eventData.type] || eventData.type,
                        severity: eventData.severity,
                        severityText: severityMap[eventData.severity] || eventData.severity,
                        status: eventData.status || 'open',
                        statusText: statusMap[eventData.status || 'open'],
                        sampleId: eventData.sampleId || null,
                        sampleName: eventData.sampleName || null,
                        testItem: eventData.testItem || null,
                        description: eventData.description,
                        reportedBy: eventData.reportedBy || '当前用户',
                        reportedDate: eventData.reportedDate || new Date().toISOString().split('T')[0],
                        responsiblePerson: eventData.responsiblePerson || '待分配',
                        dueDate: eventData.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        investigation: eventData.investigation || '',
                        correctiveAction: eventData.correctiveAction || '',
                        preventiveAction: eventData.preventiveAction || '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 添加到数据中
                    mockData.qualityEvents.unshift(newEvent);
                    
                    console.log('新质量事件已创建:', newEvent);
                    resolve(newEvent);
                } catch (error) {
                    console.error('创建质量事件失败:', error);
                    reject(error);
                }
            }, 500);
        });
    },
    
    // 更新质量事件
    updateQualityEvent: function(id, eventData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.qualityEvents.findIndex(e => e.id === id);
                if (index !== -1) {
                    // 更新事件数据
                    mockData.qualityEvents[index] = {
                        ...mockData.qualityEvents[index],
                        ...eventData,
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 更新状态文本
                    const statusMap = {
                        'open': '待处理',
                        'investigating': '调查中',
                        'processing': '处理中',
                        'verifying': '验证中',
                        'closed': '已关闭'
                    };
                    
                    if (eventData.status) {
                        mockData.qualityEvents[index].statusText = statusMap[eventData.status];
                    }
                    
                    resolve(mockData.qualityEvents[index]);
                } else {
                    reject(new Error('质量事件不存在'));
                }
            }, 500);
        });
    },
    
    // 删除质量事件
    deleteQualityEvent: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.qualityEvents.findIndex(e => e.id === id);
                if (index !== -1) {
                    const deletedEvent = mockData.qualityEvents.splice(index, 1)[0];
                    resolve(deletedEvent);
                } else {
                    reject(new Error('质量事件不存在'));
                }
            }, 500);
        });
    },
    
    // 获取所有仪器
    getInstruments: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(mockData.instruments);
            }, 300);
        });
    },
    
    // 根据ID获取仪器
    getInstrumentById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const instrument = mockData.instruments.find(i => i.id === id);
                if (instrument) {
                    resolve(instrument);
                } else {
                    reject(new Error('仪器不存在'));
                }
            }, 300);
        });
    },
    
    // 创建仪器
    createInstrument: function(instrumentData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的仪器ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.instruments.reduce((maxId, instrument) => {
                        const idNum = parseInt(instrument.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `INS-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 状态映射
                    const statusMap = {
                        'active': '正常',
                        'inactive': '停用',
                        'maintenance': '维护中',
                        'fault': '故障'
                    };
                    
                    const calibrationStatusMap = {
                        'valid': '有效',
                        'expired': '过期',
                        'due_soon': '即将到期',
                        'overdue': '逾期'
                    };
                    
                    const maintenanceStatusMap = {
                        'normal': '正常',
                        'overdue': '逾期',
                        'in_progress': '维护中',
                        'scheduled': '已安排'
                    };
                    
                    // 创建新仪器对象
                    const newInstrument = {
                        id: newId,
                        instrumentNumber: newId,
                        name: instrumentData.name,
                        model: instrumentData.model,
                        manufacturer: instrumentData.manufacturer,
                        serialNumber: instrumentData.serialNumber,
                        location: instrumentData.location,
                        status: instrumentData.status || 'active',
                        statusText: statusMap[instrumentData.status || 'active'],
                        calibrationStatus: 'valid',
                        calibrationStatusText: '有效',
                        lastCalibrationDate: null,
                        nextCalibrationDate: null,
                        calibrationCycle: instrumentData.calibrationCycle || 180,
                        maintenanceStatus: 'normal',
                        maintenanceStatusText: '正常',
                        lastMaintenanceDate: null,
                        nextMaintenanceDate: null,
                        maintenanceCycle: instrumentData.maintenanceCycle || 90,
                        responsiblePerson: instrumentData.responsiblePerson,
                        usageCount: 0,
                        totalUsageTime: 0,
                        purchaseDate: instrumentData.purchaseDate,
                        warrantyExpiryDate: instrumentData.warrantyExpiryDate,
                        remarks: instrumentData.remarks || '',
                        specifications: instrumentData.specifications || {},
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 添加到数据中
                    mockData.instruments.unshift(newInstrument);
                    
                    console.log('新仪器已创建:', newInstrument);
                    resolve(newInstrument);
                } catch (error) {
                    console.error('创建仪器失败:', error);
                    reject(error);
                }
            }, 500);
        });
    },
    
    // 更新仪器
    updateInstrument: function(id, instrumentData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.instruments.findIndex(i => i.id === id);
                if (index !== -1) {
                    // 更新仪器数据
                    mockData.instruments[index] = {
                        ...mockData.instruments[index],
                        ...instrumentData,
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 更新状态文本
                    const statusMap = {
                        'active': '正常',
                        'inactive': '停用',
                        'maintenance': '维护中',
                        'fault': '故障'
                    };
                    
                    if (instrumentData.status) {
                        mockData.instruments[index].statusText = statusMap[instrumentData.status];
                    }
                    
                    resolve(mockData.instruments[index]);
                } else {
                    reject(new Error('仪器不存在'));
                }
            }, 500);
        });
    },
    
    // 删除仪器
    deleteInstrument: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.instruments.findIndex(i => i.id === id);
                if (index !== -1) {
                    const deletedInstrument = mockData.instruments.splice(index, 1)[0];
                    resolve(deletedInstrument);
                } else {
                    reject(new Error('仪器不存在'));
                }
            }, 500);
        });
    },
    
    // 获取校准记录
    getCalibrationRecords: function(instrumentId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let records = mockData.calibrationRecords;
                if (instrumentId) {
                    records = records.filter(r => r.instrumentId === instrumentId);
                }
                resolve(records);
            }, 300);
        });
    },
    
    // 创建校准记录
    createCalibrationRecord: function(recordData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的校准记录ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.calibrationRecords.reduce((maxId, record) => {
                        const idNum = parseInt(record.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `CAL-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 状态映射
                    const resultMap = {
                        'passed': '通过',
                        'failed': '失败',
                        'conditional': '有条件通过'
                    };
                    
                    const typeMap = {
                        'internal': '内部校准',
                        'external': '外部校准'
                    };
                    
                    const statusMap = {
                        'valid': '有效',
                        'expired': '过期',
                        'due_soon': '即将到期'
                    };
                    
                    // 创建新校准记录
                    const newRecord = {
                        id: newId,
                        calibrationNumber: newId,
                        instrumentId: recordData.instrumentId,
                        instrumentName: recordData.instrumentName,
                        calibrationDate: recordData.calibrationDate,
                        calibrationDueDate: recordData.calibrationDueDate,
                        calibrationCompany: recordData.calibrationCompany,
                        calibrationCertificate: recordData.calibrationCertificate,
                        calibrationResult: recordData.calibrationResult,
                        calibrationResultText: resultMap[recordData.calibrationResult],
                        calibrationStatus: recordData.calibrationStatus,
                        calibrationStatusText: statusMap[recordData.calibrationStatus],
                        calibrationCost: recordData.calibrationCost || 0,
                        calibrationType: recordData.calibrationType,
                        calibrationTypeText: typeMap[recordData.calibrationType],
                        responsiblePerson: recordData.responsiblePerson,
                        nextCalibrationReminder: recordData.nextCalibrationReminder,
                        remarks: recordData.remarks || '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 添加到数据中
                    mockData.calibrationRecords.unshift(newRecord);
                    
                    // 更新仪器的校准信息
                    const instrumentIndex = mockData.instruments.findIndex(i => i.id === recordData.instrumentId);
                    if (instrumentIndex !== -1) {
                        mockData.instruments[instrumentIndex].lastCalibrationDate = recordData.calibrationDate;
                        mockData.instruments[instrumentIndex].nextCalibrationDate = recordData.calibrationDueDate;
                        mockData.instruments[instrumentIndex].calibrationStatus = recordData.calibrationStatus;
                        mockData.instruments[instrumentIndex].calibrationStatusText = statusMap[recordData.calibrationStatus];
                    }
                    
                    console.log('新校准记录已创建:', newRecord);
                    resolve(newRecord);
                } catch (error) {
                    console.error('创建校准记录失败:', error);
                    reject(error);
                }
            }, 500);
        });
    },
    
    // 获取维护记录
    getMaintenanceRecords: function(instrumentId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let records = mockData.maintenanceRecords;
                if (instrumentId) {
                    records = records.filter(r => r.instrumentId === instrumentId);
                }
                resolve(records);
            }, 300);
        });
    },
    
    // 创建维护记录
    createMaintenanceRecord: function(recordData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的维护记录ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.maintenanceRecords.reduce((maxId, record) => {
                        const idNum = parseInt(record.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `MAINT-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 状态映射
                    const typeMap = {
                        'preventive': '预防性维护',
                        'corrective': '纠正性维护',
                        'emergency': '紧急维护'
                    };
                    
                    const resultMap = {
                        'completed': '已完成',
                        'in_progress': '进行中',
                        'scheduled': '已安排',
                        'cancelled': '已取消'
                    };
                    
                    const statusMap = {
                        'normal': '正常',
                        'overdue': '逾期',
                        'in_progress': '维护中',
                        'scheduled': '已安排'
                    };
                    
                    // 创建新维护记录
                    const newRecord = {
                        id: newId,
                        maintenanceNumber: newId,
                        instrumentId: recordData.instrumentId,
                        instrumentName: recordData.instrumentName,
                        maintenanceDate: recordData.maintenanceDate,
                        maintenanceType: recordData.maintenanceType,
                        maintenanceTypeText: typeMap[recordData.maintenanceType],
                        maintenanceContent: recordData.maintenanceContent,
                        maintenanceResult: recordData.maintenanceResult,
                        maintenanceResultText: resultMap[recordData.maintenanceResult],
                        maintenanceStatus: recordData.maintenanceStatus,
                        maintenanceStatusText: statusMap[recordData.maintenanceStatus],
                        maintenanceCost: recordData.maintenanceCost || 0,
                        maintenanceCompany: recordData.maintenanceCompany,
                        maintenancePersonnel: recordData.maintenancePersonnel,
                        nextMaintenanceDate: recordData.nextMaintenanceDate,
                        nextMaintenanceReminder: recordData.nextMaintenanceReminder,
                        remarks: recordData.remarks || '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    // 添加到数据中
                    mockData.maintenanceRecords.unshift(newRecord);
                    
                    // 更新仪器的维护信息
                    const instrumentIndex = mockData.instruments.findIndex(i => i.id === recordData.instrumentId);
                    if (instrumentIndex !== -1) {
                        mockData.instruments[instrumentIndex].lastMaintenanceDate = recordData.maintenanceDate;
                        mockData.instruments[instrumentIndex].nextMaintenanceDate = recordData.nextMaintenanceDate;
                        mockData.instruments[instrumentIndex].maintenanceStatus = recordData.maintenanceStatus;
                        mockData.instruments[instrumentIndex].maintenanceStatusText = statusMap[recordData.maintenanceStatus];
                    }
                    
                    console.log('新维护记录已创建:', newRecord);
                    resolve(newRecord);
                } catch (error) {
                    console.error('创建维护记录失败:', error);
                    reject(error);
                }
            }, 500);
        });
    },
    
    // 获取通知列表
    getNotifications: function(filters = {}) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let notifications = [...mockData.notifications];
                
                // 应用过滤器
                if (filters.type) {
                    notifications = notifications.filter(n => n.type === filters.type);
                }
                if (filters.status) {
                    notifications = notifications.filter(n => n.status === filters.status);
                }
                if (filters.priority) {
                    notifications = notifications.filter(n => n.priority === filters.priority);
                }
                if (filters.dateFrom) {
                    notifications = notifications.filter(n => new Date(n.createdAt) >= new Date(filters.dateFrom));
                }
                if (filters.dateTo) {
                    notifications = notifications.filter(n => new Date(n.createdAt) <= new Date(filters.dateTo));
                }
                
                // 按创建时间倒序排列
                notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                
                resolve(notifications);
            }, 300);
        });
    },
    
    // 根据ID获取通知
    getNotificationById: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const notification = mockData.notifications.find(n => n.id === id);
                if (notification) {
                    resolve(notification);
                } else {
                    reject(new Error('通知不存在'));
                }
            }, 300);
        });
    },
    
    // 标记通知为已读
    markNotificationAsRead: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const notification = mockData.notifications.find(n => n.id === id);
                if (notification) {
                    notification.status = 'read';
                    notification.readAt = new Date().toISOString();
                    resolve(notification);
                } else {
                    reject(new Error('通知不存在'));
                }
            }, 300);
        });
    },
    
    // 标记所有通知为已读
    markAllNotificationsAsRead: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                mockData.notifications.forEach(notification => {
                    if (notification.status === 'unread') {
                        notification.status = 'read';
                        notification.readAt = new Date().toISOString();
                    }
                });
                resolve(mockData.notifications);
            }, 300);
        });
    },
    
    // 删除通知
    deleteNotification: function(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockData.notifications.findIndex(n => n.id === id);
                if (index !== -1) {
                    const deletedNotification = mockData.notifications.splice(index, 1)[0];
                    resolve(deletedNotification);
                } else {
                    reject(new Error('通知不存在'));
                }
            }, 300);
        });
    },
    
    // 创建通知
    createNotification: function(notificationData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    // 生成新的通知ID
                    const year = new Date().getFullYear();
                    const lastId = mockData.notifications.reduce((maxId, notification) => {
                        const idNum = parseInt(notification.id.split('-')[2]);
                        return idNum > maxId ? idNum : maxId;
                    }, 0);
                    const newId = `NOTIF-${year}-${String(lastId + 1).padStart(4, '0')}`;
                    
                    // 类型映射
                    const typeMap = {
                        'task_assigned': '任务分配',
                        'task_completed': '任务完成',
                        'sample_submitted': '样品提交',
                        'result_approved': '结果审核',
                        'instrument_calibration': '仪器校准',
                        'instrument_maintenance': '仪器维护',
                        'quality_event': '质量事件',
                        'system_alert': '系统警报',
                        'deadline_reminder': '截止日期提醒'
                    };
                    
                    const priorityMap = {
                        'low': '低',
                        'medium': '中',
                        'high': '高',
                        'urgent': '紧急'
                    };
                    
                    const statusMap = {
                        'unread': '未读',
                        'read': '已读',
                        'archived': '已归档'
                    };
                    
                    // 创建新通知对象
                    const newNotification = {
                        id: newId,
                        notificationNumber: newId,
                        type: notificationData.type,
                        typeText: typeMap[notificationData.type] || notificationData.type,
                        priority: notificationData.priority || 'medium',
                        priorityText: priorityMap[notificationData.priority || 'medium'],
                        status: notificationData.status || 'unread',
                        statusText: statusMap[notificationData.status || 'unread'],
                        title: notificationData.title,
                        content: notificationData.content,
                        relatedId: notificationData.relatedId || null,
                        relatedType: notificationData.relatedType || null,
                        recipient: notificationData.recipient || '当前用户',
                        sender: notificationData.sender || '系统',
                        createdAt: notificationData.createdAt || new Date().toISOString(),
                        readAt: notificationData.readAt || null,
                        expiresAt: notificationData.expiresAt || null,
                        remarks: notificationData.remarks || '',
                        actionRequired: notificationData.actionRequired || false,
                        actionUrl: notificationData.actionUrl || null
                    };
                    
                    // 添加到数据中
                    mockData.notifications.unshift(newNotification);
                    
                    console.log('新通知已创建:', newNotification);
                    resolve(newNotification);
                } catch (error) {
                    console.error('创建通知失败:', error);
                    reject(error);
                }
            }, 500);
        });
    }
};

// 质量事件数据分析函数
mockApi.getQualityEventsAnalytics = function(filters = {}) {
    return new Promise((resolve) => {
        setTimeout(() => {
            let events = [...mockData.qualityEvents];
            
            // 应用过滤器
            if (filters.startDate) {
                events = events.filter(e => new Date(e.createdTime) >= new Date(filters.startDate));
            }
            if (filters.endDate) {
                events = events.filter(e => new Date(e.createdTime) <= new Date(filters.endDate));
            }
            if (filters.department) {
                events = events.filter(e => e.department === filters.department);
            }
            if (filters.type) {
                events = events.filter(e => e.type === filters.type);
            }
            if (filters.severity) {
                events = events.filter(e => e.severity === filters.severity);
            }
            
            // 基础统计
            const totalEvents = events.length;
            const resolvedEvents = events.filter(e => e.status === 'closed').length;
            const resolutionRate = totalEvents > 0 ? (resolvedEvents / totalEvents * 100).toFixed(1) : 0;
            
            // 按状态统计
            const statusStats = {};
            const statusMap = {
                'investigating': '调查中',
                'processing': '处理中',
                'verifying': '验证中',
                'closed': '已关闭'
            };
            events.forEach(e => {
                const statusText = statusMap[e.status] || e.status;
                statusStats[statusText] = (statusStats[statusText] || 0) + 1;
            });
            
            // 按严重级别统计
            const severityStats = {};
            events.forEach(e => {
                const severityText = e.severityText || e.severity;
                severityStats[severityText] = (severityStats[severityText] || 0) + 1;
            });
            
            // 按类型统计
            const typeStats = {};
            events.forEach(e => {
                const typeText = e.typeText || e.type;
                typeStats[typeText] = (typeStats[typeText] || 0) + 1;
            });
            
            // 按部门统计
            const departmentStats = {};
            events.forEach(e => {
                const dept = e.department || '未分类';
                departmentStats[dept] = (departmentStats[dept] || 0) + 1;
            });
            
            // 趋势分析（按月份）
            const monthlyTrend = {};
            events.forEach(e => {
                const month = e.createdTime.substring(0, 7); // YYYY-MM
                monthlyTrend[month] = (monthlyTrend[month] || 0) + 1;
            });
            
            // 平均解决时间
            const resolvedEventsWithTime = events.filter(e => e.resolvedTime && e.createdTime);
            const avgResolutionTime = resolvedEventsWithTime.length > 0 
                ? resolvedEventsWithTime.reduce((sum, e) => {
                    const created = new Date(e.createdTime);
                    const resolved = new Date(e.resolvedTime);
                    return sum + (resolved - created) / (1000 * 60 * 60 * 24); // 天数
                }, 0) / resolvedEventsWithTime.length
                : 0;
            
            // 成本统计
            const totalCost = events.reduce((sum, e) => sum + (e.cost || 0), 0);
            const avgCost = totalEvents > 0 ? (totalCost / totalEvents).toFixed(2) : 0;
            
            const analytics = {
                summary: {
                    totalEvents,
                    resolvedEvents,
                    resolutionRate: parseFloat(resolutionRate),
                    avgResolutionTime: parseFloat(avgResolutionTime.toFixed(1)),
                    totalCost,
                    avgCost: parseFloat(avgCost)
                },
                statusDistribution: statusStats,
                severityDistribution: severityStats,
                typeDistribution: typeStats,
                departmentDistribution: departmentStats,
                monthlyTrend,
                topReporters: getTopReporters(events),
                topDepartments: getTopDepartments(events),
                recentEvents: events.slice(0, 10), // 最近10个事件
                highSeverityEvents: events.filter(e => e.severity === 'high').slice(0, 5) // 高严重度事件
            };
            
            resolve(analytics);
        }, 300);
    });
};

// 获取报告最多的用户
function getTopReporters(events) {
    const reporterCount = {};
    events.forEach(e => {
        const reporter = e.reporterName || e.reportedBy;
        if (reporter) {
            reporterCount[reporter] = (reporterCount[reporter] || 0) + 1;
        }
    });
    
    return Object.entries(reporterCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
}

// 获取事件最多的部门
function getTopDepartments(events) {
    const deptCount = {};
    events.forEach(e => {
        const dept = e.department || '未分类';
        deptCount[dept] = (deptCount[dept] || 0) + 1;
    });
    
    return Object.entries(deptCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
}

// 获取质量事件时间线
mockApi.getQualityEventsTimeline = function(eventId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const event = mockData.qualityEvents.find(e => e.id === eventId);
            if (!event) {
                resolve([]);
                return;
            }
            
            const timeline = [];
            
            // 创建时间
            timeline.push({
                id: 1,
                timestamp: event.createdTime,
                type: 'created',
                title: '事件创建',
                description: `由 ${event.reporterName} 创建质量事件`,
                user: event.reporterName,
                status: 'completed'
            });
            
            // 更新时间（如果有）
            if (event.updatedTime && event.updatedTime !== event.createdTime) {
                timeline.push({
                    id: 2,
                    timestamp: event.updatedTime,
                    type: 'updated',
                    title: '事件更新',
                    description: '事件信息已更新',
                    user: event.responsiblePerson,
                    status: 'completed'
                });
            }
            
            // 解决时间（如果已解决）
            if (event.resolvedTime && event.status === 'closed') {
                timeline.push({
                    id: 3,
                    timestamp: event.resolvedTime,
                    type: 'resolved',
                    title: '事件解决',
                    description: `由 ${event.resolvedBy} 关闭事件`,
                    user: event.resolvedBy,
                    status: 'completed'
                });
            }
            
            // 根据状态添加预期步骤
            const currentStep = getCurrentStep(event.status);
            if (currentStep) {
                timeline.push({
                    id: 4,
                    timestamp: null,
                    type: 'current',
                    title: currentStep.title,
                    description: currentStep.description,
                    user: event.responsiblePerson,
                    status: 'in_progress'
                });
            }
            
            // 按时间排序
            timeline.sort((a, b) => {
                if (!a.timestamp) return 1;
                if (!b.timestamp) return -1;
                return new Date(a.timestamp) - new Date(b.timestamp);
            });
            
            resolve(timeline);
        }, 300);
    });
};

function getCurrentStep(status) {
    const steps = {
        'investigating': {
            title: '调查分析',
            description: '正在进行原因调查和分析'
        },
        'processing': {
            title: '处理中',
            description: '正在实施纠正措施'
        },
        'verifying': {
            title: '验证中',
            description: '正在验证纠正措施的有效性'
        }
    };
    return steps[status];
}

// 导出质量事件数据
mockApi.exportQualityEvents = function(format = 'json', filters = {}) {
    return new Promise((resolve) => {
        setTimeout(() => {
            let events = [...mockData.qualityEvents];
            
            // 应用过滤器
            if (filters.startDate) {
                events = events.filter(e => new Date(e.createdTime) >= new Date(filters.startDate));
            }
            if (filters.endDate) {
                events = events.filter(e => new Date(e.createdTime) <= new Date(filters.endDate));
            }
            if (filters.department) {
                events = events.filter(e => e.department === filters.department);
            }
            if (filters.type) {
                events = events.filter(e => e.type === filters.type);
            }
            if (filters.severity) {
                events = events.filter(e => e.severity === filters.severity);
            }
            if (filters.status) {
                events = events.filter(e => e.status === filters.status);
            }
            
            let exportData;
            
            switch (format.toLowerCase()) {
                case 'csv':
                    exportData = exportToCSV(events);
                    break;
                case 'excel':
                    exportData = exportToExcel(events);
                    break;
                case 'pdf':
                    exportData = exportToPDF(events);
                    break;
                default:
                    exportData = {
                        format: 'json',
                        data: events,
                        exportTime: new Date().toISOString(),
                        totalRecords: events.length,
                        filters: filters
                    };
            }
            
            resolve(exportData);
        }, 500);
    });
};

function exportToCSV(events) {
    const headers = ['事件编号', '类型', '严重级别', '状态', '样品名称', '测试项目', '描述', '报告人', '报告日期', '负责人', '截止日期', '部门', '成本', '影响', '创建时间', '解决时间', '解决天数', '状态变更历史'];
    
    // 生成状态变更历史
    const generateStatusHistory = (event) => {
        const history = [];
        if (event.status === 'closed') {
            history.push('创建→调查→处理→验证→关闭');
        } else if (event.status === 'verifying') {
            history.push('创建→调查→处理→验证');
        } else if (event.status === 'processing') {
            history.push('创建→调查→处理');
        } else if (event.status === 'investigating') {
            history.push('创建→调查');
        } else {
            history.push('创建');
        }
        return history.join('; ');
    };
    
    // 计算解决天数
    const calculateResolutionDays = (event) => {
        if (event.status === 'closed' && event.resolvedTime && event.createdTime) {
            const created = new Date(event.createdTime);
            const resolved = new Date(event.resolvedTime);
            return Math.ceil((resolved - created) / (1000 * 60 * 60 * 24));
        }
        return '';
    };
    
    const csvContent = [
        headers.join(','),
        ...events.map(e => [
            e.eventNumber,
            e.typeText,
            e.severityText,
            e.statusText,
            e.sampleName || '',
            e.testItem || '',
            `"${e.description.replace(/"/g, '""')}"`,
            e.reportedBy,
            e.reportedDate,
            e.responsiblePerson,
            e.dueDate,
            e.department || '',
            e.cost || 0,
            e.impact || '',
            e.createdTime,
            e.resolvedTime || '',
            calculateResolutionDays(e),
            `"${generateStatusHistory(e)}"`
        ].join(','))
    ].join('\n');
    
    return {
        format: 'csv',
        filename: `质量事件导出_${new Date().toISOString().slice(0, 10)}.csv`,
        content: csvContent,
        totalRecords: events.length,
        encoding: 'utf-8'
    };
}

function exportToExcel(events) {
    // 计算统计信息
    const stats = {
        totalEvents: events.length,
        resolvedEvents: events.filter(e => e.status === 'closed').length,
        highSeverityEvents: events.filter(e => e.severity === 'high').length,
        mediumSeverityEvents: events.filter(e => e.severity === 'medium').length,
        lowSeverityEvents: events.filter(e => e.severity === 'low').length,
        totalCost: events.reduce((sum, e) => sum + (e.cost || 0), 0),
        avgResolutionDays: events.filter(e => e.status === 'closed' && e.resolvedTime && e.createdTime).reduce((sum, e) => {
            const created = new Date(e.createdTime);
            const resolved = new Date(e.resolvedTime);
            return sum + (resolved - created) / (1000 * 60 * 60 * 24);
        }, 0) / events.filter(e => e.status === 'closed').length || 0
    };
    
    const data = events.map(e => {
        // 计算解决天数
        const resolutionDays = e.status === 'closed' && e.resolvedTime && e.createdTime 
            ? Math.ceil((new Date(e.resolvedTime) - new Date(e.createdTime)) / (1000 * 60 * 60 * 24))
            : '';
            
        // 生成状态历史
        const statusHistory = [];
        if (e.status === 'closed') {
            statusHistory.push('创建→调查→处理→验证→关闭');
        } else if (e.status === 'verifying') {
            statusHistory.push('创建→调查→处理→验证');
        } else if (e.status === 'processing') {
            statusHistory.push('创建→调查→处理');
        } else if (e.status === 'investigating') {
            statusHistory.push('创建→调查');
        } else {
            statusHistory.push('创建');
        }
        
        return {
            '事件编号': e.eventNumber,
            '类型': e.typeText,
            '严重级别': e.severityText,
            '状态': e.statusText,
            '样品名称': e.sampleName || '',
            '测试项目': e.testItem || '',
            '描述': e.description,
            '报告人': e.reportedBy,
            '报告日期': e.reportedDate,
            '负责人': e.responsiblePerson,
            '截止日期': e.dueDate,
            '部门': e.department || '',
            '成本': e.cost || 0,
            '影响': e.impact || '',
            '创建时间': e.createdTime,
            '解决时间': e.resolvedTime || '',
            '解决天数': resolutionDays,
            '状态变更历史': statusHistory.join('; '),
            '是否逾期': e.dueDate && new Date(e.dueDate) < new Date() && e.status !== 'closed' ? '是' : '否'
        };
    });
    
    return {
        format: 'excel',
        filename: `质量事件导出_${new Date().toISOString().slice(0, 10)}.xlsx`,
        data: data,
        stats: stats,
        totalRecords: events.length,
        exportTime: new Date().toISOString(),
        sheets: [
            { name: '事件详情', data: data },
            { name: '统计汇总', data: [
                { '指标': '总事件数', '数值': stats.totalEvents },
                { '指标': '已解决事件数', '数值': stats.resolvedEvents },
                { '指标': '解决率', '数值': `${((stats.resolvedEvents / stats.totalEvents) * 100).toFixed(1)}%` },
                { '指标': '高严重级别事件', '数值': stats.highSeverityEvents },
                { '指标': '中严重级别事件', '数值': stats.mediumSeverityEvents },
                { '指标': '低严重级别事件', '数值': stats.lowSeverityEvents },
                { '指标': '总成本', '数值': `¥${stats.totalCost}` },
                { '指标': '平均解决天数', '数值': `${stats.avgResolutionDays.toFixed(1)}天` }
            ]}
        ]
    };
}

function exportToPDF(events) {
    // 计算详细的统计信息
    const stats = {
        totalEvents: events.length,
        resolvedEvents: events.filter(e => e.status === 'closed').length,
        investigatingEvents: events.filter(e => e.status === 'investigating').length,
        processingEvents: events.filter(e => e.status === 'processing').length,
        verifyingEvents: events.filter(e => e.status === 'verifying').length,
        highSeverityEvents: events.filter(e => e.severity === 'high').length,
        mediumSeverityEvents: events.filter(e => e.severity === 'medium').length,
        lowSeverityEvents: events.filter(e => e.severity === 'low').length,
        totalCost: events.reduce((sum, e) => sum + (e.cost || 0), 0),
        avgResolutionDays: events.filter(e => e.status === 'closed' && e.resolvedTime && e.createdTime).reduce((sum, e) => {
            const created = new Date(e.createdTime);
            const resolved = new Date(e.resolvedTime);
            return sum + (resolved - created) / (1000 * 60 * 60 * 24);
        }, 0) / events.filter(e => e.status === 'closed').length || 0,
        overdueEvents: events.filter(e => e.dueDate && new Date(e.dueDate) < new Date() && e.status !== 'closed').length
    };
    
    // 按类型分组统计
    const typeStats = {};
    events.forEach(e => {
        if (!typeStats[e.typeText]) {
            typeStats[e.typeText] = { count: 0, resolved: 0, cost: 0 };
        }
        typeStats[e.typeText].count++;
        if (e.status === 'closed') typeStats[e.typeText].resolved++;
        typeStats[e.typeText].cost += (e.cost || 0);
    });
    
    // 按部门分组统计
    const departmentStats = {};
    events.forEach(e => {
        const dept = e.department || '未分类';
        if (!departmentStats[dept]) {
            departmentStats[dept] = { count: 0, resolved: 0, cost: 0 };
        }
        departmentStats[dept].count++;
        if (e.status === 'closed') departmentStats[dept].resolved++;
        departmentStats[dept].cost += (e.cost || 0);
    });
    
    // 生成PDF内容结构
    const pdfContent = {
        title: '质量事件报告',
        subtitle: `生成时间: ${new Date().toLocaleString('zh-CN')}`,
        sections: [
            {
                title: '执行摘要',
                content: [
                    `总事件数: ${stats.totalEvents}`,
                    `已解决事件: ${stats.resolvedEvents} (${((stats.resolvedEvents / stats.totalEvents) * 100).toFixed(1)}%)`,
                    `调查中事件: ${stats.investigatingEvents}`,
                    `处理中事件: ${stats.processingEvents}`,
                    `验证中事件: ${stats.verifyingEvents}`,
                    `逾期事件: ${stats.overdueEvents}`,
                    `总成本: ¥${stats.totalCost}`,
                    `平均解决时间: ${stats.avgResolutionDays.toFixed(1)}天`
                ]
            },
            {
                title: '严重级别分布',
                content: [
                    `高严重级别: ${stats.highSeverityEvents} (${((stats.highSeverityEvents / stats.totalEvents) * 100).toFixed(1)}%)`,
                    `中严重级别: ${stats.mediumSeverityEvents} (${((stats.mediumSeverityEvents / stats.totalEvents) * 100).toFixed(1)}%)`,
                    `低严重级别: ${stats.lowSeverityEvents} (${((stats.lowSeverityEvents / stats.totalEvents) * 100).toFixed(1)}%)`
                ]
            },
            {
                title: '事件类型分析',
                content: Object.entries(typeStats).map(([type, stat]) => 
                    `${type}: ${stat.count}个事件, ${stat.resolved}个已解决, 总成本¥${stat.cost}`
                )
            },
            {
                title: '部门分析',
                content: Object.entries(departmentStats).map(([dept, stat]) => 
                    `${dept}: ${stat.count}个事件, ${stat.resolved}个已解决, 总成本¥${stat.cost}`
                )
            }
        ],
        eventDetails: events.map(e => ({
            eventNumber: e.eventNumber,
            type: e.typeText,
            severity: e.severityText,
            status: e.statusText,
            description: e.description,
            reportedBy: e.reportedBy,
            responsiblePerson: e.responsiblePerson,
            department: e.department || '未分类',
            cost: e.cost || 0,
            createdTime: e.createdTime,
            resolvedTime: e.resolvedTime || '未解决',
            resolutionDays: e.status === 'closed' && e.resolvedTime && e.createdTime 
                ? Math.ceil((new Date(e.resolvedTime) - new Date(e.createdTime)) / (1000 * 60 * 60 * 24))
                : 'N/A',
            isOverdue: e.dueDate && new Date(e.dueDate) < new Date() && e.status !== 'closed' ? '是' : '否'
        }))
    };
    
    return {
        format: 'pdf',
        filename: `质量事件报告_${new Date().toISOString().slice(0, 10)}.pdf`,
        data: events,
        content: pdfContent,
        summary: stats,
        typeStats: typeStats,
        departmentStats: departmentStats,
        exportTime: new Date().toISOString(),
        totalRecords: events.length
    };
}

// 高级导出功能
mockApi.exportQualityEventsAdvanced = function(format = 'json', options = {}) {
    return new Promise((resolve) => {
        setTimeout(() => {
            let events = [...mockData.qualityEvents];
            
            // 应用过滤器
            if (options.filters) {
                const filters = options.filters;
                if (filters.startDate) {
                    events = events.filter(e => new Date(e.createdTime) >= new Date(filters.startDate));
                }
                if (filters.endDate) {
                    events = events.filter(e => new Date(e.createdTime) <= new Date(filters.endDate));
                }
                if (filters.department) {
                    events = events.filter(e => e.department === filters.department);
                }
                if (filters.type) {
                    events = events.filter(e => e.type === filters.type);
                }
                if (filters.severity) {
                    events = events.filter(e => e.severity === filters.severity);
                }
                if (filters.status) {
                    events = events.filter(e => e.status === filters.status);
                }
            }
            
            // 应用排序
            if (options.sortBy) {
                events.sort((a, b) => {
                    let aVal = a[options.sortBy];
                    let bVal = b[options.sortBy];
                    
                    if (options.sortBy.includes('Date') || options.sortBy.includes('Time')) {
                        aVal = new Date(aVal);
                        bVal = new Date(bVal);
                    }
                    
                    if (options.sortOrder === 'desc') {
                        return bVal > aVal ? 1 : -1;
                    } else {
                        return aVal > bVal ? 1 : -1;
                    }
                });
            }
            
            // 应用分页
            let paginatedEvents = events;
            if (options.page && options.pageSize) {
                const start = (options.page - 1) * options.pageSize;
                const end = start + options.pageSize;
                paginatedEvents = events.slice(start, end);
            }
            
            // 根据格式导出
            let exportData;
            const exportTime = new Date().toISOString();
            
            switch (format.toLowerCase()) {
                case 'csv':
                    exportData = exportToCSV(paginatedEvents);
                    break;
                case 'excel':
                    exportData = exportToExcel(paginatedEvents);
                    break;
                case 'pdf':
                    exportData = exportToPDF(paginatedEvents);
                    break;
                case 'json':
                default:
                    exportData = {
                        format: 'json',
                        data: paginatedEvents,
                        totalRecords: events.length,
                        exportTime: exportTime,
                        filters: options.filters || {},
                        pagination: options.page ? {
                            page: options.page,
                            pageSize: options.pageSize,
                            totalPages: Math.ceil(events.length / options.pageSize),
                            hasNext: options.page * options.pageSize < events.length,
                            hasPrevious: options.page > 1
                        } : null
                    };
            }
            
            // 添加元数据
            exportData.metadata = {
                exportTime: exportTime,
                totalRecords: events.length,
                exportedRecords: paginatedEvents.length,
                format: format.toLowerCase(),
                filters: options.filters || {},
                sortBy: options.sortBy || 'createdTime',
                sortOrder: options.sortOrder || 'desc'
            };
            
            resolve(exportData);
        }, 800);
    });
};

// 批量导出功能
mockApi.exportQualityEventsBatch = function(formats = ['json'], options = {}) {
    return new Promise((resolve) => {
        const promises = formats.map(format => mockApi.exportQualityEventsAdvanced(format, options));
        Promise.all(promises).then(results => {
            resolve({
                batchExport: true,
                formats: formats,
                results: results,
                exportTime: new Date().toISOString()
            });
        });
    });
};

// 导出模板下载
mockApi.getExportTemplate = function(format = 'excel') {
    return new Promise((resolve) => {
        setTimeout(() => {
            const templateData = [
                {
                    '事件编号': 'QE-2024-0001',
                    '类型': '异常结果',
                    '严重级别': '高',
                    '状态': '调查中',
                    '样品名称': '样品A',
                    '测试项目': 'pH值',
                    '描述': '测试结果超出标准范围',
                    '报告人': '张三',
                    '报告日期': '2024-01-01',
                    '负责人': '李四',
                    '截止日期': '2024-01-15',
                    '部门': '测试部',
                    '成本': 1000,
                    '影响': '影响生产计划',
                    '创建时间': '2024-01-01T09:00:00Z',
                    '解决时间': '',
                    '解决天数': '',
                    '状态变更历史': '创建→调查',
                    '是否逾期': '否'
                }
            ];
            
            let template;
            switch (format.toLowerCase()) {
                case 'csv':
                    template = exportToCSV(templateData);
                    break;
                case 'excel':
                    template = exportToExcel(templateData);
                    break;
                default:
                    template = {
                        format: 'json',
                        data: templateData,
                        template: true
                    };
            }
            
            resolve({
                ...template,
                filename: `质量事件导入模板_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`,
                isTemplate: true
            });
        }, 300);
    });
};

// 质量事件工作流和审批API函数

// 获取质量事件工作流模板
mockApi.getQualityEventWorkflows = function() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockData.qualityEventWorkflows.filter(w => w.isActive));
        }, 300);
    });
};

// 获取工作流模板详情
mockApi.getQualityEventWorkflowById = function(workflowId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const workflow = mockData.qualityEventWorkflows.find(w => w.id === workflowId && w.isActive);
            if (workflow) {
                resolve(workflow);
            } else {
                reject(new Error('工作流模板不存在'));
            }
        }, 300);
    });
};

// 创建工作流实例
mockApi.createWorkflowInstance = function(workflowId, eventId, severity) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const workflow = mockData.qualityEventWorkflows.find(w => w.id === workflowId && w.isActive);
                if (!workflow) {
                    reject(new Error('工作流模板不存在'));
                    return;
                }
                
                // 根据严重程度确定需要的步骤
                const requiredSteps = workflow.severityMapping[severity] || workflow.steps.map(s => s.id);
                const filteredSteps = workflow.steps.filter(step => requiredSteps.includes(step.id));
                
                // 生成新的实例ID
                const lastId = mockData.workflowInstances.reduce((maxId, instance) => {
                    const idNum = parseInt(instance.id.split('-')[2]);
                    return idNum > maxId ? idNum : maxId;
                }, 0);
                const newId = `WI-${new Date().getFullYear()}-${String(lastId + 1).padStart(4, '0')}`;
                
                // 创建工作流实例
                const workflowInstance = {
                    id: newId,
                    workflowId: workflowId,
                    eventId: eventId,
                    currentStep: filteredSteps[0].id,
                    status: 'in_progress',
                    startedAt: new Date().toISOString(),
                    currentStepStartedAt: new Date().toISOString(),
                    dueAt: new Date(Date.now() + filteredSteps[0].dueHours * 60 * 60 * 1000).toISOString(),
                    completedAt: null,
                    steps: filteredSteps.map((step, index) => ({
                        id: step.id,
                        name: step.name,
                        status: index === 0 ? 'in_progress' : 'pending',
                        assignedTo: null,
                        assignedAt: index === 0 ? new Date().toISOString() : null,
                        dueAt: index === 0 ? new Date(Date.now() + step.dueHours * 60 * 60 * 1000).toISOString() : null,
                        completedAt: null,
                        completedBy: null,
                        comments: null
                    }))
                };
                
                mockData.workflowInstances.push(workflowInstance);
                console.log('工作流实例已创建:', workflowInstance);
                resolve(workflowInstance);
            } catch (error) {
                console.error('创建工作流实例失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 获取工作流实例
mockApi.getWorkflowInstance = function(instanceId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const instance = mockData.workflowInstances.find(wi => wi.id === instanceId);
            if (instance) {
                resolve(instance);
            } else {
                reject(new Error('工作流实例不存在'));
            }
        }, 300);
    });
};

// 获取事件的工作流实例
mockApi.getWorkflowInstanceByEventId = function(eventId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const instance = mockData.workflowInstances.find(wi => wi.eventId === eventId);
            resolve(instance);
        }, 300);
    });
};

// 更新工作流步骤
mockApi.updateWorkflowStep = function(instanceId, stepId, updateData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const instance = mockData.workflowInstances.find(wi => wi.id === instanceId);
                if (!instance) {
                    reject(new Error('工作流实例不存在'));
                    return;
                }
                
                const step = instance.steps.find(s => s.id === stepId);
                if (!step) {
                    reject(new Error('工作流步骤不存在'));
                    return;
                }
                
                // 更新步骤信息
                Object.assign(step, updateData);
                
                // 如果步骤完成，更新实例状态
                if (updateData.status === 'completed') {
                    step.completedAt = new Date().toISOString();
                    step.completedBy = updateData.completedBy || '当前用户';
                    
                    // 查找下一个步骤
                    const currentStepIndex = instance.steps.findIndex(s => s.id === stepId);
                    if (currentStepIndex < instance.steps.length - 1) {
                        // 移动到下一个步骤
                        const nextStep = instance.steps[currentStepIndex + 1];
                        instance.currentStep = nextStep.id;
                        instance.currentStepStartedAt = new Date().toISOString();
                        instance.dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 默认24小时
                        nextStep.status = 'in_progress';
                        nextStep.assignedAt = new Date().toISOString();
                    } else {
                        // 所有步骤完成
                        instance.status = 'completed';
                        instance.completedAt = new Date().toISOString();
                    }
                }
                
                console.log('工作流步骤已更新:', step);
                resolve(instance);
            } catch (error) {
                console.error('更新工作流步骤失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 获取审批流程模板
mockApi.getApprovalProcesses = function() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockData.approvalProcesses.filter(p => p.isActive));
        }, 300);
    });
};

// 创建审批实例
mockApi.createApprovalInstance = function(processId, eventId, data) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const process = mockData.approvalProcesses.find(p => p.id === processId && p.isActive);
                if (!process) {
                    reject(new Error('审批流程不存在'));
                    return;
                }
                
                // 评估条件
                const applicableSteps = process.steps.filter(step => {
                    if (!step.condition) return true;
                    // 简单的条件评估
                    if (step.condition.includes('severity')) {
                        return data.severity === 'high' || data.severity === 'critical';
                    }
                    if (step.condition.includes('cost')) {
                        const costLimit = parseInt(step.condition.match(/\d+/)[0]);
                        return (data.cost || 0) > costLimit;
                    }
                    return true;
                });
                
                // 生成新的实例ID
                const lastId = mockData.approvalInstances.reduce((maxId, instance) => {
                    const idNum = parseInt(instance.id.split('-')[2]);
                    return idNum > maxId ? idNum : maxId;
                }, 0);
                const newId = `AI-${new Date().getFullYear()}-${String(lastId + 1).padStart(4, '0')}`;
                
                // 创建审批实例
                const approvalInstance = {
                    id: newId,
                    processId: processId,
                    eventId: eventId,
                    currentStep: applicableSteps[0].id,
                    status: 'in_progress',
                    startedAt: new Date().toISOString(),
                    currentStepStartedAt: new Date().toISOString(),
                    dueAt: new Date(Date.now() + applicableSteps[0].dueHours * 60 * 60 * 1000).toISOString(),
                    completedAt: null,
                    steps: applicableSteps.map((step, index) => ({
                        id: step.id,
                        name: step.name,
                        status: index === 0 ? 'in_progress' : 'pending',
                        assignedTo: null,
                        assignedAt: index === 0 ? new Date().toISOString() : null,
                        dueAt: index === 0 ? new Date(Date.now() + step.dueHours * 60 * 60 * 1000).toISOString() : null,
                        completedAt: null,
                        completedBy: null,
                        comments: null,
                        approved: null
                    }))
                };
                
                mockData.approvalInstances.push(approvalInstance);
                console.log('审批实例已创建:', approvalInstance);
                resolve(approvalInstance);
            } catch (error) {
                console.error('创建审批实例失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 更新审批步骤
mockApi.updateApprovalStep = function(instanceId, stepId, updateData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const instance = mockData.approvalInstances.find(ai => ai.id === instanceId);
                if (!instance) {
                    reject(new Error('审批实例不存在'));
                    return;
                }
                
                const step = instance.steps.find(s => s.id === stepId);
                if (!step) {
                    reject(new Error('审批步骤不存在'));
                    return;
                }
                
                // 更新步骤信息
                Object.assign(step, updateData);
                
                // 如果步骤完成，更新实例状态
                if (updateData.status === 'completed') {
                    step.completedAt = new Date().toISOString();
                    step.completedBy = updateData.completedBy || '当前用户';
                    
                    // 查找下一个步骤
                    const currentStepIndex = instance.steps.findIndex(s => s.id === stepId);
                    if (currentStepIndex < instance.steps.length - 1) {
                        // 移动到下一个步骤
                        const nextStep = instance.steps[currentStepIndex + 1];
                        instance.currentStep = nextStep.id;
                        instance.currentStepStartedAt = new Date().toISOString();
                        instance.dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
                        nextStep.status = 'in_progress';
                        nextStep.assignedAt = new Date().toISOString();
                    } else {
                        // 所有步骤完成
                        instance.status = updateData.approved ? 'approved' : 'rejected';
                        instance.completedAt = new Date().toISOString();
                    }
                }
                
                console.log('审批步骤已更新:', step);
                resolve(instance);
            } catch (error) {
                console.error('更新审批步骤失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 获取审批实例
mockApi.getApprovalInstance = function(instanceId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const instance = mockData.approvalInstances.find(ai => ai.id === instanceId);
            if (instance) {
                resolve(instance);
            } else {
                reject(new Error('审批实例不存在'));
            }
        }, 300);
    });
};

// 获取事件的审批实例
mockApi.getApprovalInstancesByEventId = function(eventId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const instances = mockData.approvalInstances.filter(ai => ai.eventId === eventId);
            resolve(instances);
        }, 300);
    });
};

// 获取工作流模板列表
mockApi.getWorkflowTemplates = function() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockData.workflowTemplates.filter(t => t.isActive));
        }, 300);
    });
};

// 获取工作流模板详情
mockApi.getWorkflowTemplate = function(templateId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const template = mockData.workflowTemplates.find(t => t.templateId === templateId);
            if (template) {
                resolve(template);
            } else {
                reject(new Error('工作流模板不存在'));
            }
        }, 300);
    });
};

// 创建工作流模板
mockApi.createWorkflowTemplate = function(templateData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                // 生成新的模板ID
                const lastId = mockData.workflowTemplates.reduce((maxId, template) => {
                    const idNum = parseInt(template.templateId.split('-')[1]);
                    return idNum > maxId ? idNum : maxId;
                }, 0);
                const newId = `WT-${String(lastId + 1).padStart(3, '0')}`;
                
                // 创建新模板
                const newTemplate = {
                    templateId: newId,
                    name: templateData.name,
                    description: templateData.description,
                    category: templateData.category || '通用流程',
                    steps: templateData.steps || [],
                    createdAt: new Date().toISOString(),
                    createdBy: templateData.createdBy || '当前用户',
                    isActive: true
                };
                
                mockData.workflowTemplates.push(newTemplate);
                console.log('工作流模板已创建:', newTemplate);
                resolve(newTemplate);
            } catch (error) {
                console.error('创建工作流模板失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 更新工作流模板
mockApi.updateWorkflowTemplate = function(templateId, updateData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const template = mockData.workflowTemplates.find(t => t.templateId === templateId);
                if (!template) {
                    reject(new Error('工作流模板不存在'));
                    return;
                }
                
                // 更新模板信息
                Object.assign(template, updateData);
                template.updatedAt = new Date().toISOString();
                template.updatedBy = updateData.updatedBy || '当前用户';
                
                console.log('工作流模板已更新:', template);
                resolve(template);
            } catch (error) {
                console.error('更新工作流模板失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 删除工作流模板
mockApi.deleteWorkflowTemplate = function(templateId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const templateIndex = mockData.workflowTemplates.findIndex(t => t.templateId === templateId);
                if (templateIndex === -1) {
                    reject(new Error('工作流模板不存在'));
                    return;
                }
                
                // 软删除（标记为非活动）
                mockData.workflowTemplates[templateIndex].isActive = false;
                mockData.workflowTemplates[templateIndex].deletedAt = new Date().toISOString();
                mockData.workflowTemplates[templateIndex].deletedBy = '当前用户';
                
                console.log('工作流模板已删除:', templateId);
                resolve({ success: true, message: '工作流模板删除成功' });
            } catch (error) {
                console.error('删除工作流模板失败:', error);
                reject(error);
            }
        }, 500);
    });
};

// 导出模拟API
globalThis.mockApi = mockApi;