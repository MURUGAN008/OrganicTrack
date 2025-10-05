#!/bin/bash

echo "🌱 Starting OrganicTrack Blockchain Application..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Function to wait for service to be ready
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=30
    local attempt=1
    
    echo -n "⏳ Waiting for $name to be ready..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo -e " ${GREEN}✅ Ready!${NC}"
            return 0
        fi
        echo -n "."
        sleep 2
        ((attempt++))
    done
    
    echo -e " ${RED}❌ Failed to start $name${NC}"
    return 1
}

echo -e "${BLUE}📋 Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
    exit 1
fi

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found. Please install npm${NC}"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "node-backend/package.json" ]; then
    echo -e "${RED}❌ Please run this script from the /app directory${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Prerequisites check passed${NC}"

# Deploy smart contract (mock)
echo -e "${BLUE}🚀 Deploying smart contract...${NC}"
cd blockchain-setup
node deploy.js
cd ..

# Start Node.js backend
echo -e "${BLUE}🖥️  Starting Node.js backend...${NC}"
cd node-backend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install
fi

# Kill existing Node.js backend if running
pkill -f "node server.js" 2>/dev/null || true
sleep 2

# Start backend in background
nohup node server.js > server.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✅ Node.js backend started (PID: $BACKEND_PID)${NC}"

cd ..

# Wait for backend to be ready
if wait_for_service "http://localhost:8003/api/health" "Node.js backend"; then
    echo -e "${GREEN}✅ Backend is healthy${NC}"
else
    echo -e "${RED}❌ Backend failed to start${NC}"
    exit 1
fi

# Check FastAPI proxy
echo -e "${BLUE}🔄 Checking FastAPI proxy...${NC}"
if check_port 8001; then
    echo -e "${GREEN}✅ FastAPI proxy is running${NC}"
else
    echo -e "${YELLOW}⚠️  FastAPI proxy not running. Please start with: sudo supervisorctl restart backend${NC}"
fi

# Check React frontend
echo -e "${BLUE}⚛️  Checking React frontend...${NC}"
if check_port 3000; then
    echo -e "${GREEN}✅ React frontend is running${NC}"
else
    echo -e "${YELLOW}⚠️  React frontend not running. Please start with: sudo supervisorctl restart frontend${NC}"
fi

echo -e "\n${GREEN}🎉 OrganicTrack is ready!${NC}\n"

echo -e "${BLUE}📋 Service URLs:${NC}"
echo -e "   Frontend:      ${GREEN}http://localhost:3000${NC}"
echo -e "   Node.js API:   ${GREEN}http://localhost:8003${NC}"
echo -e "   Proxy API:     ${GREEN}http://localhost:8001${NC}"
echo -e "   Health Check:  ${GREEN}http://localhost:8003/api/health${NC}"

echo -e "\n${BLUE}🧪 Quick Test:${NC}"
echo -e "   ${YELLOW}curl http://localhost:8003/api/health${NC}"

echo -e "\n${BLUE}📖 API Examples:${NC}"
echo -e "   Add Product:   ${YELLOW}curl -X POST http://localhost:8003/api/add-product -H 'Content-Type: application/json' -d '{\"farmerName\":\"Test\",\"productType\":\"Organic Tomatoes\",\"harvestDate\":\"2024-01-01\",\"quantity\":\"100\"}'${NC}"
echo -e "   Get Products:  ${YELLOW}curl http://localhost:8003/api/products${NC}"

echo -e "\n${BLUE}🔧 Management:${NC}"
echo -e "   Stop backend:  ${YELLOW}kill $BACKEND_PID${NC}"
echo -e "   View logs:     ${YELLOW}tail -f node-backend/server.log${NC}"

echo -e "\n${GREEN}Happy tracking! 🌱${NC}"