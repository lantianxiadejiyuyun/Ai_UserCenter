# AI数据库中间层设计方案

## 项目概述
为AI一体化工作台设计一个统一的数据访问中间层，用于处理AI功能与数据库交互，重点支持邮件管理功能。

## 架构设计

### 1. 中间层架构概览

```
┌─────────────────────────────────────────────────────────┐
│                   应用层 (Spring Boot)                   │
├─────────────────────────────────────────────────────────┤
│              AI数据库中间层 (AI Data Layer)              │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  AI服务接口  │  │  数据验证器  │  │  权限管理器  │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  查询构建器  │  │  缓存管理器  │  │  事务管理器  │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
├─────────────────────────────────────────────────────────┤
│              持久化层 (Repository/DAO)                   │
├─────────────────────────────────────────────────────────┤
│              数据库层 (PostgreSQL)                       │
└─────────────────────────────────────────────────────────┘
```

### 2. 核心组件设计

#### 2.1 AI服务接口层
```java
// AI数据库操作统一接口
public interface AIDatabaseService {
    // 邮件相关操作
    AIResponse<Email> processEmailQuery(String query, AIContext context);
    AIResponse<List<Email>> batchProcessEmails(List<String> queries);

    // AI增强的CRUD操作
    AIResponse<T> intelligentCreate(T entity);
    AIResponse<T> intelligentUpdate(Long id, T entity);
    AIResponse<List<T>> intelligentSearch(SearchCriteria criteria);
}
```

#### 2.2 邮件数据模型
```java
@Entity
@Table(name = "emails")
public class Email {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private String sender;

    @Column(nullable = false)
    private String recipient;

    @Column(name = "sent_date")
    private LocalDateTime sentDate;

    @Column(length = 20)
    private String status; // DRAFT, SENT, RECEIVED, ARCHIVED

    @Column(columnDefinition = "TEXT")
    private String aiSummary; // AI生成的摘要

    @Column(columnDefinition = "TEXT")
    private String aiTags; // AI生成的标签

    @Column(name = "is_important")
    private Boolean isImportant = false;

    // 自动分类字段
    @Column(name = "ai_category")
    private String aiCategory;

    // 关联附件
    @OneToMany(mappedBy = "email", cascade = CascadeType.ALL)
    private List<EmailAttachment> attachments;
}
```

### 3. AI增强的邮件API设计

#### 3.1 REST API端点

**邮件管理基础API**
```
POST   /api/ai/emails/compose           # AI辅助写邮件
POST   /api/ai/emails/send              # AI优化发送
GET    /api/ai/emails/{id}              # 获取邮件详情
PUT    /api/ai/emails/{id}              # 更新邮件
DELETE /api/ai/emails/{id}              # 删除邮件
```

**AI智能功能API**
```
POST   /api/ai/emails/analyze           # AI分析邮件内容
POST   /api/ai/emails/classify          # AI分类邮件
POST   /api/ai/emails/summary           # AI生成摘要
POST   /api/ai/emails/suggest-reply     # AI建议回复
GET    /api/ai/emails/smart-search      # AI智能搜索
POST   /api/ai/emails/batch-process     # 批量处理
```

**邮件查询API**
```
GET    /api/ai/emails/inbox             # 收件箱
GET    /api/ai/emails/sent              # 已发送
GET    /api/ai/emails/drafts            # 草稿箱
GET    /api/ai/emails/archive           # 归档
```

#### 3.2 核心API实现示例

**AI辅助邮件撰写**
```java
@RestController
@RequestMapping("/api/ai/emails")
public class AIEmailController {

    @Autowired
    private AIEmailService aiEmailService;

    @PostMapping("/compose")
    public ResponseEntity<AIResponse<Email>> composeEmail(
            @RequestBody AIEmailComposeRequest request) {

        AIResponse<Email> response = aiEmailService.composeWithAI(
            request.getTopic(),
            request.getRecipients(),
            request.getTone(),
            request.getKeyPoints()
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/suggest-reply")
    public ResponseEntity<AIResponse<String>> suggestReply(
            @PathVariable Long id,
            @RequestBody ReplyRequest request) {

        AIResponse<String> response = aiEmailService.generateReplySuggestion(
            id,
            request.getReplyType(),
            request.getCustomInstructions()
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/smart-search")
    public ResponseEntity<AIResponse<List<Email>>> smartSearch(
            @RequestParam String query,
            @RequestParam(defaultValue = "20") int limit) {

        AIResponse<List<Email>> response = aiEmailService.smartSearch(
            query,
            limit
        );

        return ResponseEntity.ok(response);
    }
}
```

### 4. 数据库表设计

#### 4.1 邮件主表
```sql
CREATE TABLE emails (
    id BIGSERIAL PRIMARY KEY,
    subject VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    sender VARCHAR(255) NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    sent_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL CHECK (status IN ('DRAFT', 'SENT', 'RECEIVED', 'ARCHIVED')),

    -- AI增强字段
    ai_summary TEXT,
    ai_tags VARCHAR(1000),
    ai_category VARCHAR(100),
    is_important BOOLEAN DEFAULT FALSE,
    ai_sentiment VARCHAR(50), -- positive, negative, neutral
    ai_priority INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_emails_sender ON emails(sender);
CREATE INDEX idx_emails_status ON emails(status);
CREATE INDEX idx_emails_category ON emails(ai_category);
CREATE INDEX idx_emails_date ON emails(sent_date DESC);
```

#### 4.2 AI分析结果缓存表
```sql
CREATE TABLE ai_analysis_cache (
    id BIGSERIAL PRIMARY KEY,
    email_id BIGINT REFERENCES emails(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL, -- summary, sentiment, category, etc.
    result TEXT NOT NULL,
    model_version VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(email_id, analysis_type)
);

CREATE INDEX idx_ai_cache_email ON ai_analysis_cache(email_id);
CREATE INDEX idx_ai_cache_type ON ai_analysis_cache(analysis_type);
```

#### 4.3 AI操作日志表
```sql
CREATE TABLE ai_operation_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(255),
    operation_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50), -- email, todo, memo, etc.
    entity_id BIGINT,
    prompt TEXT,
    response TEXT,
    tokens_used INTEGER,
    cost DECIMAL(10,6),
    execution_time_ms INTEGER,
    status VARCHAR(50), -- SUCCESS, FAILURE, PARTIAL
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ai_logs_user ON ai_operation_logs(user_id);
CREATE INDEX idx_ai_logs_operation ON ai_operation_logs(operation_type);
CREATE INDEX idx_ai_logs_date ON ai_operation_logs(created_at DESC);
```

### 5. AI中间层核心服务

#### 5.1 AI邮件服务接口
```java
public interface AIEmailService {

    // 基础CRUD操作
    Email saveEmail(Email email);
    Optional<Email> findById(Long id);
    List<Email> findAllByEmail(String email);

    // AI增强功能
    AIResponse<Email> composeWithAI(String topic, List<String> recipients,
                                    String tone, List<String> keyPoints);
    String generateEmailSummary(Long emailId);
    String classifyEmailCategory(Long emailId);
    String analyzeSentiment(Long emailId);

    List<String> generateTags(Long emailId);
    String suggestReply(Long emailId, String replyType, String customInstructions);

    // 智能搜索
    List<Email> smartSearch(String query, int limit);

    // 批量处理
    AIResponse<BatchOperationResult> batchProcess(List<Long> emailIds,
                                                 String operation);
}
```

#### 5.2 AI数据库中间件
```java
@Component
public class AIDatabaseMiddleware {

    @Autowired
    private AIProviderService aiProviderService;

    @Autowired
    private DatabaseOperationsRepository dbRepository;

    // AI辅助查询构建
    public Query buildSmartQuery(String naturalLanguageQuery,
                                  Class<?> entityClass) {
        // 将自然语言转换为数据库查询
        AIResponse<Query> response = aiProviderService.processQuery(
            naturalLanguageQuery,
            entityClass
        );
        return response.getData();
    }

    // AI数据验证和增强
    public <T> T validateAndEnhance(T entity) {
        // AI验证数据完整性
        // AI增强数据内容
        return entity;
    }

    // AI异常处理建议
    public String suggestFixForException(Exception e) {
        return aiProviderService.analyzeException(e);
    }
}
```

### 6. AI集成策略

#### 6.1 多AI提供商支持
```java
public interface AIProvider {
    String getName();
    String getVersion();

    // 文本处理
    String summarizeText(String text);
    String classifyText(String text, List<String> categories);
    String generateText(String prompt);

    // 邮件特定功能
    String composeEmail(String topic, String tone, List<String> keyPoints);
    String suggestReply(String originalEmail, String context);

    // 向量搜索（用于语义搜索）
    float[] generateEmbedding(String text);
    List<Document> semanticSearch(float[] embedding, int topK);
}
```

#### 6.2 缓存策略
```java
@Component
public class AIResultCache {

    @Cacheable(value = "aiSummaries", key = "#emailId")
    public String getEmailSummary(Long emailId) {
        return aiEmailService.generateEmailSummary(emailId);
    }

    @Cacheable(value = "aiClassifications", key = "#emailId")
    public String getEmailCategory(Long emailId) {
        return aiEmailService.classifyEmailCategory(emailId);
    }

    @CacheEvict(value = {"aiSummaries", "aiClassifications"},
                key = "#email.id")
    public void evictEmailCache(Email email) {
        // 清除相关缓存
    }
}
```

### 7. 安全与权限

#### 7.1 数据访问控制
```java
@Aspect
@Component
public class AIDataAccessControl {

    @Before("@annotation(AIDataOperation)")
    public void checkDataAccess(JoinPoint joinPoint) {
        // 检查用户是否有权限访问特定数据
        // 检查AI操作是否被允许
    }

    @AfterReturning("@annotation(AIDataOperation)")
    public void logAIOperation(JoinPoint joinPoint, Object result) {
        // 记录所有AI操作
        // 审计跟踪
    }
}
```

#### 7.2 数据脱敏
```java
@Component
public class AIDataSanitizer {

    public String sanitizeForAI(String originalContent) {
        // 移除敏感信息（密码、密钥等）
        // 替换个人信息为占位符
        return originalContent;
    }

    public String restoreSensitiveInfo(String aiProcessedContent,
                                        Map<String, String> placeholders) {
        // 恢复被替换的敏感信息
        return aiProcessedContent;
    }
}
```

### 8. 性能优化

#### 8.1 异步处理
```java
@Service
public class AsyncAIProcessor {

    @Async
    public CompletableFuture<String> asyncSummarizeEmail(Long emailId) {
        // 异步生成邮件摘要
        return CompletableFuture.completedFuture(
            aiEmailService.generateEmailSummary(emailId)
        );
    }

    @Async
    public CompletableFuture<Void> batchProcessEmails(List<Long> emailIds) {
        // 批量异步处理邮件
        for (Long id : emailIds) {
            aiEmailService.analyzeEmail(id);
        }
        return CompletableFuture.completedFuture(null);
    }
}
```

#### 8.2 数据库优化
```sql
-- 邮件全文搜索配置
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_emails_content_trgm ON emails
USING gin(content gin_trgm_ops);

CREATE INDEX idx_emails_subject_trgm ON emails
USING gin(subject gin_trgm_ops);

-- 物化视图用于常用查询
CREATE MATERIALIZED VIEW email_stats AS
SELECT
    ai_category,
    COUNT(*) as count,
    AVG(ai_priority) as avg_priority,
    MAX(sent_date) as latest_date
FROM emails
GROUP BY ai_category;

CREATE UNIQUE INDEX ON email_stats(ai_category);
```

### 9. 监控与统计

#### 9.1 AI使用统计
```java
@Entity
@Table(name = "ai_usage_statistics")
public class AIUsageStatistics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate date;
    private String operationType;
    private Long totalCount;
    private Long totalTokens;
    private BigDecimal totalCost;
    private Double avgResponseTime;
    private Integer successRate;
}
```

### 10. 配置管理

#### 10.1 AI配置
```yaml
# application.yml
ai:
  enabled: true
  default-provider: openai
  providers:
    openai:
      api-key: ${OPENAI_API_KEY}
      model: gpt-4
      max-tokens: 2000
      temperature: 0.7
    anthropic:
      api-key: ${ANTHROPIC_API_KEY}
      model: claude-3-sonnet
      max-tokens: 4000

  cache:
    enabled: true
    ttl: 3600

  security:
    data-sanitization: true
    audit-logging: true
```

### 11. 实施计划

#### 阶段一：基础架构 (1-2周)
- [ ] 创建数据库表结构
- [ ] 实现基础CRUD操作
- [ ] 搭建AI中间层框架
- [ ] 集成第一个AI提供商

#### 阶段二：邮件功能 (2-3周)
- [ ] 实现邮件基础API
- [ ] 开发AI辅助撰写功能
- [ ] 实现智能分类和标签
- [ ] 开发智能搜索功能

#### 阶段三：高级功能 (2-3周)
- [ ] 批量处理功能
- [ ] 缓存优化
- [ ] 性能调优
- [ ] 监控和日志

#### 阶段四：测试与优化 (1-2周)
- [ ] 单元测试
- [ ] 集成测试
- [ ] 性能测试
- [ ] 安全审计

### 12. 技术栈总结

**后端技术**
- Spring Boot 3.x
- Spring Data JPA
- PostgreSQL 15+
- Redis (缓存)
- RabbitMQ (异步处理)

**AI集成**
- OpenAI API
- Anthropic Claude API
- Lang4j (AI工具集成)

**监控与运维**
- Prometheus + Grafana
- ELK Stack (日志)
- PostgreSQL Monitoring

## 总结

这个AI数据库中间层设计为邮件管理提供了全面的AI增强功能，同时保持了良好的扩展性和性能。通过分层架构，可以方便地添加更多AI功能和业务模块。