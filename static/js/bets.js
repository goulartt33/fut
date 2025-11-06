// Função para renderizar bilhetes
function renderBets(bets) {
    const container = document.getElementById('bets-container');
    
    if (!bets || bets.length === 0) {
        container.innerHTML = `
            <div class="no-bets">
                <h3>🎲 Nenhum bilhete gerado</h3>
                <p>Clique em "Gerar Bilhetes" para criar recomendações baseadas nos jogos disponíveis</p>
                <button class="btn" onclick="generateBets()">🎲 Gerar Bilhetes</button>
            </div>
        `;
        return;
    }

    container.innerHTML = bets.map(bet => `
        <div class="bet-card">
            <div class="bet-header">
                <div class="bet-title">${bet.title}</div>
                <div class="bet-info">
                    <div class="bet-odds">${bet.odds}</div>
                    <div class="bet-confidence ${bet.confidence}">${bet.confidence}</div>
                </div>
            </div>
            
            ${bet.player_analysis ? `
            <div class="player-analysis-brief">
                <strong>👤 Análise de Jogadores:</strong>
                <span>${bet.player_analysis}</span>
            </div>
            ` : ''}
            
            <div class="bet-matches">
                ${bet.matches.map(match => `
                    <div class="bet-match">
                        <div class="bet-teams">${match.teams}</div>
                        <div class="bet-prediction">${match.prediction}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="bet-actions">
                <button class="btn btn-small btn-success send-bet" data-bet-id="${bet.id}">
                    📤 Enviar Telegram
                </button>
                <button class="btn btn-small btn-secondary bet-details" data-bet-id="${bet.id}">
                    📊 Detalhes
                </button>
            </div>
        </div>
    `).join('');

    // Adicionar event listeners
    document.querySelectorAll('.send-bet').forEach(button => {
        button.addEventListener('click', function() {
            const betId = this.getAttribute('data-bet-id');
            const bet = bets.find(b => b.id == betId);
            sendBetToTelegram(bet);
        });
    });

    document.querySelectorAll('.bet-details').forEach(button => {
        button.addEventListener('click', function() {
            const betId = this.getAttribute('data-bet-id');
            showBetDetails(betId);
        });
    });
}

function showBetDetails(betId) {
    const bet = AppState.bets.find(b => b.id == betId);
    if (bet) {
        const details = `
Detalhes do bilhete "${bet.title}":

📊 Odds: ${bet.odds}
🎯 Confiança: ${bet.confidence}
📈 Probabilidade: Alta

${bet.player_analysis ? `👤 Análise de Jogadores: ${bet.player_analysis}` : ''}

Jogos incluídos:
${bet.matches.map(match => `• ${match.teams} - ${match.prediction}`).join('\n')}

💡 Análise: Baseada em estatísticas recentes e desempenho dos jogadores.
        `;
        
        alert(details);
    }
}