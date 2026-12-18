const express = require('express');
const { MongoClient } = require('mongodb');
const { createClient } = require('redis');

const app = express();
const PORT = 3000;

const mongoClient = new MongoClient('mongodb://127.0.0.1:27017');
const redisClient = createClient({ url: 'redis://127.0.0.1:6379' });

let db;

async function startServer() {
    await mongoClient.connect();
    db = mongoClient.db('tp_redis');
    console.log('Connected to MongoDB');

    redisClient.on('error', (err) => console.log('Redis Error', err));
    await redisClient.connect();
    console.log('Connected to Redis');

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

app.get('/seed/products', async (req, res) => {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=0');
        const data = await response.json();
        const products = data.products;

        const collection = db.collection('products');
        let addedCount = 0;

        for (const product of products) {
            const exists = await collection.findOne({ id: product.id });
            if (!exists) {
                await collection.insertOne(product);
                addedCount++;
            }
        }

        res.json({
            message: 'Seeding done',
            added: addedCount,
            total: products.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/products', async (req, res) => {
    const startTime = Date.now();
    const limit = parseInt(req.query.limit) || 10;
    const skip = parseInt(req.query.skip) || 0;
    const cacheKey = req.originalUrl;

    try {
        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            const duration = `${Date.now() - startTime}ms`;
            return res.json({
                cache: 'HIT',
                duration,
                data: JSON.parse(cachedData)
            });
        }

        const products = await db.collection('products')
            .find({})
            .skip(skip)
            .limit(limit)
            .toArray();

        await redisClient.setEx(cacheKey, 60, JSON.stringify(products));

        const duration = `${Date.now() - startTime}ms`;
        res.json({
            cache: 'MISS',
            duration,
            data: products
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

startServer();