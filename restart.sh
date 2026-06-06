#!/bin/bash
cd /home/firebot/weapp

echo "========================================="
echo "  七钛空间 - 服务重启脚本 v2"
echo "========================================="

echo ""
echo "[1/5] 停止systemd服务..."
sudo systemctl stop weapp 2>/dev/null
sleep 1

echo "[2/5] 强制释放端口9007..."
for i in $(seq 1 5); do
    PID=$(lsof -ti:9007 2>/dev/null)
    if [ -n "$PID" ]; then
        sudo kill -9 $PID 2>/dev/null || kill -9 $PID 2>/dev/null
        echo "  尝试[$i]: kill PID $PID"
        sleep 1
    else
        echo "  端口已释放 ✓"
        break
    fi
done

if lsof -ti:9007 >/dev/null 2>&1; then
    echo "  使用fuser强制释放..."
    sudo fuser -k 9007/tcp 2>/dev/null || fuser -k 9007/tcp 2>/dev/null
    sleep 2
fi

echo "[3/5] 清除Python缓存..."
find /home/firebot/weapp -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null

echo "[4/5] 启动新服务..."
nohup /home/firebot/weapp/venv/bin/python3 /home/firebot/weapp/venv/bin/uvicorn main:app --host 0.0.0.0 --port 9007 > /tmp/uvicorn.log 2>&1 &
NEW_PID=$!
echo "  新进程PID: $NEW_PID"
sleep 5

echo "[5/5] 验证..."

if ! curl -s http://127.0.0.1:9007/admin/login > /dev/null 2>&1; then
    echo "  ✗ 主服务启动失败!"
    tail -10 /tmp/uvicorn.log
    exit 1
fi

echo "  ✓ 主服务启动成功!"

SA_CODE=$(curl -s -o /dev/null -w "%{http_code}" -b "admin_logged_in=true" http://127.0.0.1:9007/admin/system_activity)
if [ "$SA_CODE" = "200" ]; then
    echo "  ✓ 七钛人生系统页面正常! (HTTP $SA_CODE)"
else
    echo "  ⚠ 七钛人生页面状态码: $SA_CODE (可能需要检查代码)"
fi

echo ""
echo "========================================="
echo "  重启完成!"
echo "  请刷新浏览器访问:"
echo "  https://api.seventispace.xyz/admin"
echo "========================================="