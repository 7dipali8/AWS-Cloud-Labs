
#!/bin/bash

# CloudScale - Automated Apache Web Server Deployment
# Platform: RHEL 10

set -Eeuo pipefail

PROJECT_DIR="/root/AWS-Cloud-Labs/03-CloudScale-Load-Balancer"
WEB_ROOT="/var/www/html"

echo "=========================================="
echo " CloudScale Apache Web Server Deployment"
echo "=========================================="

echo "[1/6] Checking operating system..."

if ! grep -q "Red Hat Enterprise Linux" /etc/os-release; then
    echo "ERROR: RHEL is required."
    exit 1
fi

echo "[2/6] Checking project files..."

if [[ ! -f "$PROJECT_DIR/index.html" ]]; then
    echo "ERROR: CloudScale index.html not found."
    exit 1
fi

if [[ ! -d "$PROJECT_DIR/assets" ]]; then
    echo "ERROR: CloudScale assets directory not found."
    exit 1
fi

echo "[3/6] Installing Apache HTTP Server..."

dnf install -y httpd

echo "[4/6] Deploying website..."

mkdir -p "$WEB_ROOT"

cp "$PROJECT_DIR/index.html" "$WEB_ROOT/"
cp -a "$PROJECT_DIR/assets" "$WEB_ROOT/"

echo "[5/6] Configuring permissions and SELinux..."

chown -R root:root "$WEB_ROOT"

find "$WEB_ROOT" -type d -exec chmod 755 {} \;
find "$WEB_ROOT" -type f -exec chmod 644 {} \;

restorecon -Rv "$WEB_ROOT"

echo "[6/6] Starting Apache HTTP Server..."

apachectl configtest

systemctl enable --now httpd

systemctl is-active httpd

echo
echo "=========================================="
echo " CloudScale Deployment Completed!"
echo " Website: http://localhost/"
echo " Apache: Running"
echo "=========================================="


