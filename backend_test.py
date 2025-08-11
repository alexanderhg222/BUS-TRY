#!/usr/bin/env python3
"""
Backend Test Suite for RedBus Peru System
Tests all backend APIs and functionality
"""

import requests
import json
from datetime import datetime, timedelta
import sys

# Backend URL from environment
BACKEND_URL = "https://66dcc1d0-641c-41e5-892d-391a3d3a16ae.preview.emergentagent.com/api"

# Test credentials
ADMIN_EMAIL = "admin@redbus.com"
ADMIN_PASSWORD = "admin123"

# Test data
TEST_USER_EMAIL = "maria.gonzalez@gmail.com"
TEST_USER_PASSWORD = "maria2024"
TEST_USER_NAME = "María González"
TEST_USER_PHONE = "+51987654321"

class BackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.admin_token = None
        self.user_token = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}: {message}")
        if details:
            print(f"   Details: {details}")
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "details": details
        })
    
    def test_departments_api(self):
        """Test GET /api/departments"""
        try:
            response = self.session.get(f"{BACKEND_URL}/departments")
            
            if response.status_code == 200:
                data = response.json()
                departments = data.get("departments", [])
                
                # Check if key departments are present
                required_departments = ["Lima", "Cusco", "Arequipa", "Trujillo"]
                missing = [dept for dept in required_departments if dept not in departments]
                
                if not missing and len(departments) >= 10:
                    self.log_result("Departments API", True, f"Retrieved {len(departments)} departments successfully")
                    return True
                else:
                    self.log_result("Departments API", False, f"Missing departments: {missing}")
                    return False
            else:
                self.log_result("Departments API", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Departments API", False, f"Exception: {str(e)}")
            return False
    
    def test_admin_login(self):
        """Test POST /api/auth/login with admin credentials"""
        try:
            login_data = {
                "email": ADMIN_EMAIL,
                "password": ADMIN_PASSWORD
            }
            
            response = self.session.post(f"{BACKEND_URL}/auth/login", json=login_data)
            
            if response.status_code == 200:
                data = response.json()
                if "token" in data and "user" in data:
                    user = data["user"]
                    if user.get("role") == "admin" and user.get("email") == ADMIN_EMAIL:
                        self.admin_token = data["token"]
                        self.log_result("Admin Login", True, "Admin login successful")
                        return True
                    else:
                        self.log_result("Admin Login", False, "User role is not admin")
                        return False
                else:
                    self.log_result("Admin Login", False, "Missing token or user in response")
                    return False
            else:
                self.log_result("Admin Login", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Admin Login", False, f"Exception: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test POST /api/auth/register"""
        try:
            register_data = {
                "email": TEST_USER_EMAIL,
                "password": TEST_USER_PASSWORD,
                "name": TEST_USER_NAME,
                "phone": TEST_USER_PHONE
            }
            
            response = self.session.post(f"{BACKEND_URL}/auth/register", json=register_data)
            
            if response.status_code == 200:
                data = response.json()
                if "token" in data and "user" in data:
                    user = data["user"]
                    if user.get("email") == TEST_USER_EMAIL and user.get("role") == "user":
                        self.user_token = data["token"]
                        self.log_result("User Registration", True, "User registration successful")
                        return True
                    else:
                        self.log_result("User Registration", False, "Invalid user data in response")
                        return False
                else:
                    self.log_result("User Registration", False, "Missing token or user in response")
                    return False
            elif response.status_code == 400 and "already registered" in response.text:
                # User already exists, try to login instead
                return self.test_user_login()
            else:
                self.log_result("User Registration", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Registration", False, f"Exception: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test POST /api/auth/login with user credentials"""
        try:
            login_data = {
                "email": TEST_USER_EMAIL,
                "password": TEST_USER_PASSWORD
            }
            
            response = self.session.post(f"{BACKEND_URL}/auth/login", json=login_data)
            
            if response.status_code == 200:
                data = response.json()
                if "token" in data and "user" in data:
                    self.user_token = data["token"]
                    self.log_result("User Login", True, "User login successful")
                    return True
                else:
                    self.log_result("User Login", False, "Missing token or user in response")
                    return False
            else:
                self.log_result("User Login", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_route_search(self):
        """Test POST /api/routes/search"""
        try:
            # Search for Lima to Cusco tomorrow
            tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
            search_data = {
                "origin": "Lima",
                "destination": "Cusco",
                "date": tomorrow,
                "passengers": 1
            }
            
            response = self.session.post(f"{BACKEND_URL}/routes/search", json=search_data)
            
            if response.status_code == 200:
                data = response.json()
                schedules = data.get("schedules", [])
                
                if schedules:
                    # Check if schedules have required fields
                    first_schedule = schedules[0]
                    required_fields = ["id", "route", "bus", "departure_time", "arrival_time", "price"]
                    missing_fields = [field for field in required_fields if field not in first_schedule]
                    
                    if not missing_fields:
                        self.log_result("Route Search", True, f"Found {len(schedules)} schedules for Lima->Cusco")
                        return schedules[0]["id"]  # Return first schedule ID for seat testing
                    else:
                        self.log_result("Route Search", False, f"Missing fields in schedule: {missing_fields}")
                        return None
                else:
                    self.log_result("Route Search", False, "No schedules found for Lima->Cusco")
                    return None
            else:
                self.log_result("Route Search", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_result("Route Search", False, f"Exception: {str(e)}")
            return None
    
    def test_seat_selection(self, schedule_id):
        """Test GET /api/schedules/{schedule_id}/seats"""
        if not schedule_id:
            self.log_result("Seat Selection", False, "No schedule ID provided")
            return None
            
        try:
            response = self.session.get(f"{BACKEND_URL}/schedules/{schedule_id}/seats")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["seat_layout", "booked_seats", "total_seats"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    seat_layout = data["seat_layout"]
                    total_seats = data["total_seats"]
                    booked_seats = data["booked_seats"]
                    
                    # Find available seats
                    available_seats = []
                    for row in seat_layout:
                        for seat in row:
                            if seat and seat not in booked_seats:
                                available_seats.append(seat)
                    
                    if available_seats:
                        self.log_result("Seat Selection", True, f"Retrieved seat layout with {len(available_seats)} available seats")
                        return available_seats[:2]  # Return first 2 available seats for booking
                    else:
                        self.log_result("Seat Selection", False, "No available seats found")
                        return None
                else:
                    self.log_result("Seat Selection", False, f"Missing fields: {missing_fields}")
                    return None
            else:
                self.log_result("Seat Selection", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_result("Seat Selection", False, f"Exception: {str(e)}")
            return None
    
    def test_booking_creation(self, schedule_id, available_seats):
        """Test POST /api/bookings"""
        if not schedule_id or not available_seats or not self.user_token:
            self.log_result("Booking Creation", False, "Missing required data (schedule_id, seats, or user_token)")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.user_token}"}
            
            booking_data = {
                "schedule_id": schedule_id,
                "bus_id": "dummy-bus-id",  # This will be validated by the backend
                "selected_seats": available_seats[:1],  # Book just 1 seat
                "passenger_info": {
                    "name": "María",
                    "last_name": "González",
                    "document_type": "DNI",
                    "document_number": "12345678",
                    "gender": "F",
                    "birth_date": "1990-05-15",
                    "email": TEST_USER_EMAIL,
                    "phone": TEST_USER_PHONE
                },
                "total_amount": 45.0
            }
            
            response = self.session.post(f"{BACKEND_URL}/bookings", json=booking_data, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if "booking" in data and "payment" in data:
                    booking = data["booking"]
                    payment = data["payment"]
                    
                    if booking.get("status") == "confirmed" and payment.get("status") == "completed":
                        self.log_result("Booking Creation", True, f"Booking created successfully with ID: {booking['id']}")
                        return True
                    else:
                        self.log_result("Booking Creation", False, "Booking or payment status not confirmed")
                        return False
                else:
                    self.log_result("Booking Creation", False, "Missing booking or payment in response")
                    return False
            else:
                self.log_result("Booking Creation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Booking Creation", False, f"Exception: {str(e)}")
            return False
    
    def test_admin_stats(self):
        """Test GET /api/admin/stats"""
        if not self.admin_token:
            self.log_result("Admin Stats", False, "No admin token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = self.session.get(f"{BACKEND_URL}/admin/stats", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["total_users", "total_bookings", "total_revenue", "total_routes", "total_buses"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    stats = {field: data[field] for field in required_fields}
                    self.log_result("Admin Stats", True, f"Retrieved admin stats: {stats}")
                    return True
                else:
                    self.log_result("Admin Stats", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Admin Stats", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Admin Stats", False, f"Exception: {str(e)}")
            return False
    
    def test_admin_bookings(self):
        """Test GET /api/admin/bookings"""
        if not self.admin_token:
            self.log_result("Admin Bookings", False, "No admin token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = self.session.get(f"{BACKEND_URL}/admin/bookings", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if "bookings" in data:
                    bookings = data["bookings"]
                    self.log_result("Admin Bookings", True, f"Retrieved {len(bookings)} bookings")
                    return True
                else:
                    self.log_result("Admin Bookings", False, "Missing bookings field in response")
                    return False
            else:
                self.log_result("Admin Bookings", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Admin Bookings", False, f"Exception: {str(e)}")
            return False
    
    def test_user_bookings(self):
        """Test GET /api/bookings/my"""
        if not self.user_token:
            self.log_result("User Bookings", False, "No user token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.user_token}"}
            response = self.session.get(f"{BACKEND_URL}/bookings/my", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if "bookings" in data:
                    bookings = data["bookings"]
                    self.log_result("User Bookings", True, f"Retrieved {len(bookings)} user bookings")
                    return True
                else:
                    self.log_result("User Bookings", False, "Missing bookings field in response")
                    return False
            else:
                self.log_result("User Bookings", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Bookings", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print("=" * 60)
        print("REDBUS PERU BACKEND TEST SUITE")
        print("=" * 60)
        
        # Test 1: Departments API
        self.test_departments_api()
        
        # Test 2: Admin Authentication
        self.test_admin_login()
        
        # Test 3: User Registration/Login
        self.test_user_registration()
        
        # Test 4: Route Search
        schedule_id = self.test_route_search()
        
        # Test 5: Seat Selection
        available_seats = self.test_seat_selection(schedule_id) if schedule_id else None
        
        # Test 6: Booking Creation
        if available_seats:
            self.test_booking_creation(schedule_id, available_seats)
        
        # Test 7: Admin Stats
        self.test_admin_stats()
        
        # Test 8: Admin Bookings
        self.test_admin_bookings()
        
        # Test 9: User Bookings
        self.test_user_bookings()
        
        # Summary
        print("\n" + "=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if passed == total:
            print("\n🎉 ALL TESTS PASSED! Backend is working correctly.")
            return True
        else:
            print(f"\n⚠️  {total - passed} tests failed. Check the details above.")
            return False

if __name__ == "__main__":
    tester = BackendTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)