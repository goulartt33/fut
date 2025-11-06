// Configurações da API
const API_CONFIG = {
    SPORTMONKS: {
        BASE_URL: 'https://api.sportmonks.com/v3/football',
        API_KEY: 'X2sZKO5CTrOUqWhDJeWxE7HpD61omwQXqBpvRwOG2Dt5WP7L68i5SJPYq5dq'
    }
};

// Estado da aplicação
const AppState = {
    matches: [],
    filteredMatches: [],
    bets: [],
    telegramConfig: {
        token: '',
        chatId: ''
    },
    stats: {
        totalMatches: 0,
        accuracy: 0,
        betsGenerated: 0,
        betsSent: 0
    }
};

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadTelegramConfig();
});

function initializeApp() {
    addToLog('Sistema inicializado com sucesso', 'success');
    updateAPIStatus('Conectando à API...', 'warning');
    
    // Carregar dados iniciais
    loadInitialData();
}

function setupEventListeners() {
    // Filtros
    document.getElementById('apply-filters').addEventListener('click', applyFilters);
    
    // Ações principais
    document.getElementById('refresh-data').addEventListener('click', refreshData);
    document.getElementById('analyze-matches').addEventListener('click', analyzeMatches);
    document.getElementById('generate-bets').addEventListener('click', generateBets);
    document.getElementById('send-all-bets').addEventListener('click', sendAllBets);
    
    // Configuração Telegram
    document.getElementById('save-config').addEventListener('click', saveTelegramConfig);
    
    // Navegação
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function loadInitialData() {
    showLoading('matches-loading', true);
    
    // Simular carregamento de dados da API
    setTimeout(() => {
        AppState.matches = getSampleMatches();
        AppState.filteredMatches = [...AppState.matches];
        renderMatches(AppState.filteredMatches);
        updateStats();
        updateAPIStatus('Conectado', 'success');
        addToLog('Dados carregados da API Sportmonks', 'info');
        showLoading('matches-loading', false);
    }, 2000);
}

function applyFilters() {
    const leagueFilter = document.getElementById('league').value;
    const dateFilter = document.getElementById('date').value;
    const confidenceFilter = document.getElementById('confidence').value;
    
    let filtered = [...AppState.matches];
    
    if (leagueFilter !== 'all') {
        filtered = filtered.filter(match => 
            match.league.toLowerCase().includes(leagueFilter.toLowerCase())
        );
    }
    
    if (dateFilter) {
        filtered = filtered.filter(match => match.date === dateFilter);
    }
    
    if (confidenceFilter !== 'all') {
        filtered = filtered.filter(match => 
            match.predictions.some(pred => pred.confidence === confidenceFilter)
        );
    }
    
    AppState.filteredMatches = filtered;
    renderMatches(filtered);
    addToLog(`Filtros aplicados: ${filtered.length} jogos encontrados`, 'info');
}

function refreshData() {
    addToLog('Atualizando dados da API...', 'info');
    showLoading('matches-loading', true);
    
    // Simular atualização de dados
    setTimeout(() => {
        AppState.matches = getSampleMatches();
        AppState.filteredMatches = [...AppState.matches];
        renderMatches(AppState.filteredMatches);
        updateStats();
        addToLog('Dados atualizados com sucesso', 'success');
        showLoading('matches-loading', false);
    }, 1500);
}

function analyzeMatches() {
    addToLog('Iniciando análise dos jogos...', 'info');
    
    // Simular análise
    setTimeout(() => {
        AppState.filteredMatches.forEach(match => {
            match.predictions = generatePredictions(match);
        });
        
        renderMatches(AppState.filteredMatches);
        addToLog('Análise concluída com sucesso', 'success');
    }, 1000);
}

function generateBets() {
    addToLog('Gerando bilhetes recomendados...', 'info');
    
    // Simular geração de bilhetes
    setTimeout(() => {
        AppState.bets = generateSampleBets(AppState.filteredMatches);
        renderBets(AppState.bets);
        updateStats();
        addToLog(`${AppState.bets.length} bilhetes gerados`, 'success');
    }, 1500);
}

function sendAllBets() {
    if (AppState.bets.length === 0) {
        addToLog('Nenhum bilhete para enviar', 'warning');
        return;
    }
    
    if (!AppState.telegramConfig.token || !AppState.telegramConfig.chatId) {
        addToLog('Configure o Telegram antes de enviar bilhetes', 'error');
        return;
    }
    
    addToLog(`Enviando ${AppState.bets.length} bilhetes para o Telegram...`, 'info');
    
    let sentCount = 0;
    AppState.bets.forEach((bet, index) => {
        setTimeout(() => {
            sendBetToTelegram(bet).then(success => {
                if (success) {
                    sentCount++;
                    AppState.stats.betsSent = sentCount;
                    updateStats();
                    
                    if (sentCount === AppState.bets.length) {
                        addToLog('Todos os bilhetes enviados com sucesso', 'success');
                    }
                }
            });
        }, index * 1000); // Delay de 1 segundo entre envios
    });
}

// Funções de utilidade
function showLoading(elementId, show) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = show ? 'block' : 'none';
    }
}

function addToLog(message, type = 'info') {
    const logContainer = document.getElementById('activity-log');
    const time = new Date().toLocaleTimeString();
    
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    logEntry.innerHTML = `<span class="log-time">${time}</span> ${message}`;
    
    logContainer.appendChild(logEntry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

function updateAPIStatus(message, status = 'success') {
    const statusIndicator = document.getElementById('api-status');
    const statusText = document.getElementById('api-status-text');
    
    statusText.textContent = `API Sportmonks: ${message}`;
    
    if (status === 'success') {
        statusIndicator.style.background = 'var(--success)';
    } else if (status === 'warning') {
        statusIndicator.style.background = 'var(--warning)';
    } else {
        statusIndicator.style.background = 'var(--danger)';
    }
}

function updateStats() {
    document.getElementById('stats-matches').textContent = AppState.matches.length;
    document.getElementById('stats-accuracy').textContent = `${AppState.stats.accuracy}%`;
    document.getElementById('stats-bets-generated').textContent = AppState.bets.length;
    document.getElementById('stats-bets-sent').textContent = AppState.stats.betsSent;
}

// Carregar e salvar configuração do Telegram
function loadTelegramConfig() {
    const savedConfig = localStorage.getItem('telegramConfig');
    if (savedConfig) {
        AppState.telegramConfig = JSON.parse(savedConfig);
        document.getElementById('telegram-token').value = AppState.telegramConfig.token;
        document.getElementById('telegram-chat').value = AppState.telegramConfig.chatId;
        addToLog('Configuração do Telegram carregada', 'success');
    }
}

function saveTelegramConfig() {
    const token = document.getElementById('telegram-token').value;
    const chatId = document.getElementById('telegram-chat').value;
    
    if (!token || !chatId) {
        addToLog('Preencha todos os campos de configuração', 'error');
        return;
    }
    
    AppState.telegramConfig = { token, chatId };
    localStorage.setItem('telegramConfig', JSON.stringify(AppState.telegramConfig));
    addToLog('Configuração do Telegram salva com sucesso', 'success');
}