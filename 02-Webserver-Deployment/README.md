# RHEL 10 Web Server Deployment Using Custom AMI and Launch Template

## Project Overview

This project demonstrates how to deploy a web server on an AWS EC2 instance using Red Hat Enterprise Linux (RHEL 10), configure Apache HTTP Server, and host a frontend website.

After successfully deploying and testing the website on the initial EC2 instance, I created an EBS snapshot and a custom AMI. I then created an EC2 Launch Template using the custom AMI and launched two additional EC2 instances from it.

Finally, I verified the website using the public IP addresses of the newly launched instances.

## Architecture

1. Launch an EC2 instance with RHEL 10.
2. Connect to the instance using SSH.
3. Switch to root using `sudo -i`.
4. Install and configure Apache HTTP Server.
5. Deploy the frontend website.
6. Verify the website using the EC2 public IP.
7. Create an EBS snapshot.
8. Create a custom AMI.
9. Create an EC2 Launch Template using the custom AMI.
10. Launch two EC2 instances using the Launch Template.
11. Verify the website on both new instances.

## Technologies Used

- **Cloud Platform:** Amazon Web Services (AWS)
- **Compute:** Amazon EC2
- **Operating System:** Red Hat Enterprise Linux 10
- **Web Server:** Apache HTTP Server
- **Storage:** Amazon EBS
- **Machine Image:** Custom Amazon Machine Image (AMI)
- **Automation:** EC2 Launch Template
- **Version Control:** Git and GitHub

## 1. Launch the Initial EC2 Instance

- Open the AWS Management Console.
- Navigate to Amazon EC2.
- Launch a new EC2 instance.
- Select Red Hat Enterprise Linux 10 as the operating system.
- Configure the instance and its security group.
- Launch the instance.

### Connect to EC2 Using SSH

Connect using the default `ec2-user` account:

```bash
ssh -i your-key.pem ec2-user@<PUBLIC-IP>
```

### Switch to Root User

After connecting, switch to root privileges:

```bash
sudo -i
```

Verify the current user:

```bash
whoami
```

Expected output:

```text
root
```

## 2. Check RHEL System Information

Run the following commands to check the server information:

```bash
hostname
cat /etc/redhat-release
uname -r
uptime
df -h
free -h
```

## 3. Install and Configure Apache Web Server

Update the system packages:

```bash
dnf update -y
```

Install Apache HTTP Server:

```bash
dnf install httpd -y
```

Enable and start Apache:

```bash
systemctl enable --now httpd
```

Check Apache service status:

```bash
systemctl status httpd
```

## 4. Deploy the Frontend Website

Create the web server document root:

```bash
mkdir -p /var/www/html
```

Copy the frontend files into the Apache document root:

```bash
cp -av /root/frontend/. /var/www/html/
```

### Set File Permissions

Set directory permissions:

```bash
find /var/www/html -type d -exec chmod 755 {} \;
```

Set file permissions:

```bash
find /var/www/html -type f -exec chmod 644 {} \;
```

Restore SELinux contexts:

```bash
restorecon -Rv /var/www/html
```

Restart Apache:

```bash
systemctl restart httpd
```

## 5. Verify Apache Web Server

Check whether Apache is running:

```bash
systemctl is-active httpd
```

Check whether Apache is listening on port 80:

```bash
ss -tlnp | grep ':80'
```

Test the website locally:

```bash
curl -I http://localhost
```

Open the website in a browser:

```text
http://<INITIAL-EC2-PUBLIC-IP>
```

**Note:** Ensure the EC2 security group allows inbound HTTP traffic on TCP port 80.

## 6. Create an EBS Snapshot

After successfully testing the website on the initial EC2 instance:

1. Open the AWS Management Console.
2. Navigate to EC2.
3. Select **Snapshots** under Elastic Block Store.
4. Choose **Create snapshot**.
5. Select the EBS volume attached to the initial EC2 instance.
6. Add a description and create the snapshot.
7. Wait until the snapshot status becomes **Completed**.

The EBS snapshot provides a point-in-time backup of the selected volume.

## 7. Create a Custom AMI

Create a custom Amazon Machine Image based on the prepared server:

1. Navigate to EC2 Instances.
2. Select the initial EC2 instance.
3. Open the instance actions menu.
4. Select **Image and templates → Create image**.
5. Enter an appropriate image name and description.
6. Review the storage configuration.
7. Create the image.
8. Wait until the AMI becomes available.

The custom AMI contains the configured server environment and can be used to launch additional EC2 instances.

## 8. Create an EC2 Launch Template

Create a Launch Template using the custom AMI:

1. Navigate to **EC2 → Launch Templates**.
2. Select **Create launch template**.
3. Enter a Launch Template name.
4. Select the custom AMI created earlier.
5. Configure the instance type.
6. Select the required key pair.
7. Configure the security group.
8. Review the settings and create the Launch Template.

The Launch Template stores the configuration required to launch EC2 instances consistently.

## 9. Launch Two EC2 Instances Using the Launch Template

1. Open **EC2 → Launch Templates**.
2. Select the created Launch Template.
3. Choose **Launch instance from template**.
4. Specify the number of instances as **2**.
5. Review the configuration.
6. Launch the instances.
7. Wait until both instances are running and pass their status checks.

Both instances use the custom AMI created from the initial configured server.

## 10. Verify the Website on the New Instances

After both instances are running:

- Copy the public IP address of the first newly launched instance.
- Open it in a web browser.
- Copy the public IP address of the second newly launched instance.
- Open it in a web browser.

Test both URLs:

```text
http://<FIRST-NEW-EC2-PUBLIC-IP>
```

```text
http://<SECOND-NEW-EC2-PUBLIC-IP>
```

Verify that the frontend website loads successfully on both instances.

## Project Structure

```text
02-Webserver-Deployment/
│
├── README.md
├── webserver-script.sh
│
└── frontend/
    ├── index.html
    │
    ├── css/
    │   └── style.css
    │
    ├── js/
    │   └── script.js
    │
    └── assets/
        └── icons/
```

## Key Learning Outcomes

- Launched and configured an AWS EC2 instance using RHEL 10.
- Connected to EC2 using SSH and switched to root privileges using `sudo -i`.
- Installed and configured Apache HTTP Server.
- Deployed a frontend website on an EC2 instance.
- Worked with EBS snapshots and custom AMIs.
- Created an EC2 Launch Template using a custom AMI.
- Launched multiple EC2 instances using a Launch Template.
- Verified web server deployment across multiple EC2 instances.

## Conclusion

Successfully deployed a frontend website using Apache HTTP Server on an AWS EC2 instance running RHEL 10.

Created an EBS snapshot and a custom AMI, then used the custom AMI in an EC2 Launch Template to launch two additional instances. Verified that the website was accessible through the public IP addresses of all the deployed instances.

This project provided hands-on experience with EC2, RHEL administration, Apache configuration, EBS snapshots, custom AMIs, and EC2 Launch Templates.

## Author

**Dipali Dehankar**

- **LinkedIn:** https://www.linkedin.com/in/dipali-dehankar-91511a3a7
- **GitHub:** [github.com/7dipali8](https://github.com/7dipali8)
