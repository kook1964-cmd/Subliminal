#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Inner Align Ritual App
Tests all endpoints with proper authentication and data validation
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class InnerAlignAPITester:
    def __init__(self, base_url: str = "https://inner-align.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data
        self.test_email = f"test_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com"
        self.test_password = "TestPass123!"
        self.test_name = "Test User"

    def log_test(self, name: str, success: bool, details: str = "", endpoint: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details,
            "endpoint": endpoint
        })

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    expected_status: int = 200, use_auth: bool = True) -> tuple[bool, Dict]:
        """Make HTTP request with error handling"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if use_auth and self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text}

            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, data = self.make_request('GET', '', use_auth=False)
        self.log_test("Root API Endpoint", success, 
                     f"Response: {data.get('message', 'No message')}", "/")

    def test_user_registration(self):
        """Test user registration"""
        data = {
            "email": self.test_email,
            "password": self.test_password,
            "name": self.test_name
        }
        
        success, response = self.make_request('POST', 'auth/register', data, 
                                            expected_status=200, use_auth=False)
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            self.log_test("User Registration", True, f"User ID: {self.user_id}", "auth/register")
        else:
            self.log_test("User Registration", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "auth/register")

    def test_user_login(self):
        """Test user login"""
        data = {
            "email": self.test_email,
            "password": self.test_password
        }
        
        success, response = self.make_request('POST', 'auth/login', data, 
                                            expected_status=200, use_auth=False)
        
        if success and 'token' in response:
            # Update token from login
            self.token = response['token']
            self.log_test("User Login", True, f"Token received", "auth/login")
        else:
            self.log_test("User Login", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "auth/login")

    def test_get_user_profile(self):
        """Test get current user profile"""
        success, response = self.make_request('GET', 'auth/me')
        
        if success and 'id' in response:
            self.log_test("Get User Profile", True, f"User: {response.get('name')}", "auth/me")
        else:
            self.log_test("Get User Profile", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "auth/me")

    def test_language_update(self):
        """Test language update"""
        success, response = self.make_request('PUT', 'auth/language?language=ar')
        self.log_test("Update Language", success, 
                     f"Response: {response.get('message', 'No message')}", "auth/language")

    def test_onboarding_complete(self):
        """Test onboarding completion"""
        success, response = self.make_request('PUT', 'auth/onboarding-complete')
        self.log_test("Complete Onboarding", success, 
                     f"Response: {response.get('message', 'No message')}", "auth/onboarding-complete")

    def test_wheel_of_life(self):
        """Test wheel of life functionality"""
        # Save wheel of life data
        wheel_data = {
            "health": 8,
            "wealth": 6,
            "love": 7,
            "career": 9,
            "personal_growth": 8,
            "fun_recreation": 6,
            "physical_environment": 7,
            "family_friends": 8,
            "focus_area": "career"
        }
        
        success, response = self.make_request('POST', 'wheel-of-life', wheel_data)
        self.log_test("Save Wheel of Life", success, 
                     f"Response: {response.get('message', 'No message')}", "wheel-of-life")
        
        # Get wheel of life data
        success, response = self.make_request('GET', 'wheel-of-life')
        self.log_test("Get Wheel of Life", success, 
                     f"Data retrieved: {bool(response)}", "wheel-of-life")

    def test_vision_boards(self):
        """Test vision board CRUD operations"""
        # Create vision board
        board_data = {
            "title": "Test Vision Board",
            "background_type": "color",
            "background_value": "#0A0908",
            "elements": [
                {
                    "id": "1",
                    "type": "text",
                    "content": "Test affirmation",
                    "x": 100,
                    "y": 100
                }
            ],
            "sounds": [
                {"id": "ocean", "name": "Ocean Waves"},
                {"id": "meditation", "name": "Meditation"}
            ]
        }
        
        success, response = self.make_request('POST', 'boards', board_data)
        board_id = None
        if success and 'id' in response:
            board_id = response['id']
            self.log_test("Create Vision Board", True, f"Board ID: {board_id}", "boards")
        else:
            self.log_test("Create Vision Board", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "boards")
            return

        # Get all boards
        success, response = self.make_request('GET', 'boards')
        self.log_test("Get All Boards", success, 
                     f"Boards count: {len(response) if isinstance(response, list) else 0}", "boards")

        # Get specific board
        success, response = self.make_request('GET', f'boards/{board_id}')
        self.log_test("Get Specific Board", success, 
                     f"Board title: {response.get('title', 'No title')}", f"boards/{board_id}")

        # Update board
        update_data = {
            "title": "Updated Test Board",
            "elements": [
                {
                    "id": "2",
                    "type": "text",
                    "content": "Updated affirmation",
                    "x": 150,
                    "y": 150
                }
            ]
        }
        success, response = self.make_request('PUT', f'boards/{board_id}', update_data)
        self.log_test("Update Vision Board", success, 
                     f"Response: {response.get('message', 'No message')}", f"boards/{board_id}")

        # Delete board (save for last)
        success, response = self.make_request('DELETE', f'boards/{board_id}')
        self.log_test("Delete Vision Board", success, 
                     f"Response: {response.get('message', 'No message')}", f"boards/{board_id}")

    def test_action_planners(self):
        """Test action planner CRUD operations"""
        # Create action planner
        planner_data = {
            "goal_title": "Test Goal",
            "target_date": "2025-12-31",
            "action_steps": [
                {"step": "Step 1", "completed": False},
                {"step": "Step 2", "completed": False}
            ],
            "milestones": [
                {"milestone": "Milestone 1", "date": "2025-06-30"}
            ],
            "emotional_state": "excited",
            "motivational_quote": "Test quote"
        }
        
        success, response = self.make_request('POST', 'planners', planner_data)
        planner_id = None
        if success and 'id' in response:
            planner_id = response['id']
            self.log_test("Create Action Planner", True, f"Planner ID: {planner_id}", "planners")
        else:
            self.log_test("Create Action Planner", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "planners")
            return

        # Get all planners
        success, response = self.make_request('GET', 'planners')
        self.log_test("Get All Planners", success, 
                     f"Planners count: {len(response) if isinstance(response, list) else 0}", "planners")

        # Get specific planner
        success, response = self.make_request('GET', f'planners/{planner_id}')
        self.log_test("Get Specific Planner", success, 
                     f"Goal: {response.get('goal_title', 'No title')}", f"planners/{planner_id}")

        # Update planner
        update_data = {
            "goal_title": "Updated Test Goal",
            "target_date": "2025-12-31",
            "action_steps": [],
            "milestones": [],
            "emotional_state": "confident",
            "motivational_quote": "Updated quote"
        }
        success, response = self.make_request('PUT', f'planners/{planner_id}', update_data)
        self.log_test("Update Action Planner", success, 
                     f"Response: {response.get('message', 'No message')}", f"planners/{planner_id}")

        # Delete planner
        success, response = self.make_request('DELETE', f'planners/{planner_id}')
        self.log_test("Delete Action Planner", success, 
                     f"Response: {response.get('message', 'No message')}", f"planners/{planner_id}")

    def test_reminders(self):
        """Test reminders CRUD operations"""
        # Create reminder
        reminder_data = {
            "reminder_type": "take5",
            "time": "09:00",
            "days": ["mon", "wed", "fri"],
            "enabled": True
        }
        
        success, response = self.make_request('POST', 'reminders', reminder_data)
        reminder_id = None
        if success and 'id' in response:
            reminder_id = response['id']
            self.log_test("Create Reminder", True, f"Reminder ID: {reminder_id}", "reminders")
        else:
            self.log_test("Create Reminder", False, 
                         f"Error: {response.get('detail', 'Unknown error')}", "reminders")
            return

        # Get all reminders
        success, response = self.make_request('GET', 'reminders')
        self.log_test("Get All Reminders", success, 
                     f"Reminders count: {len(response) if isinstance(response, list) else 0}", "reminders")

        # Update reminder
        update_data = {
            "reminder_type": "breathing",
            "time": "10:00",
            "days": ["tue", "thu"],
            "enabled": False
        }
        success, response = self.make_request('PUT', f'reminders/{reminder_id}', update_data)
        self.log_test("Update Reminder", success, 
                     f"Response: {response.get('message', 'No message')}", f"reminders/{reminder_id}")

        # Delete reminder
        success, response = self.make_request('DELETE', f'reminders/{reminder_id}')
        self.log_test("Delete Reminder", success, 
                     f"Response: {response.get('message', 'No message')}", f"reminders/{reminder_id}")

    def test_affirmations(self):
        """Test affirmations endpoint"""
        # Get English affirmations
        success, response = self.make_request('GET', 'affirmations?language=en', use_auth=False)
        self.log_test("Get English Affirmations", success, 
                     f"Count: {len(response.get('affirmations', [])) if success else 0}", "affirmations")

        # Get Arabic affirmations
        success, response = self.make_request('GET', 'affirmations?language=ar', use_auth=False)
        self.log_test("Get Arabic Affirmations", success, 
                     f"Count: {len(response.get('affirmations', [])) if success else 0}", "affirmations")

    def test_solfeggio_frequencies(self):
        """Test solfeggio frequencies endpoint"""
        success, response = self.make_request('GET', 'solfeggio-frequencies', use_auth=False)
        self.log_test("Get Solfeggio Frequencies", success, 
                     f"Count: {len(response.get('frequencies', [])) if success else 0}", "solfeggio-frequencies")

    def test_contact(self):
        """Test contact form"""
        contact_data = {
            "subject": "Test Subject",
            "message": "This is a test message from the API testing suite."
        }
        
        success, response = self.make_request('POST', 'contact', contact_data)
        self.log_test("Send Contact Message", success, 
                     f"Response: {response.get('message', 'No message')}", "contact")

    def test_take5_session(self):
        """Test Take 5 session tracking"""
        # First create a board to use
        board_data = {
            "title": "Session Test Board",
            "background_type": "color",
            "background_value": "#0A0908",
            "elements": [],
            "sounds": []
        }
        
        success, response = self.make_request('POST', 'boards', board_data)
        if not success:
            self.log_test("Take 5 Session (Board Creation Failed)", False, 
                         "Could not create test board", "sessions/take5")
            return
            
        board_id = response['id']
        
        # Save session
        success, response = self.make_request('POST', 
                                            f'sessions/take5?board_id={board_id}&duration_seconds=300&flash_count=150')
        self.log_test("Save Take 5 Session", success, 
                     f"Response: {response.get('message', 'No message')}", "sessions/take5")

        # Get session stats
        success, response = self.make_request('GET', 'sessions/stats')
        self.log_test("Get Session Stats", success, 
                     f"Stats: {len(response.get('stats', [])) if success else 0}", "sessions/stats")

        # Clean up - delete test board
        self.make_request('DELETE', f'boards/{board_id}')

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Inner Align Ritual App API Tests")
        print(f"📡 Testing API at: {self.base_url}")
        print("=" * 60)

        # Basic connectivity
        self.test_root_endpoint()
        
        # Authentication flow
        self.test_user_registration()
        if not self.token:
            print("❌ Cannot continue without authentication token")
            return self.get_summary()
            
        self.test_user_login()
        self.test_get_user_profile()
        self.test_language_update()
        self.test_onboarding_complete()
        
        # Core features
        self.test_wheel_of_life()
        self.test_vision_boards()
        self.test_action_planners()
        self.test_reminders()
        self.test_take5_session()
        
        # Public endpoints
        self.test_affirmations()
        self.test_solfeggio_frequencies()
        
        # Contact
        self.test_contact()

        return self.get_summary()

    def get_summary(self):
        """Get test summary"""
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   - {result['name']}: {result['details']}")
            return False

def main():
    """Main test execution"""
    tester = InnerAlignAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())