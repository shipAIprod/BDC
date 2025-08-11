#!/bin/bash
echo "Cleaning up existing files..."

# Limpiar el directorio de destino
if [ -d "/var/www/html/ballot-app" ]; then
    # Remove all files including hidden ones
    rm -rf /var/www/html/ballot-app/{*,.*} 2>/dev/null || true
    echo "Existing files (including hidden) removed from /var/www/html/ballot-app/"
else
    echo "Directory /var/www/html/ballot-app does not exist, creating it..."
    mkdir -p /var/www/html/ballot-app
fi

echo "Cleanup completed successfully"