#!/usr/bin/env python3
"""
Скрипт для тестирования системы защиты от ботов
Используйте этот скрипт для проверки работы детекции ботов
"""

import requests
import time
import json
from urllib.parse import urljoin

class BotDetectionTester:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.session = requests.Session()
    
    def test_normal_browser(self):
        """Тест с обычным браузером"""
        print("\n=== Тест: Обычный браузер ===")
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9,ru;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
        }
        
        response = self.session.get(self.base_url, headers=headers)
        self.analyze_response("Обычный браузер", response)
        return response
    
    def test_googlebot(self):
        """Тест с Googlebot"""
        print("\n=== Тест: Googlebot ===")
        headers = {
            'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
            'Accept': '*/*'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("Googlebot", response)
        return response
    
    def test_bingbot(self):
        """Тест с Bingbot"""
        print("\n=== Тест: Bingbot ===")
        headers = {
            'User-Agent': 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
            'Accept': '*/*'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("Bingbot", response)
        return response
    
    def test_curl(self):
        """Тест с curl"""
        print("\n=== Тест: cURL ===")
        headers = {
            'User-Agent': 'curl/7.68.0',
            'Accept': '*/*'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("cURL", response)
        return response
    
    def test_python_requests(self):
        """Тест с python-requests"""
        print("\n=== Тест: Python Requests ===")
        headers = {
            'User-Agent': 'python-requests/2.28.1',
            'Accept': '*/*'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("Python Requests", response)
        return response
    
    def test_no_headers(self):
        """Тест без браузерных заголовков"""
        print("\n=== Тест: Без браузерных заголовков ===")
        headers = {
            'User-Agent': 'TestClient/1.0'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("Без браузерных заголовков", response)
        return response
    
    def test_suspicious_user_agent(self):
        """Тест с подозрительным User-Agent"""
        print("\n=== Тест: Подозрительный User-Agent ===")
        headers = {
            'User-Agent': 'WebScraper/1.0 (Bot for data collection)',
            'Accept': 'text/html'
        }
        
        response = requests.get(self.base_url, headers=headers)
        self.analyze_response("Подозрительный User-Agent", response)
        return response
    
    def test_with_cookies(self):
        """Тест с cookies реального пользователя"""
        print("\n=== Тест: С cookies реального пользователя ===")
        
        # Сначала делаем запрос как обычный браузер, чтобы получить cookie
        browser_response = self.test_normal_browser()
        
        # Теперь делаем запрос с подозрительным User-Agent, но с полученными cookies
        headers = {
            'User-Agent': 'SuspiciousBot/1.0',
            'Accept': 'text/html',
            'Accept-Language': 'en-US'
        }
        
        response = self.session.get(self.base_url, headers=headers)
        self.analyze_response("С cookies реального пользователя", response)
        return response
    
    def analyze_response(self, test_name, response):
        """Анализирует ответ сервера"""
        print(f"Статус: {response.status_code}")
        print(f"Размер ответа: {len(response.content)} байт")
        
        # Проверяем, какая версия страницы была отдана
        content = response.text.lower()
        
        if 'bellco credit union' in content and len(content) < 5000:
            print("✅ Отдана ЧИСТАЯ версия (для ботов)")
            version = "clean"
        elif 'bellco credit union' in content and len(content) > 10000:
            print("🌐 Отдана ПОЛНАЯ версия (для пользователей)")
            version = "full"
        else:
            print("❓ Неизвестная версия страницы")
            version = "unknown"
        
        # Проверяем cookies
        cookies = response.cookies
        if 'real_user' in cookies:
            print(f"🍪 Cookie установлен: real_user={cookies['real_user']}")
        else:
            print("🚫 Cookie не установлен")
        
        print(f"Заголовки ответа: {dict(response.headers)}")
        
        return {
            'test_name': test_name,
            'status_code': response.status_code,
            'content_length': len(response.content),
            'version': version,
            'has_cookie': 'real_user' in cookies
        }
    
    def run_all_tests(self):
        """Запускает все тесты"""
        print("🤖 Запуск тестов системы защиты от ботов")
        print(f"Тестируемый URL: {self.base_url}")
        print("=" * 50)
        
        results = []
        
        # Тесты
        tests = [
            self.test_normal_browser,
            self.test_googlebot,
            self.test_bingbot,
            self.test_curl,
            self.test_python_requests,
            self.test_no_headers,
            self.test_suspicious_user_agent,
            self.test_with_cookies
        ]
        
        for test in tests:
            try:
                result = test()
                results.append(self.analyze_response(test.__doc__.replace('"""', '').strip(), result))
                time.sleep(1)  # Пауза между запросами
            except Exception as e:
                print(f"❌ Ошибка в тесте {test.__name__}: {e}")
        
        # Сводка результатов
        print("\n" + "=" * 50)
        print("📊 СВОДКА РЕЗУЛЬТАТОВ")
        print("=" * 50)
        
        for result in results:
            status = "✅ КОРРЕКТНО" if self.is_correct_detection(result) else "❌ ОШИБКА"
            print(f"{result['test_name']}: {result['version']} версия - {status}")
        
        return results
    
    def is_correct_detection(self, result):
        """Проверяет корректность детекции"""
        test_name = result['test_name'].lower()
        version = result['version']
        
        # Боты должны получать чистую версию
        if any(bot in test_name for bot in ['googlebot', 'bingbot', 'curl', 'python requests', 'подозрительный']):
            return version == 'clean'
        
        # Обычные браузеры должны получать полную версию
        if 'обычный браузер' in test_name:
            return version == 'full'
        
        # Запросы без браузерных заголовков должны определяться как боты
        if 'без браузерных заголовков' in test_name:
            return version == 'clean'
        
        return True

def main():
    """Главная функция"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Тестирование системы защиты от ботов')
    parser.add_argument('--url', default='http://localhost:8000', 
                       help='URL для тестирования (по умолчанию: http://localhost:8000)')
    parser.add_argument('--test', choices=['browser', 'googlebot', 'bingbot', 'curl', 'requests', 'no-headers', 'suspicious', 'cookies', 'all'],
                       default='all', help='Конкретный тест для запуска')
    
    args = parser.parse_args()
    
    tester = BotDetectionTester(args.url)
    
    if args.test == 'all':
        tester.run_all_tests()
    else:
        test_methods = {
            'browser': tester.test_normal_browser,
            'googlebot': tester.test_googlebot,
            'bingbot': tester.test_bingbot,
            'curl': tester.test_curl,
            'requests': tester.test_python_requests,
            'no-headers': tester.test_no_headers,
            'suspicious': tester.test_suspicious_user_agent,
            'cookies': tester.test_with_cookies
        }
        
        if args.test in test_methods:
            test_methods[args.test]()
        else:
            print(f"Неизвестный тест: {args.test}")

if __name__ == '__main__':
    main()