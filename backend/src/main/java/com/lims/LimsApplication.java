package com.lims;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * LIMS系统应用主类
 */
@SpringBootApplication
@EnableAsync // 启用异步任务支持
@EnableJpaRepositories("com.lims.repository") // 启用JPA仓库
@EntityScan("com.lims.model") // 实体扫描
public class LimsApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(LimsApplication.class, args);
    }
}