// Configurações
const API_CONFIG = {
    BASE_URL: window.location.origin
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
        accuracy: 72,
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
    updateAPIStatus('Conectando...', 'warning');
    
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
    
    // Fazer requisição para a API
    fetch('/api/matches')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                AppState.matches = data.data;
                AppState.filteredMatches = [...AppState.matches];
                renderMatches(AppState.filteredMatches);
                updateStats();
                addToLog(data.message, 'success');
                updateAPIStatus('Conectado - Dados Reais', 'success');
            } else {
                addToLog('Erro: ' + data.message, 'error');
                updateAPIStatus('Erro na conexão', 'error');
            }
            showLoading('matches-loading', false);
        })
        .catch(error => {
            console.error('Erro:', error);
            addToLog('Erro de conexão com o servidor', 'error');
            updateAPIStatus('Erro de conexão', 'error');
            showLoading('matches-loading', false);
        });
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
    addToLog(`Filtros aplicados: ${filtered.length} jogos`, 'info');
}

function refreshData() {
    addToLog('Atualizando dados...', 'info');
    showLoading('matches-loading', true);
    
    fetch('/api/matches')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                AppState.matches = data.data;
                AppState.filteredMatches = [...AppState.matches];
                renderMatches(AppState.filteredMatches);
                updateStats();
                addToLog(data.message, 'success');
            } else {
                addToLog('Erro: ' + data.message, 'error');
            }
            showLoading('matches-loading', false);
        })
        .catch(error => {
            console.error('Erro:', error);
            addToLog('Erro de conexão', 'error');
            showLoading('matches-loading', false);
        });
}

function analyzeMatches() {
    addToLog('Analisando jogos...', 'info');
    
    fetch('/api/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            matches: AppState.filteredMatches
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            AppState.filteredMatches = data.data;
            renderMatches(AppState.filteredMatches);
            addToLog('Análise concluída com estatísticas de jogadores', 'success');
        } else {
            addToLog('Erro na análise: ' + data.error, 'error');
        }
    })
    .catch(error => {
        console.error('Erro:', error);
        addToLog('Erro na análise', 'error');
    });
}

function generateBets() {
    addToLog('Gerando bilhetes...', 'info');
    
    fetch('/api/generate-bets', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            matches: AppState.filteredMatches
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            AppState.bets = data.data;
            renderBets(AppState.bets);
            updateStats();
            addToLog(data.message, 'success');
        } else {
            addToLog('Erro: ' + data.error, 'error');
        }
    })
    .catch(error => {
        console.error('Erro:', error);
        addToLog('Erro ao gerar bilhetes', 'error');
    });
}

function sendAllBets() {
    if (AppState.bets.length === 0) {
        addToLog('Nenhum bilhete para enviar', 'warning');
        return;
    }
    
    if (!AppState.telegramConfig.token || !AppState.telegramConfig.chatId) {
        addToLog('Configure o Telegram antes de enviar', 'error');
        return;
    }
    
    addToLog(`Enviando ${AppState.bets.length} bilhetes...`, 'info');
    
    let sentCount = 0;
    AppState.bets.forEach((bet, index) => {
        setTimeout(() => {
            sendBetToTelegram(bet).then(success => {
                if (success) {
                    sentCount++;
                    AppState.stats.betsSent = sentCount;
                    updateStats();
                    
                    if (sentCount === AppState.bets.length) {
                        addToLog('Todos os bilhetes enviados', 'success');
                    }
                }
            });
        }, index * 1000);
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
    
    if (statusText) {
        statusText.textContent = `Sistema: ${message}`;
    }
    
    if (statusIndicator) {
        if (status === 'success') {
            statusIndicator.style.background = 'var(--success)';
        } else if (status === 'warning') {
            statusIndicator.style.background = 'var(--warning)';
        } else {
            statusIndicator.style.background = 'var(--danger)';
        }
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
        addToLog('Preencha todos os campos', 'error');
        return;
    }
    
    AppState.telegramConfig = { token, chatId };
    localStorage.setItem('telegramConfig', JSON.stringify(AppState.telegramConfig));
    addToLog('Configuração salva com sucesso', 'success');
}