#!/bin/bash
# Start ngrok with static domain for CRM backend

echo "🚀 Starting ngrok tunnel with static domain..."
echo "📍 Domain: https://moved-griffon-previously.ngrok-free.app"
echo "🔌 Local Port: 5000"
echo ""

# Kill any existing ngrok processes
pkill ngrok 2>/dev/null

# Start ngrok with static domain
ngrok http 5000 --url=moved-griffon-previously.ngrok-free.app --log=stdout &

sleep 3

# Verify tunnel is running
if curl -s http://localhost:4040/api/tunnels > /dev/null 2>&1; then
    echo "✅ ngrok tunnel is running!"
    echo "🌐 Your API is accessible at: https://moved-griffon-previously.ngrok-free.app"
    echo "📊 View requests at: http://localhost:4040"
else
    echo "❌ Failed to start ngrok tunnel"
    exit 1
fi


