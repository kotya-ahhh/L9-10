const Application = require('./framework/Application');
const Router = require('./framework/Router');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto'); 

const PORT = 5000;
const app = new Application();
const router = new Router();

// Хелпер для работы с файлами
const dbPath = (filename) => path.join(__dirname, 'data', filename);

const readData = (filename) => {
    try {
        const data = fs.readFileSync(dbPath(filename), 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};

const writeData = (filename, data) => {
    fs.writeFileSync(dbPath(filename), JSON.stringify(data, null, 2));
};

// Middleware для логирования
app.use((req, res) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.pathname}`);
});

app.addRouter(router);
// СУЩНОСТЬ 1: MEDICINES

// GET /medicines
app.get('/medicines', (req, res) => {
    const meds = readData('medicines.json');
    res.json(meds);
});

// GET /medicines/:id
app.get('/medicines/:id', (req, res) => {
    const meds = readData('medicines.json');
    const med = meds.find(m => m.id === req.params.id);
    if (med) res.json(med);
    else res.status(404).json({message: 'Medicine not found'});
});

// POST /medicines (создать)
app.post('/medicines', (req, res) => {
    const meds = readData('medicines.json');
    const newMed = req.body;
    
    // Валидация типов данных по заданию 
    newMed.id = crypto.randomUUID();
    newMed.price = Number(newMed.price);
    newMed.isPrescriptionRequired = Boolean(newMed.isPrescriptionRequired);
    // newMed.ingredients должен быть Array
    
    meds.push(newMed);
    writeData('medicines.json', meds); 
    res.status(201).json(newMed);
});

// PUT /medicines/:id - Полное обновление 
app.put('/medicines/:id', (req, res) => {
    const meds = readData('medicines.json');
    const index = meds.findIndex(m => m.id === req.params.id);
    
    if (index !== -1) {
        const updatedMed = { ...req.body, id: req.params.id };
        meds[index] = updatedMed;
        writeData('medicines.json', meds);
        res.json(updatedMed);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

// PATCH /medicines/:id - Частичное обновление
app.patch('/medicines/:id', (req, res) => {
    const meds = readData('medicines.json');
    const index = meds.findIndex(m => m.id === req.params.id);
    
    if (index !== -1) {
        const oldMed = meds[index];
        // Объединяем старые данные с новыми
        const updatedMed = { ...oldMed, ...req.body, id: req.params.id };
        meds[index] = updatedMed;
        writeData('medicines.json', meds);
        res.json(updatedMed);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

// DELETE /medicines/:id - Удаление
app.delete('/medicines/:id', (req, res) => {
    let meds = readData('medicines.json');
    const newMeds = meds.filter(m => m.id !== req.params.id);
    
    if (meds.length !== newMeds.length) {
        writeData('medicines.json', newMeds);
        res.status(200).json({message: 'Deleted'});
    } else {
        res.status(404).json({message: 'Not found'});
    }
});
// СУЩНОСТЬ 2: PHARMACISTS (Фармацевты)

// GET /pharmacists 
app.get('/pharmacists', (req, res) => {
    const list = readData('pharmacists.json');
    res.json(list);
});

// GET /pharmacists/:id
app.get('/pharmacists/:id', (req, res) => {
    const list = readData('pharmacists.json');
    const item = list.find(p => p.id === req.params.id);
    if (item) res.json(item);
    else res.status(404).json({message: 'Pharmacist not found'});
});

// POST /pharmacists 
app.post('/pharmacists', (req, res) => {
    const list = readData('pharmacists.json');
    const newItem = req.body;
    newItem.id = crypto.randomUUID();
    
    list.push(newItem);
    writeData('pharmacists.json', list);
    res.status(201).json(newItem);
});

// PUT /pharmacists/:id 
app.put('/pharmacists/:id', (req, res) => {
    const list = readData('pharmacists.json');
    const index = list.findIndex(p => p.id === req.params.id);
    
    if (index !== -1) {
        const updated = { ...req.body, id: req.params.id };
        list[index] = updated;
        writeData('pharmacists.json', list);
        res.json(updated);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

// PATCH /pharmacists/:id
app.patch('/pharmacists/:id', (req, res) => {
    const list = readData('pharmacists.json');
    const index = list.findIndex(p => p.id === req.params.id);
    
    if (index !== -1) {
        const updated = { ...list[index], ...req.body, id: req.params.id };
        list[index] = updated;
        writeData('pharmacists.json', list);
        res.json(updated);
    } else {
        res.status(404).json({message: 'Not found'});
    }
});

// Запуск сервера 
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});