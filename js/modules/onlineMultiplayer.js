// ========== ONLINE MULTIPLAYER - REAL LAN/WebSocket ==========
// Este modulo substitui o matchmaking fake por multiplayer REAL via WebSocket.
// Conecta ao servidor launcher.js para partidas LAN reais.

(function() {
  'use strict';

  // ========== CONFIGURACAO ==========
  var WS_RECONNECT_DELAY = 2000;
  var WS_MAX_RECONNECTS = 5;
  var PING_INTERVAL = 3000;
  var INPUT_BUFFER_SIZE = 60;

  // ========== ESTADO ==========
  var ws = null;
  var wsConnected = false;
  var wsReconnectAttempts = 0;
  var myId = '';
  var mySide = '';
  var currentRoomCode = '';
  var opponentName = '';
  var opponentChar = '';
  var currentLatency = 0;
  var pingTimer = null;
  var lastPingTimestamp = 0;
  var isInOnlineMatch = false;
  var inputFrame = 0;

  var localInputBuffer = [];
  var remoteInputBuffer = [];

  // ========== DETECTAR SERVIDOR ==========
  function getServerHost() {
    if (window.location.port === '4568') {
      return window.location.host;
    }
    return window.location.hostname + ':4568';
  }

  function getWSUrl() {
    var host = getServerHost();
    var protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return protocol + '//' + host + '/ws';
  }

  function getHTTPUrl() {
    var host = getServerHost();
    var protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    return protocol + '//' + host;
  }

  // ========== VERIFICAR SERVIDOR ==========
  function checkServerAvailable() {
    return new Promise(function(resolve) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', getHTTPUrl() + '/api/status', true);
      xhr.timeout = 2000;
      xhr.onload = function() {
        try { resolve(JSON.parse(xhr.responseText)); } catch(e) { resolve(null); }
      };
      xhr.onerror = function() { resolve(null); };
      xhr.ontimeout = function() { resolve(null); };
      xhr.send();
    });
  }

  // ========== CONEXAO WEBSOCKET ==========
  function connectWS() {
    return new Promise(function(resolve, reject) {
      if (ws && ws.readyState <= 1) { resolve(ws); return; }

      try {
        ws = new WebSocket(getWSUrl());

        ws.onopen = function() {
          wsConnected = true;
          wsReconnectAttempts = 0;
          console.log('[ONLINE] WebSocket conectado');
          startPingMeasure();
          resolve(ws);
        };

        ws.onmessage = function(event) {
          try {
            var msg = JSON.parse(event.data);
            handleServerMessage(msg);
          } catch(e) {}
        };

        ws.onclose = function() {
          wsConnected = false;
          console.log('[ONLINE] WebSocket desconectado');
          if (pingTimer) clearInterval(pingTimer);

          if (isInOnlineMatch && wsReconnectAttempts < WS_MAX_RECONNECTS) {
            wsReconnectAttempts++;
            console.log('[ONLINE] Tentando reconectar... (' + wsReconnectAttempts + '/' + WS_MAX_RECONNECTS + ')');
            setTimeout(function() {
              connectWS().then(function() {
                if (currentRoomCode) {
                  ws.send(JSON.stringify({
                    type: 'reconnect',
                    roomCode: currentRoomCode,
                    playerName: getPlayerNameSafe()
                  }));
                }
              }).catch(function() {});
            }, WS_RECONNECT_DELAY);
          }
        };

        ws.onerror = function() {
          reject(new Error('Falha na conexao WebSocket'));
        };

        setTimeout(function() {
          if (ws && ws.readyState !== 1) {
            ws.close();
            reject(new Error('Timeout de conexao'));
          }
        }, 5000);

      } catch(e) {
        reject(e);
      }
    });
  }

  function disconnectWS() {
    if (ws) {
      isInOnlineMatch = false;
      currentRoomCode = '';
      if (ws.readyState <= 1) ws.close();
      ws = null;
    }
    wsConnected = false;
    if (pingTimer) clearInterval(pingTimer);
  }

  // ========== PING ==========
  function startPingMeasure() {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = setInterval(function() {
      if (ws && ws.readyState === 1) {
        lastPingTimestamp = Date.now();
        ws.send(JSON.stringify({ type: 'ping', timestamp: lastPingTimestamp }));
      }
    }, PING_INTERVAL);
  }

  // ========== HANDLER DE MENSAGENS ==========
  function handleServerMessage(msg) {
    switch (msg.type) {
      case 'connected':
        myId = msg.id;
        break;

      case 'pong':
        if (lastPingTimestamp > 0) {
          currentLatency = Date.now() - lastPingTimestamp;
          updatePingDisplay();
        }
        break;

      case 'queue_status':
        updateMatchmakingUI('searching', msg.position);
        break;

      case 'match_found':
        currentRoomCode = msg.code;
        mySide = msg.side;
        opponentName = msg.opponent.name;
        opponentChar = msg.opponent.character;
        onMatchFound();
        break;

      case 'room_created':
        currentRoomCode = msg.code;
        updateWaitingRoomUI('created', msg.code, msg.name);
        break;

      case 'room_joined':
        currentRoomCode = msg.code;
        updateWaitingRoomUI('joined', msg.code, msg.name);
        break;

      case 'opponent_joined':
        opponentName = msg.name;
        opponentChar = msg.character;
        updateWaitingRoomUI('opponent_joined', null, null);
        break;

      case 'room_error':
        showOnlineError(msg.error);
        break;

      case 'opponent_character':
        opponentChar = msg.character;
        break;

      case 'opponent_ready':
        updateWaitingRoomUI('opponent_ready');
        break;

      case 'match_start':
        onMatchStart(msg);
        break;

      case 'opponent_input':
        remoteInputBuffer.push({
          frame: msg.frame,
          inputs: msg.inputs,
          timestamp: msg.timestamp
        });
        break;

      case 'opponent_state':
        applyOpponentState(msg.state);
        break;

      case 'opponent_disconnected':
        onOpponentDisconnected(msg.name, msg.timeout);
        break;

      case 'opponent_reconnected':
        onOpponentReconnected(msg.name);
        break;

      case 'opponent_left':
        onOpponentLeft();
        break;

      case 'match_ended':
        onMatchEnded(msg.result);
        break;

      case 'reconnected':
        console.log('[ONLINE] Reconectado a sala ' + msg.code);
        break;

      case 'reconnect_failed':
        showOnlineError('Reconexao falhou: ' + msg.error);
        isInOnlineMatch = false;
        break;

      case 'chat_message':
        addRoomChat(msg.message.from, msg.message.text);
        break;

      case 'chat_history':
        if (msg.messages) {
          for (var i = 0; i < msg.messages.length; i++) {
            addRoomChat(msg.messages[i].from, msg.messages[i].text);
          }
        }
        break;

      case 'server_status':
        // Status broadcast
        break;

      case 'left_queue':
      case 'left_room':
        break;
    }
  }

  // ========== UI DO MATCHMAKING ==========
  function createMatchmakingScreen() {
    removeMatchmakingScreen();

    var mm = document.createElement('div');
    mm.id = 'onlineMatchmakingScreen';
    mm.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a0a1a,#0a1a0a);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial Black,sans-serif;';

    mm.innerHTML =
      '<div id="mmTitle" style="font-size:1.5em;color:#4f4;margin-bottom:20px;animation:pulse 1.5s infinite">CONECTANDO AO SERVIDOR...</div>' +
      '<div id="mmSubtitle" style="font-size:.9em;color:#888;margin-bottom:30px"></div>' +
      '<div id="mmContent" style="text-align:center;max-width:500px;width:90%"></div>' +
      '<div id="mmPing" style="position:fixed;top:10px;right:15px;font-size:.7em;color:#0cf"></div>' +
      '<button id="mmCancelBtn" onclick="window._onlineCancelAction()" style="position:fixed;bottom:20px;right:20px;background:rgba(255,0,0,.3);color:#f66;border:2px solid rgba(255,0,0,.4);border-radius:8px;padding:10px 20px;cursor:pointer;font-family:Arial Black;font-size:.8em;z-index:3001">CANCELAR</button>';

    document.body.appendChild(mm);
    return mm;
  }

  function removeMatchmakingScreen() {
    var old = document.getElementById('onlineMatchmakingScreen');
    if (old) old.remove();
  }

  function updateMatchmakingUI(state, extra) {
    var title = document.getElementById('mmTitle');
    var subtitle = document.getElementById('mmSubtitle');
    var content = document.getElementById('mmContent');
    if (!title) return;

    if (state === 'connecting') {
      title.textContent = 'CONECTANDO AO SERVIDOR...';
      title.style.color = '#4f4';
      subtitle.textContent = '';
      content.innerHTML = '<div style="font-size:3em;animation:pulse 1s infinite">...</div>';
    }
    else if (state === 'searching') {
      title.textContent = 'PROCURANDO OPONENTE...';
      title.style.color = '#ffd700';
      subtitle.textContent = extra ? 'Posicao na fila: ' + extra : 'Aguardando outro jogador...';
      content.innerHTML =
        '<div style="width:60px;height:60px;border:4px solid rgba(255,215,0,.2);border-top-color:#ffd700;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto"></div>' +
        '<style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style>';
    }
    else if (state === 'found') {
      title.textContent = 'OPONENTE ENCONTRADO!';
      title.style.color = '#ffd700';
      title.style.animation = 'none';
    }
    else if (state === 'no_server') {
      title.textContent = 'SERVIDOR NAO ENCONTRADO';
      title.style.color = '#f44';
      subtitle.textContent = '';
      content.innerHTML =
        '<div style="font-size:.9em;color:#aaa;margin:20px 0">' +
          'O servidor LAN nao esta rodando.<br><br>' +
          'Para jogar online:<br>' +
          '1. Execute <span style="color:#ffd700">node launcher.js</span> no terminal<br>' +
          '2. Ou abra o Launcher e clique em "Criar Servidor"<br><br>' +
          '<span style="color:#666">Porta: 4568</span>' +
        '</div>' +
        '<button onclick="window._onlineRetryConnect()" style="background:linear-gradient(135deg,rgba(0,200,100,.4),rgba(0,150,50,.2));color:#4f4;border:2px solid rgba(0,255,100,.5);border-radius:8px;padding:12px 25px;cursor:pointer;font-family:Arial Black;font-size:.9em;margin-top:10px">TENTAR NOVAMENTE</button>';
    }
  }

  function updateWaitingRoomUI(state, code, name) {
    var title = document.getElementById('mmTitle');
    var subtitle = document.getElementById('mmSubtitle');
    var content = document.getElementById('mmContent');
    if (!title) return;

    if (state === 'created') {
      title.textContent = 'SALA CRIADA!';
      title.style.color = '#4f4';
      title.style.animation = 'none';
      subtitle.textContent = name || '';
      content.innerHTML =
        '<div style="font-size:2.5em;color:#ffd700;letter-spacing:8px;margin:20px 0;font-weight:bold">' + code + '</div>' +
        '<div style="font-size:.85em;color:#888;margin-bottom:20px">Compartilhe este codigo com seu amigo!</div>' +
        '<div style="font-size:.9em;color:#aaa;animation:pulse 1.5s infinite">Aguardando oponente...</div>' +
        buildRoomChatUI();
    }
    else if (state === 'joined') {
      title.textContent = 'ENTROU NA SALA!';
      title.style.color = '#4f4';
      title.style.animation = 'none';
      subtitle.textContent = name || '';
      content.innerHTML =
        '<div style="font-size:.9em;color:#aaa;margin:20px 0">Aguardando host iniciar...</div>' +
        buildRoomChatUI();
    }
    else if (state === 'opponent_joined') {
      title.textContent = 'OPONENTE CONECTOU!';
      title.style.color = '#ffd700';
      subtitle.textContent = opponentName + ' entrou na sala';
      content.innerHTML =
        '<div style="display:flex;gap:40px;align-items:center;justify-content:center;margin:20px 0">' +
          '<div style="text-align:center"><div style="font-size:1.3em;color:#4f4">' + escHTML(getPlayerNameSafe()) + '</div><div style="font-size:.7em;color:#aaa">Voce</div></div>' +
          '<div style="font-size:2em;color:#f44">VS</div>' +
          '<div style="text-align:center"><div style="font-size:1.3em;color:#f44">' + escHTML(opponentName) + '</div><div style="font-size:.7em;color:#aaa">Oponente</div></div>' +
        '</div>' +
        '<button onclick="window._onlineReady()" style="background:linear-gradient(135deg,rgba(0,200,100,.5),rgba(0,150,50,.3));color:#4f4;font-size:1.1em;font-weight:bold;padding:14px 30px;border:2px solid rgba(0,255,100,.5);border-radius:8px;cursor:pointer;font-family:Arial Black;margin:10px 0">PRONTO!</button>' +
        buildRoomChatUI();
    }
    else if (state === 'opponent_ready') {
      addRoomChat('Sistema', 'Oponente esta pronto!');
    }
  }

  function buildRoomChatUI() {
    return '<div style="margin-top:20px;width:100%;text-align:left">' +
      '<div style="color:#ffd700;font-size:.8em;margin-bottom:6px">Chat da Sala:</div>' +
      '<div id="roomChatBox" style="background:rgba(0,0,0,.4);border:1px solid rgba(255,215,0,.15);border-radius:8px;height:120px;overflow-y:auto;padding:8px;font-size:.8em;font-family:Arial,sans-serif"></div>' +
      '<div style="display:flex;gap:6px;margin-top:6px">' +
        '<input id="roomChatInput" type="text" placeholder="Mensagem..." maxlength="200" style="flex:1;padding:8px;background:rgba(0,0,0,.5);border:1px solid rgba(255,215,0,.2);border-radius:6px;color:#fff;font-size:.9em;outline:none" onkeydown="if(event.key===\'Enter\')window._onlineSendChat()">' +
        '<button onclick="window._onlineSendChat()" style="padding:8px 14px;background:rgba(255,165,0,.3);border:1px solid rgba(255,215,0,.3);border-radius:6px;color:#ffd700;cursor:pointer;font-weight:bold;font-size:.85em">Enviar</button>' +
      '</div>' +
    '</div>';
  }

  function addRoomChat(name, text) {
    var box = document.getElementById('roomChatBox');
    if (!box) return;
    var div = document.createElement('div');
    div.style.marginBottom = '3px';
    div.innerHTML = '<span style="color:#ffd700;font-weight:bold">' + escHTML(name) + ':</span> <span style="color:rgba(255,255,255,.8)">' + escHTML(text) + '</span>';
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  // ========== ACOES GLOBAIS ==========
  window._onlineCancelAction = function() {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'leave_queue' }));
      ws.send(JSON.stringify({ type: 'leave_room' }));
    }
    isInOnlineMatch = false;
    currentRoomCode = '';
    removeMatchmakingScreen();
    disconnectWS();
  };

  window._onlineRetryConnect = function() {
    removeMatchmakingScreen();
    startOnlineMode_REAL();
  };

  window._onlineReady = function() {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'ready' }));
      addRoomChat('Sistema', 'Voce esta pronto!');
    }
  };

  window._onlineSendChat = function() {
    var input = document.getElementById('roomChatInput');
    if (!input) return;
    var text = input.value.trim();
    if (!text) return;
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'chat', text: text }));
    }
    input.value = '';
  };

  window._onlineCreateRoom = function() {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({
        type: 'create_room',
        roomName: 'Sala de ' + getPlayerNameSafe()
      }));
    }
  };

  window._onlineJoinRoom = function() {
    var input = document.getElementById('mmRoomCodeInput');
    if (!input) return;
    var code = input.value.trim().toUpperCase();
    if (!code) return;
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'join_room', code: code }));
    }
  };

  window._onlineQuickMatch = function() {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({
        type: 'join_queue',
        name: getPlayerNameSafe(),
        character: null
      }));
      updateMatchmakingUI('searching');
    }
  };

  // ========== FUNCAO PRINCIPAL ==========
  function startOnlineMode_REAL() {
    var playerN = getPlayerNameSafe();
    if (playerN === 'Jogador' || !playerN) {
      var inp = document.getElementById('playerNameInput');
      if (inp) {
        inp.style.borderColor = '#f44';
        inp.style.boxShadow = '0 0 20px rgba(255,0,0,.5)';
        inp.placeholder = 'DIGITE SEU NOME PRIMEIRO!';
        setTimeout(function() {
          inp.style.borderColor = 'rgba(255,215,0,.5)';
          inp.style.boxShadow = 'none';
          inp.placeholder = 'Digite seu nome...';
        }, 2000);
        inp.focus();
      }
      return;
    }
    if (typeof savePlayerName === 'function') savePlayerName(playerN);

    createMatchmakingScreen();
    updateMatchmakingUI('connecting');

    checkServerAvailable().then(function(status) {
      if (!status) {
        updateMatchmakingUI('no_server');
        return;
      }

      connectWS().then(function() {
        ws.send(JSON.stringify({ type: 'set_name', name: playerN }));
        showOnlineLobby(status);
      }).catch(function() {
        updateMatchmakingUI('no_server');
      });
    });
  }

  function showOnlineLobby(serverStatus) {
    var title = document.getElementById('mmTitle');
    var subtitle = document.getElementById('mmSubtitle');
    var content = document.getElementById('mmContent');
    if (!title) return;

    title.textContent = 'MODO ONLINE';
    title.style.color = '#ffd700';
    title.style.animation = 'none';
    subtitle.textContent = serverStatus.online + ' jogador(es) online | ' + serverStatus.rooms + ' sala(s)';

    content.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:12px;margin-top:10px">' +
        '<button onclick="window._onlineQuickMatch()" style="background:linear-gradient(135deg,rgba(0,200,100,.5),rgba(0,150,50,.3));color:#4f4;font-size:1.2em;font-weight:bold;padding:16px;border:2px solid rgba(0,255,100,.5);border-radius:10px;cursor:pointer;font-family:Arial Black;letter-spacing:1px;width:100%">' +
          'PARTIDA RAPIDA' +
        '</button>' +
        '<div style="font-size:.7em;color:#666;margin-top:-8px">Encontrar oponente automaticamente</div>' +
        '<button onclick="window._onlineCreateRoom()" style="background:linear-gradient(135deg,rgba(255,165,0,.4),rgba(200,100,0,.2));color:#ffd700;font-size:1em;font-weight:bold;padding:14px;border:2px solid rgba(255,165,0,.5);border-radius:10px;cursor:pointer;font-family:Arial Black;letter-spacing:1px;width:100%">' +
          'CRIAR SALA' +
        '</button>' +
        '<div style="display:flex;gap:8px">' +
          '<input id="mmRoomCodeInput" type="text" placeholder="CODIGO" maxlength="6" style="flex:1;padding:12px;background:rgba(0,0,0,.5);border:2px solid rgba(255,215,0,.3);border-radius:8px;color:#ffd700;font-size:1.1em;text-align:center;letter-spacing:4px;text-transform:uppercase;font-weight:bold;font-family:Arial Black;outline:none" onkeydown="if(event.key===\'Enter\')window._onlineJoinRoom()">' +
          '<button onclick="window._onlineJoinRoom()" style="background:linear-gradient(135deg,rgba(0,100,255,.4),rgba(0,50,200,.2));color:#4cf;font-size:1em;font-weight:bold;padding:12px 20px;border:2px solid rgba(0,150,255,.5);border-radius:8px;cursor:pointer;font-family:Arial Black">ENTRAR</button>' +
        '</div>' +
      '</div>';
  }

  // ========== QUANDO ENCONTRA OPONENTE ==========
  function onMatchFound() {
    updateMatchmakingUI('found');
    isInOnlineMatch = true;

    var content = document.getElementById('mmContent');
    if (content) {
      content.innerHTML =
        '<div style="display:flex;gap:50px;align-items:center;justify-content:center;margin:20px 0">' +
          '<div style="text-align:center">' +
            '<div style="font-size:1.5em;color:#4f4">' + escHTML(getPlayerNameSafe()) + '</div>' +
            '<div style="font-size:.7em;color:#aaa;margin-top:3px">Voce (' + mySide.toUpperCase() + ')</div>' +
          '</div>' +
          '<div style="font-size:2.5em;color:#f44;text-shadow:0 0 20px rgba(255,0,0,.5)">VS</div>' +
          '<div style="text-align:center">' +
            '<div style="font-size:1.5em;color:#f44">' + escHTML(opponentName) + '</div>' +
            '<div style="font-size:.7em;color:#aaa;margin-top:3px">Oponente</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:.9em;color:#888;margin-top:20px;animation:pulse 1.5s infinite">Preparando batalha...</div>';
    }

    setTimeout(function() {
      removeMatchmakingScreen();
      enterCharacterSelect();
    }, 2500);
  }

  function onMatchStart(msg) {
    isInOnlineMatch = true;
    inputFrame = 0;
    localInputBuffer = [];
    remoteInputBuffer = [];
    console.log('[ONLINE] Partida iniciando!', msg);
  }

  // ========== ENTRAR NA SELECAO ==========
  function enterCharacterSelect() {
    window._isOnlineMatch = true;
    window._isRealOnline = true;
    window._onlineOpponentName = opponentName;
    window._onlineSide = mySide;
    window._onlineRoomCode = currentRoomCode;

    if (typeof window.onlineOpponentName !== 'undefined') {
      window.onlineOpponentName = opponentName;
    }

    if (typeof gameMode !== 'undefined') window.gameMode = 'vscpu';
    if (typeof isLocalMultiplayer !== 'undefined') window.isLocalMultiplayer = false;

    var mainMenu = document.getElementById('mainMenu');
    var menu = document.getElementById('menu');
    if (mainMenu) mainMenu.style.display = 'none';
    if (menu) menu.style.display = 'block';
  }

  // ========== SINCRONIZACAO ==========
  function sendInput(inputs) {
    if (!isInOnlineMatch || !ws || ws.readyState !== 1) return;
    inputFrame++;
    var payload = {
      type: 'input',
      frame: inputFrame,
      inputs: inputs,
      timestamp: Date.now()
    };
    ws.send(JSON.stringify(payload));
    localInputBuffer.push(payload);
    if (localInputBuffer.length > INPUT_BUFFER_SIZE) localInputBuffer.shift();
  }

  function getRemoteInputs() {
    if (remoteInputBuffer.length === 0) return null;
    return remoteInputBuffer.shift();
  }

  function sendGameState(state) {
    if (!isInOnlineMatch || !ws || ws.readyState !== 1) return;
    ws.send(JSON.stringify({ type: 'game_state', state: state }));
  }

  function applyOpponentState(state) {
    if (!state || !isInOnlineMatch) return;
    try {
      var isP1 = (mySide === 'p1');
      var targetMesh = isP1 ? window.p2Mesh : window.p1Mesh;

      if (targetMesh && state.position) {
        targetMesh.position.x += (state.position.x - targetMesh.position.x) * 0.3;
        targetMesh.position.y += (state.position.y - targetMesh.position.y) * 0.3;
        targetMesh.position.z += (state.position.z - targetMesh.position.z) * 0.3;
      }
      if (targetMesh && state.rotation !== undefined) {
        targetMesh.rotation.y = state.rotation;
      }

      if (state.hp !== undefined) {
        if (isP1) {
          if (typeof window.hp2 !== 'undefined') window.hp2 = state.hp;
        } else {
          if (typeof window.hp1 !== 'undefined') window.hp1 = state.hp;
        }
      }

      if (state.ki !== undefined) {
        if (isP1) {
          if (typeof window.ki2 !== 'undefined') window.ki2 = state.ki;
        } else {
          if (typeof window.ki1 !== 'undefined') window.ki1 = state.ki;
        }
      }
    } catch(e) {}
  }

  function sendCharacterSelection(character) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'select_character', character: character }));
    }
  }

  // ========== DESCONEXAO ==========
  function onOpponentDisconnected(name, timeout) {
    if (!isInOnlineMatch) return;

    var overlay = document.createElement('div');
    overlay.id = 'onlineDisconnectOverlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.8);z-index:4000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial Black,sans-serif;';

    var seconds = Math.ceil((timeout || 15000) / 1000);
    overlay.innerHTML =
      '<div style="font-size:1.3em;color:#f44;margin-bottom:15px">OPONENTE DESCONECTOU</div>' +
      '<div style="font-size:.9em;color:#aaa">Aguardando reconexao...</div>' +
      '<div id="disconnectTimer" style="font-size:2em;color:#ffd700;margin:20px 0">' + seconds + '</div>' +
      '<div style="font-size:.7em;color:#666">A partida sera cancelada se o oponente nao voltar</div>';
    document.body.appendChild(overlay);

    var timer = setInterval(function() {
      seconds--;
      var el = document.getElementById('disconnectTimer');
      if (el) el.textContent = seconds;
      if (seconds <= 0) {
        clearInterval(timer);
        var ov = document.getElementById('onlineDisconnectOverlay');
        if (ov) ov.remove();
      }
    }, 1000);
  }

  function onOpponentReconnected(name) {
    var overlay = document.getElementById('onlineDisconnectOverlay');
    if (overlay) overlay.remove();
  }

  function onOpponentLeft() {
    isInOnlineMatch = false;
    var overlay = document.getElementById('onlineDisconnectOverlay');
    if (overlay) overlay.remove();
    showOnlineNotification('Oponente saiu da partida', '#f44');
  }

  function onMatchEnded(result) {
    isInOnlineMatch = false;
    currentRoomCode = '';
    inputFrame = 0;
    localInputBuffer = [];
    remoteInputBuffer = [];
  }

  // ========== PING HUD ==========
  function updatePingDisplay() {
    var mmPing = document.getElementById('mmPing');
    if (mmPing) {
      var color = currentLatency < 50 ? '#4f4' : currentLatency < 100 ? '#ffd700' : '#f44';
      mmPing.innerHTML = '<span style="color:' + color + '">' + currentLatency + 'ms</span>';
    }

    var gamePing = document.getElementById('onlinePingHUD');
    if (gamePing) {
      var color2 = currentLatency < 50 ? '#4f4' : currentLatency < 100 ? '#ffd700' : '#f44';
      gamePing.innerHTML = 'PING: <span style="color:' + color2 + '">' + currentLatency + 'ms</span>';
    }
  }

  function createPingHUD() {
    if (document.getElementById('onlinePingHUD')) return;
    var hud = document.createElement('div');
    hud.id = 'onlinePingHUD';
    hud.style.cssText = 'position:fixed;top:5px;right:10px;z-index:500;color:#fff;font-family:Arial Black,sans-serif;font-size:.7em;background:rgba(0,0,0,.5);padding:3px 8px;border-radius:4px;pointer-events:none';
    hud.textContent = 'PING: --ms';
    document.body.appendChild(hud);
  }

  function removePingHUD() {
    var hud = document.getElementById('onlinePingHUD');
    if (hud) hud.remove();
  }

  // ========== NOTIFICACAO ==========
  function showOnlineNotification(text, color) {
    var notif = document.createElement('div');
    notif.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:5000;background:rgba(0,0,0,.9);color:' + (color || '#fff') + ';font-family:Arial Black,sans-serif;font-size:1.3em;padding:20px 40px;border:2px solid ' + (color || '#fff') + ';border-radius:12px;text-align:center;box-shadow:0 0 30px ' + (color || 'rgba(255,255,255,.3)') + ';';
    notif.textContent = text;
    document.body.appendChild(notif);
    setTimeout(function() { if (notif.parentNode) notif.remove(); }, 3000);
  }

  function showOnlineError(error) {
    addRoomChat('ERRO', error);
    showOnlineNotification(error, '#f44');
  }

  // ========== UTILIDADE ==========
  function escHTML(s) {
    var d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function getPlayerNameSafe() {
    if (typeof window.getPlayerName === 'function') return window.getPlayerName();
    var inp = document.getElementById('playerNameInput');
    if (inp && inp.value.trim()) return inp.value.trim();
    var saved = localStorage.getItem('dbfz_playerName');
    if (saved) return saved;
    return 'Jogador';
  }

  // ========== MONKEY-PATCH: Substituir startOnlineMode ==========
  window.startOnlineMode = function() {
    startOnlineMode_REAL();
  };

  // ========== HOOK NO GAME LOOP ==========
  var _hookInstalled = false;

  function installGameHook() {
    if (_hookInstalled) return;

    var _origRAF = window.requestAnimationFrame;
    var frameCount = 0;
    window.requestAnimationFrame = function(callback) {
      return _origRAF.call(window, function(timestamp) {
        if (isInOnlineMatch && window._isRealOnline) {
          frameCount++;
          if (frameCount % 3 === 0) {
            sendCurrentGameState();
          }
          if (!document.getElementById('onlinePingHUD')) createPingHUD();
        } else {
          if (document.getElementById('onlinePingHUD')) removePingHUD();
        }
        callback(timestamp);
      });
    };

    _hookInstalled = true;
  }

  function sendCurrentGameState() {
    try {
      var isP1 = (mySide === 'p1');
      var myMesh = isP1 ? window.p1Mesh : window.p2Mesh;
      if (!myMesh) return;

      var state = {
        position: { x: myMesh.position.x, y: myMesh.position.y, z: myMesh.position.z },
        rotation: myMesh.rotation.y,
        hp: isP1 ? window.hp1 : window.hp2,
        ki: isP1 ? window.ki1 : window.ki2
      };

      sendGameState(state);
    } catch(e) {}
  }

  installGameHook();

  // ========== HOOK NO BOTAO DE COMECAR LUTA ==========
  (function() {
    var checkSB = setInterval(function() {
      var sb = document.getElementById('sb');
      if (!sb) return;
      clearInterval(checkSB);

      sb.addEventListener('click', function() {
        if (window._isRealOnline && ws && ws.readyState === 1) {
          var charName = typeof sP1 !== 'undefined' ? sP1 : '';
          sendCharacterSelection(charName);
          ws.send(JSON.stringify({ type: 'ready' }));

          setTimeout(function() {
            var pn = getPlayerNameSafe();
            var n1 = document.getElementById('n1');
            var n2 = document.getElementById('n2');
            if (mySide === 'p1') {
              if (n1) n1.textContent = (typeof sP1 !== 'undefined' ? sP1 : '') + ' [' + pn + ']';
              if (n2) n2.textContent = (typeof sP2 !== 'undefined' ? sP2 : '') + ' [' + opponentName + ']';
            } else {
              if (n1) n1.textContent = (typeof sP1 !== 'undefined' ? sP1 : '') + ' [' + opponentName + ']';
              if (n2) n2.textContent = (typeof sP2 !== 'undefined' ? sP2 : '') + ' [' + pn + ']';
            }
          }, 200);

          window._currentOnlineMatch = true;
          isInOnlineMatch = true;
        }
      });
    }, 500);
  })();

  // ========== API PUBLICA ==========
  window.OnlineMultiplayer = {
    connect: connectWS,
    disconnect: disconnectWS,
    checkServer: checkServerAvailable,
    sendInput: sendInput,
    getRemoteInputs: getRemoteInputs,
    sendGameState: sendGameState,
    sendCharacterSelection: sendCharacterSelection,
    isConnected: function() { return wsConnected; },
    isInMatch: function() { return isInOnlineMatch; },
    getLatency: function() { return currentLatency; },
    getRoomCode: function() { return currentRoomCode; },
    getOpponentName: function() { return opponentName; },
    getSide: function() { return mySide; }
  };

  console.log('[ONLINE MULTIPLAYER] Modulo carregado - Multiplayer LAN real ativo');

})();
