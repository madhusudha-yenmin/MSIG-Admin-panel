/**
 * MSIG 12-Match Tournament Admin Panel • Core Application Engine
 * Handles State Management, Ranking Algorithms, Debounced Search, and CSV Export.
 */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. MOCK TOURNAMENT DATABASE & STATE ENGINE
    // =========================================================================
    const AdminState = {
        currentTab: 'dashboard',
        searchQuery: '',
        filterTournament: 'ALL',
        filterStatus: 'ALL',
        sortField: 'score',
        sortOrder: 'desc',
        currentPage: 1,
        itemsPerPage: 15,

        // 12 Tournament Fixtures (Matches ASEAN Championship 2026 schedule)
        fixtures: [
            { id: 1, stage: 'Group A', matchNum: 'Match 1 • 10 Jul', date: '10 Jul 2026', home: 'Thailand', away: 'Vietnam', options: ['home', 'draw', 'away'] },
            { id: 2, stage: 'Group A', matchNum: 'Match 2 • 11 Jul', date: '11 Jul 2026', home: 'Indonesia', away: 'Malaysia', options: ['home', 'draw', 'away'] },
            { id: 3, stage: 'Group A', matchNum: 'Match 3 • 12 Jul', date: '12 Jul 2026', home: 'Singapore', away: 'Philippines', options: ['home', 'draw', 'away'] },
            { id: 4, stage: 'Group A', matchNum: 'Match 4 • 13 Jul', date: '13 Jul 2026', home: 'Myanmar', away: 'Cambodia', options: ['home', 'draw', 'away'] },
            { id: 5, stage: 'Group B', matchNum: 'Match 5 • 14 Jul', date: '14 Jul 2026', home: 'Laos', away: 'Thailand', options: ['home', 'draw', 'away'] },
            { id: 6, stage: 'Group B', matchNum: 'Match 6 • 15 Jul', date: '15 Jul 2026', home: 'Vietnam', away: 'Indonesia', options: ['home', 'draw', 'away'] },
            { id: 7, stage: 'Group B', matchNum: 'Match 7 • 16 Jul', date: '16 Jul 2026', home: 'Malaysia', away: 'Singapore', options: ['home', 'draw', 'away'] },
            { id: 8, stage: 'Group B', matchNum: 'Match 8 • 17 Jul', date: '17 Jul 2026', home: 'Philippines', away: 'Myanmar', options: ['home', 'draw', 'away'] },
            { id: 9, stage: 'Group A', matchNum: 'Match 9 • 18 Jul', date: '18 Jul 2026', home: 'Thailand', away: 'Indonesia', options: ['home', 'draw', 'away'] },
            { id: 10, stage: 'Group B', matchNum: 'Match 10 • 19 Jul', date: '19 Jul 2026', home: 'Vietnam', away: 'Malaysia', options: ['home', 'draw', 'away'] },
            { id: 11, stage: 'Semi-Final', matchNum: 'Match 11 • 22 Jul', date: '22 Jul 2026', home: 'Winner Grp A', away: 'Runner-up Grp B', options: ['home', 'away'] },
            { id: 12, stage: 'Final', matchNum: 'Championship • 25 Jul', date: '25 Jul 2026', home: 'Winner SF1', away: 'Winner SF2', options: ['home', 'away'] }
        ],

        // Pre-published official results for all stages (Group A, Group B, Semi-Finals, and Championship Final)
        publishedWinners: {
            1: 'home', // Thailand won (Group A)
            2: 'away', // Malaysia won (Group A)
            3: 'home', // Singapore won (Group A)
            4: 'draw', // Draw (Group A)
            5: 'away', // Thailand won (Group B)
            6: 'home', // Vietnam won (Group B)
            7: 'home', // Malaysia won (Group B)
            8: 'away', // Myanmar won (Group B)
            9: 'draw', // Draw (Group A)
            10: 'home', // Vietnam won (Group B)
            11: 'home', // Winner Grp A won (Semi-Final)
            12: 'away'  // Winner SF2 won (Final)
        },

        // 50+ Realistic Participant Submissions
        users: []
    };

    /**
     * Generate 50 Realistic User Entries with randomized 12-match predictions
     */
    function initializeMockUsers() {
        const firstNames = ['Sompong', 'Nguyen', 'Budi', 'Ahmad', 'Lee', 'Maria', 'Kyaw', 'Channary', 'Phaithoon', 'Somchai', 'Tran', 'Dewi', 'Zulkifli', 'Tan', 'Jose', 'Aung', 'Vannak', 'Somsak', 'Le', 'Siti', 'Faridah', 'Lim', 'Juan', 'Htun', 'Sokha', 'David', 'Sarah', 'Michael', 'Jessica', 'Daniel'];
        const lastNames = ['Prasert', 'Van An', 'Santoso', 'bin Razak', 'Wei Ling', 'Santos', 'Zin Htet', 'Sok', 'Vongsa', 'Charoen', 'Minh', 'Lestari', 'bin Ismail', 'Jun Hao', 'Reyes', 'Thu', 'Phan', 'Kittisak', 'Hoang', 'Aminah', 'binti Othman', 'Zhi Wei', 'Cruz', 'Naing', 'Meas', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones'];
        const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'msig.com', 'hotmail.com'];

        const usersList = [];
        const baseTime = new Date('2026-07-01T08:00:00Z').getTime();

        for (let i = 1; i <= 52; i++) {
            const fname = firstNames[i % firstNames.length];
            const lname = lastNames[(i * 3) % lastNames.length];
            const fullName = `${fname} ${lname}`;
            const email = `${fname.toLowerCase()}.${lname.toLowerCase().replace(/\s/g, '')}${i}@${domains[i % domains.length]}`;
            const mobile = `08${Math.floor(10000000 + Math.random() * 90000000)}`;
            const submitTimestamp = new Date(baseTime + (i * 3600000 * 3.5));

            // Generate 12 match predictions
            const preds = {};
            AdminState.fixtures.forEach(f => {
                const opts = f.options;
                // Give top users higher accuracy on published matches
                if (i <= 5 && AdminState.publishedWinners[f.id]) {
                    preds[f.id] = AdminState.publishedWinners[f.id];
                } else {
                    preds[f.id] = opts[Math.floor(Math.random() * opts.length)];
                }
            });

            usersList.push({
                id: `USR-${1000 + i}`,
                name: fullName,
                email: email,
                mobile: mobile,
                predictions: preds,
                submittedAt: submitTimestamp,
                submittedFormatted: submitTimestamp.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
                score: 0,
                accuracy: 0,
                rank: 0
            });
        }

        AdminState.users = usersList;
        recalculateAllScores();
    }

    // =========================================================================
    // 2. RANKING & SCORING ALGORITHM
    // =========================================================================
    /**
     * Recalculate scores across all users and sort leaderboard
     * Ranking rule: Total Score DESC, then Earliest Submission Time ASC (Tie-breaker)
     */
    function recalculateAllScores() {
        const completedCount = Object.keys(AdminState.publishedWinners).length;

        AdminState.users.forEach(user => {
            let score = 0;
            for (const [fid, winner] of Object.entries(AdminState.publishedWinners)) {
                if (user.predictions[fid] === winner) {
                    score += 1;
                }
            }
            user.score = score;
            user.accuracy = completedCount > 0 ? Math.round((score / completedCount) * 100) : 0;
        });

        // Sort Leaderboard
        AdminState.users.sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score; // Higher score first
            }
            return a.submittedAt.getTime() - b.submittedAt.getTime(); // Earliest submission wins tie
        });

        // Assign rank
        AdminState.users.forEach((user, idx) => {
            user.rank = idx + 1;
        });
    }

    // =========================================================================
    // 3. UI RENDERING & TAB SWITCHING
    // =========================================================================
    window.switchTab = function(tabId) {
        AdminState.currentTab = tabId;

        // Update navigation buttons
        document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update tab content views
        document.querySelectorAll('.tab-view').forEach(view => {
            view.classList.remove('active');
        });
        const targetView = document.getElementById(`tab-${tabId}`);
        if (targetView) targetView.classList.add('active');

        // Update top bar titles
        const titleEl = document.getElementById('page-title');
        const descEl = document.getElementById('page-desc');
        if (tabId === 'dashboard') {
            titleEl.textContent = 'Dashboard Overview';
            descEl.textContent = 'Real-time tournament analytics and submission metrics';
            renderDashboard();
        } else if (tabId === 'leaderboard') {
            titleEl.textContent = 'Users & Leaderboard';
            descEl.textContent = 'Manage tournament submissions, search participants, and export rankings';
            renderLeaderboard();
        } else if (tabId === 'winners') {
            titleEl.textContent = 'Winner Management';
            descEl.textContent = 'Publish match results to trigger instant score calculation and leaderboard updates';
            renderWinnersGrid();
        } else if (tabId === 'analytics') {
            titleEl.textContent = 'Match Statistics & Analytics';
            descEl.textContent = 'Prediction distribution and pick popularity across all 12 fixtures';
            renderAnalytics();
        }
    };

    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.getAttribute('data-tab'));
        });
    });

    /**
     * Render Dashboard Overview
     */
    function renderDashboard() {
        document.getElementById('stat-total-users').textContent = AdminState.users.length.toLocaleString();
        const completedCount = Object.keys(AdminState.publishedWinners).length;
        document.getElementById('stat-matches-completed').textContent = `${completedCount} / 12`;
        document.getElementById('stat-total-predictions').textContent = (AdminState.users.length * 12).toLocaleString();

        // Render Top 5 Leaderboard Preview
        const tbody = document.getElementById('dashboard-leaderboard-body');
        if (tbody) {
            tbody.innerHTML = '';
            AdminState.users.slice(0, 5).forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><span class="rank-badge rank-${u.rank <= 3 ? u.rank : ''}">#${u.rank}</span></td>
                    <td><strong>${u.name}</strong><br><span style="font-size:0.75rem; color:var(--text-muted);">${u.email}</span></td>
                    <td><span class="score-badge">${u.score} / ${completedCount || 12}</span></td>
                    <td><strong style="color:#E51A22;">${u.accuracy}%</strong></td>
                `;
                tbody.appendChild(tr);
            });
        }

        // Render Recent Match Activity
        const recentEl = document.getElementById('dashboard-recent-matches');
        if (recentEl) {
            recentEl.innerHTML = '';
            AdminState.fixtures.slice(0, 4).forEach(f => {
                const pub = AdminState.publishedWinners[f.id];
                const winnerText = pub === 'home' ? f.home : (pub === 'away' ? f.away : (pub === 'draw' ? 'Draw' : 'Pending'));
                const badgeColor = pub ? 'var(--status-success)' : 'var(--text-muted)';
                recentEl.innerHTML += `
                    <div class="recent-match-item">
                        <div>
                            <span style="font-size:0.75rem; background:linear-gradient(135deg, #E51A22 0%, #005BAC 100%); color:#FFFFFF; font-weight:700; padding:0.2rem 0.6rem; border-radius:50px; display:inline-block; margin-bottom:0.25rem; box-shadow: 0 2px 6px rgba(0, 91, 172, 0.2);">${f.stage}</span>
                            <strong class="match-title-gradient" style="display:block; font-size:0.95rem;">${f.home} vs ${f.away}</strong>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-size:0.75rem; color:var(--text-muted);">Official Result</span>
                            <strong style="display:block; color:${badgeColor};">${winnerText}</strong>
                        </div>
                    </div>
                `;
            });
        }
    }

    /**
     * Render Leaderboard & Users Table
     */
    function renderLeaderboard() {
        const tbody = document.getElementById('users-table-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        // Filter Users
        let filtered = AdminState.users.filter(u => {
            const query = AdminState.searchQuery.toLowerCase().trim();
            const matchesSearch = !query || u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query) || u.mobile.includes(query);
            
            let matchesStatus = true;
            if (AdminState.filterStatus === 'TOP_SCORERS') {
                matchesStatus = u.score >= 3;
            }

            let matchesTournament = true;
            if (AdminState.filterTournament !== 'ALL') {
                let stageCorrect = 0;
                let stageCompleted = 0;
                AdminState.fixtures.forEach(f => {
                    if (f.stage === AdminState.filterTournament) {
                        const winner = AdminState.publishedWinners[f.id];
                        if (winner) {
                            stageCompleted++;
                            if (u.predictions[f.id] === winner) {
                                stageCorrect++;
                            }
                        }
                    }
                });
                matchesTournament = stageCorrect > 0;
                u.stageScore = stageCorrect;
                u.stageCompleted = stageCompleted;
            } else {
                u.stageScore = u.score;
                u.stageCompleted = Object.keys(AdminState.publishedWinners).length;
            }

            return matchesSearch && matchesStatus && matchesTournament;
        });

        // Sort Users
        filtered.sort((a, b) => {
            const field = AdminState.sortField;
            const isDesc = AdminState.sortOrder === 'desc';
            if (field === 'score') {
                const scoreA = a.stageScore !== undefined ? a.stageScore : a.score;
                const scoreB = b.stageScore !== undefined ? b.stageScore : b.score;
                if (scoreA !== scoreB) {
                    return isDesc ? scoreB - scoreA : scoreA - scoreB;
                }
                return isDesc ? b.score - a.score : a.score - b.score;
            } else if (field === 'rank') {
                return isDesc ? a.rank - b.rank : b.rank - a.rank;
            } else if (field === 'name') {
                return a.name.localeCompare(b.name) * (isDesc ? -1 : 1);
            } else if (field === 'time') {
                return isDesc ? b.submittedAt.getTime() - a.submittedAt.getTime() : a.submittedAt.getTime() - b.submittedAt.getTime();
            }
            return 0;
        });

        const completedCount = Object.keys(AdminState.publishedWinners).length;

        const totalItems = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / AdminState.itemsPerPage));
        if (AdminState.currentPage > totalPages) AdminState.currentPage = totalPages;
        if (AdminState.currentPage < 1) AdminState.currentPage = 1;

        const startIndex = (AdminState.currentPage - 1) * AdminState.itemsPerPage;
        const endIndex = startIndex + AdminState.itemsPerPage;
        const paginated = filtered.slice(startIndex, endIndex);

        paginated.forEach(u => {
            const tr = document.createElement('tr');
            const displayScore = AdminState.filterTournament !== 'ALL' ? `${u.stageScore} / ${u.stageCompleted || 1}` : `${u.score} / ${completedCount || 12}`;
            const displayAcc = AdminState.filterTournament !== 'ALL' ? Math.round((u.stageScore / (u.stageCompleted || 1)) * 100) : u.accuracy;

            tr.innerHTML = `
                <td><span class="rank-badge rank-${u.rank <= 3 ? u.rank : ''}">#${u.rank}</span></td>
                <td><strong>${u.name}</strong></td>
                <td style="color:var(--text-muted);">${u.email}</td>
                <td style="color:var(--text-muted);">${u.mobile}</td>
                <td><span class="score-badge">${displayScore}</span> <span style="font-size:0.8rem; margin-left:0.4rem; color:#E51A22; font-weight:700;">(${displayAcc}%)</span></td>
                <td style="font-size:0.85rem; color:var(--text-muted);">${u.submittedFormatted}</td>
                <td>
                    <button type="button" class="btn-view" onclick="openUserDetails('${u.id}')">View Details →</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        const infoEl = document.getElementById('table-showing-info');
        if (infoEl) {
            const startDisplay = totalItems === 0 ? 0 : startIndex + 1;
            const endDisplay = Math.min(endIndex, totalItems);
            infoEl.textContent = `Showing ${startDisplay} - ${endDisplay} of ${totalItems} submissions (15 per page)`;
        }

        const pageNumEl = document.getElementById('page-num-display');
        if (pageNumEl) pageNumEl.textContent = `Page ${AdminState.currentPage} of ${totalPages}`;

        const prevBtn = document.getElementById('btn-page-prev');
        if (prevBtn) prevBtn.disabled = AdminState.currentPage <= 1;

        const nextBtn = document.getElementById('btn-page-next');
        if (nextBtn) nextBtn.disabled = AdminState.currentPage >= totalPages;
    }

    /**
     * Render Winner Management Grid
     */
    function renderWinnersGrid() {
        const grid = document.getElementById('winners-grid');
        if (!grid) return;
        grid.innerHTML = '';

        AdminState.fixtures.forEach(f => {
            const currentWinner = AdminState.publishedWinners[f.id];
            const isPublished = !!currentWinner;

            const card = document.createElement('div');
            card.className = `winner-card ${isPublished ? 'published' : ''}`;
            card.innerHTML = `
                <div class="winner-card-header">
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                        <span style="font-size:0.75rem; background:linear-gradient(135deg, #E51A22 0%, #005BAC 100%); color:#FFFFFF; font-weight:700; padding: 0.5rem 0.75rem 0.5rem 0.75rem; border-radius:50px; box-shadow: 0 2px 6px rgba(0, 91, 172, 0.2);">${f.stage}</span>
                        <span>Match #${f.id}</span>
                    </div>
                    <span style="color: ${isPublished ? 'var(--status-success)' : 'var(--text-muted)'}; font-weight: 700;">
                        ${isPublished ? '✔ Result Published' : '⏳ Pending'}
                    </span>
                </div>
                <div class="winner-teams-bar">
                    <span class="match-title-gradient">${f.home}</span>
                    <span class="vs-gradient">VS</span>
                    <span class="match-title-gradient">${f.away}</span>
                </div>
                <div class="winner-options">
                    <button type="button" class="btn-winner-option ${currentWinner === 'home' ? 'active' : ''}" onclick="publishWinner(${f.id}, 'home')">
                        🏆 ${f.home} Win
                    </button>
                    ${f.options.includes('draw') ? `
                    <button type="button" class="btn-winner-option ${currentWinner === 'draw' ? 'active' : ''}" onclick="publishWinner(${f.id}, 'draw')">
                        🤝 Draw
                    </button>
                    ` : `<div></div>`}
                    <button type="button" class="btn-winner-option ${currentWinner === 'away' ? 'active' : ''}" onclick="publishWinner(${f.id}, 'away')">
                        🏆 ${f.away} Win
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    /**
     * Render Match Statistics & Analytics
     */
    function renderAnalytics() {
        const grid = document.getElementById('analytics-grid');
        if (!grid) return;
        grid.innerHTML = '';

        AdminState.fixtures.forEach(f => {
            // Calculate pick distribution across users
            let homePicks = 0, drawPicks = 0, awayPicks = 0;
            AdminState.users.forEach(u => {
                const pick = u.predictions[f.id];
                if (pick === 'home') homePicks++;
                else if (pick === 'draw') drawPicks++;
                else if (pick === 'away') awayPicks++;
            });

            const total = AdminState.users.length || 1;
            const homePct = Math.round((homePicks / total) * 100);
            const drawPct = Math.round((drawPicks / total) * 100);
            const awayPct = Math.round((awayPicks / total) * 100);

            const winner = AdminState.publishedWinners[f.id];
            const isHomeWin = winner === 'home';
            const isDrawWin = winner === 'draw';
            const isAwayWin = winner === 'away';

            const homeLabel = isHomeWin ? `<span>🏠 ${f.home} 🏆</span>` : `<span>🏠 ${f.home}</span>`;
            const drawLabel = isDrawWin ? `<span>🤝 Draw / Tie 🏆</span>` : `<span>🤝 Draw / Tie</span>`;
            const awayLabel = isAwayWin ? `<span>🚀 ${f.away} 🏆</span>` : `<span>🚀 ${f.away}</span>`;

            grid.innerHTML += `
                <div class="analytics-card">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <strong class="match-title-gradient" style="font-size:1.1rem;">${f.home} vs ${f.away}</strong>
                        <span style="font-size:0.75rem; background:linear-gradient(135deg, #E51A22 0%, #005BAC 100%); color:#FFFFFF; font-weight:700; padding:0.25rem 0.75rem; border-radius:50px; box-shadow: 0 2px 8px rgba(0, 91, 172, 0.25);">${f.stage}</span>
                    </div>

                    <div class="stat-bar-container">
                        <div class="stat-bar-header">
                            ${homeLabel}
                            <span style="color: #E51A22; font-weight: 700;">${homePicks} picks (${homePct}%)</span>
                        </div>
                        <div class="stat-progress-bg">
                            <div class="stat-progress-fill" style="width: ${homePct}%; background: #E51A22;"></div>
                        </div>
                    </div>

                    ${f.options.includes('draw') ? `
                    <div class="stat-bar-container">
                        <div class="stat-bar-header">
                            ${drawLabel}
                            <span style="color: #005BAC; font-weight: 700;">${drawPicks} picks (${drawPct}%)</span>
                        </div>
                        <div class="stat-progress-bg">
                            <div class="stat-progress-fill" style="width: ${drawPct}%; background: #005BAC;"></div>
                        </div>
                    </div>
                    ` : ''}

                    <div class="stat-bar-container">
                        <div class="stat-bar-header">
                            ${awayLabel}
                            <span style="color: #D97706; font-weight: 700;">${awayPicks} picks (${awayPct}%)</span>
                        </div>
                        <div class="stat-progress-bg">
                            <div class="stat-progress-fill" style="width: ${awayPct}%; background: #EAB308;"></div>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    // =========================================================================
    // 4. WINNER PUBLISHING & REAL-TIME RECALCULATION
    // =========================================================================
    window.publishWinner = function(fixtureId, winner) {
        AdminState.publishedWinners[fixtureId] = winner;
        recalculateAllScores();
        renderWinnersGrid();
        
        const fixture = AdminState.fixtures.find(f => f.id === fixtureId);
        const winnerName = winner === 'home' ? fixture.home : (winner === 'away' ? fixture.away : 'Draw / Tie');
        showToast(`🏆 Official Result Published: Match #${fixtureId} -> ${winnerName}. Scores recalculated!`);
    };

    const btnRecalc = document.getElementById('btn-recalculate-all');
    if (btnRecalc) {
        btnRecalc.addEventListener('click', () => {
            recalculateAllScores();
            renderWinnersGrid();
            showToast('⚡ All participant scores and leaderboard ranks recalculated!');
        });
    }

    // =========================================================================
    // 5. DEBOUNCED SEARCH & FILTERS
    // =========================================================================
    let searchTimeout;
    const searchInput = document.getElementById('input-search-users');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                AdminState.searchQuery = e.target.value;
                AdminState.sortOrder = 'desc';
                AdminState.currentPage = 1;
                renderLeaderboard();
            }, 300); // 300ms debounce
        });
    }

    const filterStatusEl = document.getElementById('filter-status');
    if (filterStatusEl) {
        filterStatusEl.addEventListener('change', (e) => {
            AdminState.filterStatus = e.target.value;
            AdminState.sortOrder = 'desc';
            AdminState.currentPage = 1;
            renderLeaderboard();
        });
    }

    const filterTournamentEl = document.getElementById('filter-tournament');
    if (filterTournamentEl) {
        filterTournamentEl.addEventListener('change', (e) => {
            AdminState.filterTournament = e.target.value;
            AdminState.sortOrder = 'desc';
            AdminState.currentPage = 1;
            renderLeaderboard();
        });
    }

    // Column sorting
    document.querySelectorAll('.data-table th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            const field = th.getAttribute('data-sort');
            if (AdminState.sortField === field) {
                AdminState.sortOrder = AdminState.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                AdminState.sortField = field;
                AdminState.sortOrder = 'desc';
            }
            AdminState.currentPage = 1;
            renderLeaderboard();
        });
    });

    // Pagination Controls
    const prevPageBtn = document.getElementById('btn-page-prev');
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => {
            if (AdminState.currentPage > 1) {
                AdminState.currentPage--;
                renderLeaderboard();
            }
        });
    }

    const nextPageBtn = document.getElementById('btn-page-next');
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => {
            AdminState.currentPage++;
            renderLeaderboard();
        });
    }

    // =========================================================================
    // 6. USER DETAILS SLIDE-OVER MODAL
    // =========================================================================
    window.openUserDetails = function(userId) {
        const user = AdminState.users.find(u => u.id === userId);
        if (!user) return;

        document.getElementById('modal-user-rank').textContent = `#${user.rank}`;
        document.getElementById('modal-user-name').textContent = user.name;
        document.getElementById('modal-user-contact').textContent = `${user.email} • ${user.mobile}`;
        
        const completedCount = Object.keys(AdminState.publishedWinners).length;
        document.getElementById('modal-total-correct').textContent = `${user.score} / ${completedCount || 12}`;
        document.getElementById('modal-accuracy').textContent = `${user.accuracy}%`;
        document.getElementById('modal-timestamp').textContent = user.submittedFormatted;

        const grid = document.getElementById('modal-predictions-grid');
        grid.innerHTML = '';

        AdminState.fixtures.forEach(f => {
            const userPick = user.predictions[f.id];
            const actualWinner = AdminState.publishedWinners[f.id];
            
            let statusClass = 'pending';
            let badgeHtml = '<span class="badge-result badge-pending">-</span>';
            let statusText = '⏳ Result Pending';

            if (actualWinner) {
                if (userPick === actualWinner) {
                    statusClass = 'correct';
                    badgeHtml = '<span class="badge-result badge-correct">✔</span>';
                    statusText = '✨ Correct Pick!';
                } else {
                    statusClass = 'incorrect';
                    badgeHtml = '<span class="badge-result badge-incorrect">✖</span>';
                    statusText = '❌ Incorrect';
                }
            }

            const pickName = userPick === 'home' ? f.home : (userPick === 'away' ? f.away : 'Draw');

            grid.innerHTML += `
                <div class="modal-pred-card ${statusClass}">
                    <div>
                        <span style="font-size:0.75rem; color:var(--text-muted);">Match #${f.id} • ${f.stage}</span>
                        <strong class="match-title-gradient" style="display:block; font-size:0.95rem; margin-top:0.1rem;">${f.home} vs ${f.away}</strong>
                        <span style="font-size:0.85rem; color:var(--text-white); display:block; margin-top:0.3rem;">
                            Pick: <strong style="color:#E51A22;">${pickName}</strong> (${statusText})
                        </span>
                    </div>
                    ${badgeHtml}
                </div>
            `;
        });

        document.getElementById('user-modal-overlay').classList.add('active');
    };

    const btnCloseModal = document.getElementById('btn-close-modal');
    if (btnCloseModal) {
        btnCloseModal.addEventListener('click', () => {
            document.getElementById('user-modal-overlay').classList.remove('active');
        });
    }

    document.getElementById('user-modal-overlay')?.addEventListener('click', (e) => {
        if (e.target.id === 'user-modal-overlay') {
            document.getElementById('user-modal-overlay').classList.remove('active');
        }
    });

    // =========================================================================
    // 7. CSV EXPORT
    // =========================================================================
    const btnExport = document.getElementById('btn-export-csv');
    if (btnExport) {
        btnExport.addEventListener('click', () => {
            let csvContent = "Rank,Participant Name,Email Address,Mobile Number,Correct Picks,Accuracy Rate,Submitted At\n";
            const completedCount = Object.keys(AdminState.publishedWinners).length || 12;

            AdminState.users.forEach(u => {
                const row = [
                    u.rank,
                    `"${u.name}"`,
                    `"${u.email}"`,
                    `"${u.mobile}"`,
                    `"${u.score} / ${completedCount}"`,
                    `"${u.accuracy}%"`,
                    `"${u.submittedFormatted}"`
                ];
                csvContent += row.join(",") + "\n";
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `MSIG_ASEAN_2026_Leaderboard_${new Date().toISOString().slice(0,10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showToast('📥 CSV Export downloaded successfully!');
        });
    }

    // =========================================================================
    // 8. AUTHENTICATION & LOGOUT
    // =========================================================================
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email').value.trim();
            const pin = document.getElementById('admin-pin').value.trim();

            if (email && pin) {
                document.getElementById('login-error').style.display = 'none';
                document.getElementById('login-overlay').classList.remove('active');
                document.getElementById('admin-app').style.display = 'flex';
                renderDashboard();
                showToast('🛡️ Welcome Administrator! Tournament Dashboard unlocked.');
            } else {
                document.getElementById('login-error').style.display = 'block';
            }
        });
    }

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            document.getElementById('admin-app').style.display = 'none';
            document.getElementById('login-overlay').classList.add('active');
            showToast('🔒 Logged out securely.');
        });
    }

    // =========================================================================
    // 9. TOAST NOTIFICATIONS
    // =========================================================================
    function showToast(message) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>⚡</span> <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // Initialize data
    initializeMockUsers();
});
