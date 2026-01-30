const { log } = require('console');
const express = require('express');
const { ObjectId } = require('mongodb');
const path = require('path');
const MongoClient = require('mongodb').MongoClient;

const app = express();
const publicPath = path.resolve('public');
app.use(express.static(publicPath));

app.set('view engine', 'ejs');

const dbName = "node-project";
const collectionName = "todo";
const url = `mongodb+srv://pranav:pranav@cluster0.hk4la.mongodb.net/`;
const client = new MongoClient(url)
const connection  = async () => {
  const connect = await client.connect();
  return await connect.db(dbName);
}
app.use(express.urlencoded({ extended: false }));

app.get('/', async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);
  const result = await collection.find().toArray();
  console.log(result);

  res.render('list',{result});
})
app.get('/add', (req, res) => {
  res.render('add');
})
app.get('/update', (req, res) => {
    res.render('update');    
})
app.post('/update', (req, res) => {
    res.redirect('/');    
})
app.post('/add', async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body);
    if(result){
      res.redirect('/');    
    } else {
      res.redirect('/add');
    }
})

app.get('/delete/:id', async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.deleteOne({_id: new ObjectId(req.params.id)});
    if(result){
      res.redirect('/');    
    } else {
      res.redirect('/error');
    }
})
app.get('/update/:id', async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({_id: new ObjectId(req.params.id)});
    console.log(result);
    if(result){
      res.render('update', { task: result });
    } else {
      res.send('/error');
    }
})

app.post('/update/:id', async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = {_id: new ObjectId(req.params.id)};
    const updateData = {$set: {title: req.body.title,description: req.body.description}};
    const result = await collection.updateOne(filter, updateData);
    if(result){
      res.redirect('/');
    } else {
      res.send('/error');
    }
})

app.post('/delete-multiple', async (req, res) => {
  const db = await connection();
    const collection = db.collection(collectionName);
console.log(req.body['selectedTask']);
const selectedTasks = req.body['selectedTask'];
if (Array.isArray(selectedTasks)) {
  const objectIds = selectedTasks.map(id => new ObjectId(id));
  const result = await collection.deleteMany({ _id: { $in: objectIds } });
  console.log("Deleted tasks:", result.deletedCount);
} else if (selectedTasks) {
  const result = await collection.deleteOne({ _id: new ObjectId(selectedTasks) });
  console.log("Deleted task:", result.deletedCount);
} 
    const result = true;
    if(result){
      res.redirect('/');
    } else {
      res.send('/error');
    }
  });
app.listen(3200, () => {
  console.log('Server is running on http://localhost:3200');
});