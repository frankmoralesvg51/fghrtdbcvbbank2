# Руководство по развертыванию сайта с защитой от ботов на Ubuntu + Nginx

## 1. Подготовка сервера Ubuntu

### Обновление системы
```bash
sudo apt update
sudo apt upgrade -y
```

### Установка необходимых пакетов
```bash
sudo apt install -y nginx python3 python3-pip git ufw
```

## 2. Настройка файрвола

```bash
# Разрешить SSH, HTTP и HTTPS
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## 3. Подготовка файлов сайта

### Создание директории для сайта
```bash
sudo mkdir -p /var/www/your-domain.com
sudo chown -R $USER:$USER /var/www/your-domain.com
sudo chmod -R 755 /var/www/your-domain.com
```

### Загрузка файлов сайта
```bash
# Скопируйте все файлы из папки d:\bank2 в /var/www/your-domain.com
# Включая:
# - index.html
# - clean-index.html
# - scripts/
# - styles/
# - images/
# - documents/
# - start-server.py (опционально, для тестирования)
```

## 4. Настройка Nginx с защитой от ботов

### Создание конфигурации сайта
```bash
sudo nano /etc/nginx/sites-available/your-domain.com
```

### Содержимое конфигурации:
```nginx
# Карты для определения ботов по User-Agent
map $http_user_agent $is_bot_ua {
    default 0;
    ~*bot 1;
    ~*crawler 1;
    ~*spider 1;
    ~*scraper 1;
    ~*curl 1;
    ~*wget 1;
    ~*python 1;
    ~*java 1;
    ~*go-http 1;
    ~*postman 1;
    ~*insomnia 1;
    ~*facebookexternalhit 1;
    ~*twitterbot 1;
    ~*linkedinbot 1;
    ~*whatsapp 1;
    ~*telegram 1;
    ~*scanner 1;
    ~*monitor 1;
    ~*check 1;
    ~*test 1;
}

# Карта для проверки подозрительных IP (Google, Bing, Cloudflare)
map $remote_addr $is_suspicious_ip {
    default 0;
    # Google IP ranges
    ~^66\.249\. 1;
    ~^64\.233\. 1;
    ~^72\.14\. 1;
    ~^74\.125\. 1;
    ~^108\.177\. 1;
    ~^172\.217\. 1;
    ~^216\.58\. 1;
    # Bing IP ranges
    ~^40\. 1;
    ~^157\.55\. 1;
    ~^207\.46\. 1;
    # Cloudflare IP ranges
    ~^103\.21\. 1;
    ~^103\.22\. 1;
    ~^103\.31\. 1;
    ~^104\.16\. 1;
    ~^108\.162\. 1;
    ~^131\.0\.72\. 1;
    ~^141\.101\. 1;
    ~^162\.158\. 1;
    ~^172\.64\. 1;
    ~^173\.245\. 1;
    ~^188\.114\. 1;
    ~^190\.93\. 1;
    ~^197\.234\. 1;
    ~^198\.41\. 1;
}

# Карта для проверки браузерных заголовков
map $http_accept $missing_browser_headers {
    default 1;
    ~*text/html 0;
}

# Вычисление общего счета бота
map "$is_bot_ua:$is_suspicious_ip:$missing_browser_headers" $bot_score {
    default 0;
    ~*1 1;
}

# Лимит запросов
limit_req_zone $binary_remote_addr zone=general:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=bots:10m rate=1r/s;

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Перенаправление на HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;
    
    # SSL сертификаты (настройте Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL настройки
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    root /var/www/your-domain.com;
    index index.html;
    
    # Логирование
    access_log /var/log/nginx/your-domain.com.access.log;
    error_log /var/log/nginx/your-domain.com.error.log;
    
    # Применение лимитов в зависимости от типа клиента
    location / {
        if ($bot_score = 1) {
            limit_req zone=bots burst=5 nodelay;
            try_files /clean-index.html =404;
        }
        
        limit_req zone=general burst=20 nodelay;
        try_files $uri $uri/ /index.html;
        
        # Установка cookie для реальных пользователей
        add_header Set-Cookie "real_user=true; Path=/; HttpOnly; Secure; SameSite=Strict";
    }
    
    # Статические файлы
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # Безопасность
    location ~ /\. {
        deny all;
    }
    
    # Дополнительные заголовки безопасности
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

### Активация сайта
```bash
# Создание символической ссылки
sudo ln -s /etc/nginx/sites-available/your-domain.com /etc/nginx/sites-enabled/

# Удаление дефолтного сайта
sudo rm /etc/nginx/sites-enabled/default

# Проверка конфигурации
sudo nginx -t

# Перезапуск Nginx
sudo systemctl restart nginx
```

## 5. Настройка SSL сертификата (Let's Encrypt)

### Установка Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Получение сертификата
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### Автоматическое обновление
```bash
# Добавить в crontab
sudo crontab -e

# Добавить строку:
0 12 * * * /usr/bin/certbot renew --quiet
```

## 6. Мониторинг и логирование

### Просмотр логов
```bash
# Логи доступа
sudo tail -f /var/log/nginx/your-domain.com.access.log

# Логи ошибок
sudo tail -f /var/log/nginx/your-domain.com.error.log

# Системные логи Nginx
sudo journalctl -u nginx -f
```

### Анализ ботов
```bash
# Статистика по User-Agent
sudo awk '{print $12}' /var/log/nginx/your-domain.com.access.log | sort | uniq -c | sort -nr | head -20

# Статистика по IP
sudo awk '{print $1}' /var/log/nginx/your-domain.com.access.log | sort | uniq -c | sort -nr | head -20
```

## 7. Дополнительная защита

### Установка Fail2Ban
```bash
sudo apt install -y fail2ban

# Создание конфигурации для Nginx
sudo nano /etc/fail2ban/jail.local
```

### Содержимое jail.local:
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/your-domain.com.error.log

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/your-domain.com.error.log
maxretry = 10
```

```bash
# Запуск Fail2Ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

## 8. Тестирование

### Проверка работы сайта
```bash
# Обычный запрос (должен получить полную версию)
curl -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" https://your-domain.com

# Запрос бота (должен получить чистую версию)
curl -H "User-Agent: Googlebot/2.1" https://your-domain.com
```

### Проверка SSL
```bash
# Проверка сертификата
ssl-cert-check -c /etc/letsencrypt/live/your-domain.com/fullchain.pem

# Онлайн проверка
# https://www.ssllabs.com/ssltest/
```

## 9. Обслуживание

### Регулярные задачи
```bash
# Обновление системы (еженедельно)
sudo apt update && sudo apt upgrade -y

# Ротация логов (автоматически через logrotate)
# Проверка: sudo logrotate -d /etc/logrotate.d/nginx

# Мониторинг дискового пространства
df -h

# Мониторинг использования памяти
free -h
```

### Резервное копирование
```bash
# Создание бэкапа конфигурации
sudo tar -czf /backup/nginx-config-$(date +%Y%m%d).tar.gz /etc/nginx/

# Создание бэкапа сайта
sudo tar -czf /backup/website-$(date +%Y%m%d).tar.gz /var/www/your-domain.com/
```

## 10. Устранение неполадок

### Проверка статуса служб
```bash
sudo systemctl status nginx
sudo systemctl status fail2ban
```

### Проверка конфигурации
```bash
sudo nginx -t
```

### Перезапуск служб
```bash
sudo systemctl restart nginx
sudo systemctl reload nginx  # Мягкий перезапуск
```

### Проверка портов
```bash
sudo netstat -tlnp | grep nginx
sudo ss -tlnp | grep nginx
```

## Заключение

После выполнения всех шагов у вас будет:
- Рабочий сайт на HTTPS
- Защита от ботов на уровне Nginx
- SSL сертификат с автообновлением
- Мониторинг и логирование
- Дополнительная защита от атак

**Важно:** Замените `your-domain.com` на ваш реальный домен во всех конфигурационных файлах.