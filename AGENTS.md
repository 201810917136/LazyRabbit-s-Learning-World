# AGENTS.md

## 项目定位

- 本项目采用 vibe coding 方式开发：用自然语言描述需求，AI 负责实现，人负责定义需求、审查质量、管理过程。
- 目标是让 AI 辅助开发更快且可维护，而不是让 AI 写完所有代码后直接上线。

## 核心工作流

1. 先 plan 后 code：每个任务先产出 PRD 或分阶段计划，复杂任务先进入 Plan mode 澄清需求，再开始写代码。
2. 垂直切片：一次只实现一个小功能 slice，从数据库到 UI 端到端完成并验证，再进入下一个 slice。
3. Prompt 四要素：每个任务必须包含 Goal、Context、Constraints、Done when。
4. 实现-审查-修复：AI 完成后不直接验收，先做 code review，重点检查错误处理、测试覆盖、安全问题和过度设计，再把审查意见交回 coding agent 修复。
5. 文档闭环：每个 slice 完成后更新 docs，记录关键决策、数据流和文件位置，供后续会话引用。
6. 频繁开新会话：一个 coherent 任务使用一个会话；长会话及时 compact 或 fork；AI 卡住时开新会话只诊断不改，必要时用多个 agent 对比诊断。

## 项目规则

- AI 犯同类错误两次后，把教训沉淀进本文件或相关规则文件。
- 代码必须保持整洁：linter、formatter、type check 全部通过，及时删除过期注释。
- 测试是验收的一部分：每个 slice 有单元测试，核心路径有 integration tests；AI 必须实际运行测试并报告结果。
- 不要为了通过而敷衍：禁止临时代码、复制粘贴式堆叠、无视根因的 workaround。
- 不主动修改与当前任务无关的文件。
- 不使用英文变量名命名中文项目中的中文概念。

## 安全边界

- API key、token、密码等敏感信息绝不写入代码或前端，只通过环境变量或 secret manager 注入。
- 支付、鉴权、并发、权限相关代码必须人工 review，不允许 AI 单方面上线。
- 涉及删除或移动文件时，先确认路径和影响范围，不盲目执行破坏性命令。

## 验收标准

- Done when：需求行为真实可用，测试通过，lint/format 通过，无敏感信息泄露，diff 经过 review。
- 上生产前必须确认：schema 已稳定、没有依赖清库的 destructive workflow、核心路径性能合理、Git 和托管配置就绪。
- 方案分界：营销页、内部工具、自用工具可以直接快速上线；多用户 SaaS、支付、实时并发场景必须先做架构评审。

## 常用命令

- `npm run dev` 启动开发服务器
- `npm run lint` / `npm run format:check` / `npm run typecheck` / `npm test` 检查代码
- `npm run db:push` / `npm run db:seed` 初始化数据库
