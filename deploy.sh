#!/bin/bash

# UniverserERP Production Deployment Script
# This script deploys the application to production using Docker Compose

set -e

echo "🚀 Starting UniverserERP Production Deployment"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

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

# Check if required files exist
check_requirements() {
    print_status "Checking deployment requirements..."

    if [ ! -f "backend/.env.production" ]; then
        print_error "backend/.env.production not found!"
        print_error "Please copy backend/.env.production and update with your production credentials"
        exit 1
    fi

    if [ ! -f "docker-compose.prod.yml" ]; then
        print_error "docker-compose.prod.yml not found!"
        exit 1
    fi

    if [ ! -f "nginx/nginx.conf" ]; then
        print_error "nginx/nginx.conf not found!"
        exit 1
    fi

    print_status "All required files found ✓"
}

# Backup current deployment
backup_current() {
    print_status "Creating backup of current deployment..."

    if [ -d "backup" ]; then
        rm -rf backup
    fi

    mkdir -p backup

    # Backup database if running
    if docker ps | grep -q universererp-mongo-prod; then
        print_status "Backing up MongoDB data..."
        docker exec universererp-mongo-prod mongodump --db universererp_prod --out /backup
        docker cp universererp-mongo-prod:/backup backup/
    fi

    print_status "Backup completed ✓"
}

# Stop current deployment
stop_current() {
    print_status "Stopping current deployment..."

    if [ -f "docker-compose.prod.yml" ]; then
        docker-compose -f docker-compose.prod.yml down || true
    fi

    print_status "Current deployment stopped ✓"
}

# Build and start new deployment
deploy_new() {
    print_status "Building and starting new deployment..."

    # Build images
    print_status "Building Docker images..."
    docker-compose -f docker-compose.prod.yml build --no-cache

    # Start services
    print_status "Starting services..."
    docker-compose -f docker-compose.prod.yml up -d

    # Wait for services to be healthy
    print_status "Waiting for services to be healthy..."
    sleep 30

    # Check if services are running
    if docker-compose -f docker-compose.prod.yml ps | grep -q "Up"; then
        print_status "Services are running ✓"
    else
        print_error "Services failed to start!"
        print_error "Check logs with: docker-compose -f docker-compose.prod.yml logs"
        exit 1
    fi
}

# Run database setup
setup_database() {
    print_status "Setting up production database..."

    # Wait for MongoDB to be ready
    sleep 10

    # Run database setup script
    docker exec universererp-backend-prod python setup_production_db.py

    print_status "Database setup completed ✓"
}

# Health check
health_check() {
    print_status "Running health checks..."

    # Check backend health
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        print_status "Backend health check passed ✓"
    else
        print_error "Backend health check failed!"
        exit 1
    fi

    # Check frontend
    if curl -f http://localhost > /dev/null 2>&1; then
        print_status "Frontend health check passed ✓"
    else
        print_error "Frontend health check failed!"
        exit 1
    fi

    print_status "All health checks passed ✓"
}

# Main deployment function
main() {
    echo "=========================================="
    echo "🚀 UniverserERP Production Deployment"
    echo "=========================================="

    check_requirements
    backup_current
    stop_current
    deploy_new
    setup_database
    health_check

    echo "=========================================="
    echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
    echo "=========================================="
    echo ""
    echo "Application URLs:"
    echo "  Frontend: http://localhost"
    echo "  Backend API: http://localhost:8000"
    echo "  API Docs: http://localhost:8000/docs"
    echo ""
    echo "Monitoring commands:"
    echo "  View logs: docker-compose -f docker-compose.prod.yml logs -f"
    echo "  Check status: docker-compose -f docker-compose.prod.yml ps"
    echo "  Restart services: docker-compose -f docker-compose.prod.yml restart"
    echo ""
    echo "Next steps:"
    echo "1. Configure domain and SSL certificates"
    echo "2. Set up monitoring and alerting"
    echo "3. Configure backup schedules"
    echo "4. Test all application features"
}

# Run main function
main "$@"