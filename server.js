const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Путь к файлу с данными
const DATA_FILE = path.join(__dirname, 'data.json');

// Функция загрузки данных
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.log('Ошибка загрузки данных, создаём новые');
    }
    return { products: [] };
}

// Функция сохранения данных
function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Получить все товары
app.get('/api/products', (req, res) => {
    const data = loadData();
    res.json(data.products);
});

// Добавить товар
app.post('/api/products', (req, res) => {
    const data = loadData();
    const newProduct = {
        id: Date.now().toString(),
        ...req.body,
        booked: 0,
        bookedBy: []
    };
    data.products.push(newProduct);
    saveData(data);
    res.json(newProduct);
});

// Обновить товар (бронирование)
app.put('/api/products/:id', (req, res) => {
    const data = loadData();
    const index = data.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    data.products[index] = { ...data.products[index], ...req.body };
    saveData(data);
    res.json(data.products[index]);
});

// Удалить товар
app.delete('/api/products/:id', (req, res) => {
    const data = loadData();
    data.products = data.products.filter(p => p.id !== req.params.id);
    saveData(data);
    res.json({ success: true });
});

// Отдаём HTML страницу
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен: http://localhost:${PORT}`);
    console.log(`📁 Данные хранятся в: ${DATA_FILE}`);
});