
#!/bin/bash
set -e

echo "===== RHEL SERVER INFORMATION ====="
whoami
hostname
cat /etc/redhat-release
uname -r
uptime
df -h
free -h

echo "===== CONFIGURING HOSTNAME ====="
hostnamectl set-hostname node1.example.com

echo "===== INSTALLING APACHE ====="
dnf install httpd -y
systemctl enable --now httpd

echo "===== DEPLOYING FRONTEND ====="
mkdir -p /var/www/html
cp -av /root/frontend/. /var/www/html/

echo "===== SETTING PERMISSIONS ====="
find /var/www/html -type d -exec chmod 755 {} \;
find /var/www/html -type f -exec chmod 644 {} \;
restorecon -Rv /var/www/html

echo "===== RESTARTING APACHE ====="
systemctl restart httpd

echo "===== VERIFYING APACHE ====="
systemctl is-active httpd
ss -tlnp | grep ':80'
curl -I http://localhost

echo "===== DEPLOYMENT COMPLETED ====="

