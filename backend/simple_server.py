import socket
import threading

def handle_client(conn, addr):
    try:
        data = b''
        while True:
            chunk = conn.recv(4096)
            if not chunk:
                break
            data += chunk
            if b'\r\n\r\n' in data:
                break
        
        request = data.decode('utf-8')
        lines = request.split('\r\n')
        method, path, _ = lines[0].split(' ', 2)
        
        print(f'收到请求: {method} {path}')
        
        response = 'HTTP/1.1 404 Not Found\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\n\r\n{"error": "Not found"}'
        
        if path == '/':
            response = 'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\n\r\n{"message": "JobHelper Backend is running"}'
        
        elif path == '/api/discovery/industries' and method == 'GET':
            industries = ['互联网', '电商', 'AI', '教育', '游戏', '云计算', '物流', '房产', '汽车', '新能源汽车']
            import json
            response = f'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\n\r\n{json.dumps(industries)}'
        
        elif path == '/api/discovery/discover' and method == 'POST':
            import json
            try:
                body_start = request.find('\r\n\r\n') + 4
                body = request[body_start:]
                data = json.loads(body)
                keywords = data.get('keywords', [])
                
                mock_jobs = [
                    {'title': '产品经理招聘', 'company': '阿里巴巴', 'location': '杭州', 'email': 'hr@alibaba.com'},
                    {'title': '高级产品经理招聘', 'company': '腾讯', 'location': '深圳', 'email': 'recruit@tencent.com'},
                    {'title': '产品经理招聘', 'company': '字节跳动', 'location': '北京', 'email': 'jobs@bytedance.com'},
                ]
                
                filtered = mock_jobs
                if keywords:
                    filtered = [j for j in mock_jobs if any(k.lower() in j['title'].lower() for k in keywords)]
                
                response = f'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\n\r\n{"message": "发现完成", "discovered": {len(filtered)}, "saved": {len(filtered)}}'
            except Exception as e:
                response = f'HTTP/1.1 500 Internal Server Error\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\n\r\n{"error": "{str(e)}"}'
        
        elif method == 'OPTIONS':
            response = 'HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\n\r\n'
        
        conn.sendall(response.encode('utf-8'))
    except Exception as e:
        print(f'处理请求失败: {e}')
    finally:
        conn.close()

def main():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        server.bind(('127.0.0.1', 3001))
        server.listen(5)
        print('Server running on http://127.0.0.1:3001')
        
        while True:
            conn, addr = server.accept()
            t = threading.Thread(target=handle_client, args=(conn, addr))
            t.daemon = True
            t.start()
    except Exception as e:
        print(f'Server error: {e}')
        server.close()

if __name__ == '__main__':
    main()