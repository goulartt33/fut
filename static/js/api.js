// Função para renderizar jogos
function renderMatches(matches) {
    const container = document.getElementById('matches-container');
    
    if (!matches || matches.length === 0) {
        container.innerHTML = `
            <div class="no-matches">
                <h3>⚠️ Nenhum jogo encontrado</h3>
                <p>Tente atualizar os dados ou ajustar os filtros</p>
                <button class="btn" onclick="refreshData()">🔄 Atualizar Dados</button>
            </div>
        `;
        return;
    }

    container.innerHTML = matches.map(match => `
        <div class="match-card">
            <div class="teams">
                <div class="team">
                    <div class="team-logo">${getTeamInitials(match.homeTeam)}</div>
                    <div class="team-name">${match.homeTeam}</div>
                </div>
                <div class="vs">
                    ${match.score ? `<div class="score">${match.score}</div>` : 'VS'}
                    ${match.status === 'AO VIVO' ? '<div class="live-badge">🔴 AO VIVO</div>' : ''}
                </div>
                <div class="team">
                    <div class="team-logo">${getTeamInitials(match.awayTeam)}</div>
                    <div class="team-name">${match.awayTeam}</div>
                </div>
            </div>
            <div class="match-info">
                <div class="league">${match.league}</div>
                <div class="date-time">${match.date} | ${match.time}</div>
                <div class="status ${match.status === 'AO VIVO' ? 'live' : ''}">${match.status}</div>
            </div>
            
            <!-- ESTATÍSTICAS DE JOGADORES -->
            <div class="player-stats-section">
                <div class="section-title">👥 Jogadores em Destaque</div>
                <div class="players-grid">
                    ${match.player_stats ? match.player_stats.slice(0, 3).map(player => `
                        <div class="player-card">
                            <div class="player-header">
                                <span class="player-name">${player.nome}</span>
                                <span class="player-position">${player.posicao}</span>
                            </div>
                            <div class="player-stats">
                                <div class="stat-item">
                                    <span>Finalizações:</span>
                                    <strong>${player.estatisticas.finalizacoes}</strong>
                                </div>
                                <div class="stat-item">
                                    <span>Chutes no Gol:</span>
                                    <strong>${player.estatisticas.chutes_no_gol}</strong>
                                </div>
                                <div class="stat-item">
                                    <span>Desarmes:</span>
                                    <strong>${player.estatisticas.desarmes}</strong>
                                </div>
                                <div class="stat-item">
                                    <span>Faltas Sofridas:</span>
                                    <strong>${player.estatisticas.faltas_sofridas}</strong>
                                </div>
                            </div>
                        </div>
                    `).join('') : '<div class="no-stats">Estatísticas em análise...</div>'}
                </div>
            </div>
            
            <!-- PREVISÕES -->
            <div class="predictions">
                ${match.predictions.map(pred => `
                    <div class="prediction-item ${pred.confidence}-confidence">
                        <div class="prediction-name">${pred.name}</div>
                        <div class="prediction-value">${pred.value}</div>
                    </div>
                `).join('')}
            </div>
            
            <!-- ANÁLISE -->
            ${match.analysis ? `
            <div class="match-analysis">
                <div class="analysis-header">📊 Análise do Jogo</div>
                <div class="analysis-content">
                    <div class="analysis-item">
                        <span>Recomendação:</span>
                        <strong>${match.analysis.recommended_bet}</strong>
                    </div>
                    <div class="analysis-item">
                        <span>Confiança:</span>
                        <strong class="confidence-${match.analysis.confidence}">${match.analysis.confidence}</strong>
                    </div>
                    <div class="analysis-item">
                        <span>Probabilidade:</span>
                        <strong>${match.analysis.probability}</strong>
                    </div>
                    ${match.analysis.key_factors ? `
                    <div class="key-factors">
                        <div class="factors-title">Fatores Chave:</div>
                        <ul>
                            ${match.analysis.key_factors.map(factor => `<li>${factor}</li>`).join('')}
                        </ul>
                    </div>
                    ` : ''}
                </div>
            </div>
            ` : ''}
            
            <div class="match-actions">
                <button class="btn btn-small" onclick="showPlayerDetails(${match.id})">
                    👤 Ver Estatísticas Completas
                </button>
            </div>
        </div>
    `).join('');
}

function getTeamInitials(teamName) {
    return teamName.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
}

function showPlayerDetails(matchId) {
    fetch(`/api/player-stats/${matchId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayPlayerStatsModal(data.data);
            } else {
                alert('Erro ao carregar estatísticas de jogadores');
            }
        })
        .catch(error => {
            console.error('Erro:', error);
            alert('Erro de conexão');
        });
}

function displayPlayerStatsModal(playerStats) {
    const modalHtml = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h3>📊 Estatísticas Detalhadas dos Jogadores</h3>
                    <button class="close-btn" onclick="closeModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="teams-stats">
                        <div class="team-stats">
                            <h4>Time da Casa</h4>
                            ${playerStats.home_team.map(player => `
                                <div class="player-detailed-card">
                                    <div class="player-info">
                                        <strong>${player.nome}</strong>
                                        <span>${player.posicao} • #${player.numero}</span>
                                        <span class="rating">⭐ ${player.avaliacao}</span>
                                    </div>
                                    <div class="detailed-stats">
                                        <div class="stat-row">
                                            <span>Finalizações:</span>
                                            <strong>${player.estatisticas.finalizacoes}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Chutes no Gol:</span>
                                            <strong>${player.estatisticas.chutes_no_gol}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Gols:</span>
                                            <strong>${player.estatisticas.gols}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Assistências:</span>
                                            <strong>${player.estatisticas.assistencias}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Desarmes:</span>
                                            <strong>${player.estatisticas.desarmes}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Passes Certos:</span>
                                            <strong>${player.estatisticas.passes_certos}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Faltas Sofridas:</span>
                                            <strong>${player.estatisticas.faltas_sofridas}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Cartões:</span>
                                            <strong>${player.estatisticas.cartoes_amarelos}🟡 ${player.estatisticas.cartoes_vermelhos}🔴</strong>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="team-stats">
                            <h4>Time Visitante</h4>
                            ${playerStats.away_team.map(player => `
                                <div class="player-detailed-card">
                                    <div class="player-info">
                                        <strong>${player.nome}</strong>
                                        <span>${player.posicao} • #${player.numero}</span>
                                        <span class="rating">⭐ ${player.avaliacao}</span>
                                    </div>
                                    <div class="detailed-stats">
                                        <div class="stat-row">
                                            <span>Finalizações:</span>
                                            <strong>${player.estatisticas.finalizacoes}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Chutes no Gol:</span>
                                            <strong>${player.estatisticas.chutes_no_gol}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Gols:</span>
                                            <strong>${player.estatisticas.gols}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Assistências:</span>
                                            <strong>${player.estatisticas.assistencias}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Desarmes:</span>
                                            <strong>${player.estatisticas.desarmes}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Passes Certos:</span>
                                            <strong>${player.estatisticas.passes_certos}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Faltas Sofridas:</span>
                                            <strong>${player.estatisticas.faltas_sofridas}</strong>
                                        </div>
                                        <div class="stat-row">
                                            <span>Cartões:</span>
                                            <strong>${player.estatisticas.cartoes_amarelos}🟡 ${player.estatisticas.cartoes_vermelhos}🔴</strong>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}