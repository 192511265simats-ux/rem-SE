const assert = require('assert');

const BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
    const res = await fetch(`${BASE}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
        },
        method: options.method || 'GET',
        body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json();
    return { status: res.status, data };
}

async function runTests() {
    console.log('🧪 Starting Full Integration & Verification Test Suite...\n');

    // 1. Health check
    console.log('1. Testing /api/health...');
    const health = await request('/health');
    assert.strictEqual(health.status, 200, 'Health check failed');
    console.log('   ✅ Health check passed.');

    // 2. Admin Login
    console.log('\n2. Testing Admin Login...');
    const adminLogin = await request('/auth/login', {
        method: 'POST',
        body: { identifier: 'admin@ruralcoop.org', password: 'Admin@123', selectedRole: 'admin' }
    });
    assert.strictEqual(adminLogin.status, 200, 'Admin login failed');
    const adminToken = adminLogin.data.token;
    assert.ok(adminToken, 'Admin token missing');
    console.log('   ✅ Admin logged in. Token acquired.');

    // 3. Producer Login
    console.log('\n3. Testing Producer Login (Lakshmi Organic Farms)...');
    const prodLogin = await request('/auth/login', {
        method: 'POST',
        body: { identifier: 'lakshmi@ruralcoop.org', password: 'Producer@123', selectedRole: 'producer' }
    });
    assert.strictEqual(prodLogin.status, 200, 'Producer login failed');
    const prodToken = prodLogin.data.token;
    console.log('   ✅ Producer logged in.');

    // 4. Buyer Registration
    console.log('\n4. Testing New Buyer Registration...');
    const randId = Math.floor(1000 + Math.random() * 9000);
    const buyerReg = await request('/auth/register/buyer', {
        method: 'POST',
        body: {
            full_name: `Test Buyer ${randId}`,
            email: `testbuyer${randId}@gmail.com`,
            phone: `+91998877${randId}`,
            password: 'Buyer@123',
            address: '42 Village Road',
            city: 'Madurai',
            state: 'Tamil Nadu',
            pincode: '625001'
        }
    });
    assert.strictEqual(buyerReg.status, 201, 'Buyer registration failed');
    const newBuyerToken = buyerReg.data.token;
    console.log('   ✅ New Buyer registered successfully.');

    // 5. Producer Registration (Pending verification)
    console.log('\n5. Testing New Rural Producer Registration (starts in PENDING)...');
    const prodReg = await request('/auth/register/producer', {
        method: 'POST',
        body: {
            full_name: `Kavitha Weaver ${randId}`,
            business_name: `Kavitha Natural Handlooms ${randId}`,
            email: `kavitha${randId}@ruralcoop.org`,
            phone: `+91994411${randId}`,
            password: 'Producer@123',
            product_category_id: 3,
            village: 'Manamedu',
            district: 'Trichy',
            state: 'Tamil Nadu',
            pincode: '621209',
            coop_member_id: `TN-TRY-COOP-${randId}`,
            description: 'Women collective weaving herbal dyed natural towels and cotton fabrics.'
        }
    });
    assert.strictEqual(prodReg.status, 201, 'Producer registration failed');
    assert.strictEqual(prodReg.data.user.verificationStatus, 'pending', 'Producer should be pending');
    const pendingProducerId = prodReg.data.user.producerId;
    console.log('   ✅ Producer registered with PENDING verification status.');

    // 6. Admin Verifies Producer
    console.log('\n6. Testing Admin Producer Verification Approval...');
    const verifyRes = await request(`/admin/producers/${pendingProducerId}/verify`, {
        method: 'PUT',
        token: adminToken,
        body: { action: 'approve' }
    });
    assert.strictEqual(verifyRes.status, 200, 'Producer verification failed');
    assert.strictEqual(verifyRes.data.verification_status, 'approved', 'Status should be approved');
    console.log('   ✅ Producer verified and approved by admin.');

    // 7. Product Listing with Fair Visibility
    console.log('\n7. Testing Marketplace Product Listing & Search...');
    const prods = await request('/products?category=all&sort=fair');
    assert.strictEqual(prods.status, 200, 'Products listing failed');
    assert.ok(prods.data.products.length > 0, 'No products found');
    const targetProduct = prods.data.products[0];
    console.log(`   ✅ Fetched ${prods.data.products.length} products. First item: "${targetProduct.name}" (₹${targetProduct.price})`);

    // 8. Place Order with Transparent 5% Commission Breakdown
    console.log('\n8. Testing Order Creation & Payment Simulation...');
    const orderRes = await request('/orders', {
        method: 'POST',
        token: newBuyerToken,
        body: {
            items: [{ productId: targetProduct.id, quantity: 2 }],
            recipient_name: 'Test Buyer',
            recipient_phone: '+919988771122',
            delivery_address: '42 Village Road',
            city: 'Madurai',
            state: 'Tamil Nadu',
            pincode: '625001',
            payment_method: 'demo',
            payment_details: { simulated: true, mode: '1-click-demo' }
        }
    });
    assert.strictEqual(orderRes.status, 201, 'Order creation failed');
    const createdOrder = orderRes.data.order;
    assert.strictEqual(createdOrder.status, 'payment_confirmed', 'Order should be payment_confirmed');
    console.log(`   ✅ Order placed: ${createdOrder.order_number}, Tracking: ${createdOrder.tracking_number}, Total: ₹${createdOrder.total_amount}`);

    // 9. 7-Stage Order Tracking Timeline
    console.log('\n9. Testing 7-Stage Visual Order Tracking Timeline...');
    const trackingRes = await request(`/orders/track/${createdOrder.id}`, {
        token: newBuyerToken
    });
    assert.strictEqual(trackingRes.status, 200, 'Tracking failed');
    assert.strictEqual(trackingRes.data.timeline.length, 7, 'Should have 7 stages');
    console.log('   ✅ 7-Stage timeline loaded cleanly.');

    // 10. Advance Status & Logistics
    console.log('\n10. Testing Order Logistics Progression to Delivered...');
    const advanceToDelivered = await request(`/orders/${createdOrder.id}/status`, {
        method: 'PUT',
        token: adminToken,
        body: { status: 'delivered', notes: 'Safely delivered by Rural Coop Express' }
    });
    assert.strictEqual(advanceToDelivered.status, 200, 'Order status update failed');
    console.log('   ✅ Order advanced to DELIVERED.');

    // 11. Verified Review Submission
    console.log('\n11. Testing Verified Review Submission on Delivered Order...');
    const reviewRes = await request('/reviews', {
        method: 'POST',
        token: newBuyerToken,
        body: {
            product_id: targetProduct.id,
            order_id: createdOrder.id,
            rating: 5,
            comment: 'Exceptional authentic quality! Direct from village farmer.'
        }
    });
    assert.strictEqual(reviewRes.status, 201, 'Review submission failed');
    console.log('   ✅ 5-Star verified review submitted.');

    // 12. Producer Settlement Verification
    console.log('\n12. Testing Producer Settlement Ledger...');
    const settlRes = await request('/producer/settlements', {
        token: prodToken
    });
    assert.strictEqual(settlRes.status, 200, 'Settlement report failed');
    console.log(`   ✅ Producer settlements ledger verified. Total records: ${settlRes.data.settlements.length}`);

    // 13. Admin Analytical Reports
    console.log('\n13. Testing Admin Reports & Analytics...');
    const reportRes = await request('/reports?range=this_month', {
        token: adminToken
    });
    assert.strictEqual(reportRes.status, 200, 'Report failed');
    assert.ok(reportRes.data.salesSummary.gross_revenue >= 0, 'Gross revenue invalid');
    console.log(`   ✅ Admin reports generated. Gross volume: ₹${reportRes.data.salesSummary.gross_revenue}`);

    console.log('\n======================================================');
    console.log('🎉 ALL 13 INTEGRATION & FUNCTIONAL TESTS PASSED (100%)');
    console.log('======================================================\n');
}

runTests().catch((err) => {
    console.error('❌ Test suite error:', err);
    process.exit(1);
});
