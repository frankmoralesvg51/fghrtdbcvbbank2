# Система защиты от ботов для веб-сайта

Эта система защищает ваш сайт от банов домена, отдавая разный контент для ботов и обычных пользователей.

## 🛡️ Принцип работы

Система определяет ботов по нескольким критериям:

1. **User-Agent** - проверка на известные боты (Google, Bing, Yandex и др.)
2. **IP-адреса** - проверка диапазонов IP известных поисковых систем
3. **Заголовки браузера** - проверка наличия типичных браузерных заголовков
4. **Cookies** - отслеживание реальных пользователей через cookies

### Что получают боты:
- Чистую, SEO-оптимизированную версию сайта (`clean-index.html`)
- Минимальный контент без скриптов и сложной разметки
- Быстрая загрузка и хорошая индексация

### Что получают пользователи:
- Полную версию сайта (`index.html`) со всем функционалом
- Интерактивные элементы, скрипты, стили
- Полный пользовательский опыт

## 📁 Файлы системы

- `start-server.py` - Python сервер с детекцией ботов
- `clean-index.html` - Чистая версия для ботов
- `index.html` - Полная версия для пользователей
- `nginx-bot-protection.conf` - Конфигурация Nginx
- `test-bot-detection.py` - Скрипт для тестирования

## 🚀 Установка и настройка

### 1. Установка зависимостей Python

```bash
# Убедитесь, что у вас установлен Python 3.6+
python3 --version

# Установите необходимые модули (если нужно)
pip3 install requests  # Только для тестирования
```

### 2. Запуск Python сервера

```bash
# Перейдите в директорию с сайтом
cd /path/to/your/bank2

# Запустите сервер
python3 start-server.py
```

Сервер запустится на `http://localhost:8000` и будет показывать подробную информацию о каждом запросе.

### 3. Настройка Nginx (для продакшена)

#### 3.1. Скопируйте конфигурацию

```bash
# Скопируйте конфигурацию в Nginx
sudo cp nginx-bot-protection.conf /etc/nginx/sites-available/your-site

# Отредактируйте конфигурацию
sudo nano /etc/nginx/sites-available/your-site
```

#### 3.2. Измените настройки в конфигурации:

```nginx
# Замените your-domain.com на ваш домен
server_name your-domain.com www.your-domain.com;

# Укажите правильный путь к файлам сайта
root /path/to/your/bank2;

# Настройте SSL сертификаты (если используете HTTPS)
ssl_certificate /path/to/your/certificate.crt;
ssl_certificate_key /path/to/your/private.key;
```

#### 3.3. Активируйте конфигурацию

```bash
# Создайте симлинк
sudo ln -s /etc/nginx/sites-available/your-site /etc/nginx/sites-enabled/

# Проверьте конфигурацию
sudo nginx -t

# Перезапустите Nginx
sudo systemctl reload nginx
```

### 4. Настройка как системного сервиса (опционально)

Создайте systemd сервис для автозапуска:

```bash
sudo nano /etc/systemd/system/bot-protection.service
```

```ini
[Unit]
Description=Bot Protection Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/your/bank2
ExecStart=/usr/bin/python3 /path/to/your/bank2/start-server.py
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

```bash
# Активируйте сервис
sudo systemctl enable bot-protection.service
sudo systemctl start bot-protection.service
sudo systemctl status bot-protection.service
```

## 🧪 Тестирование системы

### Запуск всех тестов:

```bash
python3 test-bot-detection.py
```

### Запуск конкретного теста:

```bash
# Тест обычного браузера
python3 test-bot-detection.py --test browser

# Тест Googlebot
python3 test-bot-detection.py --test googlebot

# Тест с другим URL
python3 test-bot-detection.py --url http://your-domain.com
```

### Ручное тестирование:

```bash
# Тест как обычный браузер
curl -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" \
     -H "Accept: text/html,application/xhtml+xml" \
     -H "Accept-Language: en-US,en;q=0.9" \
     http://localhost:8000/

# Тест как Googlebot
curl -H "User-Agent: Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" \
     http://localhost:8000/

# Тест как curl (должен определиться как бот)
curl http://localhost:8000/
```

## 📊 Мониторинг и логи

### Python сервер
Сервер выводит подробную информацию о каждом запросе:

```
Request from 127.0.0.1: / - UA: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
Serving normal version to user from 127.0.0.1

Request from 127.0.0.1: / - UA: Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)
Bot detected by User-Agent: mozilla/5.0 (compatible; googlebot/2.1; +http://www.google.com/bot.html)
Serving clean version to bot from 127.0.0.1
```

### Nginx логи
Логи с дополнительной информацией сохраняются в:

```bash
# Просмотр логов детекции ботов
sudo tail -f /var/log/nginx/bot_detection.log

# Просмотр ошибок
sudo tail -f /var/log/nginx/bot_detection_error.log
```

## ⚙️ Настройка детекции

### Добавление новых ботов

В файле `start-server.py` найдите список `BOT_USER_AGENTS` и добавьте новые паттерны:

```python
BOT_USER_AGENTS = [
    r'googlebot',
    r'bingbot',
    r'your-new-bot',  # Добавьте сюда
    # ...
]
```

### Добавление IP-диапазонов

В списке `BOT_IP_RANGES` добавьте новые диапазоны:

```python
BOT_IP_RANGES = [
    '66.249.64.0/19',  # Google
    '192.168.1.0/24',  # Ваш диапазон
    # ...
]
```

### Настройка чувствительности

Измените логику в методе `is_bot()` для более точной детекции.

## 🔒 Безопасность

### Рекомендации:

1. **Используйте HTTPS** - настройте SSL сертификаты
2. **Ограничьте скорость запросов** - используйте rate limiting в Nginx
3. **Мониторьте логи** - регулярно проверяйте логи на подозрительную активность
4. **Обновляйте списки ботов** - добавляйте новые User-Agent'ы по мере необходимости

### Дополнительная защита:

```nginx
# В конфигурации Nginx добавьте:

# Блокировка по географии (пример)
# geoip_country /usr/share/GeoIP/GeoIP.dat;
# map $geoip_country_code $allowed_country {
#     default no;
#     US yes;
#     CA yes;
# }

# Блокировка подозрительных запросов
location ~* \.(php|asp|aspx|jsp)$ {
    return 444;
}
```

## 🐛 Устранение неполадок

### Проблема: Боты получают полную версию

1. Проверьте логи сервера
2. Убедитесь, что User-Agent бота есть в списке
3. Проверьте IP-адрес бота

### Проблема: Пользователи получают чистую версию

1. Проверьте браузерные заголовки
2. Убедитесь, что cookies работают
3. Проверьте логику детекции

### Проблема: Сервер не запускается

1. Проверьте, что порт 8000 свободен: `netstat -tlnp | grep 8000`
2. Проверьте права доступа к файлам
3. Убедитесь, что Python 3.6+ установлен

## 📈 Мониторинг эффективности

### Метрики для отслеживания:

1. **Соотношение ботов к пользователям**
2. **Скорость загрузки для ботов vs пользователей**
3. **Количество ложных срабатываний**
4. **SEO метрики** (индексация, ранжирование)

### Анализ логов:

```bash
# Подсчет запросов от ботов
grep "Bot detected" /var/log/your-app.log | wc -l

# Топ User-Agent'ов
awk '{print $12}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -10
```

## 📞 Поддержка

Если у вас возникли вопросы или проблемы:

1. Проверьте логи сервера и Nginx
2. Запустите тесты: `python3 test-bot-detection.py`
3. Убедитесь, что все файлы на месте и имеют правильные права доступа

---

**Важно**: Эта система предназначена для защиты от банов домена, но не заменяет другие меры безопасности. Регулярно обновляйте списки ботов и мониторьте эффективность системы.