package com.lims;

import javax.mail.*;
import javax.mail.internet.*;
import java.sql.*;
import java.util.Date;
import java.util.Properties;
import java.util.logging.Logger;

/**
 * 简化版通知系统调试工具
 * 不依赖Spring Boot，直接使用JDBC和JavaMail API
 */
public class SimpleNotificationDebugger {
    
    private static final Logger logger = Logger.getLogger(SimpleNotificationDebugger.class.getName());
    
    // 数据库连接信息
    private static final String DB_URL = "jdbc:mysql://localhost:3306/lims?useSSL=false&serverTimezone=UTC&characterEncoding=utf8";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "123456";
    
    // 邮件服务器配置
    private static final String SMTP_HOST = "smtp.example.com";
    private static final String SMTP_PORT = "587";
    private static final String SMTP_USERNAME = "lims@example.com";
    private static final String SMTP_PASSWORD = "password";
    private static final boolean SMTP_AUTH = true;
    private static final boolean SMTP_STARTTLS = true;
    
    public static void main(String[] args) {
        logger.info("===== 启动简化版通知系统调试工具 =====");
        
        try {
            // 1. 测试数据库连接
            logger.info("测试1: 数据库连接测试");
            try (Connection conn = getConnection()) {
                logger.info("数据库连接成功!");
            }
            
            // 2. 测试创建通知记录
            logger.info("测试2: 创建通知记录");
            Long notificationId = createNotification(
                    "admin", 
                    "admin@lims.com",
                    "SYSTEM_NOTICE",
                    "调试通知",
                    "这是一个使用简化调试工具创建的系统通知，时间: " + new Date()
            );
            logger.info("通知创建成功，ID: " + notificationId);
            
            // 3. 测试发送邮件
            logger.info("测试3: 发送邮件通知");
            boolean emailSent = sendEmail(
                    "admin@lims.com",
                    "邮件测试通知",
                    "这是一封测试邮件，用于调试SMTP配置。\n\n时间: " + new Date()
            );
            if (emailSent) {
                logger.info("邮件发送成功!");
                // 更新通知邮件发送状态
                updateEmailSentStatus(notificationId, true);
            } else {
                logger.warning("邮件发送失败，请检查SMTP配置");
            }
            
            // 4. 查询通知记录
            logger.info("测试4: 查询通知记录");
            queryNotifications("admin");
            
            logger.info("===== 通知系统调试完成 =====");
            
        } catch (Exception e) {
            logger.severe("调试过程中发生错误: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /**
     * 获取数据库连接
     */
    private static Connection getConnection() throws SQLException, ClassNotFoundException {
        Class.forName("com.mysql.cj.jdbc.Driver");
        return DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
    }
    
    /**
     * 创建通知记录
     */
    private static Long createNotification(String userId, String userEmail, String type, String title, String content) throws Exception {
        String sql = "INSERT INTO notifications (user_id, user_email, notification_type, title, content, is_read, is_email_sent, created_time) VALUES (?, ?, ?, ?, ?, false, false, NOW())";
        
        try (Connection conn = getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            pstmt.setString(1, userId);
            pstmt.setString(2, userEmail);
            pstmt.setString(3, type);
            pstmt.setString(4, title);
            pstmt.setString(5, content);
            
            pstmt.executeUpdate();
            
            try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    return generatedKeys.getLong(1);
                }
            }
            
            throw new SQLException("创建通知失败，无法获取生成的ID");
        }
    }
    
    /**
     * 更新邮件发送状态
     */
    private static void updateEmailSentStatus(Long notificationId, boolean isSent) throws Exception {
        String sql = "UPDATE notifications SET is_email_sent = ? WHERE id = ?";
        
        try (Connection conn = getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setBoolean(1, isSent);
            pstmt.setLong(2, notificationId);
            
            pstmt.executeUpdate();
            logger.info("通知邮件发送状态更新成功，ID: " + notificationId + ", 状态: " + isSent);
        }
    }
    
    /**
     * 查询用户的通知
     */
    private static void queryNotifications(String userId) throws Exception {
        String sql = "SELECT id, notification_type, title, content, is_read, is_email_sent, created_time FROM notifications WHERE user_id = ? ORDER BY created_time DESC";
        
        try (Connection conn = getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setString(1, userId);
            
            try (ResultSet rs = pstmt.executeQuery()) {
                int count = 0;
                while (rs.next()) {
                    count++;
                    logger.info(String.format("通知 #%d: ID=%d, 类型=%s, 标题=%s, 是否已读=%s, 邮件已发送=%s, 创建时间=%s",
                            count,
                            rs.getLong("id"),
                            rs.getString("notification_type"),
                            rs.getString("title"),
                            rs.getBoolean("is_read"),
                            rs.getBoolean("is_email_sent"),
                            rs.getTimestamp("created_time")
                    ));
                }
                logger.info("用户 "+ userId +" 共有 " + count + " 条通知");
            }
        }
    }
    
    /**
     * 发送邮件
     */
    private static boolean sendEmail(String to, String subject, String content) {
        try {
            Properties props = new Properties();
            props.put("mail.smtp.host", SMTP_HOST);
            props.put("mail.smtp.port", SMTP_PORT);
            props.put("mail.smtp.auth", SMTP_AUTH);
            props.put("mail.smtp.starttls.enable", SMTP_STARTTLS);
            
            // 创建认证器
            Authenticator auth = new Authenticator() {
                protected PasswordAuthentication getPasswordAuthentication() {
                    return new PasswordAuthentication(SMTP_USERNAME, SMTP_PASSWORD);
                }
            };
            
            Session session = Session.getInstance(props, auth);
            
            // 创建邮件消息
            Message message = new MimeMessage(session);
            message.setFrom(new InternetAddress(SMTP_USERNAME));
            message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(to));
            message.setSubject(subject);
            message.setText(content);
            message.setSentDate(new Date());
            
            logger.info("准备发送邮件到: " + to + ", 主题: " + subject);
            // 发送邮件
            Transport.send(message);
            logger.info("邮件发送成功");
            return true;
            
        } catch (Exception e) {
            logger.severe("发送邮件失败: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}