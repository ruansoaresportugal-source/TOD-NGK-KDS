#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class RestaurantAPITester:
    def __init__(self, base_url="https://dine-order-system-4.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.admin_token = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {method} {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'endpoint': endpoint,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'endpoint': endpoint,
                'error': str(e)
            })
            return False, {}

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "/api/admin/login",
            200,
            data={"password": "admin123"}
        )
        if success and response.get('success'):
            self.admin_token = response.get('token')
            return True
        return False

    def test_seed_database(self):
        """Seed the database with initial data"""
        success, response = self.run_test(
            "Seed Database",
            "POST",
            "/api/admin/seed",
            200
        )
        return success

    def test_get_menu(self):
        """Test getting menu"""
        success, response = self.run_test(
            "Get Menu",
            "GET",
            "/api/menu",
            200
        )
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} categories")
            return True, response
        return False, []

    def test_get_tables(self):
        """Test getting tables"""
        success, response = self.run_test(
            "Get Tables",
            "GET",
            "/api/tables",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} tables")
            return True, response
        return False, []

    def test_create_order(self, menu_data, tables_data):
        """Test creating an order"""
        if not menu_data or not tables_data:
            print("❌ Cannot test order creation - no menu or tables data")
            return False, None

        # Get first available item from menu
        first_category = menu_data[0]
        if not first_category.get('items'):
            print("❌ No items in first category")
            return False, None
            
        first_item = first_category['items'][0]
        first_table = tables_data[0]

        order_data = {
            "tableNumber": first_table['tableNumber'],
            "paymentPreference": "terminal",
            "items": [
                {
                    "menuItemId": first_item['id'],
                    "quantity": 2,
                    "notes": "Test order"
                }
            ]
        }

        success, response = self.run_test(
            "Create Order",
            "POST",
            "/api/orders",
            200,
            data=order_data
        )
        
        if success and response.get('id'):
            print(f"   Order created with ID: {response['id']}")
            return True, response
        return False, None

    def test_get_orders(self):
        """Test getting orders"""
        success, response = self.run_test(
            "Get Orders",
            "GET",
            "/api/orders",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} orders")
            return True, response
        return False, []

    def test_kitchen_orders(self):
        """Test kitchen orders (same as get orders but for kitchen context)"""
        success, response = self.run_test(
            "Kitchen Orders",
            "GET",
            "/api/orders?status=pending",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} pending orders")
            return True, response
        return False, []

    def test_cashier_tables(self):
        """Test cashier tables endpoint"""
        success, response = self.run_test(
            "Cashier Tables",
            "GET",
            "/api/cashier/tables",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} tables with status")
            return True, response
        return False, []

    def test_update_order_status(self, order_id):
        """Test updating order status"""
        if not order_id:
            print("❌ No order ID to test status update")
            return False

        success, response = self.run_test(
            "Update Order Status",
            "PATCH",
            f"/api/orders/{order_id}/status",
            200,
            data={"status": "preparing"}
        )
        return success

def main():
    print("🍽️  Starting Restaurant System API Tests")
    print("=" * 50)
    
    tester = RestaurantAPITester()
    
    # Test admin login first
    if not tester.test_admin_login():
        print("❌ Admin login failed, continuing with other tests...")
    
    # Seed database
    tester.test_seed_database()
    
    # Test basic endpoints
    menu_success, menu_data = tester.test_get_menu()
    tables_success, tables_data = tester.test_get_tables()
    
    # Test order creation
    order_success, order_data = tester.test_create_order(menu_data, tables_data)
    
    # Test order retrieval
    tester.test_get_orders()
    tester.test_kitchen_orders()
    tester.test_cashier_tables()
    
    # Test order status update if we have an order
    if order_data and order_data.get('id'):
        tester.test_update_order_status(order_data['id'])
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for test in tester.failed_tests:
            error_msg = test.get('error', f"Expected {test.get('expected')}, got {test.get('actual')}")
            print(f"   - {test['name']}: {error_msg}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 80 else 1

if __name__ == "__main__":
    sys.exit(main())