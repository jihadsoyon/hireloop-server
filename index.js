
const { MongoClient } = require('mongodb');
require('dotenv').config()
const express = require('express');
const cors = require('cors');
const app = express()
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json())

const client = new MongoClient(process.env.MONGODB_URI);

async function run() {
    try {
        await client.connect();
        const database = client.db('hireloop-db');
        const jobsCollection = database.collection('jobs');

        app.post('/api/jobs', async (req, res) => {
            const job = req.body;
            const result = await jobsCollection.insertOne(job)
            res.send(result)

        })

        app.get('/api/jobs', async (req, res) => {
            const query = {};
            if (req.query.companyId) {
                query.companyId = req.query.companyId;
            }
            if (req.query.status) {
                query.status = req.query.status
            }
            const cursor = await jobsCollection.find().toArray();
            res.send(cursor)

        })












        console.log("You successfully connected to MongoDB!");
        return client;
    } catch (err) {
        console.dir(err);
    }
}

run()


app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

// Call this only when your application terminates