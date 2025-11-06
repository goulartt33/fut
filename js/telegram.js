// Integração com Telegram
class TelegramBot {
    constructor(token, chatId) {
        this.token = token;
        this.chatId = chatId;
        this.baseURL = `https://api.telegram.org/bot${token}`;
    }

    async sendMessage(text) {
        if (!this.token || !this.chatId) {
            addToLog('Token ou Chat ID do Telegram não configurado', 'error');
            return false;
        }

        try {
            const response = await fetch(`${this.baseURL}/sendMessage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: this.chatId,
                    text: text,
                    parse_mode: 'HTML'
                })
            });

            const data = await response.json();

            if (data.ok) {
                addToLog('Mensagem enviada para o Telegram', 'success');
                return true;
            } else {
                addToLog(`Erro ao enviar para Telegram: ${data.description}`, 'error');
                return false;
            }
        } catch (error) {
            addToLog(`Erro de conexão com Telegram: ${error.message}`, 'error');
            return false;
        }
    }

    async sendBet(bet) {
        const message = this.formatBetMessage(bet);
        return await this.sendMessage(message);
    }

    formatBetMessage(bet) {
        return `
🎯 <b>${bet.title}</b>
📊 Odds: <b>${bet.odds}</b>

📋 <b>Seleções:</b>
${bet.matches.map(match => `• ${match.teams} - ${match.prediction}`).join('\n')}

⏰ <b>Horário de Geração:</b> ${new Date().toLocaleString('pt-BR')}
✅ <b>Confiança:</b> ${bet.confidence === 'high' ? 'Alta' : bet.confidence === 'medium' ? 'Média' : 'Baixa'}

🔮 <i>Boa sorte!</i>
        `.trim();
    }
}

// Instância global do bot do Telegram
let telegramBot = null;

// Função para enviar bilhete para o Telegram
async function sendBetToTelegram(bet) {
    if (!telegramBot) {
        const token = AppState.telegramConfig.token;
        const chatId = AppState.telegramConfig.chatId;
        
        if (!token || !chatId) {
            addToLog('Configure o Telegram antes de enviar bilhetes', 'error');
            return false;
        }
        
        telegramBot = new TelegramBot(token, chatId);
    }

    return await telegramBot.sendBet(bet);
}

// Função para testar a conexão com o Telegram
async function testTelegramConnection() {
    if (!telegramBot) {
        addToLog('Configure o Telegram primeiro', 'warning');
        return false;
    }

    const testMessage = '🔔 <b>Teste de Conexão</b>\n\nSistema de Prognósticos conectado com sucesso!';
    return await telegramBot.sendMessage(testMessage);
}