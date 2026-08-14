#!/usr/bin/env bash
# alphax.sh — AlphaX 项目启停与状态管理（pm2 后端）

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_FILE="$APP_DIR/.alphax.log"
PORT="${ALPHAX_PORT:-3000}"
URL="http://localhost:$PORT"
PM2="${HOME}/.local/bin/pm2"
APP_NAME="alphax"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

info() { echo -e "${CYAN}[alphax]${RESET} $*"; }
ok()   { echo -e "${GREEN}[alphax]${RESET} $*"; }
warn() { echo -e "${YELLOW}[alphax]${RESET} $*"; }
err()  { echo -e "${RED}[alphax]${RESET} $*" >&2; }

pm2_running() {
  "$PM2" pid "$APP_NAME" 2>/dev/null | grep -qE '^[0-9]+$'
}

port_in_use() {
  lsof -ti:"$PORT" &>/dev/null
}

free_port() {
  local pids
  pids=$(lsof -ti:"$PORT" 2>/dev/null || true)
  if [[ -n "$pids" ]]; then
    warn "端口 $PORT 被占用，正在释放..."
    echo "$pids" | xargs kill -9 2>/dev/null || true
    sleep 1
  fi
}

cmd_start() {
  local mode="${1:-live}"

  if pm2_running; then
    local pid
    pid=$("$PM2" pid "$APP_NAME" 2>/dev/null)
    ok "服务已在运行 (PID $pid)，访问 $URL"
    return 0
  fi

  free_port

  info "以 ${mode} 模式启动..."
  cd "$APP_DIR"

  if [[ "$mode" == "fixture" ]]; then
    MARKET_DATA_PROVIDER=fixture "$PM2" start npm \
      --name "$APP_NAME" \
      --log "$LOG_FILE" \
      -- run dev -- -p "$PORT" 2>/dev/null
  else
    "$PM2" start npm \
      --name "$APP_NAME" \
      --log "$LOG_FILE" \
      -- run dev -- -p "$PORT" 2>/dev/null
  fi

  info "等待就绪（最多 30 秒）..."
  local i=0
  while [[ $i -lt 60 ]]; do
    if curl -sf "$URL" -o /dev/null 2>/dev/null; then
      local pid
      pid=$("$PM2" pid "$APP_NAME" 2>/dev/null)
      ok "服务就绪 -> $URL  (PID $pid, 模式: $mode)"
      return 0
    fi
    sleep 0.5
    i=$((i + 1))
  done

  err "启动超时（30s），查看日志: alphax.sh logs"
  return 1
}

cmd_stop() {
  if pm2_running; then
    info "停止服务..."
    "$PM2" stop "$APP_NAME" 2>/dev/null
    "$PM2" delete "$APP_NAME" 2>/dev/null
    ok "服务已停止"
  else
    warn "服务未在运行"
  fi
  if port_in_use; then
    warn "端口 $PORT 仍被占用，强制清理..."
    free_port
  fi
}

cmd_restart() {
  local mode="${1:-live}"
  cmd_stop
  sleep 1
  cmd_start "$mode"
}

cmd_status() {
  echo ""
  echo -e "${BOLD}AlphaX 状态${RESET}"
  echo "------------------------------------"

  if pm2_running; then
    local pid
    pid=$("$PM2" pid "$APP_NAME" 2>/dev/null)
    local elapsed
    elapsed=$(ps -o etime= -p "$pid" 2>/dev/null | tr -d ' ' || echo "?")
    echo -e "  进程    ${GREEN}运行中${RESET}  PID=$pid  运行时长=$elapsed"
  else
    echo -e "  进程    ${RED}未运行${RESET}"
  fi

  if port_in_use; then
    echo -e "  端口    ${GREEN}$PORT 已监听${RESET}"
  else
    echo -e "  端口    ${YELLOW}$PORT 未监听${RESET}"
  fi

  local http_code
  http_code=$(curl -o /dev/null -sf -w "%{http_code}" "$URL/dashboard" 2>/dev/null || echo "---")
  if [[ "$http_code" == "200" ]]; then
    echo -e "  HTTP    ${GREEN}$URL  ->  $http_code OK${RESET}"
  else
    echo -e "  HTTP    ${RED}$URL  ->  $http_code${RESET}"
  fi

  echo ""
  echo "  pm2 详情:"
  "$PM2" show "$APP_NAME" 2>/dev/null | grep -E "status|uptime|restart|pid|memory|cpu" | sed 's/^/    /' || true
  echo "------------------------------------"
  echo ""
}

cmd_logs() {
  info "实时日志（Ctrl+C 退出）"
  "$PM2" logs "$APP_NAME" --lines 50
}

cmd_help() {
  echo ""
  echo -e "${BOLD}用法${RESET}: alphax.sh <命令> [选项]"
  echo ""
  echo "  start [live|fixture]    启动开发服务器（默认 live 模式）"
  echo "  stop                    停止服务"
  echo "  restart [live|fixture]  重启服务"
  echo "  status                  查看运行状态"
  echo "  logs                    实时查看日志（Ctrl+C 退出）"
  echo ""
  echo "  环境变量:"
  echo "    ALPHAX_PORT=3000      服务端口（默认 3000）"
  echo ""
  echo "  示例:"
  echo "    ./alphax.sh start            # live 模式启动"
  echo "    ./alphax.sh start fixture    # 离线 fixture 模式"
  echo "    ./alphax.sh status           # 查看状态"
  echo "    ./alphax.sh restart          # 重启"
  echo "    ./alphax.sh stop             # 停止"
  echo ""
}

case "${1:-help}" in
  start)          cmd_start   "${2:-live}" ;;
  stop)           cmd_stop ;;
  restart)        cmd_restart "${2:-live}" ;;
  status)         cmd_status ;;
  logs)           cmd_logs ;;
  help|--help|-h) cmd_help ;;
  *)              err "未知命令: ${1}"; cmd_help; exit 1 ;;
esac
