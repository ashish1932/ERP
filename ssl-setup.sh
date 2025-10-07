#!/bin/bash

# UniverserERP SSL Certificate Setup Script
# This script sets up SSL certificates using Let's Encrypt

set -e

# Configuration
DOMAIN="universererp.com"
EMAIL="admin@universererp.com"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
check_root() {
    if [ "$EUID" -ne 0 ]; then
        print_error "Please run as root (sudo)"
        exit 1
    fi
}

# Install Certbot
install_certbot() {
    print_status "Installing Certbot..."

    # Update package list
    apt update

    # Install Certbot and Nginx plugin
    apt install -y certbot python3-certbot-nginx

    print_status "Certbot installed successfully ✓"
}

# Obtain SSL certificate
obtain_certificate() {
    print_status "Obtaining SSL certificate for $DOMAIN..."

    # Stop Nginx temporarily (required for standalone mode)
    systemctl stop nginx

    # Obtain certificate
    certbot certonly --standalone \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        -d "$DOMAIN" \
        -d "www.$DOMAIN"

    # Start Nginx again
    systemctl start nginx

    print_status "SSL certificate obtained successfully ✓"
}

# Configure Nginx for SSL
configure_nginx_ssl() {
    print_status "Configuring Nginx for SSL..."

    # Create SSL-enabled server block
    cat > /etc/nginx/sites-available/universererp-ssl << EOF
server {
    listen 443 ssl http2;
    server_name $DOMAIN www.$DOMAIN;

    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    # SSL security settings
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-SHA256:ECDHE-RSA-AES256-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        # Rate limiting
        limit_req zone=api burst=20 nodelay;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    return 301 https://\$server_name\$request_uri;
}
EOF

    # Enable the SSL site
    ln -sf /etc/nginx/sites-available/universererp-ssl /etc/nginx/sites-enabled/

    # Remove default site if it exists
    rm -f /etc/nginx/sites-enabled/default

    # Test configuration
    nginx -t

    # Reload Nginx
    systemctl reload nginx

    print_status "Nginx SSL configuration completed ✓"
}

# Set up auto-renewal
setup_renewal() {
    print_status "Setting up automatic certificate renewal..."

    # Create renewal hook
    mkdir -p /etc/letsencrypt/renewal-hooks/post

    cat > /etc/letsencrypt/renewal-hooks/post/nginx-reload.sh << EOF
#!/bin/bash
systemctl reload nginx
EOF

    chmod +x /etc/letsencrypt/renewal-hooks/post/nginx-reload.sh

    # Test renewal
    certbot renew --dry-run

    print_status "Auto-renewal configured ✓"
}

# Main SSL setup function
main() {
    echo "=========================================="
    echo "🔒 UniverserERP SSL Setup"
    echo "=========================================="

    check_root
    install_certbot
    obtain_certificate
    configure_nginx_ssl
    setup_renewal

    echo "=========================================="
    echo -e "${GREEN}🎉 SSL setup completed successfully!${NC}"
    echo "=========================================="
    echo ""
    echo "SSL Certificate Details:"
    echo "  Domain: $DOMAIN"
    echo "  Certificate Path: /etc/letsencrypt/live/$DOMAIN/"
    echo "  Auto-renewal: Enabled (runs twice daily)"
    echo ""
    echo "Next steps:"
    echo "1. Update your DNS to point to this server"
    echo "2. Test HTTPS access: https://$DOMAIN"
    echo "3. Update any hardcoded HTTP URLs to HTTPS"
    echo "4. Monitor certificate expiry: certbot certificates"
}

# Run main function
main "$@"