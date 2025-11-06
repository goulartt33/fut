// Integração com Telegram
async function sendBetToTelegram(bet) {
    if (!AppState.telegramConfig.token || !AppState.telegramConfig.chatId) {
        addToLog('Configure o Telegram antes de enviar', 'error');
        return false;
    }

    const message = formatBetMessage(bet);
    
    try {
        const response = await fetch('/api/send-telegram', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                bot_token: AppState.telegramConfig.token,
                chat_id: AppState.telegramConfig.chatId
            })
        });

        const data = await response.json();
        
        if (data.success) {
            addToLog(`Bilhete "${bet.title}" enviado para Telegram`, 'success');
            return true;
        } else {
            addToLog(`Erro ao enviar bilhete: ${data.error}`, 'error');
            return false;
        }
    } catch (error) {
        addToLog(`Erro de conexão com Telegram: ${error.message}`, 'error');
        return false;
    }
}

function formatBetMessage(bet) {
    return `
🎯 *${bet.title}*
📊 *Odds:* ${bet.odds}
🎯 *Confiança:* ${bet.confidence === 'high' ? 'Alta' : bet.confidence === 'medium' ? 'Média' : 'Baixa'}

📋 *Seleções:*
${bet.matches.map(match => `• ${match.teams} - *${match.prediction}*`).join('\n')}

${bet.player_analysis ? `👤 *Análise de Jogadores:* ${bet.player_analysis}` : ''}

⏰ *Horário de Geração:* ${new Date().toLocaleString('pt-BR')}
📈 *Sistema:* Prognósticos Esportivos Automatizado

🔮 *Boa sorte!*
    `.trim();
}