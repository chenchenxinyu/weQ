#!/bin/bash
echo "========================================="
echo "  七钛空间 - 一键重启修复脚本"
echo "========================================="

cd /home/firebot/weapp

echo ""
echo "[1/4] 停止旧服务..."
sudo systemctl stop weapp 2>/dev/null || systemctl --user stop weapp 2>/dev/null
sleep 2

for i in $(seq 1 3); do
    PID=$(lsof -ti:9007 2>/dev/null)
    if [ -n "$PID" ]; then
        kill -9 $PID 2>/dev/null
        sleep 1
    fi
done

if lsof -ti:9007 >/dev/null 2>&1; then
    echo "  ⚠ 端口仍被占用，尝试强制释放..."
    fuser -k 9007/tcp 2>/dev/null
    sleep 1
fi

echo "[2/4] 清除Python缓存..."
find /home/firebot/weapp -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null

echo "[3/4] 启动新服务..."
nohup /home/firebot/weapp/venv/bin/python3 /home/firebot/weapp/venv/bin/uvicorn main:app --host 0.0.0.0 --port 9007 > /tmp/uvicorn.log 2>&1 &
sleep 4

echo "[4/4] 验证..."
if curl -s http://127.0.0.1:9007/admin/login > /dev/null 2>&1; then
    echo ""
    echo "  ✓ 服务启动成功!"
    
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -b "admin_logged_in=true" http://127.0.0.1:9007/admin/system_activity)
    if [ "$HTTP_CODE" = "200" ]; then
        echo "  ✓ 七钛人生系统页面正常!"
        echo ""
        echo "========================================="
        echo "  修复完成! 请刷新浏览器访问:"
        echo "  https://api.seventispace.xyz/admin"
        echo "  点击左侧 🎯七钛人生系统 即可"
        echo "========================================="
    else
        echo "  ⚠ 七钛人生页面状态码: $HTTP_CODE"
        echo "  请检查日志: tail -20 /tmp/uvicorn.log"
    fi
else
    echo "  ✗ 启动失败! 日志如下:"
    tail -15 /tmp/uvicorn.log
fi