import urllib.request
import json

def test_server():
    try:
        # 测试GET请求
        print("测试 GET /api/discovery/industries...")
        response = urllib.request.urlopen('http://127.0.0.1:8080/api/discovery/industries')
        data = response.read().decode('utf-8')
        print(f"响应: {data}")
        
        # 测试POST请求
        print("\n测试 POST /api/discovery/discover...")
        url = 'http://127.0.0.1:8080/api/discovery/discover'
        data = json.dumps({'keywords': ['产品'], 'industries': []}).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'}, method='POST')
        response = urllib.request.urlopen(req)
        result = response.read().decode('utf-8')
        print(f"响应: {result}")
        
        print("\n所有测试通过！")
    except Exception as e:
        print(f"测试失败: {e}")

if __name__ == '__main__':
    test_server()