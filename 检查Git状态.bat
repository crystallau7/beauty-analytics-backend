@echo off
chcp 65001 >nul
echo ========================================
echo 检查 Git 仓库状态
echo ========================================
echo.

cd /d "%~dp0"

REM 检查 Git 是否安装
echo [检查 1/4] Git 是否已安装...
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Git 未安装！
    echo.
    echo 请先下载安装 Git: https://git-scm.com/download/win
    echo 安装完成后重新运行此脚本
    pause
    exit /b 1
) else (
    git --version
    echo ✓ Git 已安装
)
echo.

REM 检查 .git 文件夹是否存在
echo [检查 2/4] Git 仓库是否已初始化...
if exist ".git" (
    echo ✓ 找到 .git 文件夹，仓库已初始化
) else (
    echo ❌ 未找到 .git 文件夹，仓库未初始化
    echo.
    echo 请运行 "初始化并推送.bat" 或执行：git init
    pause
    exit /b 1
)
echo.

REM 检查是否有提交
echo [检查 3/4] 检查提交记录...
git log --oneline -1 >nul 2>&1
if errorlevel 1 (
    echo ❌ 没有找到提交记录
    echo.
    echo 需要执行：
    echo   1. git add .
    echo   2. git commit -m "初始化访问统计后端系统"
) else (
    echo ✓ 找到提交记录：
    git log --oneline -1
)
echo.

REM 检查工作区状态
echo [检查 4/4] 检查工作区状态...
git status --short
echo.

REM 检查远程仓库
echo [额外检查] 远程仓库配置...
git remote -v >nul 2>&1
if errorlevel 1 (
    echo ⚠ 未配置远程仓库
    echo.
    echo 需要在 GitHub 创建仓库后执行：
    echo   git remote add origin https://github.com/你的用户名/仓库名.git
) else (
    echo ✓ 已配置远程仓库：
    git remote -v
)
echo.

echo ========================================
echo 检查完成！
echo ========================================
echo.
echo 如果看到 ❌，请按照提示操作
echo 如果全部是 ✓，说明操作成功！
echo.
pause

