const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'recircle-frontend')));

// ============================================
// API ROUTES
// ============================================

// GET /api/listings - Get all marketplace listings
app.get('/api/listings', (req, res) => {
    try {
        const { category, search } = req.query;
        let query = 'SELECT * FROM listings';
        const params = [];

        if (category && category !== 'all') {
            query += ' WHERE category = ?';
            params.push(category);
        }

        if (search) {
            query += params.length ? ' AND' : ' WHERE';
            query += ' name LIKE ?';
            params.push('%' + search + '%');
        }

        query += ' ORDER BY created_at DESC';

        const listings = db.prepare(query).all(...params);

        // Parse JSON fields
        const formatted = listings.map(l => ({
            id: l.id,
            name: l.name,
            price: l.price_usd,
            originalPrice: l.original_price_usd,
            condition: l.condition,
            eco: l.eco_score,
            category: l.category,
            tags: l.tags ? l.tags.split(',') : [],
            description: l.description,
            specs: l.specs ? JSON.parse(l.specs) : {},
            image: l.image_url
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Error fetching listings:', error);
        res.status(500).json({ error: 'Failed to fetch listings' });
    }
});

// GET /api/listings/:id - Get single listing details
app.get('/api/listings/:id', (req, res) => {
    try {
        const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);

        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        res.json({
            id: listing.id,
            name: listing.name,
            price: listing.price_usd,
            originalPrice: listing.original_price_usd,
            condition: listing.condition,
            eco: listing.eco_score,
            category: listing.category,
            tags: listing.tags ? listing.tags.split(',') : [],
            description: listing.description,
            specs: listing.specs ? JSON.parse(listing.specs) : {},
            image: listing.image_url
        });
    } catch (error) {
        console.error('Error fetching listing:', error);
        res.status(500).json({ error: 'Failed to fetch listing' });
    }
});

// POST /api/upload - Analyze device image
app.post('/api/upload', (req, res) => {
    try {
        const { image } = req.body;

        if (!image) {
            return res.status(400).json({ error: 'No image provided' });
        }

        // Simulate AI analysis based on image data
        // In production, you would send this to a real AI service like OpenAI Vision or Google Cloud Vision
        const analysis = analyzeDeviceImage(image);

        res.json(analysis);
    } catch (error) {
        console.error('Error analyzing image:', error);
        res.status(500).json({ error: 'Failed to analyze image' });
    }
});

// POST /api/chat - AI Chatbot
app.post('/api/chat', (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'No message provided' });
        }

        const response = generateChatResponse(message);
        res.json({ reply: response });
    } catch (error) {
        console.error('Error in chat:', error);
        res.status(500).json({ error: 'Failed to process message' });
    }
});

// POST /api/auth/login - User login
app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // For demo, accept any login
        res.json({
            success: true,
            user: {
                id: 1,
                email: email,
                firstName: 'User',
                ecoPoints: 1250
            },
            token: 'demo-token-' + Date.now()
        });
    } catch (error) {
        console.error('Error in login:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// POST /api/auth/signup - User registration
app.post('/api/auth/signup', (req, res) => {
    try {
        const { email, password, firstName, lastName } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        res.json({
            success: true,
            user: {
                id: 1,
                email: email,
                firstName: firstName || 'User',
                lastName: lastName || '',
                ecoPoints: 100
            },
            token: 'demo-token-' + Date.now()
        });
    } catch (error) {
        console.error('Error in signup:', error);
        res.status(500).json({ error: 'Signup failed' } );
    }
});

// ============================================
// AI SIMULATION FUNCTIONS
// ============================================

function analyzeDeviceImage(imageBase64) {
    // Simulate AI device detection
    // In production, this would use OpenAI Vision API or Google Cloud Vision
    const devices = [
        { name: 'iPhone 15 Pro', condition: 'Excellent', price: 899, ecoScore: 'A+', ecoPercent: 92, recommendation: 'sell', tags: ['256GB', 'Titanium', 'Unlocked'] },
        { name: 'iPhone 14 Pro', condition: 'Excellent', price: 649, ecoScore: 'A+', ecoPercent: 90, recommendation: 'sell', tags: ['128GB', 'Deep Purple', 'Unlocked'] },
        { name: 'Samsung Galaxy S24', condition: 'Very Good', price: 650, ecoScore: 'A', ecoPercent: 85, recommendation: 'sell', tags: ['128GB', 'Phantom Black'] },
        { name: 'MacBook Air M2', condition: 'Good', price: 780, ecoScore: 'A', ecoPercent: 80, recommendation: 'sell', tags: ['8GB RAM', '256GB', 'Midnight'] },
        { name: 'iPad Pro 12.9', condition: 'Excellent', price: 720, ecoScore: 'A+', ecoPercent: 88, recommendation: 'sell', tags: ['256GB', 'WiFi', 'Space Gray'] },
        { name: 'AirPods Pro', condition: 'Excellent', price: 150, ecoScore: 'A+', ecoPercent: 95, recommendation: 'sell', tags: ['USB-C', 'ANC'] },
        { name: 'Sony WH-1000XM5', condition: 'Very Good', price: 220, ecoScore: 'A+', ecoPercent: 87, recommendation: 'sell', tags: ['Black', 'ANC'] },
        { name: 'Apple Watch Ultra', condition: 'Good', price: 550, ecoScore: 'A+', ecoPercent: 82, recommendation: 'recycle', tags: ['49mm', 'Titanium'] }
    ];

    // Randomly select a device for demo
    const device = devices[Math.floor(Math.random() * devices.length)];

    // Add some randomness to price
    const priceVariation = Math.floor(Math.random() * 50) - 25;
    const finalPrice = Math.max(100, device.price + priceVariation);

    const descriptions = {
        'Excellent': 'This device is in excellent condition with minimal signs of use. All features are fully functional.',
        'Very Good': 'This device is in very good condition with minor cosmetic wear. All features work perfectly.',
        'Good': 'This device is in good condition with normal signs of use. All core features are functional.',
        'Fair': 'This device shows visible wear but is still fully functional. Great for recycling or refurbishment.'
    };

    return {
        deviceName: device.name,
        condition: device.condition,
        price: finalPrice,
        ecoScore: device.ecoScore,
        ecoPercent: device.ecoPercent,
        recommendation: device.recommendation,
        description: descriptions[device.condition],
        tags: device.tags
    };
}

function generateChatResponse(message) {
    const lowerMsg = message.toLowerCase();

    // Greeting responses
    if (lowerMsg.match(/^(hi|hello|hey|greetings)/)) {
        return "Hello! Welcome to ReCircle. I can help you sell, buy, or recycle your devices. What would you like to know?";
    }

    // Selling related
    if (lowerMsg.includes('sell') || lowerMsg.includes('selling')) {
        return "To sell your device on ReCircle:\n\n1. Go to the 'Sell/Recycle' page\n2. Upload a clear photo of your device\n3. Our AI will analyze and give you an instant price\n4. Accept the offer and ship your device\n5. Get paid within 24 hours!\n\nWould you like to try it now?";
    }

    // Buying related
    if (lowerMsg.includes('buy') || lowerMsg.includes('purchase') || lowerMsg.includes('shop')) {
        return "Our Marketplace has certified refurbished devices at up to 40% off retail prices! Every device comes with:\n\n✅ 12-month warranty\n✅ 7-day return policy\n✅ Free shipping\n✅ Eco-score rating\n\nBrowse our collection and find your next device!";
    }

    // Recycling related
    if (lowerMsg.includes('recycle') || lowerMsg.includes('recycling')) {
        return "Recycling with ReCircle is easy and rewarding! Here's how it works:\n\n1. Upload a photo of any old device\n2. Get an instant eco-score and value\n3. Choose to recycle\n4. We handle responsible disposal\n5. You earn Eco Points!\n\nEco Points can be redeemed for discounts on purchases.";
    }

    // Eco score explanation
    if (lowerMsg.includes('eco') || lowerMsg.includes('score') || lowerMsg.includes('environment')) {
        return "The Eco Score rates how environmentally friendly your device action is:\n\n🌱 A+ = Maximum eco impact\n🌿 A = Great eco impact\n🍃 B+ = Good eco impact\n🍂 B = Moderate eco impact\n\nHigher scores mean more materials are recovered and less e-waste goes to landfills. You earn more Eco Points with higher scores!";
    }

    // Price/Value related
    if (lowerMsg.includes('price') || lowerMsg.includes('worth') || lowerMsg.includes('value') || lowerMsg.includes('cost')) {
        return "Device prices depend on several factors:\n\n📱 Model and generation\n📊 Storage capacity\n✨ Condition (Excellent/Very Good/Good)\n📈 Market demand\n🔧 Functional status\n\nUpload a photo on our Sell page for an instant AI-powered valuation!";
    }

    // Warranty related
    if (lowerMsg.includes('warranty') || lowerMsg.includes('guarantee')) {
        return "All devices sold on ReCircle come with:\n\n🛡️ 12-month warranty\n🔄 7-day easy returns\n📞 24/7 customer support\n🔧 Free repairs during warranty\n\nOur warranty covers any manufacturing defects or hardware failures.";
    }

    // Shipping related
    if (lowerMsg.includes('ship') || lowerMsg.includes('delivery')) {
        return "Shipping information:\n\n🚚 Free standard shipping (5-7 days)\n⚡ Express shipping available (2-3 days)\n📍 Pan-India delivery\n📦 Track your order in real-time\n\nAll shipments are insured and require signature on delivery.";
    }

    // Payment related
    if (lowerMsg.includes('pay') || lowerMsg.includes('payment') || lowerMsg.includes('upi')) {
        return "We accept multiple payment methods:\n\n💳 Credit/Debit Cards\n📱 UPI (Google Pay, PhonePe, Paytm)\n🏦 Net Banking\n💵 Cash on Delivery\n🎁 Eco Points discount\n\nAll transactions are 100% secure.";
    }

    // Default response
    const responses = [
        "I'm here to help! You can ask me about:\n\n• Selling your device\n• Buying refurbished devices\n• How recycling works\n• Eco-scores and points\n• Shipping and payments\n\nWhat would you like to know?",
        "Thanks for your message! I can help with:\n\n📱 Device selling & valuation\n🛒 Marketplace browsing\n♻️ Recycling process\n🌱 Eco-points system\n\nJust ask away!",
        "Feel free to ask me anything about ReCircle! I can help with selling, buying, or recycling your electronics. What interests you?"
    ];

    return responses[Math.floor(Math.random() * responses.length)];
}

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`
    ╔══════════════════════════════════════════╗
    ║         🌱 ReCircle Backend Server       ║
    ╠══════════════════════════════════════════╣
    ║  Server running on port ${PORT}            ║
    ║  http://127.0.0.1:${PORT}                 ║
    ║                                          ║
    ║  API Endpoints:                          ║
    ║  • GET  /api/listings                    ║
    ║  • GET  /api/listings/:id                ║
    ║  • POST /api/upload                      ║
    ║  • POST /api/chat                        ║
    ║  • POST /api/auth/login                  ║
    ║  • POST /api/auth/signup                 ║
    ╚══════════════════════════════════════════╝
    `);
});
