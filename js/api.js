// Funções para integração com a API Sportmonks
class SportmonksAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.sportmonks.com/v3/football';
    }

    async makeRequest(endpoint, params = {}) {
        const url = new URL(`${this.baseURL}${endpoint}`);
        url.searchParams.append('api_token', this.apiKey);
        
        // Adicionar parâmetros adicionais
        Object.keys(params).forEach(key => {
            url.searchParams.append(key, params[key]);
        });

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erro na requisição:', error);
            addToLog(`Erro na API: ${error.message}`, 'error');
            return null;
        }
    }

    async getLiveMatches() {
        return await this.makeRequest('/livescores', {
            include: 'participants;stats',
            per_page: 50
        });
    }

    async getFixtures(date) {
        return await this.makeRequest('/fixtures', {
            date: date,
            include: 'participants;league;stats',
            per_page: 100
        });
    }

    async getMatchStatistics(matchId) {
        return await this.makeRequest(`/fixtures/${matchId}`, {
            include: 'participants;stats;events'
        });
    }

    async getTeamStatistics(teamId) {
        return await this.makeRequest(`/teams/${teamId}`, {
            include: 'stats;form'
        });
    }

    async getPlayerStatistics(playerId) {
        return await this.makeRequest(`/players/${playerId}`, {
            include: 'stats;position'
        });
    }
}

// Instância da API
const sportmonksAPI = new SportmonksAPI(API_CONFIG.SPORTMONKS.API_KEY);

// Funções auxiliares para processar dados da API
function processMatchData(apiData) {
    if (!apiData || !apiData.data) return [];

    return apiData.data.map(match => {
        const homeTeam = match.participants?.find(p => p.meta?.location === 'home');
        const awayTeam = match.participants?.find(p => p.meta?.location === 'away');

        return {
            id: match.id,
            homeTeam: homeTeam?.name || 'Time Casa',
            awayTeam: awayTeam?.name || 'Time Visitante',
            league: match.league?.name || 'Liga Desconhecida',
            date: match.starting_at?.split(' ')[0] || new Date().toISOString().split('T')[0],
            time: match.starting_at?.split(' ')[1]?.substring(0, 5) || '00:00',
            status: match.status,
            predictions: generatePredictionsFromStats(match.stats)
        };
    });
}

function generatePredictionsFromStats(stats) {
    // Esta função analisa as estatísticas e gera previsões
    // Em uma implementação real, isso seria muito mais complexo
    
    return [
        { name: "Finalizações 1º Tempo", value: "2-1", confidence: "high" },
        { name: "Finalizações 2º Tempo", value: "3-2", confidence: "medium" },
        { name: "Escanteios", value: "5-7", confidence: "high" },
        { name: "Chutes no Gol", value: "4-5", confidence: "medium" },
        { name: "Faltas", value: "12-15", confidence: "low" },
        { name: "Cartões Amarelos", value: "2-3", confidence: "medium" }
    ];
}

// Função para renderizar jogos
function renderMatches(matches) {
    const container = document.getElementById('matches-container');
    
    if (matches.length === 0) {
        container.innerHTML = '<div class="no-matches">Nenhum jogo encontrado com os filtros aplicados.</div>';
        return;
    }

    container.innerHTML = matches.map(match => `
        <div class="match-card">
            <div class="teams">
                <div class="team">
                    <div class="team-logo">${getTeamInitials(match.homeTeam)}</div>
                    <div class="team-name">${match.homeTeam}</div>
                </div>
                <div class="vs">VS</div>
                <div class="team">
                    <div class="team-logo">${getTeamInitials(match.awayTeam)}</div>
                    <div class="team-name">${match.awayTeam}</div>
                </div>
            </div>
            <div class="match-info">
                <div class="league">${match.league}</div>
                <div class="date-time">${match.date} | ${match.time}</div>
            </div>
            <div class="predictions">
                ${match.predictions.map(pred => `
                    <div class="prediction-item ${pred.confidence}-confidence">
                        <div class="prediction-name">${pred.name}</div>
                        <div class="prediction-value">${pred.value}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function getTeamInitials(teamName) {
    return teamName.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
}