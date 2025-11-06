// Lógica para geração de bilhetes
function generateSampleBets(matches) {
    if (matches.length < 2) {
        addToLog('Número insuficiente de jogos para gerar bilhetes', 'warning');
        return [];
    }

    const bets = [
        {
            id: 1,
            title: "Bilhete Premium",
            odds: 4.25,
            confidence: "high",
            matches: [
                { teams: `${matches[0].homeTeam} vs ${matches[0].awayTeam}`, prediction: "Mais de 2.5 gols" },
                { teams: `${matches[1].homeTeam} vs ${matches[1].awayTeam}`, prediction: "Ambos marcam - Sim" },
                { teams: `${matches[2].homeTeam} vs ${matches[2].awayTeam}`, prediction: "Mais de 9.5 escanteios" }
            ]
        },
        {
            id: 2,
            title: "Bilhete Seguro",
            odds: 2.10,
            confidence: "high",
            matches: [
                { teams: `${matches[0].homeTeam} vs ${matches[0].awayTeam}`, prediction: "Menos de 3.5 gols" },
                { teams: `${matches[1].homeTeam} vs ${matches[1].awayTeam}`, prediction: "Mais de 5.5 escanteios" }
            ]
        },
        {
            id: 3,
            title: "Bilhete Arriscado",
            odds: 8.50,
            confidence: "medium",
            matches: [
                { teams: `${matches[0].homeTeam} vs ${matches[0].awayTeam}`, prediction: `${matches[0].homeTeam} vence` },
                { teams: `${matches[1].homeTeam} vs ${matches[1].awayTeam}`, prediction: `${matches[1].awayTeam} vence` },
                { teams: `${matches[2].homeTeam} vs ${matches[2].awayTeam}`, prediction: "Empate" }
            ]
        }
    ];

    return bets;
}

function renderBets(bets) {
    const container = document.getElementById('bets-container');
    
    if (bets.length === 0) {
        container.innerHTML = '<div class="no-bets">Nenhum bilhete gerado. Clique em "Gerar Bilhetes" para criar recomendações.</div>';
        return;
    }

    container.innerHTML = bets.map(bet => `
        <div class="bet-card">
            <div class="bet-header">
                <div class="bet-title">${bet.title}</div>
                <div class="bet-odds">${bet.odds}</div>
            </div>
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
        alert(`Detalhes do bilhete "${bet.title}":\n\n` +
              `Odds: ${bet.odds}\n` +
              `Confiança: ${bet.confidence}\n` +
              `Jogos incluídos: ${bet.matches.length}`);
    }
}

function generatePredictions(match) {
    // Simular geração de previsões baseadas em análise
    const predictions = [
        { name: "Finalizações 1º Tempo", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Finalizações 2º Tempo", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Escanteios", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Chutes no Gol", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Desarmes", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Faltas Sofridas", value: getRandomScore(), confidence: getRandomConfidence() },
        { name: "Cartões Amarelos", value: getRandomScore(), confidence: getRandomConfidence() }
    ];

    return predictions;
}

function getRandomScore() {
    const home = Math.floor(Math.random() * 5) + 1;
    const away = Math.floor(Math.random() * 5) + 1;
    return `${home}-${away}`;
}

function getRandomConfidence() {
    const confidences = ['high', 'medium', 'low'];
    return confidences[Math.floor(Math.random() * confidences.length)];
}