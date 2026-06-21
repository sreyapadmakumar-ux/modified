const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'recircle.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price_usd REAL NOT NULL,
        original_price_usd REAL,
        condition TEXT NOT NULL,
        eco_score TEXT NOT NULL,
        category TEXT NOT NULL,
        tags TEXT,
        image_url TEXT,
        description TEXT,
        specs TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        first_name TEXT,
        last_name TEXT,
        eco_points INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS chats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        message TEXT NOT NULL,
        response TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
`);

// Seed listings data
const checkListings = db.prepare('SELECT COUNT(*) as count FROM listings').get();
if (checkListings.count === 0) {
    const insertListing = db.prepare(`
        INSERT INTO listings (name, price_usd, original_price_usd, condition, eco_score, category, tags, description, specs)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const listings = [
        { name: 'iPhone 15 Pro', price: 899, originalPrice: 1199, condition: 'Excellent', eco: 'A+', category: 'phones', tags: '256GB,Titanium,Unlocked', description: 'The iPhone 15 Pro features a titanium design, the A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.', specs: '{"Chip":"A17 Pro","Display":"6.1\\" Super Retina XDR","Storage":"256GB","Camera":"48MP Main","Battery":"Up to 23 hrs","5G":"Yes"}' },
        { name: 'iPhone 14 Pro', price: 649, originalPrice: 999, condition: 'Excellent', eco: 'A+', category: 'phones', tags: '128GB,Deep Purple,Unlocked', description: 'The iPhone 14 Pro introduces the Dynamic Island, a 48MP camera system, and the A16 Bionic chip.', specs: '{"Chip":"A16 Bionic","Display":"6.1\\" Super Retina XDR","Storage":"128GB","Camera":"48MP Main","Battery":"Up to 23 hrs","5G":"Yes"}' },
        { name: 'iPhone 13', price: 449, originalPrice: 799, condition: 'Very Good', eco: 'A', category: 'phones', tags: '128GB,Blue,Unlocked', description: 'iPhone 13 delivers a dramatic leap in chip performance, camera capabilities, and battery life.', specs: '{"Chip":"A15 Bionic","Display":"6.1\\" Super Retina XDR","Storage":"128GB","Camera":"12MP Dual","Battery":"Up to 19 hrs","5G":"Yes"}' },
        { name: 'Samsung Galaxy S24', price: 650, originalPrice: 899, condition: 'Excellent', eco: 'A', category: 'phones', tags: '128GB,Phantom Black', description: 'Samsung Galaxy S24 brings AI-powered features to your fingertips with Galaxy AI.', specs: '{"Processor":"Snapdragon 8 Gen 3","Display":"6.2\\" Dynamic AMOLED","Storage":"128GB","Camera":"50MP Main","Battery":"4000mAh","5G":"Yes"}' },
        { name: 'Samsung Galaxy S23', price: 499, originalPrice: 799, condition: 'Very Good', eco: 'A', category: 'phones', tags: '128GB,Green', description: 'Samsung Galaxy S23 offers flagship performance with the Snapdragon 8 Gen 2 processor.', specs: '{"Processor":"Snapdragon 8 Gen 2","Display":"6.1\\" Dynamic AMOLED","Storage":"128GB","Camera":"50MP Main","Battery":"3900mAh","5G":"Yes"}' },
        { name: 'Google Pixel 8', price: 449, originalPrice: 699, condition: 'Excellent', eco: 'A+', category: 'phones', tags: '128GB,Obsidian', description: 'Google Pixel 8 brings the best of Google AI with advanced camera features.', specs: '{"Processor":"Google Tensor G3","Display":"6.2\\" OLED","Storage":"128GB","Camera":"50MP Main","Battery":"4575mAh","5G":"Yes"}' },
        { name: 'MacBook Air M2', price: 780, originalPrice: 1099, condition: 'Very Good', eco: 'A', category: 'laptops', tags: '8GB RAM,256GB,Midnight', description: 'MacBook Air with M2 chip delivers incredible performance in an ultra-thin design.', specs: '{"Chip":"Apple M2","Display":"13.6\\" Liquid Retina","RAM":"8GB","Storage":"256GB SSD","Battery":"Up to 18 hrs","Weight":"2.7 lbs"}' },
        { name: 'MacBook Pro 14', price: 1400, originalPrice: 1999, condition: 'Excellent', eco: 'A+', category: 'laptops', tags: 'M3 Pro,18GB,Space Black', description: 'MacBook Pro 14-inch with M3 Pro chip delivers exceptional performance for demanding pro workflows.', specs: '{"Chip":"Apple M3 Pro","Display":"14.2\\" Liquid Retina XDR","RAM":"18GB","Storage":"512GB SSD","Battery":"Up to 17 hrs","Weight":"3.4 lbs"}' },
        { name: 'Dell XPS 15', price: 650, originalPrice: 1299, condition: 'Good', eco: 'B+', category: 'laptops', tags: 'i7,16GB,512GB', description: 'Dell XPS 15 combines stunning 15.6" OLED display with powerful Intel Core i7 processor.', specs: '{"Processor":"Intel Core i7-13700H","Display":"15.6\\" 3.5K OLED","RAM":"16GB","Storage":"512GB SSD","Battery":"Up to 13 hrs","Graphics":"Intel Arc"}' },
        { name: 'iPad Pro 12.9', price: 720, originalPrice: 1099, condition: 'Excellent', eco: 'A+', category: 'tablets', tags: '256GB,WiFi,Space Gray', description: 'iPad Pro 12.9-inch with M2 chip delivers desktop-class performance in a stunning Liquid Retina XDR display.', specs: '{"Chip":"Apple M2","Display":"12.9\\" Liquid Retina XDR","Storage":"256GB","Camera":"12MP Wide + 10MP Ultra Wide","Battery":"Up to 10 hrs","Connectivity":"WiFi 6E"}' },
        { name: 'iPad Air', price: 380, originalPrice: 599, condition: 'Very Good', eco: 'A', category: 'tablets', tags: '64GB,WiFi,Blue', description: 'iPad Air delivers powerful performance with the M1 chip in a thin and light design.', specs: '{"Chip":"Apple M1","Display":"10.9\\" Liquid Retina","Storage":"64GB","Camera":"12MP Wide","Battery":"Up to 10 hrs","Touch ID":"Yes"}' },
        { name: 'AirPods Pro', price: 150, originalPrice: 249, condition: 'Excellent', eco: 'A+', category: 'audio', tags: 'USB-C,ANC', description: 'AirPods Pro 2nd generation with USB-C delivers up to 2x more Active Noise Cancellation.', specs: '{"Type":"In-ear","ANC":"Active Noise Cancellation","Battery":"6 hrs listening","Charging":"USB-C + MagSafe","Spatial Audio":"Yes","Water Resistant":"IP54"}' },
        { name: 'AirPods Max', price: 350, originalPrice: 549, condition: 'Good', eco: 'A', category: 'audio', tags: 'Space Gray,Lightning', description: 'AirPods Max delivers stunning high-fidelity audio with Apple-designed drivers.', specs: '{"Type":"Over-ear","ANC":"Active Noise Cancellation","Battery":"20 hrs listening","Charging":"Lightning","Driver":"40mm","Material":"Aluminum"}' },
        { name: 'Sony WH-1000XM5', price: 220, originalPrice: 399, condition: 'Excellent', eco: 'A+', category: 'audio', tags: 'Black,ANC', description: 'Sony WH-1000XM5 delivers the best noise-canceling performance with Auto NC Optimizer.', specs: '{"Type":"Over-ear","ANC":"Industry-leading","Battery":"30 hours","Driver":"30mm","Bluetooth":"5.2","Codec":"LDAC"}' },
        { name: 'Apple Watch Ultra', price: 550, originalPrice: 799, condition: 'Very Good', eco: 'A+', category: 'watches', tags: '49mm,Titanium', description: 'Apple Watch Ultra 2 is the most rugged and capable Apple Watch.', specs: '{"Case":"49mm Titanium","Display":"Always-On Retina","Water Resistance":"100m","Battery":"Up to 36 hrs","GPS":"Precision Dual-Frequency","Chip":"S9 SiP"}' },
        { name: 'Apple Watch SE', price: 180, originalPrice: 249, condition: 'Excellent', eco: 'A+', category: 'watches', tags: '40mm,GPS,Starlight', description: 'Apple Watch SE delivers core Apple Watch features at a more affordable price.', specs: '{"Case":"40mm Aluminum","Display":"Retina LTPO OLED","Water Resistance":"50m","Battery":"Up to 18 hrs","GPS":"Built-in","Chip":"S8 SiP"}' }
    ];

    const insertMany = db.transaction((items) => {
        for (const item of items) {
            insertListing.run(item.name, item.price, item.originalPrice, item.condition, item.eco, item.category, item.tags, item.description, item.specs);
        }
    });

    insertMany(listings);
    console.log('Database seeded with ' + listings.length + ' listings');
}

module.exports = db;
