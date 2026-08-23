# 英语成长精灵 MVP 实施计划

- 日期：2026-08-23
- 状态：待用户评审
- 前置文档：`docs/superpowers/specs/2026-08-23-english-pet-mvp-design.md`

## Goal

按设计文档实现一个个人自用的英语学习 + 宠物养成网站，端到端跑通"每日一句 -> 完成打卡 -> 积分 -> 宠物 -> 商店"闭环。

## Context

- 个人自用，无登录，部署到 Railway 类 PaaS
- 手机优先，电脑自适应
- 技术栈：Next.js + TypeScript + Prisma
- 开发库 SQLite，生产库 Postgres
- 每日句子由 DeepSeek 生成，失败走内置句库
- 宠物 2D 起步，数据模型预留 3D

## Constraints

- 不自动创建 git 分支或提交，除非用户明确要求
- 不修改与当前任务无关的文件
- LLM API key、`ACCESS_TOKEN` 只放服务端环境变量
- 每个 slice 完成后运行 lint / format / type check / 测试并报告结果
- 不使用英文变量名命名中文项目里的中文概念

## Done When

- 5 个页面 + 口令页全部可用
- 每日句子生成、打卡、积分、宠物、商店、记录全链路可运行
- 本地 lint / format / type check / 测试通过
- Railway 上部署成功，手机和电脑均可访问
- 无敏感信息进入代码仓库

## Slice 0：项目初始化

### 内容

- 在项目根目录初始化 Next.js：TypeScript、ESLint、App Router、Tailwind、`src/` 目录
- 安装并初始化 Prisma，开发环境使用 SQLite
- 定义设计文档中的全部数据模型
- 编写 seed 脚本：英语老师、口语课程、初始宠物、商店商品
- 配置 `.env.example`：`ACCESS_TOKEN`、`DEEPSEEK_API_KEY`、`DATABASE_URL`
- 实现口令页和访问门禁：`ACCESS_TOKEN` 未配置时本地开发放行，生产环境强制
- 搭建测试框架（Vitest），配置 lint / format / type check 脚本

### 验收

- `npm run dev` 可启动
- 首次访问进入口令页，正确口令进入主站
- seed 后数据库包含老师、课程、宠物、商品
- lint / format / type check 通过

## Slice 1：每日句子 + DeepSeek

### 内容

- 实现 DeepSeek Provider：OpenAI 兼容接口，模型 `deepseek-chat`
- 提示词要求输出 JSON：`sentence`、`phonetic`、`translation`、`usage`
- 用 zod 校验 LLM 返回，失败重试一次，仍失败使用内置句库
- 内置句库至少 20 句，按日期确定性取句，保证同一天兜底内容一致
- 实现 `getOrCreateTodayLesson`：同一天只生成一次，写入 `Lesson`
- 实现 `GET /api/lessons/today`
- 实现学习页：句子、音标、中文释义、使用场景、TTS 播放

### 验收

- 首次打开学习页会生成并保存今日句子
- 重复请求返回同一条句子，不重复调用 DeepSeek
- 模拟 DeepSeek 失败时页面仍能展示兜底句子
- 单元测试覆盖 JSON 解析、兜底、同日幂等

## Slice 2：完成打卡 + 积分

### 内容

- 实现 `POST /api/lessons/today/complete`
- 同一事务写入 `ActivityRecord` 和 `PointsTransaction`，重复请求不重复加分
- 完成后更新宠物心情和经验
- 学习页支持"完成跟读打卡"按钮和已完成状态
- 积分余额从 `PointsTransaction` 汇总，不单独维护一个余额字段

### 验收

- 完成打卡后积分入账，宠物心情提升
- 连续点击完成只加一次分
- 积分流水可查询
- 集成测试覆盖重复完成和积分正确性

## Slice 3：宠物 + 商店

### 内容

- 实现宠物页：宠物展示、心情条、经验条、成长阶段
- 实现商店页：食物/装扮分类、商品列表、购买按钮
- 实现购买接口：扣分 + 写 `Inventory` 同一事务，余额不足拒绝
- 食物支持喂食，有冷却时间，效果写入 `PetEvent`
- 装扮支持穿戴/卸下，更新 `Inventory.isEquipped`
- 成长规则：累计完成 7 天进入下一成长阶段

### 验收

- 购买成功扣分并进入库存
- 余额不足不能购买
- 喂食有冷却，不能连续刷
- 装扮可穿戴和卸下
- 集成测试覆盖余额不足、冷却、穿戴

## Slice 4：首页 + 记录

### 内容

- 实现首页：今日课程卡片、宠物摘要、积分余额、连续打卡
- 实现记录页：streak 汇总、学习历史、积分流水
- streak 按 Asia/Shanghai 自然日计算，不建表，由 `ActivityRecord` 推导
- 空状态：没有历史时显示引导文案

### 验收

- 首页展示今日课程、宠物、积分、streak
- 记录页展示历史句子和积分流水
- 单元测试覆盖跨日、断签、同一天多次的 streak 计算

## Slice 5：响应式打磨

### 内容

- 移动端底部导航，桌面端同页面自适应布局
- TTS 不支持时隐藏播放按钮
- 所有按钮和文字在窄屏不溢出
- 错误状态、加载状态、空状态统一
- 检查颜色、间距、字号，避免一色系或过度装饰

### 验收

- 375px 手机宽度和 1280px 桌面宽度下均无重叠和溢出
- 主要操作按钮在两种尺寸下可点、可读

## Slice 6：部署到 Railway

### 内容

- Prisma provider 切换到 PostgreSQL，生成迁移
- Railway 创建应用和 Postgres，配置 `DATABASE_URL`、`ACCESS_TOKEN`、`DEEPSEEK_API_KEY`
- 生产环境执行迁移和 seed
- 配置构建命令、启动命令、健康检查
- 手机和电脑实际访问验证

### 验收

- Railway 部署成功
- 手机和电脑访问正常，口令生效
- 每日生成、打卡、宠物、商店在线上可用
- 仓库中无 `.env` 或真实 key

## 文件结构

```text
src/
  app/
    access/page.tsx
    (app)/
      layout.tsx
      page.tsx
      learn/page.tsx
      pet/page.tsx
      records/page.tsx
      shop/page.tsx
    api/
      lessons/today/route.ts
      lessons/today/complete/route.ts
      pet/route.ts
      pet/feed/route.ts
      pet/equip/route.ts
      shop/route.ts
      shop/buy/route.ts
  components/
    BottomNav.tsx
    SentenceSpeaker.tsx
  lib/
    db.ts
    llm/deepseek.ts
    llm/fallbackSentences.ts
    services/lessonService.ts
    services/petService.ts
    services/shopService.ts
    utils/streak.ts
prisma/
  schema.prisma
  seed.ts
tests/
  unit/
  integration/
```

## 常用命令

```bash
npm run dev
npm run lint
npm run format
npm run typecheck
npm test
npx prisma db push
npx prisma db seed
```

## 风险与应对

- DeepSeek 不可用：重试 + 内置句库兜底，学习不中断
- Railway 国内访问慢：保留迁移到 VPS 的选项，代码不做平台绑定
- SQLite 到 Postgres 切换：schema 模型保持兼容，切换时更新 provider 并跑迁移
- 无登录公开部署：`ACCESS_TOKEN` 门禁保护，泄露时改环境变量即可
