# GitHub 推送操作指南

## 📋 前置准备

### 1. 检查是否已安装 Git

打开 PowerShell 或 CMD，运行：
```bash
git --version
```

如果显示版本号，说明已安装。如果没有，请先安装：
- 下载地址：https://git-scm.com/download/win
- 安装时选择默认选项即可

### 2. 配置 Git（首次使用需要）

```bash
git config --global user.name "你的名字"
git config --global user.email "your-email@example.com"
```

---

## 🚀 详细操作步骤

### 第一步：进入项目目录

打开 PowerShell 或 CMD，运行：
```bash
cd "d:\cursor需求"
```

### 第二步：初始化 Git 仓库

```bash
git init
```

这会创建一个 `.git` 文件夹（隐藏文件夹）。

### 第三步：添加文件到 Git

```bash
# 添加所有文件
git add .

# 或者只添加后端相关文件（推荐）
git add server.js package.json vercel.json render.yaml
git add public/
git add *.md
git add .gitignore
```

### 第四步：提交代码

```bash
git commit -m "初始化访问统计后端系统"
```

### 第五步：在 GitHub 上创建仓库

1. 登录 https://github.com
2. 点击右上角的 "+" → "New repository"
3. 填写信息：
   - **Repository name**: `beauty-analytics-backend`（或你喜欢的名字）
   - **Description**: `美妆平台访问统计后端系统`
   - **Visibility**: 选择 Public 或 Private
   - **不要勾选** "Initialize this repository with a README"（因为本地已有代码）
4. 点击 "Create repository"

### 第六步：连接远程仓库并推送

GitHub 创建仓库后，会显示推送命令。通常是这样：

```bash
# 添加远程仓库地址（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/beauty-analytics-backend.git

# 推送代码到 GitHub
git branch -M main
git push -u origin main
```

**注意**：
- 如果是第一次推送，GitHub 可能会要求输入用户名和密码
- 密码需要使用 **Personal Access Token**（不是 GitHub 登录密码）

---

## 🔑 获取 GitHub Personal Access Token

如果推送时提示需要密码，需要创建 Token：

### 步骤：
1. 登录 GitHub
2. 点击右上角头像 → **Settings**
3. 左侧菜单最底部 → **Developer settings**
4. 选择 **Personal access tokens** → **Tokens (classic)**
5. 点击 **Generate new token** → **Generate new token (classic)**
6. 填写：
   - **Note**: `用于推送代码`
   - **Expiration**: 选择过期时间（建议 90 天或 No expiration）
   - **勾选权限**: 至少勾选 `repo`（完整仓库访问权限）
7. 点击 **Generate token**
8. **重要**：复制生成的 token（只显示一次！）
9. 推送时，密码框输入这个 token

---

## 📝 完整命令序列（复制粘贴即可）

```bash
# 1. 进入目录
cd "d:\cursor需求"

# 2. 初始化 Git
git init

# 3. 添加文件
git add server.js package.json vercel.json render.yaml public/ *.md .gitignore

# 4. 提交
git commit -m "初始化访问统计后端系统"

# 5. 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/beauty-analytics-backend.git

# 6. 推送到 GitHub
git branch -M main
git push -u origin main
```

---

## ✅ 验证推送成功

推送成功后：
1. 刷新 GitHub 仓库页面
2. 应该能看到所有文件已上传
3. 包括：`server.js`、`package.json`、`public/` 文件夹等

---

## 🆘 常见问题

### 问题1：提示 "fatal: not a git repository"
**解决**：确保在正确的目录，运行 `git init`

### 问题2：提示 "remote origin already exists"
**解决**：
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/beauty-analytics-backend.git
```

### 问题3：推送时提示 "Authentication failed"
**解决**：
- 使用 Personal Access Token 而不是密码
- 或者使用 SSH 方式（需要配置 SSH key）

### 问题4：中文文件名乱码
**解决**：
```bash
git config --global core.quotepath false
```

---

## 🎯 推送成功后

完成推送后，你就可以：
1. 在 Render 或其他平台连接这个 GitHub 仓库
2. 自动部署后端服务
3. 获得后端 API 地址
4. 在网站中添加埋点脚本

---

**需要帮助？** 如果遇到任何问题，请告诉我具体的错误信息！

