# CloudScale — AWS Load Balanced Infrastructure Website

CloudScale is a responsive, self-contained HTML5/CSS3/JavaScript website presenting an AWS load-balanced web hosting architecture built with:

- **2 × Amazon EC2 instances** running **Red Hat Enterprise Linux 10 (RHEL 10)**
- **Apache HTTP Server (`httpd`)** serving identical website content on both instances
- **AWS Application Load Balancer (ALB)** with an HTTP TCP port `80` listener
- **AWS Target Group** registering both EC2 instances with HTTP port `80` health checks
- **AWS Security Groups** enforcing chained least-privilege traffic control
- **Amazon VPC** with two illustrative public subnets across separate Availability Zones and an **Internet Gateway (IGW)**

## Architecture Request Flow

```text
Client / Web Browser
  → Internet
  → Internet Gateway (AWS VPC Boundary)
  → ALB Security Group (Inbound: HTTP TCP 80 from 0.0.0.0/0)
  → Application Load Balancer (Listener: HTTP Port 80)
  → Target Group (Health Check: HTTP Port 80, Path: /)
  → EC2 Security Group (Inbound: HTTP TCP 80 ONLY from ALB Security Group)
  → EC2 Instance 1 (AZ-a, RHEL 10, Apache) & EC2 Instance 2 (AZ-b, RHEL 10, Apache)
```

> **Security Isolation:** Neither EC2 instance accepts public HTTP traffic directly from `0.0.0.0/0`. For production workloads, terminate HTTPS/TLS on port `443` with AWS Certificate Manager and redirect port `80` to `443`.

## Project Structure

```text
cloudscale/
├── index.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── icons/
│       ├── aws.svg        (Official AWS logo, dark-mode white + #FF9900 smile)
│       ├── ec2.svg        (Official AWS EC2 Architecture Service Icon)
│       ├── alb.svg        (Official AWS Application Load Balancer Resource Icon)
│       ├── vpc.svg        (Official AWS VPC Architecture Service Icon)
│       ├── security.svg   (Official AWS Shield / Security Architecture Service Icon)
│       ├── igw.svg        (Official AWS Internet Gateway Resource Icon)
│       ├── client.svg     (Official AWS Client Resource Icon)
│       ├── internet.svg   (Official AWS Internet Resource Icon)
│       ├── redhat.svg     (Official Red Hat logo via Devicon)
│       ├── linux.svg      (Official Linux Tux logo via Devicon)
│       ├── apache.svg     (Official Apache HTTP Server logo via Devicon)
│       ├── html5.svg      (Official HTML5 logo via Devicon)
│       └── css3.svg       (Official CSS3 logo via Devicon)
└── README.md
```

All icons are stored locally inside `assets/icons/` with zero external CDN dependencies and zero emoji replacements.

## Deploying on RHEL 10 with Apache HTTP Server (`httpd`)

Run the following steps on **both** EC2 Instance 1 and EC2 Instance 2 so both servers host identical website content.

### 1. Install and enable Apache HTTP Server

```bash
sudo dnf update -y
sudo dnf install -y httpd
sudo systemctl enable --now httpd
sudo systemctl status httpd
```

### 2. Deploy the CloudScale website files

Copy the contents of `cloudscale/` to Apache's document root (`/var/www/html`):

```bash
# Example using scp from your local machine:
scp -i your-key.pem -r cloudscale/* ec2-user@<EC2_IP>:/tmp/cloudscale/

# On the EC2 instance:
sudo rm -rf /var/www/html/*
sudo cp -r /tmp/cloudscale/* /var/www/html/
sudo rm -rf /tmp/cloudscale
```

### 3. Set ownership, permissions, and SELinux contexts

```bash
sudo chown -R root:root /var/www/html
sudo find /var/www/html -type d -exec chmod 755 {} \;
sudo find /var/www/html -type f -exec chmod 644 {} \;
sudo restorecon -Rv /var/www/html
```

### 4. Configure RHEL 10 firewall (`firewalld`, if active)

```bash
sudo firewall-cmd --state
# If running:
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
```

### 5. Verify local Apache response & MIME type for SVG

```bash
curl -I http://localhost/
curl -I http://localhost/assets/icons/aws.svg
```

Confirm both return `HTTP/1.1 200 OK` and `aws.svg` serves with `Content-Type: image/svg+xml`.

### 6. Configure AWS Networking & Load Balancing

1. **VPC & Subnets:** Create or select a VPC with two public subnets in separate Availability Zones (e.g., `10.0.1.0/24` and `10.0.2.0/24`) routed `0.0.0.0/0` to an attached **Internet Gateway (IGW)**.
2. **ALB Security Group (`alb-sg`):**
   - Inbound: `HTTP` / TCP `80` / Source `0.0.0.0/0` (public HTTP demo).
   - Outbound: Allow HTTP TCP `80` to `ec2-sg` (or default all outbound).
3. **EC2 Security Group (`ec2-sg`):**
   - Inbound: `HTTP` / TCP `80` / Source **`alb-sg` (Security Group ID)** — do **not** use `0.0.0.0/0`.
   - Optional Inbound: `SSH` / TCP `22` / Source `<Your-Admin-IP>/32` (or use AWS Systems Manager Session Manager instead).
4. **Target Group:**
   - Target type: `Instances`, Protocol: `HTTP`, Port: `80`.
   - Health check: Protocol `HTTP`, Path `/`, Port `traffic-port` (`80`), Success code `200`.
   - Register **EC2 Instance 1** and **EC2 Instance 2**.
5. **Application Load Balancer:**
   - Scheme: `Internet-facing`, IP address type: `IPv4`.
   - Select the VPC and both public subnets (AZ-a and AZ-b).
   - Attach `alb-sg`.
   - Listener: `HTTP` port `80` → Forward to the Target Group.
6. **Verify:** Wait until both targets report `Healthy`, then open `http://<ALB-DNS-NAME>` in a browser.

## License & Attribution

- AWS service and resource icons belong to Amazon Web Services (`https://aws.amazon.com/architecture/icons/`).
- Technology logos sourced from Devicon (`https://devicon.dev/`).
- © 2026 CloudScale | AWS Cloud Infrastructure Project
