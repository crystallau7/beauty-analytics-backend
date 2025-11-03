@echo off
chcp 65001 >nul
echo ========================================
echo 初始化 Git 仓库并准备推送到 GitHub
echo ========================================
echo.

REM 检查是否已安装 Git
git --version >nul 2>&1
if errorlevel 1 (
    echo [错误] Git 未安装！
    echo 请先下载安装 Git: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [1/5] 检查 Git 状态...
cd /d "%~dp0"

REM 检查是否已经初始化
if exist ".git" (
    echo 检测到已存在的 Git 仓库
    git status >nul 2>&1
    if errorlevel 1 (
        echo [警告] .git 文件夹存在但可能已损坏，正在重新初始化...
        rmdir /s /q .git 2>nul
        git init
    ) else (
        echo Git 仓库已初始化
    )
) else (
    echo [2/5] 初始化 Git 仓库...
    git init
    echo ✓ Git 仓库初始化完成
)

echo.
echo [3/5] 添加文件到暂存区...
git add server.js package.json vercel.json render.yaml
git add public/
git add *.md
git add .gitignore
echo ✓ 文件已添加到暂存区

echo.
echo [4/5] 提交代码...
git commit -m "初始化访问统计后端系统"
if errorlevel 1 (
    echo [警告] 提交失败，可能需要先配置 Git 用户信息
    echo.
    echo 请运行以下命令配置 Git：
    echo   git config --global user.name "你的名字"
    echo   git config --global user.email "your-email@example.com"
    echo.
    pause
    exit /b 1
)
echo ✓ 代码已提交

echo.
echo ========================================
echo [5/5] 准备推送到 GitHub
echo ========================================
echo.
echo 接下来需要：
echo 1. 在 GitHub 上创建一个新仓库
echo 2. 运行以下命令添加远程仓库：
echo    git remote add origin https://github.com/你的用户名/仓库名.git
echo 3. 推送代码：
echo    git branch -M main
echo    git push -u origin main
echo.
echo 注意：推送时可能需要输入 GitHub 用户名和 Personal Access Token
echo.
echo ========================================
echo 当前分支信息：
git branch
echo.
echo 提交记录：
git log --oneline -1
echo ========================================
echo.
pause

