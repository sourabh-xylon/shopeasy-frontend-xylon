#!/bin/bash

LIGHTSAIL_IP="13.201.33.119"
KEY_PATH="/Users/sourabh/Desktop/shoptimism_FE_astro/LightsailDefaultKey-ap-south-1 (1).pem"

echo "🏗️  Building locally..."
npm run build

echo "📤 Uploading build files..."
# Create directory first, then upload
ssh -i "$KEY_PATH" ubuntu@$LIGHTSAIL_IP "mkdir -p ~/app-build"
scp -i "$KEY_PATH" -r dist/* ubuntu@$LIGHTSAIL_IP:~/app-build/

echo "🚀 Setting up nginx..."
ssh -i "$KEY_PATH" ubuntu@$LIGHTSAIL_IP << 'EOSSH'
sudo rm -rf /var/www/html/*
sudo cp -r ~/app-build/* /var/www/html/
sudo chown -R www-data:www-data /var/www/html

sudo tee /etc/nginx/sites-available/default > /dev/null << 'NGINX_CONFIG'
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
NGINX_CONFIG

sudo systemctl restart nginx
sudo systemctl enable nginx
echo "✅ Nginx configured and running"
EOSSH

echo "🎉 Your QuizBuilder app is live at: http://$LIGHTSAIL_IP"
