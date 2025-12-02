package com.lims;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.test.context.ActiveProfiles;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.util.logging.Logger;

/**
 * 邮件配置测试类
 * 专门用于测试JavaMailSender的配置是否正确
 */
@SpringBootTest
@ActiveProfiles("test")
public class MailConfigurationTest {

    private static final Logger logger = Logger.getLogger(MailConfigurationTest.class.getName());

    @Autowired
    private JavaMailSender javaMailSender;

    /**
     * 测试JavaMailSender是否能够正确注入
     */
    @Test
    public void testJavaMailSenderInjection() {
        logger.info("测试JavaMailSender注入...");
        assert javaMailSender != null : "JavaMailSender注入失败！";
        logger.info("JavaMailSender注入成功: " + javaMailSender.getClass().getName());
        
        // 输出JavaMailSender的配置信息（不包含敏感信息）
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            logger.info("成功创建MimeMessage对象，JavaMailSender基本功能正常");
        } catch (Exception e) {
            logger.severe("创建MimeMessage失败: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    /**
     * 测试邮件发送功能
     * 注意：这个测试会实际发送一封测试邮件，请确保配置正确
     */
    @Test
    public void testSendSimpleEmail() {
        logger.info("开始测试邮件发送功能...");
        
        String to = "test@example.com";
        String subject = "LIMS系统 - 邮件配置测试";
        String content = "<h1>邮件配置测试成功</h1><p>这是一封来自LIMS系统的测试邮件，用于验证邮件发送配置是否正确。</p><p>时间: " + new java.util.Date() + "</p>";
        
        try {
            // 创建MimeMessage
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            
            // 设置邮件属性
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true); // true表示HTML格式
            helper.setFrom("lims-system@example.com"); // 发件人地址，应与application.properties中配置一致
            
            logger.info("准备发送测试邮件到: " + to);
            logger.info("邮件主题: " + subject);
            
            // 发送邮件
            javaMailSender.send(mimeMessage);
            
            logger.info("测试邮件发送成功！");
            logger.info("请检查收件邮箱: " + to);
            
        } catch (MessagingException e) {
            logger.severe("邮件发送失败: " + e.getMessage());
            logger.severe("可能的原因:");
            logger.severe("1. SMTP服务器配置错误");
            logger.severe("2. 用户名或密码错误");
            logger.severe("3. 网络连接问题");
            logger.severe("4. SMTP服务器端口未开放");
            logger.severe("5. SMTP服务器需要SSL/TLS但未正确配置");
            e.printStackTrace();
            throw new RuntimeException("邮件发送测试失败", e);
        }
    }

    /**
     * 测试通知邮件格式
     * 模拟发送通知邮件，验证格式和内容是否正确
     */
    @Test
    public void testNotificationEmailFormat() {
        logger.info("测试通知邮件格式...");
        
        String to = "test@example.com";
        String subject = "【LIMS系统】异常结果通知";
        
        // 构建一个模拟的异常结果通知邮件内容
        StringBuilder content = new StringBuilder();
        content.append("<!DOCTYPE html>");
        content.append("<html lang=\"zh-CN\">");
        content.append("<head>");
        content.append("<meta charset=\"UTF-8\">");
        content.append("<style>");
        content.append("body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }");
        content.append(".container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; }");
        content.append(".header { background-color: #1890ff; color: white; padding: 10px; text-align: center; }");
        content.append(".warning { color: #ff4d4f; font-weight: bold; }");
        content.append(".footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }");
        content.append("</style>");
        content.append("</head>");
        content.append("<body>");
        content.append("<div class=\"container\">");
        content.append("<div class=\"header\">");
        content.append("<h2>LIMS系统通知</h2>");
        content.append("</div>");
        content.append("<div class=\"content\">");
        content.append("<p>尊敬的用户：</p>");
        content.append("<p class=\"warning\">您有一条新的异常检测结果需要处理。</p>");
        content.append("<ul>");
        content.append("<li><strong>样品编号：</strong>SAMPLE-12345</li>");
        content.append("<li><strong>检测项目：</strong>TEST-001</li>");
        content.append("<li><strong>检测值：</strong>999.9 mg/L</li>");
        content.append("<li><strong>检测时间：</strong>" + new java.util.Date() + "</li>");
        content.append("</ul>");
        content.append("<p>请及时登录系统查看详情并处理。</p>");
        content.append("</div>");
        content.append("<div class=\"footer\">");
        content.append("<p>此邮件由LIMS系统自动发送，请勿回复。</p>");
        content.append("</div>");
        content.append("</div>");
        content.append("</body>");
        content.append("</html>");
        
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content.toString(), true);
            helper.setFrom("lims-system@example.com");
            
            logger.info("通知邮件格式测试准备完成，邮件内容构建成功");
            logger.info("邮件HTML长度: " + content.length() + " 字符");
            logger.info("如果需要实际发送，请取消注释以下代码行");
            
            // 为了不实际发送邮件，这里注释掉发送代码
            // javaMailSender.send(mimeMessage);
            // logger.info("通知邮件测试发送成功");
            
        } catch (MessagingException e) {
            logger.severe("通知邮件格式测试失败: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("通知邮件格式测试失败", e);
        }
    }
}