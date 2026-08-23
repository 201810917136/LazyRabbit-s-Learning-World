# Railway 部署指南

## 需要准备

- Railway 账号：https://railway.com ，用 GitHub 登录
- DeepSeek API Key：https://platform.deepseek.com 创建
- 一个访问口令 `ACCESS_TOKEN`，自己选一个长随机串

## 本地环境

编辑 `.env`：

```dotenv
DATABASE_URL="file:./dev.db"
ACCESS_TOKEN="你的访问口令"
DEEPSEEK_API_KEY="sk-你的key"
```

## 推送到 GitHub

```bash
cd D:\LazyRabbit-s-Learning-World
git init
git add .
git commit -m "init: english pet mvp"
git remote add origin https://github.com/你的用户名/你的仓库.git
git push -u origin main
```

`.env` 已被 `.gitignore` 忽略，不会上传。

## Railway 操作

1. `New Project` -> `Deploy from GitHub repo`，选择刚推送的仓库
2. `New` -> `Database` -> `PostgreSQL`，创建数据库
3. 打开应用服务的 `Variables`，添加：

```dotenv
DATABASE_URL=<PostgreSQL 服务里的连接串>
ACCESS_TOKEN=你的访问口令
DEEPSEEK_API_KEY=sk-你的key
```

4. 应用服务 `Settings` -> `Deploy`：
   - Build Command：`npm run build:prod`
   - Start Command：`npm run start:prod`

`start:prod` 会自动执行：

```text
prisma migrate deploy
prisma seed（幂等）
next start
```

## 验证

- 打开 Railway 分配的域名
- 输入 `ACCESS_TOKEN` 进入
- 学习页句子不再显示"来自内置句库"，说明 DeepSeek 已生效

## 注意事项

- 不要修改或提交 `.env`
- 更换 `ACCESS_TOKEN` 后，只需要更新 Railway 环境变量并重新部署
- 如果启动失败，先看 Railway 日志里 `DATABASE_URL` 是否有效、`DEEPSEEK_API_KEY` 是否已配置
