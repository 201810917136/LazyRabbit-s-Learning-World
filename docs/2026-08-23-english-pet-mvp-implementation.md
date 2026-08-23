# 英语成长精灵 MVP 实现记录

- 日期：2026-08-23
- 状态：本地完成，待 Railway 部署
- 前置文档：
  - `docs/superpowers/specs/2026-08-23-english-pet-mvp-design.md`
  - `docs/superpowers/plans/2026-08-23-english-pet-mvp-plan.md`

## 完成内容

- Next.js 16 + TypeScript + Tailwind 项目初始化
- Prisma + SQLite 数据模型：老师、课程、每日句子、学习记录、积分流水、宠物、库存、商店商品、配置
- seed 数据：英语老师 Mia、英语口语入门、宠物芽芽、4 个商店商品
- `ACCESS_TOKEN` 口令门禁，生产环境强制校验
- DeepSeek 每日句子生成，失败自动使用 20 句内置句库兜底
- 页面：首页、学习、宠物、记录、商店，移动端底部导航
- 浏览器 TTS 朗读句子
- 完成打卡、积分入账、宠物成长、喂食冷却、装扮穿戴、商店购买
- 学习历史、连续打卡、积分流水

## 文件位置

- 页面：`src/app/(app)/`
- API：`src/app/api/`
- 核心服务：`src/lib/services/`
- LLM 与兜底句库：`src/lib/llm/`
- 数据模型与 seed：`prisma/schema.prisma`、`prisma/seed.ts`
- 测试：`tests/`

## 当前验证结果

- format / lint / typecheck 通过
- 19 个测试全部通过
- `next build` 生产构建成功
- 手机 375px 和桌面 1280px 均无横向溢出
- 口令门禁验证：无 cookie 跳转 `/access`，错误 cookie 拒绝，正确 cookie 放行

## 待完成

- 已准备好 `prisma/schema.prod.prisma`、Postgres migration、`build:prod` / `start:prod` 脚本
- 待用户推送 GitHub 并在 Railway 创建项目，配置环境变量后部署
- 手机、电脑线上验收

部署步骤见 `docs/DEPLOY.md`。

## 本地运行

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```
