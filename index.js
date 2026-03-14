const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');
const qrcode = require('qrcode-terminal');
const express = require('express');
const fs = require('fs');

let config = {};
if (fs.existsSync('./config.json')) {
    config = require('./config.json');
}

const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN || config.telegramBotToken;
const telegramGroupId = process.env.TELEGRAM_GROUP_ID || config.telegramGroupId;
const allowedContacts = process.env.ALLOWED_CONTACTS ? process.env.ALLOWED_CONTACTS.split(',') : (config.allowedContacts || []);

const app = express();
const PORT = process.env.PORT || 3000;

const whatsappClient = new Client({
    authStrategy: new LocalAuth()
});

const telegramBot = new TelegramBot(telegramBotToken, { polling: false });

whatsappClient.on('qr', (qr) => {
    console.log('Scan this QR code with WhatsApp:');
    qrcode.generate(qr, { small: true });
});

whatsappClient.on('ready', () => {
    console.log('WhatsApp client is ready!');
});

const forwardToTelegram = async (message) => {
    const chat = await message.getChat();
    const contact = await message.getContact();
    const senderNumber = contact.number;
    const senderName = contact.pushname || contact.number;
    
    const isFromMe = message.fromMe;
    const chatId = chat.id._serialized;
    
    if (allowedContacts.length > 0) {
        const matchesAllowed = allowedContacts.some(allowed => chatId.includes(allowed));
        if (!matchesAllowed) {
            return;
        }
    }
    
    const prefix = isFromMe ? "📤 Me" : `📥 ${senderName}`;
    let messageText = `${prefix}\n${message.body}`;
    
    if (message.hasMedia) {
        const media = await message.downloadMedia();
        const buffer = Buffer.from(media.data, 'base64');
        const caption = isFromMe ? "📤 From: Me" : `📥 From: ${senderName}`;
        
        if (media.mimetype.startsWith('image/')) {
            await telegramBot.sendPhoto(telegramGroupId, buffer, { caption });
        } else if (media.mimetype.startsWith('video/')) {
            await telegramBot.sendVideo(telegramGroupId, buffer, { caption });
        } else if (media.mimetype.startsWith('audio/')) {
            await telegramBot.sendAudio(telegramGroupId, buffer, { caption });
        } else {
            await telegramBot.sendDocument(telegramGroupId, buffer, {}, { caption });
        }
    }
    
    if (message.body) {
        await telegramBot.sendMessage(telegramGroupId, messageText, { parse_mode: 'Markdown' });
    }
};

whatsappClient.on('message', forwardToTelegram);
whatsappClient.on('message_create', forwardToTelegram);

whatsappClient.initialize();

app.get('/', (req, res) => {
    res.send('WhatsApp-Telegram Bridge Bot is running!');
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(PORT, () => {
    console.log(`Web server running on port ${PORT}`);
});

console.log('WhatsApp-Telegram Bridge Bot starting...');
