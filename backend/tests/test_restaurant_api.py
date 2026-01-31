"""
Comprehensive API tests for Restaurant Order System
Tests: Admin, Waiters, Scheduled Restarts, Bill Split, Stripe Terminal, Settings
"""
import pytest
import requests
import os
from datetime import datetime, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestAdminAuth:
    """Admin authentication tests"""
    
    def test_admin_login_success(self):
        """Test admin login with correct password"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={"password": "admin123"})
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "token" in data
    
    def test_admin_login_failure(self):
        """Test admin login with wrong password"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={"password": "wrongpassword"})
        assert response.status_code == 401


class TestWaitersAPI:
    """Waiter management API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup - store created waiter IDs for cleanup"""
        self.created_waiter_ids = []
        yield
        # Cleanup created waiters
        for waiter_id in self.created_waiter_ids:
            try:
                requests.delete(f"{BASE_URL}/api/waiters/{waiter_id}")
            except:
                pass
    
    def test_create_waiter(self):
        """Test creating a new waiter"""
        waiter_data = {
            "name": "TEST_Maria Santos",
            "pin": "5678",
            "isActive": True
        }
        response = requests.post(f"{BASE_URL}/api/waiters", json=waiter_data)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "TEST_Maria Santos"
        assert data["isActive"] == True
        assert "id" in data
        # PIN should not be returned
        assert "pin" not in data
        self.created_waiter_ids.append(data["id"])
    
    def test_list_waiters(self):
        """Test listing all waiters"""
        response = requests.get(f"{BASE_URL}/api/waiters")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_update_waiter(self):
        """Test updating a waiter"""
        # Create waiter first
        create_response = requests.post(f"{BASE_URL}/api/waiters", json={
            "name": "TEST_Update Waiter",
            "pin": "9999",
            "isActive": True
        })
        waiter_id = create_response.json()["id"]
        self.created_waiter_ids.append(waiter_id)
        
        # Update waiter
        update_response = requests.patch(f"{BASE_URL}/api/waiters/{waiter_id}", json={
            "name": "TEST_Updated Name"
        })
        assert update_response.status_code == 200
        data = update_response.json()
        assert data["name"] == "TEST_Updated Name"
    
    def test_delete_waiter(self):
        """Test deleting a waiter"""
        # Create waiter first
        create_response = requests.post(f"{BASE_URL}/api/waiters", json={
            "name": "TEST_Delete Waiter",
            "pin": "1111",
            "isActive": True
        })
        waiter_id = create_response.json()["id"]
        
        # Delete waiter
        delete_response = requests.delete(f"{BASE_URL}/api/waiters/{waiter_id}")
        assert delete_response.status_code == 200
        
        # Verify deletion - waiter should not be in list
        list_response = requests.get(f"{BASE_URL}/api/waiters")
        waiters = list_response.json()
        waiter_ids = [w["id"] for w in waiters]
        assert waiter_id not in waiter_ids
    
    def test_verify_waiter_pin_success(self):
        """Test verifying waiter PIN - success"""
        # Create waiter first
        create_response = requests.post(f"{BASE_URL}/api/waiters", json={
            "name": "TEST_PIN Waiter",
            "pin": "4321",
            "isActive": True
        })
        waiter_id = create_response.json()["id"]
        self.created_waiter_ids.append(waiter_id)
        
        # Verify PIN
        verify_response = requests.post(f"{BASE_URL}/api/waiters/verify", json={"pin": "4321"})
        assert verify_response.status_code == 200
        data = verify_response.json()
        assert data["valid"] == True
        assert data["waiterName"] == "TEST_PIN Waiter"
    
    def test_verify_waiter_pin_failure(self):
        """Test verifying waiter PIN - failure"""
        verify_response = requests.post(f"{BASE_URL}/api/waiters/verify", json={"pin": "0000"})
        assert verify_response.status_code == 401


class TestScheduledRestartsAPI:
    """Scheduled restart management API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup - store created restart IDs for cleanup"""
        self.created_restart_ids = []
        yield
        # Cleanup created restarts
        for restart_id in self.created_restart_ids:
            try:
                requests.delete(f"{BASE_URL}/api/scheduled-restarts/{restart_id}")
            except:
                pass
    
    def test_create_scheduled_restart(self):
        """Test creating a scheduled restart"""
        future_time = (datetime.utcnow() + timedelta(hours=5)).isoformat() + "Z"
        restart_data = {
            "scheduledTime": future_time,
            "deviceTypes": ["kds", "cashier"]
        }
        response = requests.post(f"{BASE_URL}/api/scheduled-restarts", json=restart_data)
        assert response.status_code == 200
        data = response.json()
        assert data["scheduledTime"] == future_time
        assert data["deviceTypes"] == ["kds", "cashier"]
        assert data["executed"] == False
        assert "id" in data
        self.created_restart_ids.append(data["id"])
    
    def test_list_scheduled_restarts(self):
        """Test listing scheduled restarts"""
        response = requests.get(f"{BASE_URL}/api/scheduled-restarts")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_delete_scheduled_restart(self):
        """Test deleting a scheduled restart"""
        # Create restart first
        future_time = (datetime.utcnow() + timedelta(hours=10)).isoformat() + "Z"
        create_response = requests.post(f"{BASE_URL}/api/scheduled-restarts", json={
            "scheduledTime": future_time,
            "deviceTypes": ["all"]
        })
        restart_id = create_response.json()["id"]
        
        # Delete restart
        delete_response = requests.delete(f"{BASE_URL}/api/scheduled-restarts/{restart_id}")
        assert delete_response.status_code == 200
    
    def test_trigger_restart(self):
        """Test triggering immediate restart"""
        response = requests.post(f"{BASE_URL}/api/trigger-restart", json={"deviceTypes": ["tables"]})
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["deviceTypes"] == ["tables"]
    
    def test_check_restart(self):
        """Test checking restart status"""
        response = requests.get(f"{BASE_URL}/api/check-restart")
        assert response.status_code == 200
        data = response.json()
        assert "shouldRestart" in data
    
    def test_acknowledge_restart(self):
        """Test acknowledging restart"""
        response = requests.post(f"{BASE_URL}/api/acknowledge-restart", json={"deviceId": "test-device"})
        assert response.status_code == 200
        data = response.json()
        assert data["acknowledged"] == True


class TestBillSplitAPI:
    """Bill split API tests"""
    
    @pytest.fixture
    def order_id(self):
        """Get an existing order ID for testing"""
        response = requests.get(f"{BASE_URL}/api/orders")
        orders = response.json()
        if orders:
            return orders[0]["id"]
        pytest.skip("No orders available for testing")
    
    def test_split_bill_equal(self, order_id):
        """Test splitting bill equally"""
        split_data = {
            "orderId": order_id,
            "splitType": "equal",
            "numberOfPeople": 4
        }
        response = requests.post(f"{BASE_URL}/api/bills/split", json=split_data)
        assert response.status_code == 200
        data = response.json()
        assert data["splitType"] == "equal"
        assert data["numberOfPeople"] == 4
        assert len(data["splits"]) == 4
        # Verify all splits have amounts
        for split in data["splits"]:
            assert "amount" in split
            assert "paid" in split
            assert split["paid"] == False
    
    def test_split_bill_by_item(self, order_id):
        """Test splitting bill by item"""
        split_data = {
            "orderId": order_id,
            "splitType": "by_item",
            "numberOfPeople": 2,
            "assignments": [{"itemIndex": 0, "personIndex": 0}]
        }
        response = requests.post(f"{BASE_URL}/api/bills/split", json=split_data)
        assert response.status_code == 200
        data = response.json()
        assert data["splitType"] == "by_item"
        assert data["numberOfPeople"] == 2
    
    def test_get_bill_split(self, order_id):
        """Test getting bill split for an order"""
        response = requests.get(f"{BASE_URL}/api/bills/split/{order_id}")
        # May return null if no split exists, or the split data
        assert response.status_code == 200


class TestStripeTerminalAPI:
    """Stripe Terminal payment API tests"""
    
    def test_create_terminal_payment(self):
        """Test creating a Stripe terminal payment"""
        payment_data = {
            "tableNumber": 1,
            "amount": 50.00
        }
        response = requests.post(f"{BASE_URL}/api/stripe/create-terminal-payment", json=payment_data)
        assert response.status_code == 200
        data = response.json()
        assert "url" in data
        assert "sessionId" in data
        assert data["url"].startswith("https://checkout.stripe.com")
    
    def test_pos_connection_check(self):
        """Test POS connection check"""
        response = requests.get(f"{BASE_URL}/api/pos/check-connection")
        assert response.status_code == 200
        data = response.json()
        assert "connected" in data
        assert "message" in data


class TestPartialPaymentAPI:
    """Partial payment API tests"""
    
    @pytest.fixture
    def order_id(self):
        """Get an existing order ID for testing"""
        response = requests.get(f"{BASE_URL}/api/orders")
        orders = response.json()
        if orders:
            return orders[0]["id"]
        pytest.skip("No orders available for testing")
    
    def test_partial_payment_insufficient(self, order_id):
        """Test partial payment with insufficient amount"""
        payment_data = {
            "orderId": order_id,
            "payments": [{"method": "cash", "amount": 1.00}]
        }
        response = requests.post(f"{BASE_URL}/api/payments/partial", json=payment_data)
        # Should fail because payment is insufficient
        assert response.status_code == 400


class TestSettingsAPI:
    """Settings API tests"""
    
    def test_get_settings(self):
        """Test getting all settings"""
        response = requests.get(f"{BASE_URL}/api/settings")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_update_setting(self):
        """Test updating a single setting"""
        setting_data = {
            "key": "testSetting",
            "value": "testValue"
        }
        response = requests.post(f"{BASE_URL}/api/settings", json=setting_data)
        assert response.status_code == 200
        data = response.json()
        assert data["key"] == "testSetting"
        assert data["value"] == "testValue"
    
    def test_update_settings_bulk(self):
        """Test updating multiple settings at once"""
        settings_data = [
            {"key": "bulkTest1", "value": "value1"},
            {"key": "bulkTest2", "value": "value2"}
        ]
        response = requests.post(f"{BASE_URL}/api/settings/bulk", json=settings_data)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2


class TestTablesAPI:
    """Tables API tests"""
    
    def test_get_tables(self):
        """Test getting all tables"""
        response = requests.get(f"{BASE_URL}/api/tables")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_get_cashier_tables(self):
        """Test getting cashier table status"""
        response = requests.get(f"{BASE_URL}/api/cashier/tables")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        # Each table should have totalPending
        for table in data:
            assert "totalPending" in table
            assert "tableNumber" in table


class TestMenuAPI:
    """Menu API tests"""
    
    def test_get_menu(self):
        """Test getting menu with categories and items"""
        response = requests.get(f"{BASE_URL}/api/menu")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        # Each category should have items
        for category in data:
            assert "name" in category
            assert "items" in category


class TestDevicesAPI:
    """Devices API tests"""
    
    def test_get_devices(self):
        """Test getting all devices"""
        response = requests.get(f"{BASE_URL}/api/devices")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


class TestItemReviewsAPI:
    """Item reviews API tests"""
    
    @pytest.fixture
    def menu_item_id(self):
        """Get a menu item ID for testing"""
        response = requests.get(f"{BASE_URL}/api/menu")
        menu = response.json()
        if menu and menu[0].get("items"):
            return menu[0]["items"][0]["id"]
        pytest.skip("No menu items available for testing")
    
    @pytest.fixture
    def order_id(self):
        """Get an order ID for testing"""
        response = requests.get(f"{BASE_URL}/api/orders")
        orders = response.json()
        if orders:
            return orders[0]["id"]
        pytest.skip("No orders available for testing")
    
    def test_create_item_review(self, order_id, menu_item_id):
        """Test creating an item review"""
        review_data = {
            "orderId": order_id,
            "menuItemId": menu_item_id,
            "rating": 5,
            "comment": "Excelente!"
        }
        response = requests.post(f"{BASE_URL}/api/item-reviews", json=review_data)
        assert response.status_code == 200
        data = response.json()
        assert data["rating"] == 5
        assert data["comment"] == "Excelente!"
    
    def test_get_item_reviews(self, menu_item_id):
        """Test getting reviews for a menu item"""
        response = requests.get(f"{BASE_URL}/api/item-reviews/menu-item/{menu_item_id}")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_get_item_review_stats(self, menu_item_id):
        """Test getting review stats for a menu item"""
        response = requests.get(f"{BASE_URL}/api/item-reviews/stats/{menu_item_id}")
        assert response.status_code == 200
        data = response.json()
        assert "averageRating" in data
        assert "totalReviews" in data
