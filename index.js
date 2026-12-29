
const { MongoClient, ObjectId } = require('mongodb');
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
        const companiesCollection = database.collection('companies');

        //company api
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
            const cursor = await jobsCollection.find(query).toArray();
            res.send(cursor)

        })

        // company api
        app.post('/api/companies', async (req, res) => {
            try {
                if (!companiesCollection) {
                    return res.status(503).json({ error: 'Database not connected' });
                }

                if (!req.body.recruiterId) {
                    return res.status(400).json({ error: 'recruiterId is required' });
                }

                const company = {
                    ...req.body,
                    status: 'pending',
                    createdAt: new Date(),
                };

                const result = await companiesCollection.insertOne(company);
                res.status(201).json(result);
            } catch (err) {
                console.error(err);
                res.status(500).json({ error: 'Failed to create company' });
            }
        });


        app.patch('/api/companies/:id', async (req, res) => {
            try {
                const { id } = req.params;

                if (!ObjectId.isValid(id)) {
                    return res.status(400).json({ error: 'Invalid company id' });
                }

                // status ar recruiterId ei route theke change hobe na
                const { name, industry, website, location, employees, description, logo } = req.body;

                const result = await companiesCollection.updateOne(
                    { _id: new ObjectId(id) },
                    {
                        $set: {
                            name,
                            industry,
                            website,
                            location,
                            employees,
                            description,
                            logo,
                            updatedAt: new Date(),
                        },
                    }
                );

                if (result.matchedCount === 0) {
                    return res.status(404).json({ error: 'Company not found' });
                }

                res.json(result);
            } catch (err) {
                console.error(err);
                res.status(500).json({ error: 'Failed to update company' });
            }
        });

        app.get('/api/my/companies', async (req, res) => {
            try {
                const { recruiterId } = req.query;

                // recruiterId na thakle kono company return korbe na
                if (!recruiterId) {
                    return res.json(null);
                }

                const result = await companiesCollection.findOne({ recruiterId });
                res.json(result); // company na thakle null
            } catch (err) {
                console.error(err);
                res.status(500).json({ error: 'Failed to fetch company' });
            }
        });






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