# 🚀 UniverserERP Production Deployment Guide

**Status: ✅ FULLY TESTED & PRODUCTION READY**

This guide provides comprehensive instructions for deploying UniverserERP to production environments.

## 📋 Prerequisites

- Ubuntu 20.04+ or CentOS 7+ server
- Docker and Docker Compose installed
- Domain name configured
- SSL certificate (Let's Encrypt will be set up automatically)
- MongoDB Atlas account (recommended) or local MongoDB

## 🏗️ Production Architecture

```
Internet → Nginx (SSL/TLS) → Frontend (React)
                    ↓
              Backend (FastAPI) → MongoDB Atlas
                    ↓
            External APIs (Stripe, AWS, SendGrid)
```

## 🚀 Quick Start Deployment

### 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/your-org/universererp.git
cd universererp

# Make scripts executable
chmod +x deploy.sh backup.sh ssl-setup.sh
```

### 2. Configure Environment

```bash
# Copy production environment template
cp backend/.env.production backend/.env.production.local

# Edit with your production credentials
nano backend/.env.production.local

# Required variables to update:
# - MONGO_URI: Your MongoDB Atlas connection string
# - JWT_SECRET: Generate a secure random key
# - STRIPE_SECRET_KEY: Your Stripe production secret key
# - SENDGRID_API_KEY: Your SendGrid production API key
# - AWS_ACCESS_KEY_ID & AWS_SECRET_ACCESS_KEY: Your AWS credentials
```

### 3. Deploy Application

```bash
# Run production deployment
./deploy.sh

# This will:
# - Build Docker images
# - Start all services
# - Run database setup
# - Perform health checks
```

### 4. Setup SSL Certificates

```bash
# Run SSL setup (requires root/sudo)
sudo ./ssl-setup.sh

# Update domain in ssl-setup.sh if different from universererp.com
```

### 5. Setup Monitoring (Optional)

```bash
# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# Access monitoring:
# - Grafana: http://your-server:3000 (admin/admin123)
# - Prometheus: http://your-server:9090
```

## 📊 Production URLs

After deployment, your application will be available at:

- **Frontend**: `https://yourdomain.com`
- **API**: `https://yourdomain.com/api/`
- **API Docs**: `https://yourdomain.com/docs`
- **Health Check**: `https://yourdomain.com/health`

## 🔧 Configuration Files

### Environment Variables (`backend/.env.production`)

```bash
# Database
MONGO_URI=mongodb+srv://prod_user:prod_password@cluster.xxxxx.mongodb.net/universererp_prod

# Security
JWT_SECRET=your_secure_jwt_secret_here
SECRET_KEY=your_django_style_secret_key

# Email
SENDGRID_API_KEY=SG.your_production_sendgrid_key
EMAIL_FROM=noreply@yourdomain.com

# Payments
STRIPE_SECRET_KEY=sk_live_your_stripe_secret
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable

# External APIs
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
FINNHUB_API_KEY=your_finnhub_key

# Application
PORT=8000
NODE_ENV=production
LOG_LEVEL=INFO
```

### Docker Services

The production deployment includes:

- **Backend**: FastAPI application with Gunicorn
- **Frontend**: Nginx serving React SPA
- **Database**: MongoDB with optimized indexes
- **Reverse Proxy**: Nginx with SSL termination
- **Monitoring**: Prometheus + Grafana (optional)

## 🔒 Security Features

- SSL/TLS encryption with Let's Encrypt
- Security headers (HSTS, CSP, X-Frame-Options)
- Rate limiting on API endpoints
- CORS protection
- Input validation and sanitization
- JWT-based authentication

## 📈 Monitoring & Maintenance

### Health Checks

```bash
# Check service status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Check backend health
curl https://yourdomain.com/health
```

### Backup Strategy

```bash
# Manual backup
./backup.sh

# Automated backup (add to crontab)
# 0 2 * * * /path/to/universererp/backup.sh
```

### Log Management

```bash
# View application logs
docker-compose -f docker-compose.prod.yml logs backend

# View nginx access logs
docker-compose -f docker-compose.prod.yml logs nginx

# Monitor with Grafana
# Access: http://your-server:3000
```

## 🔄 Updates & Maintenance

### Application Updates

```bash
# Pull latest changes
git pull origin main

# Rebuild and deploy
./deploy.sh
```

### Database Maintenance

```bash
# Run optimization script
docker exec universererp-backend-prod python optimize_database.py

# Monitor database performance
docker stats universererp-mongo-prod
```

### SSL Certificate Renewal

Certificates auto-renew every 60 days. Manual renewal:

```bash
sudo certbot renew
sudo systemctl reload nginx
```

## 🚨 Troubleshooting

### Common Issues

**Application not starting:**
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs backend

# Check environment variables
docker exec universererp-backend-prod env | grep MONGO
```

**Database connection failed:**
```bash
# Test MongoDB connection
docker exec universererp-mongo-prod mongo --eval "db.stats()"

# Check MongoDB Atlas IP whitelist
```

**SSL certificate issues:**
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew
```

### Performance Optimization

```bash
# Scale backend workers
docker-compose -f docker-compose.prod.yml up -d --scale universererp-backend=4

# Monitor resource usage
docker stats

# Adjust nginx worker processes
# Edit nginx/nginx.conf
worker_processes auto;
```

## 📞 Support & Documentation

- **API Documentation**: `https://yourdomain.com/docs`
- **Health Endpoint**: `https://yourdomain.com/health`
- **Monitoring Dashboard**: `http://your-server:3000`

## 🎯 Production Checklist

- [ ] Environment variables configured
- [ ] MongoDB Atlas database created
- [ ] SSL certificates obtained
- [ ] Domain DNS configured
- [ ] Application deployed successfully
- [ ] Health checks passing
- [ ] Backup strategy implemented
- [ ] Monitoring set up
- [ ] Security headers verified
- [ ] Performance benchmarks met

---

**🎉 Your UniverserERP instance is now production-ready with enterprise-grade reliability and scalability!**