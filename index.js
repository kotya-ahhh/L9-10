let Application = require('./framework/Application');
let Router = require('./framework/Router');
let fs = require('fs');
let path = require('path');
let crypto = require('crypto');

let PORT = 5000;
let app = new Application();
let router = new Router();

let dbPath = (filename) => path.join(__dirname, 'data', filename);

let readData = (filename) => {
    try {
        let data = fs.readFileSync(dbPath(filename), 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};

let writeData = (filename, data) => {
    fs.writeFileSync(dbPath(filename), JSON.stringify(data, null, 2));
};

app.use((req, res) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.pathname}`);
});

app.addRouter(router);

// =======================
// СУЩНОСТЬ 1: MEDICINES (Лекарства)
// =======================

app.get('/medicines', (req, res) => {
    let meds = readData('medicines.json');
    res.json(meds);
});

app.get('/medicines/:id', (req, res) => {
    let meds = readData('medicines.json');
    let med = meds.find(m => m.id === req.params.id);
    if (med) res.json(med);
    else res.status(404).json({message: 'Medicine not found'});
});

app.post('/medicines', (req, res) => {
    let meds = readData('medicines.json');
    let newMed = req.body;
    
    newMed.id = crypto.randomUUID();
    newMed.price = Number(newMed.price);
    newMed.isPrescriptionRequired = Boolean(newMed.isPrescriptionRequired);
    
    meds.push(newMed);
    writeData('medicines.json', meds);
    res.status(201).json(newMed);
});

app.put('/medicines/:id', (req, res) => {
    let meds = readData('medicines.json');
    let index = meds.findIndex(m => m.id === req.params.id);
    
    if (index !== -1) {
        let updatedMed = { ...req.body, id: req.params.id };
        meds[index] = updatedMed;
        writeData('medicines.json', meds);
        res.json(updatedMed);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

app.patch('/medicines/:id', (req, res) => {
    let meds = readData('medicines.json');
    let index = meds.findIndex(m => m.id === req.params.id);
    
    if (index !== -1) {
        let oldMed = meds[index];
        let updatedMed = { ...oldMed, ...req.body, id: req.params.id };
        meds[index] = updatedMed;
        writeData('medicines.json', meds);
        res.json(updatedMed);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

app.delete('/medicines/:id', (req, res) => {
    let meds = readData('medicines.json');
    let newMeds = meds.filter(m => m.id !== req.params.id);
    
    if (meds.length !== newMeds.length) {
        writeData('medicines.json', newMeds);
        res.status(200).json({message: 'Deleted'});
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

// =======================
// СУЩНОСТЬ 2: PHARMACISTS (Фармацевты)
// =======================

app.get('/pharmacists', (req, res) => {
    let list = readData('pharmacists.json');
    res.json(list);
});

app.get('/pharmacists/:id', (req, res) => {
    let list = readData('pharmacists.json');
    let item = list.find(p => p.id === req.params.id);
    if (item) res.json(item);
    else res.status(404).json({message: 'Pharmacist not found'});
});

app.post('/pharmacists', (req, res) => {
    let list = readData('pharmacists.json');
    let newItem = req.body;
    newItem.id = crypto.randomUUID();
    
    list.push(newItem);
    writeData('pharmacists.json', list);
    res.status(201).json(newItem);
});

app.put('/pharmacists/:id', (req, res) => {
    let list = readData('pharmacists.json');
    let index = list.findIndex(p => p.id === req.params.id);
    
    if (index !== -1) {
        let updated = { ...req.body, id: req.params.id };
        list[index] = updated;
        writeData('pharmacists.json', list);
        res.json(updated);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

app.patch('/pharmacists/:id', (req, res) => {
    let list = readData('pharmacists.json');
    let index = list.findIndex(p => p.id === req.params.id);
    
    if (index !== -1) {
        let updated = { ...list[index], ...req.body, id: req.params.id };
        list[index] = updated;
        writeData('pharmacists.json', list);
        res.json(updated);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});