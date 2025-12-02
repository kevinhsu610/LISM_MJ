package com.lims;

import com.lims.model.Notification;
import com.lims.model.TestResult;
import com.lims.model.TestStandard;
import com.lims.repository.NotificationRepository;
import com.lims.repository.TestResultRepository;
import com.lims.repository.TestStandardRepository;
import com.lims.service.NotificationService;
import com.lims.service.TestResultService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.logging.Logger;

@SpringBootTest
@ActiveProfiles("test")
public class DebugNotificationTest {

    private static final Logger logger = Logger.getLogger(DebugNotificationTest.class.getName());
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private TestResultService testResultService;
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private TestResultRepository testResultRepository;
    
    @Autowired
    private TestStandardRepository testStandardRepository;
    
    @Test
    public void debugNotificationFlow() {
        logger.info("===== Starting Notification Debug Test =====");
        
        // 1. Create a test standard
        TestStandard standard = new TestStandard();
        standard.setTestItemId("TEST-001");
        standard.setMinValue(10.0);
        standard.setMaxValue(20.0);
        standard.setIsActive(true);
        standard.setUnit("mg/L");
        testStandardRepository.save(standard);
        logger.info("Created test standard: TEST-001 with range 10.0-20.0 mg/L");
        
        // 2. Create an abnormal test result
        TestResult abnormalResult = new TestResult();
        abnormalResult.setSampleId("SAMPLE-DEBUG-001");
        abnormalResult.setTestItemId("TEST-001");
        abnormalResult.setTestValue(25.0); // This should be abnormal (>20.0)
        abnormalResult.setUnit("mg/L");
        abnormalResult.setTestBy("DEBUG_USER");
        
        // 3. Save and auto-audit the result (should trigger notification)
        TestResult savedResult = testResultService.saveAndAutoAuditTestResult(abnormalResult);
        logger.info("Saved test result: " + savedResult.getId());
        logger.info("Result status: " + savedResult.getStatus());
        logger.info("Audit status: " + savedResult.getAuditStatus());
        logger.info("Reason for abnormality: " + savedResult.getReasonForAbnormality());
        
        // 4. Check if notification was created
        List<Notification> notifications = notificationRepository.findByRelatedIdAndRelatedType(savedResult.getId(), "TestResult");
        logger.info("Found " + notifications.size() + " notifications for the test result");
        
        for (Notification notification : notifications) {
            logger.info("Notification ID: " + notification.getId());
            logger.info("Notification type: " + notification.getNotificationType());
            logger.info("Notification title: " + notification.getTitle());
            logger.info("Notification content: " + notification.getContent());
            logger.info("Is email sent: " + notification.getIsEmailSent());
            
            // 5. Test manual notification creation
            notificationService.sendEmailNotification(notification);
            logger.info("Email notification re-sent, check if isEmailSent updated");
        }
        
        // 6. Create a system notification directly
        Notification systemNotification = notificationService.createSystemNotification(
                "admin", 
                "Debug System Notification", 
                "This is a test system notification for debugging purposes");
        logger.info("Created system notification: " + systemNotification.getId());
        
        logger.info("===== Notification Debug Test Completed =====");
    }
    
    @Test
    public void testEmailConfiguration() {
        logger.info("===== Testing Email Configuration =====");
        
        // Create a test notification to verify email sending
        Notification testNotification = new Notification();
        testNotification.setUserId("admin");
        testNotification.setUserEmail("admin@lims.com"); // Update with a real email for testing
        testNotification.setNotificationType(Notification.NotificationType.SYSTEM_NOTICE);
        testNotification.setTitle("Debug Email Test");
        testNotification.setContent("This is a test email to verify SMTP configuration");
        
        try {
            notificationService.sendEmailNotification(testNotification);
            logger.info("Email sending test completed");
        } catch (Exception e) {
            logger.severe("Error sending test email: " + e.getMessage());
            e.printStackTrace();
        }
    }
}