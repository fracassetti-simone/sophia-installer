// State
let state = {
    companies: [],
    currentCompany: null,
    currentInstallation: null,
    installationData: {},
    socket: null,
    pendingQuestions: {},
    installationStates: {}, // Tracks power state: 'on', 'off', 'loading', 'not_installed'
    pendingActions: {} // Tracks ongoing actions per installation
};

// Question translations
const questionTranslations = {
    'meta-accounts': "Seleziona l'account Meta desiderato"
};

// Status translations
const statusTranslations = {
    online: 'Servizio attivo',
    crashed: 'Crash per errore critico',
    sleeping: 'In attesa',
    loading: 'In esecuzione',
    killed: 'Terminato forzatamente',
    stopped: 'Terminato'
};

// Crash reason translations
const reasonTranslations = {
    'invalid-license': 'Licenza non valida',
    'invalid-flow': 'Il server non ha restituito un flusso valido',
    'invalid-response': 'Il server non ha restituito una risposta valida'
};

// Icons
const icons = {
    company: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h.01"/><path d="M9 12h.01"/><path d="M9 15h.01"/><path d="M9 18h.01"/></svg>`,
    installation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    installations: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    online: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>`,
    sleeping: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8,6 12,2 16,6"/></svg>`,
    loading: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8,6 12,2 16,6"/></svg>`,
    crashed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    killed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    stopped: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6"/></svg>`,
    account: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    websocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20,6 9,17 4,12"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9,18 15,12 9,6"/></svg>`,
    question: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>`,
    power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
    install: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    connectWebSocket();
});

// Load data from API
async function loadData() {
    showLoading(true);
    try {
        const response = await fetch('/api/data');
        const result = await response.json();
        
        if (result.ok) {
            state.companies = result.data;
            renderCompanies();
        } else {
            showNotification('error', 'Errore', 'Impossibile caricare i dati');
        }
    } catch (error) {
        console.error('Error loading data:', error);
        showNotification('error', 'Errore', 'Errore di connessione al server');
    }
    showLoading(false);
}

// Load power states for multiple installations
async function loadInstallationStates(installationIds) {
    const promises = installationIds.map(async (id) => {
        try {
            const response = await fetch(`/api/starting?id=${id}`);
            const result = await response.json();
            
            if (result.ok && result.data) {
                state.installationData[id] = result.data;
                const status = result.data.status;
                if (status === 'online' || status === 'loading' || status === 'sleeping') {
                    state.installationStates[id] = 'on';
                } else if (status === 'stopped' || status === 'killed' || status === 'crashed') {
                    state.installationStates[id] = 'off';
                }
            } else {
                state.installationStates[id] = 'off';
            }
        } catch (error) {
            console.error(`Error loading state for ${id}:`, error);
            state.installationStates[id] = 'off';
        }
    });
    
    await Promise.all(promises);
}

// Load installation data
async function loadInstallationData(installationId) {
    showLoading(true);
    try {
        const response = await fetch(`/api/starting?id=${installationId}`);
        const result = await response.json();
        
        if (result.ok && result.data) {
            state.installationData[installationId] = result.data;
            
            // Update power state based on status
            const status = result.data.status;
            if (status === 'online' || status === 'loading' || status === 'sleeping') {
                state.installationStates[installationId] = 'on';
            } else if (status === 'stopped' || status === 'killed' || status === 'crashed') {
                state.installationStates[installationId] = 'off';
            }
            updatePowerButtonUI(installationId);
            renderInstallationDetail();
        } else {
            showNotification('error', 'Errore', 'Dati installazione non disponibili');
        }
    } catch (error) {
        console.error('Error loading installation data:', error);
        showNotification('error', 'Errore', 'Impossibile caricare i dati dell\'installazione');
    }
    showLoading(false);
}

// WebSocket connection
function connectWebSocket() {
    const io = window.io; // Declare the io variable here
    try {
        state.socket = io('/', {
            transports: ['websocket', 'polling']
        });

        state.socket.on('connect', () => {
            updateConnectionStatus(true);
            showNotification('success', 'Connesso', 'Connessione WebSocket stabilita');
        });

        state.socket.on('disconnect', () => {
            updateConnectionStatus(false);
            showNotification('warning', 'Disconnesso', 'Connessione WebSocket persa');
        });

        state.socket.on('update', (installationId, command, data) => {
            handleWebSocketUpdate(installationId, command, data);
        });

    } catch (error) {
        console.error('WebSocket connection error:', error);
        updateConnectionStatus(false);
    }
}

// Handle WebSocket updates
function handleWebSocketUpdate(installationId, command, data) {
    const instData = state.installationData[installationId];
    
    switch (command) {
        case 'status':
            if (instData) {
                instData.status = data;
            }
            // Update power state based on status
            if (data === 'online' || data === 'loading' || data === 'sleeping') {
                state.installationStates[installationId] = 'on';
            } else if (data === 'stopped' || data === 'killed' || data === 'crashed') {
                state.installationStates[installationId] = 'off';
            }
            updateInstallationCardStatus(installationId, data);
            updatePowerButtonUI(installationId);
            if (state.currentInstallation === installationId) {
                renderInstallationDetail();
            }
            break;
            
        case 'currentProcess':
            if (instData) {
                instData.currentProcess = data;
            }
            if (state.currentInstallation === installationId) {
                renderInstallationDetail();
            }
            break;
            
        case 'websocket:log':
            if (instData) {
                if (!instData.websockets) instData.websockets = [];
                let ws = instData.websockets.find(w => w.name === data.target);
                if (!ws) {
                    // WebSocket not in list, add it
                    ws = { name: data.target, status: data.data, log: [] };
                    instData.websockets.push(ws);
                }
                ws.status = data.data;
                if (!ws.log) ws.log = [];
                ws.log.unshift({ date: new Date().toISOString(), data: data.data });
            }
            if (state.currentInstallation === installationId) {
                renderInstallationDetail();
            }
            break;
            
        case 'account:log':
            if (instData) {
                if (!instData.accounts) instData.accounts = [];
                let acc = instData.accounts.find(a => a.name === data.target);
                if (!acc) {
                    // Account not in list, add it
                    acc = { name: data.target, status: data.data, log: [] };
                    instData.accounts.push(acc);
                }
                acc.status = data.data;
                if (!acc.log) acc.log = [];
                acc.log.unshift({ date: new Date().toISOString(), data: data.data });
            }
            if (state.currentInstallation === installationId) {
                renderInstallationDetail();
            }
            break;
            
        case 'crashed':
            if (instData) {
                instData.status = 'crashed';
                instData.reason = data;
            }
            showNotification('error', 'Crash Rilevato', `${getInstallationName(installationId)}: ${reasonTranslations[data] || data}`);
            if (state.currentInstallation === installationId) {
                renderInstallationDetail();
            }
            break;
            
        case 'question':
            state.pendingQuestions[installationId] = data;
            showQuestionNotification(installationId, data);
            break;
    }
}

// Get installation name from state
function getInstallationName(installationId) {
    for (const company of state.companies) {
        if (company.installations && company.installations[installationId]) {
            return company.installations[installationId].name;
        }
    }
    return installationId;
}

// Update installation card status
function updateInstallationCardStatus(installationId, status) {
    const card = document.querySelector(`[data-installation-id="${installationId}"]`);
    if (card) {
        const badge = card.querySelector('.status-badge');
        if (badge) {
            badge.className = `status-badge ${status}`;
            badge.innerHTML = `${icons[status] || icons.info}<span>${status}</span>`;
        }
    }
}

// Update connection status
function updateConnectionStatus(connected) {
    const statusEl = document.getElementById('connectionStatus');
    if (statusEl) {
        statusEl.innerHTML = `
            <span class="status-dot ${connected ? 'connected' : 'disconnected'}"></span>
            <span>${connected ? 'Connesso' : 'Disconnesso'}</span>
        `;
    }
}

// Show loading
function showLoading(show) {
    document.getElementById('loadingOverlay').classList.toggle('hidden', !show);
}

// Render companies
function renderCompanies() {
    const grid = document.getElementById('companiesGrid');
    
    if (state.companies.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                ${icons.company}
                <h3>Nessuna azienda trovata</h3>
                <p>Non sono presenti aziende nel sistema</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = state.companies.map((company, index) => {
        const installationCount = company.installations ? Object.keys(company.installations).length : 0;
        return `
            <div class="card" onclick="showInstallations(${index})">
                <div class="card-header">
                    <div class="card-icon">${icons.company}</div>
                    <span class="card-title">${escapeHtml(company.companyName)}</span>
                </div>
                <div class="card-meta">
                    ${icons.installations}
                    <span>${installationCount} installazion${installationCount === 1 ? 'e' : 'i'}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Show installations for a company
async function showInstallations(companyIndex) {
    state.currentCompany = companyIndex;
    const company = state.companies[companyIndex];
    
    document.getElementById('companyTitle').textContent = company.companyName;
    
    const grid = document.getElementById('installationsGrid');
    const installations = company.installations || {};
    const installationIds = Object.keys(installations);
    
    // Load power state for each installation
    await loadInstallationStates(installationIds);
    
    if (installationIds.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                ${icons.installation}
                <h3>Nessuna installazione</h3>
                <p>Questa azienda non ha installazioni configurate</p>
            </div>
        `;
    } else {
        grid.innerHTML = installationIds.map(id => {
            const inst = installations[id];
            const instData = state.installationData[id];
            const status = instData?.status || 'unknown';
            return `
                <div class="card installation-card" data-installation-id="${id}">
                    <div class="card-clickable" onclick="showInstallationDetail('${id}')">
                        <div class="card-header">
                            <div class="card-icon">${icons.installation}</div>
                            <span class="card-title">${escapeHtml(inst.name)}</span>
                        </div>
                        <div class="card-meta">
                            <code style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(inst.licenseKey || 'Nessuna licenza')}</code>
                        </div>
                        ${instData ? `
                            <div class="installation-status">
                                <span class="status-badge ${status}">
                                    ${icons[status] || icons.info}
                                    <span>${status}</span>
                                </span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="card-power-section">
                        ${getPowerButtonHTML(id)}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Update breadcrumb
    updateBreadcrumb([
        { name: 'Aziende', view: 'companies', icon: icons.company },
        { name: company.companyName, view: 'installations', icon: icons.company }
    ]);
    
    switchView('installations');
}

// Show installation detail
async function showInstallationDetail(installationId) {
    state.currentInstallation = installationId;
    
    // Load data if not cached
    if (!state.installationData[installationId]) {
        await loadInstallationData(installationId);
    } else {
        renderInstallationDetail();
    }
    
    // Get installation info
    const company = state.companies[state.currentCompany];
    const installation = company.installations[installationId];
    
    // Update breadcrumb
    updateBreadcrumb([
        { name: 'Aziende', view: 'companies', icon: icons.company },
        { name: company.companyName, view: 'installations', icon: icons.company },
        { name: installation.name, view: 'installationDetail', icon: icons.installation }
    ]);
    
    switchView('installationDetail');
}

// Render installation detail
function renderInstallationDetail() {
    const container = document.getElementById('installationDetail');
    const data = state.installationData[state.currentInstallation];
    const company = state.companies[state.currentCompany];
    const installation = company?.installations[state.currentInstallation];
    
    if (!data || !installation) {
        container.innerHTML = `
            <div class="empty-state">
                ${icons.error}
                <h3>Dati non disponibili</h3>
                <p>Impossibile caricare i dati dell'installazione</p>
            </div>
        `;
        return;
    }
    
    const showProcess = (data.status === 'sleeping' || data.status === 'loading') && data.currentProcess;
    
    container.innerHTML = `
        <div class="detail-header">
            <div class="detail-header-top">
                <div>
                    <h2 class="detail-title">${escapeHtml(installation.name)}</h2>
                    <p class="detail-license">${escapeHtml(installation.licenseKey)}</p>
                </div>
                <div class="detail-header-actions">
                    ${getPowerButtonHTML(state.currentInstallation)}
                    <button class="refresh-btn" onclick="loadInstallationData('${state.currentInstallation}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M23 4v6h-6M1 20v-6h6"/>
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                        </svg>
                        Aggiorna
                    </button>
                </div>
            </div>
            <div class="detail-status-large">
                <div class="status-icon ${data.status}">
                    ${icons[data.status] || icons.info}
                </div>
                <div class="status-info">
                    <h4>${data.status}</h4>
                    <p>${statusTranslations[data.status] || 'Stato sconosciuto'}</p>
                </div>
            </div>
            ${showProcess ? `
                <div class="current-process">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="2" x2="12" y2="6"/>
                        <line x1="12" y1="18" x2="12" y2="22"/>
                        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
                        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
                        <line x1="2" y1="12" x2="6" y2="12"/>
                        <line x1="18" y1="12" x2="22" y2="12"/>
                        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
                        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
                    </svg>
                    <span>${escapeHtml(data.currentProcess)}</span>
                </div>
            ` : ''}
${data.status === 'crashed' && data.reason ? `
  <div class="current-process" style="background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.3);">
  ${icons.error}
  <span style="color: var(--error);">${escapeHtml(reasonTranslations[data.reason] || data.reason)}</span>
  </div>
  ` : ''}
        </div>
        
        <!-- Accounts Section -->
        <div class="detail-section">
            <div class="section-header">
                ${icons.account}
                <h3>Account SIP (${data.accounts?.length || 0})</h3>
            </div>
            <div class="section-content">
                ${renderAccountsList(data.accounts)}
            </div>
        </div>
        
        <!-- Websockets Section -->
        <div class="detail-section">
            <div class="section-header">
                ${icons.websocket}
                <h3>WebSocket (${data.websockets?.length || 0})</h3>
            </div>
            <div class="section-content">
                ${renderWebsocketsList(data.websockets)}
            </div>
        </div>
    `;
}

// Render accounts list
function renderAccountsList(accounts) {
    if (!accounts || accounts.length === 0) {
        return '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">Nessun account SIP configurato</p>';
    }
    
    return `
        <div class="item-list">
            ${accounts.map((acc, idx) => `
                <div class="item-wrapper">
                    <div class="item">
                        <div class="item-info">
                            <div class="item-icon account">${icons.account}</div>
                            <span class="item-name">${escapeHtml(acc.name)}</span>
                        </div>
                        <div class="item-status">
                            <span class="item-status-badge ${acc.status}">
                                ${acc.status === 'registered' ? icons.check : acc.status === 'error' ? icons.x : icons.minus}
                                ${acc.status === 'registered' ? 'Registrato' : acc.status === 'error' ? 'Errore' : 'Disabilitato'}
                            </span>
                            ${acc.log && acc.log.length > 0 ? `
                                <button class="log-toggle" onclick="toggleLog('account-${idx}')">
                                    ${icons.history}
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    ${acc.log && acc.log.length > 0 ? `
                        <div class="log-panel hidden" id="log-account-${idx}">
                            ${acc.log.slice(0, 10).map(entry => `
                                <div class="log-entry">
                                    <span class="log-time">${formatDate(entry.date)}</span>
                                    <span class="log-data ${entry.data}">${entry.data}</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>
    `;
}

// Render websockets list
function renderWebsocketsList(websockets) {
    if (!websockets || websockets.length === 0) {
        return '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">Nessun WebSocket configurato</p>';
    }
    
    return `
        <div class="item-list">
            ${websockets.map((ws, idx) => `
                <div class="item-wrapper">
                    <div class="item">
                        <div class="item-info">
                            <div class="item-icon websocket">${icons.websocket}</div>
                            <span class="item-name">${escapeHtml(ws.name)}</span>
                        </div>
                        <div class="item-status">
                            <span class="item-status-badge ${ws.status}">
                                ${ws.status === 'connected' ? icons.check : icons.x}
                                ${ws.status === 'connected' ? 'Connesso' : 'Disconnesso'}
                            </span>
                            ${ws.log && ws.log.length > 0 ? `
                                <button class="log-toggle" onclick="toggleLog('ws-${idx}')">
                                    ${icons.history}
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    ${ws.log && ws.log.length > 0 ? `
                        <div class="log-panel hidden" id="log-ws-${idx}">
                            ${ws.log.slice(0, 10).map(entry => `
                                <div class="log-entry">
                                    <span class="log-time">${formatDate(entry.date)}</span>
                                    <span class="log-data ${entry.data}">${entry.data}</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>
    `;
}

// Toggle log panel
function toggleLog(id) {
    const panel = document.getElementById(`log-${id}`);
    if (panel) {
        panel.classList.toggle('hidden');
    }
}

// Update breadcrumb
function updateBreadcrumb(items) {
    const breadcrumb = document.getElementById('breadcrumb');
    breadcrumb.innerHTML = items.map((item, idx) => `
        ${idx > 0 ? '<span class="breadcrumb-separator">/</span>' : ''}
        <button class="breadcrumb-item ${idx === items.length - 1 ? 'active' : ''}" onclick="navigateTo('${item.view}')">
            ${item.icon}
            ${escapeHtml(item.name)}
        </button>
    `).join('');
}

// Navigate to view
function navigateTo(view) {
    switch (view) {
        case 'companies':
            state.currentCompany = null;
            state.currentInstallation = null;
            updateBreadcrumb([{ name: 'Aziende', view: 'companies', icon: icons.company }]);
            switchView('companies');
            break;
        case 'installations':
            state.currentInstallation = null;
            if (state.currentCompany !== null) {
                showInstallations(state.currentCompany);
            }
            break;
    }
}

// Switch view
function switchView(view) {
    document.getElementById('companiesView').classList.toggle('hidden', view !== 'companies');
    document.getElementById('installationsView').classList.toggle('hidden', view !== 'installations');
    document.getElementById('installationDetailView').classList.toggle('hidden', view !== 'installationDetail');
}

// Show notification
function showNotification(type, title, message, action = null) {
    const container = document.getElementById('notifications');
    const id = Date.now();
    
    const notification = document.createElement('div');
    notification.className = `notification ${action ? 'question' : ''}`;
    notification.id = `notification-${id}`;
    notification.innerHTML = `
        <div class="notification-icon ${type}">
            ${icons[type] || icons.info}
        </div>
        <div class="notification-content">
            <div class="notification-title">${escapeHtml(title)}</div>
            <div class="notification-message">${escapeHtml(message)}</div>
            ${action ? `
                <div class="notification-action">
                    <button class="notification-btn" onclick="${action.onclick}">${action.label}</button>
                </div>
            ` : ''}
        </div>
        <button class="notification-close" onclick="closeNotification(${id})">
            ${icons.x}
        </button>
    `;
    
    container.appendChild(notification);
    
    // Auto-remove after 5 seconds (unless it's a question)
    if (!action) {
        setTimeout(() => closeNotification(id), 5000);
    }
}

// Close notification
function closeNotification(id) {
    const notification = document.getElementById(`notification-${id}`);
    if (notification) {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }
}

// Show question notification
function showQuestionNotification(installationId, data) {
    const instName = getInstallationName(installationId);
    showNotification(
        'warning',
        'Risposta richiesta',
        `${instName} richiede una risposta per procedere`,
        {
            label: 'Rispondi',
            onclick: `openQuestionModal('${installationId}')`
        }
    );
}

// Open question modal
function openQuestionModal(installationId) {
    const data = state.pendingQuestions[installationId];
    if (!data) return;
    
    const questionText = questionTranslations[data.question] || data.question;
    
    const modal = document.getElementById('modal');
    const overlay = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    
    title.textContent = getInstallationName(installationId);
    body.innerHTML = `
        <p class="modal-question">${escapeHtml(questionText)}</p>
        <div class="modal-options">
            ${Object.entries(data.options).map(([key, value]) => `
                <button class="modal-option" onclick="answerQuestion('${installationId}', '${key}')">
                    <div class="modal-option-radio"></div>
                    <span>${escapeHtml(value)}</span>
                </button>
            `).join('')}
        </div>
    `;
    
    overlay.classList.remove('hidden');
}

// Answer question
function answerQuestion(installationId, answer) {
    if (state.socket && state.socket.connected) {
        state.socket.emit('answer', installationId, answer);
    }
    
    delete state.pendingQuestions[installationId];
    closeModal();
    showNotification('success', 'Risposta inviata', 'La risposta è stata inviata correttamente');
}

// Close modal
function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close modal on overlay click
document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') {
        closeModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// ========== POWER CONTROL FUNCTIONS ==========

// Toggle power (Accendi/Spegni)
async function togglePower(installationId, event) {
    event.stopPropagation();
    
    const currentState = state.installationStates[installationId];
    
    if (currentState === 'loading') {
        return; // Already processing
    }
    
    if (currentState === 'on') {
        await stopInstallation(installationId);
    } else {
        await startInstallation(installationId);
    }
}

// Start installation
async function startInstallation(installationId) {
    state.installationStates[installationId] = 'loading';
    state.pendingActions[installationId] = 'checking';
    updatePowerButtonUI(installationId);
    
    try {
        // First check if installation exists via /api/starting?id=xxx
        const checkResponse = await fetch(`/api/starting?id=${installationId}`);
        const checkResult = await checkResponse.json();
        
        if (!checkResult.ok) {
            // Installation not found - need to install first
            state.installationStates[installationId] = 'not_installed';
            delete state.pendingActions[installationId];
            updatePowerButtonUI(installationId);
            handleNotInstalled(installationId);
            return;
        }
        
        // Installation exists, proceed with start
        state.pendingActions[installationId] = 'starting';
        updatePowerButtonUI(installationId);
        
        const response = await fetch(`/api/starting/${installationId}/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const result = await response.json();
        
        if (result.ok) {
            state.installationStates[installationId] = 'on';
            showNotification('success', 'Acceso', `Installazione avviata correttamente`);
        } else {
            state.installationStates[installationId] = 'off';
            showNotification('error', 'Errore', 'Impossibile avviare l\'installazione');
        }
    } catch (error) {
        console.error('Start error:', error);
        state.installationStates[installationId] = 'off';
        showNotification('error', 'Errore', 'Errore di connessione');
    }
    
    delete state.pendingActions[installationId];
    updatePowerButtonUI(installationId);
}

// Stop installation
async function stopInstallation(installationId) {
    state.installationStates[installationId] = 'loading';
    state.pendingActions[installationId] = 'stopping';
    updatePowerButtonUI(installationId);
    
    try {
        const response = await fetch(`/api/starting/${installationId}/stop`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const result = await response.json();
        
        if (result.ok) {
            state.installationStates[installationId] = 'off';
            showNotification('success', 'Spento', `Installazione arrestata correttamente`);
        } else {
            state.installationStates[installationId] = 'on';
            showNotification('error', 'Errore', 'Impossibile arrestare l\'installazione');
        }
    } catch (error) {
        console.error('Stop error:', error);
        state.installationStates[installationId] = 'on';
        showNotification('error', 'Errore', 'Errore di connessione');
    }
    
    delete state.pendingActions[installationId];
    updatePowerButtonUI(installationId);
}

// Handle not installed case
function handleNotInstalled(installationId) {
    const licenseKey = getLicenseKey(installationId);
    
    if (!licenseKey) {
        // No license key - cannot install
        showInstallBlockedModal(installationId);
    } else {
        // Has license key - ask for confirmation
        showInstallConfirmModal(installationId, licenseKey);
    }
}

// Get license key for installation
function getLicenseKey(installationId) {
    for (const company of state.companies) {
        if (company.installations && company.installations[installationId]) {
            return company.installations[installationId].licenseKey || null;
        }
    }
    return null;
}

// Show modal when installation is blocked (no license key)
function showInstallBlockedModal(installationId) {
    const instName = getInstallationName(installationId);
    
    const overlay = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    
    title.textContent = 'Installazione non possibile';
    body.innerHTML = `
        <div class="modal-blocked">
            <div class="modal-blocked-icon">
                ${icons.warning}
            </div>
            <p class="modal-blocked-text">
                <strong>${escapeHtml(instName)}</strong> non è installata e richiede l'installazione per procedere.
            </p>
            <p class="modal-blocked-warning">
                License key non disponibile. Impossibile procedere con l'installazione.
            </p>
            <div class="modal-actions">
                <button class="modal-btn secondary" onclick="closeModal()">Chiudi</button>
            </div>
        </div>
    `;
    
    overlay.classList.remove('hidden');
}

// Show installation confirmation modal
function showInstallConfirmModal(installationId, licenseKey) {
    const instName = getInstallationName(installationId);
    
    const overlay = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    
    title.textContent = 'Conferma installazione';
    body.innerHTML = `
        <div class="modal-install-confirm">
            <div class="modal-install-icon">
                ${icons.install}
            </div>
            <p class="modal-install-text">
                <strong>${escapeHtml(instName)}</strong> non è ancora installata.
            </p>
            <p class="modal-install-question">
                Vuoi procedere con l'installazione?
            </p>
            <div class="modal-license-info">
                <span class="modal-license-label">License Key:</span>
                <code class="modal-license-key">${escapeHtml(licenseKey)}</code>
            </div>
            <div class="modal-actions">
                <button class="modal-btn secondary" onclick="closeModal()">Annulla</button>
                <button class="modal-btn primary" onclick="confirmInstall('${installationId}', '${escapeHtml(licenseKey)}')">
                    ${icons.install}
                    Procedi con l'installazione
                </button>
            </div>
        </div>
    `;
    
    overlay.classList.remove('hidden');
}

// Confirm and execute installation
async function confirmInstall(installationId, licenseKey) {
    closeModal();
    
    state.installationStates[installationId] = 'loading';
    state.pendingActions[installationId] = 'installing';
    updatePowerButtonUI(installationId);
    
    showNotification('info', 'Installazione', 'Installazione in corso...');
    
    try {
        const response = await fetch(`/api/install?id=${installationId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ licenseKey })
        });
        const result = await response.json();
        
        if (result.ok) {
            showNotification('success', 'Installato', 'Installazione completata. Avvio in corso...');
            // Retry start after successful install
            await startInstallation(installationId);
        } else {
            state.installationStates[installationId] = 'off';
            showNotification('error', 'Errore', 'Installazione fallita');
        }
    } catch (error) {
        console.error('Install error:', error);
        state.installationStates[installationId] = 'off';
        showNotification('error', 'Errore', 'Errore durante l\'installazione');
    }
    
    delete state.pendingActions[installationId];
    updatePowerButtonUI(installationId);
}

// Update power button UI
function updatePowerButtonUI(installationId) {
    const btn = document.querySelector(`[data-power-btn="${installationId}"]`);
    if (!btn) return;
    
    const currentState = state.installationStates[installationId];
    const pendingAction = state.pendingActions[installationId];
    
    btn.className = 'power-btn';
    
    if (pendingAction) {
        btn.classList.add('loading');
        btn.disabled = true;
        
        let label = 'Caricamento...';
        if (pendingAction === 'starting') label = 'Avvio...';
        else if (pendingAction === 'stopping') label = 'Arresto...';
        else if (pendingAction === 'installing') label = 'Installazione...';
        
        btn.innerHTML = `
            <span class="power-spinner"></span>
            <span>${label}</span>
        `;
    } else if (currentState === 'on') {
        btn.classList.add('on');
        btn.disabled = false;
        btn.innerHTML = `
            ${icons.power}
            <span>Spegni</span>
        `;
    } else {
        btn.classList.add('off');
        btn.disabled = false;
        btn.innerHTML = `
            ${icons.power}
            <span>Accendi</span>
        `;
    }
}

// Get power button HTML
function getPowerButtonHTML(installationId) {
    const currentState = state.installationStates[installationId] || 'off';
    const pendingAction = state.pendingActions[installationId];
    
    let btnClass = 'power-btn';
    let btnContent = '';
    let disabled = '';
    
    if (pendingAction) {
        btnClass += ' loading';
        disabled = 'disabled';
        
        let label = 'Caricamento...';
        if (pendingAction === 'starting') label = 'Avvio...';
        else if (pendingAction === 'stopping') label = 'Arresto...';
        else if (pendingAction === 'installing') label = 'Installazione...';
        
        btnContent = `<span class="power-spinner"></span><span>${label}</span>`;
    } else if (currentState === 'on') {
        btnClass += ' on';
        btnContent = `${icons.power}<span>Spegni</span>`;
    } else {
        btnClass += ' off';
        btnContent = `${icons.power}<span>Accendi</span>`;
    }
    
    return `<button class="${btnClass}" data-power-btn="${installationId}" onclick="togglePower('${installationId}', event)" ${disabled}>${btnContent}</button>`;
}
