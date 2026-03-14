# WhatsApp-Telegram Bridge Bot

Forwards messages from WhatsApp to a Telegram group.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Telegram Bot:**
   - Message [@BotFather](https://t.me/botfather) on Telegram
   - Send `/newbot` and follow instructions
   - Copy the bot token

3. **Get Telegram Group ID:**
   - Add your bot to the Telegram group
   - Send a message in the group
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Find the `chat.id` (it will be negative for groups)

4. **Configure:**
   - Edit `config.json` with your bot token and group ID

5. **Run:**
   ```bash
   npm start
   ```

6. **Authenticate WhatsApp:**
   - Scan the QR code with WhatsApp (Settings > Linked Devices)

## Usage

Send any message to your WhatsApp number and it will be forwarded to the Telegram group.
