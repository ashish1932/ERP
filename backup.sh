#!/bin/bash

# UniverserERP Database Backup Script
# This script creates automated backups of the production database

set -e

# Configuration
BACKUP_DIR="/var/backups/universererp"
RETENTION_DAYS=30
DATE=$(date +%Y%m%d_%H%M%S)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Create backup directory
create_backup_dir() {
    if [ ! -d "$BACKUP_DIR" ]; then
        mkdir -p "$BACKUP_DIR"
        print_status "Created backup directory: $BACKUP_DIR"
    fi
}

# Backup MongoDB database
backup_mongodb() {
    print_status "Starting MongoDB backup..."

    BACKUP_NAME="universererp_prod_$DATE"
    BACKUP_PATH="$BACKUP_DIR/$BACKUP_NAME"

    # Use mongodump to backup the database
    if docker ps | grep -q universererp-mongo-prod; then
        print_status "Backing up MongoDB using Docker..."

        # Create backup inside container
        docker exec universererp-mongo-prod mongodump \
            --db universererp_prod \
            --out /tmp/backup_$DATE

        # Copy backup from container
        docker cp universererp-mongo-prod:/tmp/backup_$DATE "$BACKUP_PATH"

        # Clean up container
        docker exec universererp-mongo-prod rm -rf /tmp/backup_$DATE

    else
        print_warning "MongoDB container not running, attempting direct connection..."

        # Fallback to direct mongodump if container is not available
        mongodump --db universererp_prod --out "$BACKUP_PATH"
    fi

    # Compress the backup
    tar -czf "${BACKUP_PATH}.tar.gz" -C "$BACKUP_DIR" "$BACKUP_NAME"
    rm -rf "$BACKUP_PATH"

    BACKUP_SIZE=$(du -h "${BACKUP_PATH}.tar.gz" | cut -f1)
    print_status "MongoDB backup completed: ${BACKUP_PATH}.tar.gz (${BACKUP_SIZE})"
}

# Backup application files
backup_application() {
    print_status "Backing up application files..."

    APP_BACKUP_NAME="application_$DATE"
    APP_BACKUP_PATH="$BACKUP_DIR/$APP_BACKUP_NAME"

    # Create application backup
    mkdir -p "$APP_BACKUP_PATH"

    # Backup important directories
    cp -r backend/uploads "$APP_BACKUP_PATH/" 2>/dev/null || true
    cp -r backend/logs "$APP_BACKUP_PATH/" 2>/dev/null || true

    # Backup configuration files
    cp backend/.env.production "$APP_BACKUP_PATH/" 2>/dev/null || true

    # Compress application backup
    tar -czf "${APP_BACKUP_PATH}.tar.gz" -C "$BACKUP_DIR" "$APP_BACKUP_NAME"
    rm -rf "$APP_BACKUP_PATH"

    APP_BACKUP_SIZE=$(du -h "${APP_BACKUP_PATH}.tar.gz" | cut -f1)
    print_status "Application backup completed: ${APP_BACKUP_PATH}.tar.gz (${APP_BACKUP_SIZE})"
}

# Clean up old backups
cleanup_old_backups() {
    print_status "Cleaning up old backups (older than $RETENTION_DAYS days)..."

    # Find and remove old backups
    find "$BACKUP_DIR" -name "*.tar.gz" -type f -mtime +$RETENTION_DAYS -exec rm {} \; -exec echo "Removed old backup: {}" \;

    print_status "Cleanup completed"
}

# Send notification (optional)
send_notification() {
    # This could be extended to send email/Slack notifications
    print_status "Backup process completed successfully"

    # Calculate total backup size
    TOTAL_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)
    BACKUP_COUNT=$(find "$BACKUP_DIR" -name "*.tar.gz" | wc -l)

    print_status "Current backup statistics:"
    print_status "  Total backups: $BACKUP_COUNT"
    print_status "  Total size: $TOTAL_SIZE"
    print_status "  Retention period: $RETENTION_DAYS days"
}

# Main backup function
main() {
    echo "=========================================="
    echo "🗄️  UniverserERP Backup Script"
    echo "=========================================="

    create_backup_dir
    backup_mongodb
    backup_application
    cleanup_old_backups
    send_notification

    echo "=========================================="
    echo -e "${GREEN}✅ Backup completed successfully!${NC}"
    echo "=========================================="
}

# Health check before backup
health_check() {
    print_status "Performing pre-backup health check..."

    # Check if MongoDB is accessible
    if ! docker exec universererp-mongo-prod mongo --eval "db.stats()" universererp_prod >/dev/null 2>&1; then
        print_error "MongoDB is not accessible. Aborting backup."
        exit 1
    fi

    print_status "Health check passed ✓"
}

# Run health check and main function
health_check
main "$@"

# Optional: Upload to cloud storage (uncomment and configure as needed)
# upload_to_cloud() {
#     print_status "Uploading backup to cloud storage..."
#     # Add your cloud upload logic here (AWS S3, Google Cloud, etc.)
# }

# upload_to_cloud