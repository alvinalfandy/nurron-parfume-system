const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const dbName = 'nurron_parfume';

async function cleanProducts() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db(dbName);
        const collection = db.collection('products');

        // Delete all products (clean slate)
        const result = await collection.deleteMany({});
        console.log(`✅ Deleted ${result.deletedCount} products`);

        console.log('Database cleaned successfully!');
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

cleanProducts();
