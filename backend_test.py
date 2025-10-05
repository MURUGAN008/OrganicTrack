import requests
import sys
import json
from datetime import datetime

class OrganicTrackAPITester:
    def __init__(self, base_url="https://organic-track.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            
            result = {
                'test_name': name,
                'endpoint': endpoint,
                'method': method,
                'expected_status': expected_status,
                'actual_status': response.status_code,
                'success': success,
                'response_data': None,
                'error': None
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result['response_data'] = response.json()
                    print(f"   Response: {json.dumps(result['response_data'], indent=2)[:200]}...")
                except:
                    result['response_data'] = response.text[:200]
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result['error'] = error_data
                    print(f"   Error: {error_data}")
                except:
                    result['error'] = response.text
                    print(f"   Error: {response.text[:200]}")

            self.test_results.append(result)
            return success, result['response_data'] if success else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                'test_name': name,
                'endpoint': endpoint,
                'method': method,
                'expected_status': expected_status,
                'actual_status': 'ERROR',
                'success': False,
                'response_data': None,
                'error': str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_health_endpoint(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "health",
            200
        )
        return success

    def test_add_product(self):
        """Test adding a new product"""
        test_product = {
            "farmerName": "Test Farmer",
            "farmLocation": "Test Farm, CA, USA",
            "productType": "Organic Test Tomatoes",
            "harvestDate": "2024-01-15",
            "certificationId": "TEST-001",
            "quantity": "50",
            "farmerAddress": "0x742d35Cc6639C0532c9000000000000000000000"
        }
        
        success, response = self.run_test(
            "Add Product",
            "POST",
            "add-product",
            200,
            data=test_product
        )
        
        if success and response.get('success'):
            return response.get('tokenId')
        return None

    def test_get_products(self):
        """Test getting all products"""
        success, response = self.run_test(
            "Get All Products",
            "GET",
            "products",
            200
        )
        
        if success and response.get('success'):
            products = response.get('products', [])
            print(f"   Found {len(products)} products")
            return products
        return []

    def test_get_single_product(self, token_id):
        """Test getting a single product by ID"""
        success, response = self.run_test(
            f"Get Product {token_id}",
            "GET",
            f"product/{token_id}",
            200
        )
        
        if success and response.get('success'):
            return response.get('product')
        return None

    def test_ipfs_integration(self, token_id):
        """Test IPFS integration by checking if product has valid IPFS data"""
        print(f"\n🔍 Testing IPFS Integration for Token {token_id}...")
        
        # Get product details
        success, response = self.run_test(
            f"IPFS Check for Product {token_id}",
            "GET",
            f"product/{token_id}",
            200
        )
        
        if success and response.get('success'):
            product = response.get('product')
            if product and product.get('tokenURI'):
                token_uri = product.get('tokenURI')
                if token_uri.startswith('ipfs://'):
                    print(f"✅ IPFS URI found: {token_uri}")
                    return True
                else:
                    print(f"❌ Invalid IPFS URI: {token_uri}")
            else:
                print("❌ No tokenURI found in product")
        
        return False

def main():
    print("🚀 Starting OrganicTrack API Testing...")
    print("=" * 60)
    
    # Setup
    tester = OrganicTrackAPITester()
    
    # Test 1: Health Check
    print("\n📋 Phase 1: Health Check")
    health_success = tester.test_health_endpoint()
    
    # Test 2: Get existing products
    print("\n📋 Phase 2: Get Existing Products")
    existing_products = tester.test_get_products()
    
    # Test 3: Add new product
    print("\n📋 Phase 3: Add New Product")
    new_token_id = tester.test_add_product()
    
    # Test 4: Get products again to verify addition
    print("\n📋 Phase 4: Verify Product Addition")
    updated_products = tester.test_get_products()
    
    # Test 5: Get single product details
    if new_token_id:
        print("\n📋 Phase 5: Get Single Product Details")
        product_details = tester.test_get_single_product(new_token_id)
        
        # Test 6: IPFS Integration
        print("\n📋 Phase 6: IPFS Integration Test")
        ipfs_success = tester.test_ipfs_integration(new_token_id)
    else:
        print("\n⚠️  Skipping single product and IPFS tests - no token ID available")
        ipfs_success = False
    
    # Test existing products if available
    if existing_products:
        print("\n📋 Phase 7: Test Existing Products")
        for product in existing_products[:2]:  # Test first 2 existing products
            token_id = product.get('tokenId')
            if token_id:
                tester.test_get_single_product(token_id)
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 FINAL TEST RESULTS")
    print("=" * 60)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    # Detailed results
    print("\n📋 Detailed Results:")
    for result in tester.test_results:
        status = "✅ PASS" if result['success'] else "❌ FAIL"
        print(f"  {status} - {result['test_name']} ({result['method']} {result['endpoint']})")
        if not result['success']:
            print(f"    Error: {result['error']}")
    
    # Critical issues check
    critical_issues = []
    
    if not health_success:
        critical_issues.append("Health endpoint not responding")
    
    if tester.tests_passed < tester.tests_run * 0.5:
        critical_issues.append("More than 50% of tests failing")
    
    if not new_token_id:
        critical_issues.append("Cannot add new products")
    
    if critical_issues:
        print(f"\n🚨 CRITICAL ISSUES FOUND:")
        for issue in critical_issues:
            print(f"  - {issue}")
        return 1
    
    print(f"\n🎉 Backend API testing completed successfully!")
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())