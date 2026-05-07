#!/usr/bin/env python3
import http.server
import json
import urllib.parse

class RequestHandler(http.server.BaseHTTPRequestHandler):
    def send_json_response(self, status_code, data):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/':
            self.send_json_response(200, {'message': 'JobHelper Backend is running'})
        elif self.path == '/api/discovery/industries':
            industries = ['互联网', '电商', 'AI', '教育', '游戏', '云计算', '物流', '房产', '汽车', '新能源汽车']
            self.send_json_response(200, industries)
        elif self.path == '/api/jobs':
            self.send_json_response(200, [])
        else:
            self.send_json_response(404, {'error': 'Not found'})

    def do_POST(self):
        if self.path == '/api/discovery/discover':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8')
            print(f'收到发现请求: {body}')
            
            try:
                data = json.loads(body)
                keywords = data.get('keywords', [])
                industries = data.get('industries', [])
                
                print(f'关键词: {keywords}, 行业: {industries}')
                
                mock_jobs = [
                    {
                        'title': '产品经理招聘',
                        'company': '测试公司A',
                        'location': '北京',
                        'email': 'hr@test-a.com',
                        'url': 'https://example.com/careers',
                        'description': '负责产品规划与设计',
                        'requirements': '本科以上，3年经验'
                    },
                    {
                        'title': '高级产品经理招聘',
                        'company': '测试公司B',
                        'location': '上海',
                        'email': 'recruit@test-b.com',
                        'url': 'https://example.org/jobs',
                        'description': '负责核心产品策略',
                        'requirements': '本科以上，5年经验'
                    },
                    {
                        'title': '后端开发工程师招聘',
                        'company': '测试公司C',
                        'location': '深圳',
                        'email': 'careers@test-c.com',
                        'url': 'https://example.net/careers',
                        'description': '负责后端系统开发',
                        'requirements': '本科以上，Java经验'
                    }
                ]
                
                filtered_jobs = mock_jobs
                if keywords:
                    filtered_jobs = [job for job in mock_jobs if any(
                        keyword.lower() in job['title'].lower() or 
                        keyword.lower() in job['description'].lower()
                        for keyword in keywords
                    )]
                
                self.send_json_response(200, {
                    'message': '发现完成',
                    'discovered': len(filtered_jobs),
                    'saved': len(filtered_jobs)
                })
            except Exception as e:
                print(f'处理请求失败: {e}')
                self.send_json_response(500, {'error': str(e)})
        else:
            self.send_json_response(404, {'error': 'Not found'})

if __name__ == '__main__':
    import socket
    server_address = ('127.0.0.1', 8080)
    
    # 创建socket并设置选项
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        sock.bind(server_address)
        sock.listen(5)
        print(f'Socket bound successfully to {server_address}')
        sock.close()
    except Exception as e:
        print(f'Socket bind failed: {e}')
        exit(1)
    
    httpd = http.server.HTTPServer(server_address, RequestHandler)
    print(f'Server running on http://127.0.0.1:8080')
    httpd.serve_forever()