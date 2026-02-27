const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User');


dotenv.config(); 

const app = express();


mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('Подключились к MongoDB');

        // Проверяем наличие администратора
        const adminExists = await User.exists({ login: 'ROM' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('RoV', 10);
            const newAdmin = new User({
                login: 'ROMHIT',
                password: hashedPassword,
                fio: 'Роман Администратор',
                phoneNumber: '+7 (999) 999-99-99',
                email: 'admin@example.com',
                userStatus: '2' // статус администратора
            });
            await newAdmin.save()
                .then(() => console.log('Автоматически создана учётная запись администратора'))
                .catch(err => console.error('Ошибка при создании администратора:', err));
        }
    })
    .catch((err) => console.error('Ошибка подключения к MongoDB:', err));


app.use(cors());
app.use(express.json());


const authRouter = express.Router();

// Регистрация пользователя
app.post('/registration', async (req, res) => {
    const { login, password, fio, phoneNumber, email, userStatus } = req.body;

   
    const existingUser = await User.findOne({ login });
    if (existingUser) {
        return res.status(400).json({ message: 'Пользователь с таким логином уже существует!' });
    }

   
    const hashedPassword = await bcrypt.hash(password, 10);

   
    const newUser = new User({
        login,
        password: hashedPassword,
        fio,
        phoneNumber,
        email,
        userStatus
    });

    await newUser.save()
        .then(savedUser => {
            res.json({ message: 'Вы успешно зарегистрировались!', savedUser });
        })
        .catch(error => {
            console.error("Ошибка сохранения:", error);
            res.status(500).json({ message: 'Ошибка сервера при регистрации.данные Почту или Фамилия существуют', error });
        });
});

// Авторизация пользователя
authRouter.post('/login', async (req, res) => {
    const { login, password } = req.body;

    try {
        const user = await User.findOne({ login });
        if (!user) return res.status(400).json({ message: 'Неверный логин или пароль.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Неверный логин или пароль.' });

        // Генерируем токен JWT
        const token = jwt.sign({ id: user.id, login: user.login, userStatus: user.userStatus }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера.', error: err.message });
    }
});


app.use('/auth', authRouter);

// Запуск сервера
const PORT = process.env.PORT || 9001;
app.listen(PORT, () => {
    console.log(`Сервер запущен на порте ${PORT}`);
});   