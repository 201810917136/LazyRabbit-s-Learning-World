# 英语成长精灵 MVP 设计文档

- 日期：2026-08-23
- 状态：待用户评审

## Goal

做一个个人自用的英语学习 + 宠物养成网站。每天学习一句地道英语表达，完成后获得积分，积分用于给宠物买食物和装扮，形成"学习 -> 奖励 -> 陪伴"的正向循环。

## Context

- 个人自用，不开放多人使用，不做完整登录
- 手机优先，电脑浏览器自适应
- 英语水平定位为初级，每天投入 10-15 分钟
- 每日句子由 DeepSeek 生成，失败时用内置句库兜底
- 宠物采用现代冒险精灵 2D 风格，数据结构预留 3D 资产位
- 未来要演进成"真老师"：基于学习记录做个性化教学

## Constraints

- 技术栈：Next.js + TypeScript 全栈
- 数据库：开发用 SQLite，生产用 Postgres，统一走 Prisma
- LLM API key 只放在服务端环境变量，不进入前端和代码仓库
- 宠物是正向激励，不做饥饿惩罚
- 不使用英文变量名命名中文项目里的中文概念
- lint / format / type check / 测试全部通过才算完成

## Done When

- 手机和电脑浏览器都能正常使用
- 每天能生成并保存一句英语表达，失败时有兜底
- 完成打卡、积分入账、宠物状态、商店消费全链路可用
- 学习历史、连续打卡、积分流水可查看
- 有首次访问口令，数据不会对陌生人开放
- 测试通过，lint / format / type check 通过

## MVP 范围

### 包含

- 口令页：首次访问输入 `ACCESS_TOKEN`，通过后进入主站
- 首页：今日课程入口、宠物状态、积分余额、连续打卡
- 学习页：DeepSeek 生成今日句子，展示句子、中文释义、发音提示、使用场景，支持浏览器 TTS 朗读
- 完成打卡：跟读后自我确认完成，获得积分
- 宠物页：现代冒险精灵，有心情、经验、成长阶段；学习会提升心情，喂食/装扮会改变状态
- 商店页：食物和装扮两类商品，积分购买，食物可重复购买，装扮一次购买可穿戴
- 记录页：学习历史、连续打卡、积分流水

### 不包含

- 登录和多用户
- 语音评测和录音回放
- 3D 宠物模型
- 多个老师、多个领域
- 饥饿惩罚、宠物离线变化
- 句子难度反馈按钮

## 用户流程

1. 首次访问，输入口令
2. 进入首页，看到今日课程、宠物和积分
3. 打开今日学习页，听发音、看释义、跟读
4. 点击"完成跟读打卡"，积分入账
5. 宠物心情和成长进度更新
6. 到商店用积分购买食物或装扮
7. 到宠物页喂食或穿装扮
8. 到记录页查看历史、streak 和积分流水

## 页面结构

- 口令页：单输入框 + 验证
- 首页：老师卡片、宠物摘要、积分、streak
- 学习页：句子卡片、TTS 播放、释义、场景、完成按钮
- 宠物页：宠物展示、心情条、经验条、喂食/装扮入口
- 记录页：streak 汇总、学习历史列表、积分流水
- 商店页：食物/装扮切换、商品卡片、购买按钮

底部导航共 5 项：首页、学习、宠物、记录、商店。

## 数据模型

### 学习链

| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| Teacher | name, domain, avatar | 老师基础信息，第一版只有英语老师 |
| Curriculum | teacherId, name, targetLevel, llmPromptConfig | 课程配置，第一版为"英语口语入门" |
| Lesson | curriculumId, lessonDate, sentence, translation, phonetic, usage, source, fallbackReason, generatedAt | 每日一课，`(curriculumId, lessonDate)` 唯一 |
| ActivityRecord | lessonId, date, status, completedAt, pointsEarned | 学习记录，streak 由此计算 |

### 积分和宠物

| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| PointsTransaction | activityRecordId, type, amount, balanceAfter, description | 积分流水，`(activityRecordId, type)` 唯一防重复 |
| Pet | speciesId, name, mood, exp, growthStage | 当前宠物状态 |
| PetSpecies | name, base2dAsset, evolutionConfig, model3dPath | 宠物品种，预留 3D 字段 |
| PetEvent | petId, type, effectJson, pointsCost | 喂食、装扮、学习状态变化日志 |
| Inventory | petId, shopItemId, quantity, isEquipped | 已购物品，装扮支持穿戴/卸下 |
| ShopItem | name, category, price, effectJson, isRepeatable, asset | 商店商品 |

### 配置

| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| AppSetting | key, value | 时区、默认老师等运行配置 |

首次启动通过 seed 写入：1 位英语老师、1 门课程、1 只宠物、若干商店商品。

## 技术方案

- Next.js App Router + TypeScript
- Prisma ORM：开发 SQLite，生产 Postgres
- DeepSeek：OpenAI 兼容接口，服务端 API Route 调用，统一 Provider 抽象
- 浏览器 Web Speech API 做 TTS，不支持时隐藏播放按钮
- 无登录，使用 `ACCESS_TOKEN` 环境变量做单入口门禁
- 底部导航移动端优先，桌面端同页面自适应

## 关键规则

- 同一 `curriculumId + lessonDate` 只生成一次句子，生成失败用内置句库兜底并记录 `fallbackReason`
- 完成打卡与积分入账在同一事务中完成，重复请求通过唯一索引防重
- 商店购买在同一事务中完成扣分和入库，余额不足直接拒绝
- streak 按 Asia/Shanghai 自然日计算，连续天数取最近连续完成的日历日
- 宠物成长按经验值推进，累计完成 7 天进入下一成长阶段；喂食有冷却，防止刷分
- 宠物只做正向反馈，不学习不惩罚、不饥饿

## 错误处理

- DeepSeek 超时/失败：重试一次，仍失败则使用内置句库
- LLM 返回格式非法：重新生成或兜底
- 积分不足：购买按钮禁用并提示余额不足
- TTS 不支持：隐藏播放按钮，不阻塞学习
- 网络错误：页面显示重试入口，不丢本地操作状态

## 测试计划

- 单元测试：积分计算、streak 计算、LLM 响应解析、fallback 逻辑
- 集成测试：完成打卡入账、商店购买、喂食冷却、装扮穿戴
- 端到端冒烟：口令进入、生成句子、完成打卡、宠物状态变化

## 未来演进

- "真老师"：在现有学习记录基础上增加诊断、练习、反馈、复习
- 多老师、多领域：英语之后接入编程、生活打卡
- 语音评测：替换自我确认完成，进入真正口语反馈
- 3D 宠物：通过 `PetSpecies.model3dPath` 加载 GLTF 模型
- 多用户：增加 User 表，现有表补充 owner 关系

## 关键决策记录

- 技术栈选 Next.js 全栈而不是前后端分离，降低 MVP 维护成本
- 数据库选 Postgres 而不是 SQLite 单文件，保证云部署数据同步
- LLM 选 DeepSeek，统一 OpenAI 兼容接口，后期可换 provider
- 宠物 2D 起步、预留 3D，不在 MVP 引入建模成本
- 无登录但加访问口令，避免公开部署后数据裸奔
