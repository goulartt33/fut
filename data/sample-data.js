// Dados de exemplo para desenvolvimento
function getSampleMatches() {
    return [
        {
            id: 1,
            homeTeam: "Manchester United",
            awayTeam: "Liverpool",
            league: "Premier League",
            date: "2023-11-05",
            time: "16:30",
            predictions: [
                { name: "Finalizações 1º Tempo", value: "2-1", confidence: "high" },
                { name: "Finalizações 2º Tempo", value: "3-2", confidence: "medium" },
                { name: "Escanteios", value: "5-7", confidence: "high" },
                { name: "Chutes no Gol", value: "4-5", confidence: "medium" },
                { name: "Desarmes", value: "12-15", confidence: "low" },
                { name: "Faltas Sofridas", value: "10-12", confidence: "medium" },
                { name: "Cartões Amarelos", value: "2-3", confidence: "medium" }
            ]
        },
        {
            id: 2,
            homeTeam: "Barcelona",
            awayTeam: "Real Madrid",
            league: "La Liga",
            date: "2023-11-06",
            time: "20:00",
            predictions: [
                { name: "Finalizações 1º Tempo", value: "3-2", confidence: "medium" },
                { name: "Finalizações 2º Tempo", value: "4-3", confidence: "low" },
                { name: "Escanteios", value: "6-4", confidence: "high" },
                { name: "Chutes no Gol", value: "5-4", confidence: "medium" },
                { name: "Desarmes", value: "15-18", confidence: "high" },
                { name: "Faltas Sofridas", value: "14-16", confidence: "medium" },
                { name: "Cartões Amarelos", value: "3-4", confidence: "low" }
            ]
        },
        {
            id: 3,
            homeTeam: "Bayern Munich",
            awayTeam: "Borussia Dortmund",
            league: "Bundesliga",
            date: "2023-11-05",
            time: "17:30",
            predictions: [
                { name: "Finalizações 1º Tempo", value: "4-2", confidence: "high" },
                { name: "Finalizações 2º Tempo", value: "5-3", confidence: "high" },
                { name: "Escanteios", value: "7-5", confidence: "medium" },
                { name: "Chutes no Gol", value: "6-4", confidence: "high" },
                { name: "Desarmes", value: "18-20", confidence: "medium" },
                { name: "Faltas Sofridas", value: "11-13", confidence: "low" },
                { name: "Cartões Amarelos", value: "1-2", confidence: "medium" }
            ]
        },
        {
            id: 4,
            homeTeam: "Juventus",
            awayTeam: "AC Milan",
            league: "Serie A",
            date: "2023-11-06",
            time: "19:45",
            predictions: [
                { name: "Finalizações 1º Tempo", value: "2-2", confidence: "medium" },
                { name: "Finalizações 2º Tempo", value: "3-2", confidence: "low" },
                { name: "Escanteios", value: "4-5", confidence: "medium" },
                { name: "Chutes no Gol", value: "3-4", confidence: "low" },
                { name: "Desarmes", value: "16-14", confidence: "high" },
                { name: "Faltas Sofridas", value: "15-17", confidence: "medium" },
                { name: "Cartões Amarelos", value: "4-3", confidence: "high" }
            ]
        }
    ];
}