import http.server
import socketserver
import os
import re
import ipaddress
from urllib.parse import parse_qs, urlparse

PORT = 8000

class BotDetectionHandler(http.server.SimpleHTTPRequestHandler):
    # Список User-Agent'ов ботов
    BOT_USER_AGENTS = [
        r'googlebot',
        r'bingbot',
        r'slurp',
        r'duckduckbot',
        r'baiduspider',
        r'yandexbot',
        r'facebookexternalhit',
        r'twitterbot',
        r'linkedinbot',
        r'whatsapp',
        r'telegrambot',
        r'crawler',
        r'spider',
        r'bot',
        r'scraper',
        r'curl',
        r'wget',
        r'python-requests',
        r'python-urllib',
        r'java',
        r'go-http-client',
        r'okhttp',
        r'apache-httpclient',
        r'cloudflare',
        r'pingdom',
        r'uptimerobot',
        r'monitor',
        r'check',
        r'test'
    ]
    
    # IP-диапазоны известных ботов и сканеров
    BOT_IP_RANGES = [
        # Google
        '66.249.64.0/19',
        '64.233.160.0/19',
        '72.14.192.0/18',
        '209.85.128.0/17',
        '216.239.32.0/19',
        # Bing
        '40.77.167.0/24',
        '157.55.39.0/24',
        '207.46.13.0/24',
        # Cloudflare
        '173.245.48.0/20',
        '103.21.244.0/22',
        '103.22.200.0/22',
        '103.31.4.0/22',
        '141.101.64.0/18',
        '108.162.192.0/18',
        '190.93.240.0/20',
        '188.114.96.0/20',
        '197.234.240.0/22',
        '198.41.128.0/17',
        '162.158.0.0/15',
        '104.16.0.0/13',
        '104.24.0.0/14',
        '172.64.0.0/13',
        '131.0.72.0/22'
    ]
    
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        # Устанавливаем cookie для отслеживания реальных пользователей
        if not self.is_bot():
            self.send_header('Set-Cookie', 'real_user=true; Path=/; HttpOnly; SameSite=Strict')
        http.server.SimpleHTTPRequestHandler.end_headers(self)
    
    def is_bot(self):
        """Проверяет, является ли запрос от бота"""
        # Проверка User-Agent
        user_agent = self.headers.get('User-Agent', '').lower()
        for bot_pattern in self.BOT_USER_AGENTS:
            if re.search(bot_pattern, user_agent, re.IGNORECASE):
                print(f"Bot detected by User-Agent: {user_agent}")
                return True
        
        # Проверка IP-адреса
        client_ip = self.get_client_ip()
        if self.is_bot_ip(client_ip):
            print(f"Bot detected by IP: {client_ip}")
            return True
        
        # Проверка отсутствия типичных браузерных заголовков
        if not self.has_browser_headers():
            print(f"Bot detected by missing browser headers")
            return True
        
        return False
    
    def get_client_ip(self):
        """Получает IP-адрес клиента"""
        # Проверяем заголовки прокси
        forwarded_for = self.headers.get('X-Forwarded-For')
        if forwarded_for:
            return forwarded_for.split(',')[0].strip()
        
        real_ip = self.headers.get('X-Real-IP')
        if real_ip:
            return real_ip
        
        return self.client_address[0]
    
    def is_bot_ip(self, ip):
        """Проверяет, принадлежит ли IP к диапазонам ботов"""
        try:
            client_ip = ipaddress.ip_address(ip)
            for ip_range in self.BOT_IP_RANGES:
                if client_ip in ipaddress.ip_network(ip_range):
                    return True
        except ValueError:
            pass
        return False
    
    def has_browser_headers(self):
        """Проверяет наличие типичных браузерных заголовков"""
        accept = self.headers.get('Accept', '')
        accept_language = self.headers.get('Accept-Language', '')
        accept_encoding = self.headers.get('Accept-Encoding', '')
        
        # Реальные браузеры обычно отправляют эти заголовки
        if not accept or not accept_language:
            return False
        
        # Проверяем, что Accept содержит типичные для браузера значения
        if 'text/html' not in accept:
            return False
        
        return True
    
    def has_real_user_cookie(self):
        """Проверяет наличие cookie реального пользователя"""
        cookie_header = self.headers.get('Cookie', '')
        return 'real_user=true' in cookie_header
    
    def do_GET(self):
        # Логирование запроса
        user_agent = self.headers.get('User-Agent', 'Unknown')
        client_ip = self.get_client_ip()
        print(f"Request from {client_ip}: {self.path} - UA: {user_agent[:100]}")
        
        # Проверяем, является ли это ботом
        if self.is_bot():
            # Отдаем чистую версию для ботов
            if self.path == '/' or self.path == '/index.html':
                self.path = '/clean-index.html'
                print(f"Serving clean version to bot from {client_ip}")
            return http.server.SimpleHTTPRequestHandler.do_GET(self)
        else:
            # Для реальных пользователей отдаем обычную версию
            if self.path == '/':
                self.path = '/index.html'
            print(f"Serving normal version to user from {client_ip}")
            return http.server.SimpleHTTPRequestHandler.do_GET(self)
    
    def log_message(self, format, *args):
        """Переопределяем логирование для более детальной информации"""
        pass  # Отключаем стандартное логирование, используем свое

handler = BotDetectionHandler

print("Starting server with bot detection...")
print(f"Clean version will be served to detected bots")
print(f"Normal version will be served to regular users")
print(f"Bot detection includes:")
print(f"- User-Agent patterns: {len(BotDetectionHandler.BOT_USER_AGENTS)} patterns")
print(f"- IP ranges: {len(BotDetectionHandler.BOT_IP_RANGES)} ranges")
print(f"- Browser header validation")
print(f"- Cookie tracking")

with socketserver.TCPServer(("", PORT), handler) as httpd:
    print(f"\nServer running at http://localhost:{PORT}/")
    print(f"Press Ctrl+C to stop the server")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")