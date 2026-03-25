import requests
import uuid
import sys

BASE_URL = "http://127.0.0.1:8000"
TIMEOUT = 10
unique_id = str(uuid.uuid4())[:8]

def run_test():
    print(f"--- Testing Writer Signup Flow ({unique_id}) ---")
    
    request_data = {
        "name": f"New Writer {unique_id}",
        "email": f"writer_{unique_id}@example.com",
        "password": "password123",
        "qualification": "BTech CS",
        "reason": "I want to contribute OS questions"
    }

    print("\n1. Requesting Writer Access...")
    try:
        resp = requests.post(f"{BASE_URL}/auth/request-writer", json=request_data, timeout=TIMEOUT)
        if resp.status_code == 201:
            print("  Request submitted successfully.")
        else:
            print("  Request failed.")
            print(resp.status_code, resp.text)
            sys.exit(1)
    except requests.exceptions.ConnectionError:
        print("Backend is not running. Start the backend first.")
        sys.exit(1)

    print("\n2. Trying to fetch pending requests as anonymous (should fail)...")
    resp = requests.get(f"{BASE_URL}/admin/writer-requests", timeout=TIMEOUT)
    if resp.status_code in [401, 403]:
        print(f"  Anonymous fetch blocked successfully ({resp.status_code}).")
    else:
        print(f"  Security failure! Got {resp.status_code}")
        print(resp.text)
        sys.exit(1)

    print("\nWriter request submission works and endpoints are protected.")

if __name__ == "__main__":
    run_test()
