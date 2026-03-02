// ==================== DADOS ====================
let escolas = JSON.parse(localStorage.getItem("escolas")) || [];
let turmas = JSON.parse(localStorage.getItem("turmas")) || [];
let componentes = JSON.parse(localStorage.getItem("componentes")) || [];
let professores = JSON.parse(localStorage.getItem("professores")) || [];
let alunos = JSON.parse(localStorage.getItem("alunos")) || [];
let funcionarios = JSON.parse(localStorage.getItem("funcionarios")) || [];
let notasAlunos = JSON.parse(localStorage.getItem("notasAlunos")) || {};

// ==================== AUTENTICAÇÃO ====================
function handleLogin() {
    const user = document.getElementById('username')?.value.trim();
    const pass = document.getElementById('password')?.value;
    if (!user || !pass) {
        showNotification('❌ Preencha usuário e senha', 'error');
        return;
    }

    // credenciais estáticas para demonstração
    if (user === 'admin' && pass === '1234') {
        localStorage.setItem('loggedIn', 'true');
        window.location.href = 'sistema.html';
    } else {
        showNotification('❌ Usuário ou senha inválidos', 'error');
    }
}

function verifyLogin() {
    if (!localStorage.getItem('loggedIn')) {
        window.location.href = 'login.html';
    } else {
        // when user is confirmed, initialize calendar year and show
        const input = document.getElementById('calendarYear');
        if (input) {
            input.value = new Date().getFullYear();
        }
        updateCalendar();
    }
}

function logout() {
    localStorage.removeItem('loggedIn');
    window.location.href = 'login.html';
}

function checkAlreadyLogged() {
    if (localStorage.getItem('loggedIn')) {
        window.location.href = 'sistema.html';
    }
}

// ==================== CALENDÁRIO ====================
function generateCalendar(year) {
    const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const days = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const today = new Date();
    let html = '';
    monthNames.forEach((m, idx) => {
        let d = new Date(year, idx, 1);
        html += '<div class="calendar-month"><table>';
        html += `<tr><th colspan="7">${m} ${year}</th></tr>`;
        html += '<tr>' + days.map(day => `<th>${day}</th>`).join('') + '</tr>';
        let week = '';
        for (let i = 0; i < d.getDay(); i++) week += '<td></td>';
        while (d.getFullYear() === year && d.getMonth() === idx) {
            let classes = '';
            if (d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate()) {
                classes = ' class="current-day"';
            }
            week += `<td${classes}>${d.getDate()}</td>`;
            if (d.getDay() === 6) {
                html += '<tr>' + week + '</tr>';
                week = '';
            }
            d.setDate(d.getDate() + 1);
        }
        if (week) html += '<tr>' + week + '</tr>';
        html += '</table></div>';
    });
    document.getElementById('calendar').innerHTML = '<div class="calendar-grid">' + html + '</div>';
}

function updateCalendar() {
    const input = document.getElementById('calendarYear');
    const year = parseInt(input?.value) || new Date().getFullYear();
    generateCalendar(year);
}

// ==================== NOTIFICAÇÕES ====================
function showNotification(message, type = 'success') {
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.textContent = message;
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// ==================== UTILITÁRIOS ====================
function limparCampo(id) {
    const el = document.getElementById(id);
    if(el) el.value = '';
}

function validarNome(nome, tipo = 'item') {
    if(!nome || nome.trim() === '') {
        showNotification(`❌ Informe o ${tipo}`, 'error');
        return false;
    }
    if(nome.trim().length < 2) {
        showNotification(`❌ ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} deve ter pelo menos 2 caracteres`, 'error');
        return false;
    }
    return true;
}

function confirmarDelecao(itemName, callback) {
    if(confirm(`❌ Tem certeza que deseja deletar "${itemName}"?`)) {
        callback();
    }
}

function getNum(id){
    let el = document.getElementById(id);
    if(!el) return 0;
    let v = el.value;
    if(v === undefined || v === null || v === "") return 0;
    v = v.toString().replace(',','.').trim();
    let n = parseFloat(v);
    if(isNaN(n)) return 0;
    // clamp between 0 and 10
    if(n < 0) return 0;
    if(n > 10) return 10;
    return n;
}

// Theme handling: toggle and persist
function setTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

function toggleTheme(){
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    setTheme(next);
    
    const btn = document.getElementById('themeToggle');
    if(btn) {
        btn.textContent = next === 'dark' ? '☀️ Tema' : '🌙 Tema';
    }
}

function initTheme(){
    const saved = localStorage.getItem('theme') || 'light';
    setTheme(saved);
    
    const btn = document.getElementById('themeToggle');
    if(btn) {
        btn.textContent = saved === 'dark' ? '☀️ Tema' : '🌙 Tema';
    }
}

function computeNotas(){
    let notas = [];
    for(let i=1;i<=8;i++){
        notas.push(getNum("n"+i));
    }

    let b1 = (notas[0]+notas[1])/2;
    let b2 = (notas[2]+notas[3])/2;
    let b3 = (notas[4]+notas[5])/2;
    let b4 = (notas[6]+notas[7])/2;

    let sem1 = (b1+b2)/2;
    let sem2 = (b3+b4)/2;

    let rec1 = getNum("rec1");
    let rec2 = getNum("rec2");

    if(rec1 > sem1) sem1 = rec1;
    if(rec2 > sem2) sem2 = rec2;

    let mediaFinal = (sem1+sem2)/2;

    let provaFinal = getNum("final");
    if(mediaFinal < 6){
        mediaFinal = (mediaFinal + provaFinal)/2;
    }

    let status = (mediaFinal >= 7) ? 'APROVADO' : (mediaFinal >= 5) ? 'RECUPERAÇÃO' : 'REPROVADO';
    let statusClass = (mediaFinal >= 7) ? 'aprovado' : (mediaFinal >= 5) ? 'recuperacao' : 'reprovado';

    return {b1,b2,b3,b4,sem1,sem2,mediaFinal,status,statusClass};
}

function salvarAno(){
    let ano = document.getElementById("anoLetivo").value;
    if(!ano) {
        showNotification("❌ Informe o ano letivo", 'error');
        return;
    }
    localStorage.setItem("anoLetivo", ano);
    document.getElementById("anoExibido").innerText = "📅 Ano Letivo: " + ano;
    showNotification("✅ Ano letivo salvo com sucesso!");
    limparCampo('anoLetivo');
}

function salvarEscola(){
    let nome = document.getElementById("nomeEscola").value.trim();
    if(!validarNome(nome, "nome da escola")) return;
    
    if(escolas.includes(nome)) {
        showNotification("❌ Esta escola já foi cadastrada", 'error');
        return;
    }
    
    escolas.push(nome);
    localStorage.setItem("escolas", JSON.stringify(escolas));
    listarComDelete("listaEscolas", escolas, 'escola');
    showNotification("✅ Escola cadastrada!");
    limparCampo('nomeEscola');
}

function deletarEscola(index){
    confirmarDelecao(escolas[index], () => {
        escolas.splice(index, 1);
        localStorage.setItem("escolas", JSON.stringify(escolas));
        listarComDelete("listaEscolas", escolas, 'escola');
        showNotification("✅ Escola removida!");
    });
}

function salvarTurma(){
    let nome = document.getElementById("nomeTurma").value.trim();
    if(!validarNome(nome, "turma")) return;
    
    if(turmas.includes(nome)) {
        showNotification("❌ Esta turma já foi cadastrada", 'error');
        return;
    }
    
    turmas.push(nome);
    localStorage.setItem("turmas", JSON.stringify(turmas));
    listarComDelete("listaTurmas", turmas, 'turma');
    showNotification("✅ Turma cadastrada!");
    limparCampo('nomeTurma');
}

function deletarTurma(index){
    confirmarDelecao(turmas[index], () => {
        turmas.splice(index, 1);
        localStorage.setItem("turmas", JSON.stringify(turmas));
        listarComDelete("listaTurmas", turmas, 'turma');
        showNotification("✅ Turma removida!");
    });
}

function salvarComp(){
    let nome = document.getElementById("nomeComp").value.trim();
    if(!validarNome(nome, "componente")) return;
    
    if(componentes.includes(nome)) {
        showNotification("❌ Este componente já foi cadastrado", 'error');
        return;
    }
    
    componentes.push(nome);
    localStorage.setItem("componentes", JSON.stringify(componentes));
    listarComDelete("listaComp", componentes, 'componente');
    showNotification("✅ Componente cadastrado!");
    limparCampo('nomeComp');
}

function deletarComponente(index){
    confirmarDelecao(componentes[index], () => {
        componentes.splice(index, 1);
        localStorage.setItem("componentes", JSON.stringify(componentes));
        listarComDelete("listaComp", componentes, 'componente');
        showNotification("✅ Componente removido!");
    });
}

function salvarProf(){
    let nome = document.getElementById("nomeProf").value.trim();
    if(!validarNome(nome, "professor")) return;
    
    if(professores.includes(nome)) {
        showNotification("❌ Este professor já foi cadastrado", 'error');
        return;
    }
    
    professores.push(nome);
    localStorage.setItem("professores", JSON.stringify(professores));
    listarComDelete("listaProf", professores, 'prof');
    showNotification("✅ Professor cadastrado!");
    limparCampo('nomeProf');
}

function deletarProf(index){
    confirmarDelecao(professores[index], () => {
        professores.splice(index, 1);
        localStorage.setItem("professores", JSON.stringify(professores));
        listarComDelete("listaProf", professores, 'prof');
        showNotification("✅ Professor removido!");
    });
}

function salvarAluno(){
    let nome = document.getElementById("nomeAluno").value.trim();
    if(!validarNome(nome, "aluno")) return;
    
    if(alunos.includes(nome)) {
        showNotification("❌ Este aluno já foi cadastrado", 'error');
        return;
    }
    
    alunos.push(nome);
    localStorage.setItem("alunos", JSON.stringify(alunos));
    listarComDelete("listaAlunos", alunos, 'aluno');
    atualizarSelect();
    atualizarDashboard();
    showNotification("✅ Aluno cadastrado!");
    limparCampo('nomeAluno');
}

function deletarAluno(index){
    confirmarDelecao(alunos[index], () => {
        let nomeAlu = alunos[index];
        alunos.splice(index, 1);
        localStorage.setItem("alunos", JSON.stringify(alunos));
        listarComDelete("listaAlunos", alunos, 'aluno');
        atualizarSelect();
        atualizarDashboard();
        if(notasAlunos[nomeAlu]) {
            delete notasAlunos[nomeAlu];
            localStorage.setItem("notasAlunos", JSON.stringify(notasAlunos));
        }
        showNotification("✅ Aluno removido!");
    });
}

function salvarFuncionario(){
    let nome = document.getElementById("nomeFuncionario").value.trim();
    let cargo = document.getElementById("cargoFuncionario").value.trim();
    
    if(!validarNome(nome, "nome do funcionário")) return;
    if(!cargo) {
        showNotification("❌ Informe o cargo", 'error');
        return;
    }
    
    if(funcionarios.find(f => f.nome === nome)) {
        showNotification("❌ Este funcionário já foi cadastrado", 'error');
        return;
    }
    
    funcionarios.push({nome: nome, cargo: cargo});
    localStorage.setItem("funcionarios", JSON.stringify(funcionarios));
    listarFuncionariosComDelete();
    showNotification("✅ Funcionário cadastrado!");
    limparCampo('nomeFuncionario');
    limparCampo('cargoFuncionario');
}

function deletarFuncionario(index){
    confirmarDelecao(funcionarios[index].nome, () => {
        funcionarios.splice(index, 1);
        localStorage.setItem("funcionarios", JSON.stringify(funcionarios));
        listarFuncionariosComDelete();
        showNotification("✅ Funcionário removido!");
    });
}

function listarFuncionariosComDelete(){
    let ul = document.getElementById("listaFuncionarios");
    ul.innerHTML = '';
    funcionarios.forEach((f, index) => {
        ul.innerHTML += `<li>${f.nome} - ${f.cargo} <button class="btn-delete" onclick="deletarFuncionario(${index})">🗑️</button></li>`;
    });
}

function listar(id,array){
    let ul = document.getElementById(id);
    ul.innerHTML="";
    array.forEach(e=>{
        ul.innerHTML += "<li>"+e+"</li>";
    });
}

function listarComDelete(id, array, tipo) {
    let ul = document.getElementById(id);
    ul.innerHTML="";
    array.forEach((e, index) => {
        ul.innerHTML += `<li>${e} <button class="btn-delete" onclick="deletar${tipo.charAt(0).toUpperCase() + tipo.slice(1)}(${index})">🗑️</button></li>`;
    });
}

function atualizarSelect(){
    let select = document.getElementById("alunoSelect");
    select.innerHTML = "<option value=''>Selecione um aluno...</option>";
    alunos.forEach(a => {
        select.innerHTML += `<option>${a}</option>`;
    });
    
    let turmaSelect = document.getElementById("turmaSelect");
    turmaSelect.innerHTML = "<option value=''>Selecione uma turma...</option>";
    turmas.forEach(t => {
        turmaSelect.innerHTML += `<option>${t}</option>`;
    });
    
    let componenteSelect = document.getElementById("componenteSelect");
    componenteSelect.innerHTML = "<option value=''>Selecione um componente...</option>";
    componentes.forEach(c => {
        componenteSelect.innerHTML += `<option>${c}</option>`;
    });
    
    let professorSelect = document.getElementById("professorSelect");
    professorSelect.innerHTML = "<option value=''>Selecione um professor...</option>";
    professores.forEach(p => {
        professorSelect.innerHTML += `<option>${p}</option>`;
    });
}

function pesquisar(tipo){
    if(tipo === 'funcionario'){
        let q = (document.getElementById('searchFuncionario').value||'').toLowerCase();
        let ul = document.getElementById('resultadosFunc');
        ul.innerHTML='';
        funcionarios.filter(f=>f.nome.toLowerCase().includes(q) || (f.cargo||'').toLowerCase().includes(q)).forEach(f=>{
            ul.innerHTML += `<li>👤 ${f.nome} <strong>(${f.cargo})</strong></li>`;
        });
    } else if(tipo === 'professor'){
        let q = (document.getElementById('searchProf').value||'').toLowerCase();
        let ul = document.getElementById('resultadosProf');
        ul.innerHTML='';
        professores.filter(p=>p.toLowerCase().includes(q)).forEach(p=> ul.innerHTML += `<li>👨‍🏫 ${p}</li>`);
    } else if(tipo === 'aluno'){
        let q = (document.getElementById('searchAluno').value||'').toLowerCase();
        let ul = document.getElementById('resultadosAluno');
        ul.innerHTML='';
        alunos.filter(a=>a.toLowerCase().includes(q)).forEach(a=> ul.innerHTML += `<li>👨‍🎓 ${a}</li>`);
    }
}

function calcular(){
    const alunoSelect = document.getElementById('alunoSelect').value;
    const turmaSelect = document.getElementById('turmaSelect').value;
    const componenteSelect = document.getElementById('componenteSelect').value;
    const professorSelect = document.getElementById('professorSelect').value;
    
    // highlight missing selects
    ['alunoSelect','turmaSelect','componenteSelect','professorSelect'].forEach(id=>{
        const el=document.getElementById(id);
        if(el) el.classList.remove('invalid');
    });
    if(!alunoSelect) {
        document.getElementById('alunoSelect').classList.add('invalid');
        showNotification("❌ Selecione um aluno", 'error');
        return;
    }
    if(!turmaSelect) {
        document.getElementById('turmaSelect').classList.add('invalid');
        showNotification("❌ Selecione uma turma", 'error');
        return;
    }
    if(!componenteSelect) {
        document.getElementById('componenteSelect').classList.add('invalid');
        showNotification("❌ Selecione um componente", 'error');
        return;
    }
    if(!professorSelect) {
        document.getElementById('professorSelect').classList.add('invalid');
        showNotification("❌ Selecione um professor", 'error');
        return;
    }
    
    const r = computeNotas();
    let mediaClass = (r.mediaFinal >= 7) ? 'aprovado' : (r.mediaFinal >= 5) ? 'recuperacao' : 'reprovado';
    
    // toggle recovery section based on status
    const recSection = document.getElementById('recoverySection');
    if(recSection){
        if(r.status === 'RECUPERAÇÃO'){
            recSection.classList.remove('hidden');
            showNotification('⚠️ Média de recuperação. Preencha notas de recuperação.');
        } else {
            recSection.classList.add('hidden');
            // clear recovery inputs when not needed
            ['rec1','rec2','final'].forEach(id=> document.getElementById(id).value='');
        }
    }
    
    let notas = [];
    for(let i=1;i<=8;i++){
        notas.push(getNum("n"+i));
    }
    
    let rec1 = getNum("rec1");
    let rec2 = getNum("rec2");
    let provaFinal = getNum("final");

    document.getElementById("resultadoNotas").innerHTML = `
        <div class="result-container">
        <h4 class="result-header">📊 Detalhamento de Notas - ${alunoSelect}</h4>
        
        <div class="result-info">
            <p><strong>Turma:</strong> ${turmaSelect}</p>
            <p><strong>Componente:</strong> ${componenteSelect}</p>
            <p><strong>Professor:</strong> ${professorSelect}</p>
        </div>
        
        <div class="notes-grid">
            <div class="notes-panel blue">
                <strong>Notas Individuais</strong>
                <p>
                    N1: <span style="color:#2563eb;font-weight:bold;">${notas[0].toFixed(2)}</span> | 
                    N2: <span style="color:#2563eb;font-weight:bold;">${notas[1].toFixed(2)}</span>
                </p>
                <p>
                    N3: <span style="color:#2563eb;font-weight:bold;">${notas[2].toFixed(2)}</span> | 
                    N4: <span style="color:#2563eb;font-weight:bold;">${notas[3].toFixed(2)}</span>
                </p>
                <p>
                    N5: <span style="color:#2563eb;font-weight:bold;">${notas[4].toFixed(2)}</span> | 
                    N6: <span style="color:#2563eb;font-weight:bold;">${notas[5].toFixed(2)}</span>
                </p>
                <p>
                    N7: <span style="color:#2563eb;font-weight:bold;">${notas[6].toFixed(2)}</span> | 
                    N8: <span style="color:#2563eb;font-weight:bold;">${notas[7].toFixed(2)}</span>
                </p>
            </div>
            <div class="notes-panel green">
                <strong>Recuperações</strong>
                <p>
                    Rec. 1º Sem: <span style="color:#16a34a;font-weight:bold;">${rec1.toFixed(2)}</span>
                </p>
                <p>
                    Rec. 2º Sem: <span style="color:#16a34a;font-weight:bold;">${rec2.toFixed(2)}</span>
                </p>
                <p>
                    Prova Final: <span style="color:#ef4444;font-weight:bold;">${provaFinal.toFixed(2)}</span>
                </p>
            </div>
        </div>
        
        <table style="width:100%;margin-bottom:16px;border-collapse:collapse;">
        <tr style="background:#eef2ff;">
            <th style="padding:10px;border:1px solid #bfdbfe;text-align:center;font-weight:700;color:#1e3a8a;">1º Bimestre</th>
            <th style="padding:10px;border:1px solid #bfdbfe;text-align:center;font-weight:700;color:#1e3a8a;">2º Bimestre</th>
            <th style="padding:10px;border:1px solid #bfdbfe;text-align:center;font-weight:700;color:#1e3a8a;">3º Bimestre</th>
            <th style="padding:10px;border:1px solid #bfdbfe;text-align:center;font-weight:700;color:#1e3a8a;">4º Bimestre</th>
        </tr>
        <tr>
            <td style="padding:10px;border:1px solid #e0e7ff;text-align:center;">${r.b1.toFixed(1)}</td>
            <td style="padding:10px;border:1px solid #e0e7ff;text-align:center;">${r.b2.toFixed(1)}</td>
            <td style="padding:10px;border:1px solid #e0e7ff;text-align:center;">${r.b3.toFixed(1)}</td>
            <td style="padding:10px;border:1px solid #e0e7ff;text-align:center;">${r.b4.toFixed(1)}</td>
        </tr>
        </table>
        
        <table style="width:100%;margin-bottom:16px;border-collapse:collapse;">
        <tr style="background:#f1fce7;">
            <th style="padding:12px;border:2px solid #bbf7d0;text-align:center;font-weight:700;color:#166534;">1º Semestre</th>
            <th style="padding:12px;border:2px solid #bbf7d0;text-align:center;font-weight:700;color:#166534;">2º Semestre</th>
            <th style="padding:12px;border:2px solid #4f46e5;text-align:center;font-weight:700;color:#3730a3;">Média Final</th>
        </tr>
        <tr>
            <td style="padding:12px;border:2px solid #e6ffed;text-align:center;font-weight:bold;font-size:16px;">${r.sem1.toFixed(1)}</td>
            <td style="padding:12px;border:2px solid #e6ffed;text-align:center;font-weight:bold;font-size:16px;">${r.sem2.toFixed(1)}</td>
            <td style="padding:12px;border:2px solid #e0e7ff;text-align:center;font-weight:bold;font-size:18px;" class="${mediaClass}">${r.mediaFinal.toFixed(1)}</td>
        </tr>
        </table>
        
        <div style="text-align:center;padding:16px;background:white;border-radius:8px;border:2px solid #${r.statusClass === 'aprovado' ? '22c55e' : r.statusClass === 'recuperacao' ? 'f59e0b' : 'ef4444'};">
            <p style="margin-top:0;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Situação Final</p>
            <span class="${r.statusClass}" style="font-size:20px;padding:12px 24px;">${r.status}</span>
        </div>
        <button onclick="salvarNotasAluno()" style="width:100%;margin-top:12px;padding:12px;background:#2563eb;color:white;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">💾 Salvar Notas do Aluno</button>
        </div>
    `;
    const el = document.getElementById('resultadoNotas');
    if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
    showNotification('✅ Cálculo realizado! Clique em salvar para guardar as notas.');
}

function loadNotasAluno(){
    const aluno = document.getElementById('alunoSelect').value;
    if(!aluno) return;
    if(notasAlunos[aluno]){
        const d = notasAlunos[aluno];
        showNotification(`📥 Notas carregadas para ${aluno}`);
        document.getElementById('turmaSelect').value = d.turma || '';
        document.getElementById('componenteSelect').value = d.componente || '';
        document.getElementById('professorSelect').value = d.professor || '';
        for(let i=1;i<=8;i++){
            document.getElementById('n'+i).value = d.notas[i-1];
        }
        document.getElementById('rec1').value = d.rec1;
        document.getElementById('rec2').value = d.rec2;
        document.getElementById('final').value = d.prova_final;
        previewNotas();
        showDeleteButton(aluno);
        // display recovery if status indicates
        const r = computeNotas();
        const recSection = document.getElementById('recoverySection');
        if(recSection){
            if(r.status === 'RECUPERAÇÃO') recSection.classList.remove('hidden');
            else recSection.classList.add('hidden');
        }
    } else {
        limparNotas();
        removeDeleteButton();
    }
}

function showDeleteButton(aluno){
    const container = document.getElementById('actionsNotas');
    if(container){
        container.innerHTML = `<button class="btn-secondary" onclick="excluirNotas('${aluno}')">🗑️ Excluir Notas</button>`;
    }
}

function removeDeleteButton(){
    const container = document.getElementById('actionsNotas');
    if(container) container.innerHTML = '';
}

function excluirNotas(aluno){
    if(confirm(`Deseja remover as notas de ${aluno}?`)){
        delete notasAlunos[aluno];
        localStorage.setItem('notasAlunos', JSON.stringify(notasAlunos));
        showNotification(`✅ Notas de ${aluno} excluídas`);
        limparNotas();
        atualizarDashboard();
    }
}

function limparNotas(){
    ['turmaSelect','componenteSelect','professorSelect'].forEach(id=>{
        const el = document.getElementById(id);
        if(el) el.value = '';
    });
    for(let i=1;i<=8;i++){
        let el = document.getElementById('n'+i);
        if(el) el.value='';
    }
    ['rec1','rec2','final'].forEach(id=>{
        let el = document.getElementById(id);
        if(el) el.value='';
    });
    document.getElementById('resultadoNotas').innerHTML = '';
    document.getElementById('previewMedia').innerText = '';
    const recSection = document.getElementById('recoverySection');
    if(recSection) recSection.classList.add('hidden');
}

function previewNotas(){
    // only show if at least one number field has a value
    const inputs = Array.from(document.querySelectorAll('#notasCard input[type=number]'));
    const hasValue = inputs.some(i => i.value !== '' && !isNaN(parseFloat(i.value)));
    const target = document.getElementById('previewMedia');
    if(!hasValue) {
        if(target) target.innerHTML = '';
        return;
    }
    const r = computeNotas();
    if(target) target.innerHTML = `
        <div class="preview-box">
            Média atual: <strong>${r.mediaFinal.toFixed(1)}</strong> - <span class="${r.statusClass}">${r.status}</span>
        </div>
    `;
}

function salvarNotasAluno(){
    const alunoSelect = document.getElementById('alunoSelect').value;
    const turmaSelect = document.getElementById('turmaSelect').value;
    const componenteSelect = document.getElementById('componenteSelect').value;
    const professorSelect = document.getElementById('professorSelect').value;
    
    if(!alunoSelect) {
        showNotification("❌ Selecione um aluno", 'error');
        return;
    }
    
    let notasArray = [];
    for(let i=1;i<=8;i++){
        notasArray.push(getNum("n"+i));
    }
    
    notasAlunos[alunoSelect] = {
        notas: notasArray,
        rec1: getNum("rec1"),
        rec2: getNum("rec2"),
        prova_final: getNum("final"),
        turma: turmaSelect,
        componente: componenteSelect,
        professor: professorSelect,
        data: new Date().toLocaleDateString('pt-BR')
    };
    
    localStorage.setItem("notasAlunos", JSON.stringify(notasAlunos));
    showNotification(`✅ Notas de ${alunoSelect} salvas!`);
    atualizarDashboard();
}

function atualizarDashboard(){
    let totalAlunos = alunos.length;
    let alunosComNotas = Object.keys(notasAlunos).length;
    
    let aprovados = 0, recuperacao = 0, reprovados = 0;
    
    Object.values(notasAlunos).forEach(data => {
        let notas = data.notas;
        let b1 = (notas[0]+notas[1])/2;
        let b2 = (notas[2]+notas[3])/2;
        let b3 = (notas[4]+notas[5])/2;
        let b4 = (notas[6]+notas[7])/2;
        
        let sem1 = (b1+b2)/2;
        let sem2 = (b3+b4)/2;
        
        if(data.rec1 > sem1) sem1 = data.rec1;
        if(data.rec2 > sem2) sem2 = data.rec2;
        
        let media = (sem1+sem2)/2;
        if(media < 6) media = (media + data.prova_final)/2;
        
        if(media >= 7) aprovados++;
        else if(media >= 5) recuperacao++;
        else reprovados++;
    });
    
    const dashboard = document.getElementById('dashboard');
    if(dashboard) {
        dashboard.innerHTML = `
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;">
                <div style="background:#eef2ff;padding:16px;border-radius:8px;text-align:center;border-left:4px solid #2563eb;">
                    <div style="font-size:24px;font-weight:bold;color:#2563eb;">${totalAlunos}</div>
                    <div style="color:#666;font-size:12px;">Total Alunos</div>
                </div>
                <div style="background:#f0fdf4;padding:16px;border-radius:8px;text-align:center;border-left:4px solid #16a34a;">
                    <div style="font-size:24px;font-weight:bold;color:#16a34a;">${aprovados}</div>
                    <div style="color:#666;font-size:12px;">Aprovados</div>
                </div>
                <div style="background:#fffbeb;padding:16px;border-radius:8px;text-align:center;border-left:4px solid #f59e0b;">
                    <div style="font-size:24px;font-weight:bold;color:#f59e0b;">${recuperacao}</div>
                    <div style="color:#666;font-size:12px;">Recuperação</div>
                </div>
                <div style="background:#fef2f2;padding:16px;border-radius:8px;text-align:center;border-left:4px solid #ef4444;">
                    <div style="font-size:24px;font-weight:bold;color:#ef4444;">${reprovados}</div>
                    <div style="color:#666;font-size:12px;">Reprovados</div>
                </div>
            </div>
        `;
    }
}

listar("listaEscolas",escolas);
listar("listaTurmas",turmas);
listar("listaComp",componentes);
listar("listaProf",professores);
listar("listaAlunos",alunos);
atualizarSelect();
listarFuncionariosComDelete();
initTheme();

function attachNotaListeners(){
    const inputs = document.querySelectorAll('#notasCard input');
    inputs.forEach(i => {
        i.addEventListener('input', () => {
            validateGradeInput(i);
            previewNotas();
        });
    });
}

function validateGradeInput(el){
    if(el.type === 'number'){
        let v = parseFloat(el.value);
        if(isNaN(v) || v < 0 || v > 10){
            el.classList.add('invalid');
        } else {
            el.classList.remove('invalid');
        }
    }
}


function gerarPDF(){
    const alunoSelect = document.getElementById('alunoSelect').value;
    const turmaSelect = document.getElementById('turmaSelect').value;
    const componenteSelect = document.getElementById('componenteSelect').value;
    const professorSelect = document.getElementById('professorSelect').value;
    
    if(!alunoSelect) {
        showNotification("❌ Selecione um aluno", 'error');
        return;
    }
    
    if(!notasAlunos[alunoSelect]) {
        showNotification("❌ Salve as notas primeiro!", 'error');
        return;
    }
    
    const r = computeNotas();
    const ano = localStorage.getItem('anoLetivo') || 'N/A';
    const statusColor = r.statusClass === 'aprovado' ? '#16a34a' : r.statusClass === 'recuperacao' ? '#f59e0b' : '#ef4444';
    
    let notas = [];
    for(let i=1;i<=8;i++){
        notas.push(getNum("n"+i));
    }
    
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Ficha de Notas - ${alunoSelect}</title><style>
body { font-family: Arial, sans-serif; color: #333; margin: 20px; }
.header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px; }
.header h1 { margin: 0; color: #1e3a8a; font-size: 24px; }
.header p { margin: 5px 0; color: #666; }
.info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
.info-box { background: #f0f4f8; padding: 12px; border-left: 4px solid #2563eb; }
.info-label { font-weight: bold; color: #1e3a8a; font-size: 12px; text-transform: uppercase; }
.info-value { margin-top: 5px; font-size: 14px; }
table { width: 100%; border-collapse: collapse; margin: 15px 0; }
th, td { border: 1px solid #bfdbfe; padding: 10px; text-align: center; }
th { background: #eef2ff; font-weight: bold; color: #1e3a8a; }
.status-box { text-align: center; margin: 20px 0; padding: 20px; background: ${statusColor}; color: white; border-radius: 8px; font-size: 20px; font-weight: bold; }
.footer { text-align: center; margin-top: 20px; color: #999; font-size: 11px; }
</style></head><body>
<div class="header"><h1>📊 FICHA DE NOTAS</h1><p>Ano Letivo: ${ano}</p></div>
<div class="info">
    <div class="info-box"><div class="info-label">Aluno(a)</div><div class="info-value">${alunoSelect}</div></div>
    <div class="info-box"><div class="info-label">Turma</div><div class="info-value">${turmaSelect}</div></div>
    <div class="info-box"><div class="info-label">Componente</div><div class="info-value">${componenteSelect}</div></div>
    <div class="info-box"><div class="info-label">Professor</div><div class="info-value">${professorSelect}</div></div>
</div>
<h3 style="color: #1e3a8a; margin-top: 20px;">📌 NOTAS INDIVIDUAIS</h3>
<table><tr><th>N1</th><th>N2</th><th>N3</th><th>N4</th><th>N5</th><th>N6</th><th>N7</th><th>N8</th></tr>
<tr><td>${notas[0].toFixed(2)}</td><td>${notas[1].toFixed(2)}</td><td>${notas[2].toFixed(2)}</td><td>${notas[3].toFixed(2)}</td>
<td>${notas[4].toFixed(2)}</td><td>${notas[5].toFixed(2)}</td><td>${notas[6].toFixed(2)}</td><td>${notas[7].toFixed(2)}</td></tr></table>
<h3 style="color: #1e3a8a;">📊 BIMESTRES</h3>
<table><tr><th>1º Bimestre</th><th>2º Bimestre</th><th>3º Bimestre</th><th>4º Bimestre</th></tr>
<tr><td>${r.b1.toFixed(2)}</td><td>${r.b2.toFixed(2)}</td><td>${r.b3.toFixed(2)}</td><td>${r.b4.toFixed(2)}</td></tr></table>
<h3 style="color: #1e3a8a;">🎯 RESULTADO DA AVALIAÇÃO</h3>
<table><tr><th>1º Semestre</th><th>2º Semestre</th><th>Média Final</th></tr>
<tr><td>${r.sem1.toFixed(2)}</td><td>${r.sem2.toFixed(2)}</td><td><strong>${r.mediaFinal.toFixed(2)}</strong></td></tr></table>
<div class="status-box">${r.status}</div>
<div class="footer"><p>Documento gerado automaticamente pelo Sistema Escolar</p></div>
<script>window.onload=function(){window.print();};</script></body></html>`;

    const w = window.open('','_blank');
    w.document.write(html);
    w.document.close();
    showNotification("✅ PDF aberto para impressão!");
}

// Adicionar estilos de notificação
const style = document.createElement('style');
style.textContent = `
.notification {
    position: fixed;
    bottom: -100px;
    left: 20px;
    background: #16a34a;
    color: white;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 8px 20px rgba(0,0,0,0.15);
    z-index: 1000;
    transition: bottom 0.3s ease;
    max-width: 300px;
    word-wrap: break-word;
}

.notification.show {
    bottom: 20px;
}

.notification.error {
    background: #ef4444;
}

.notification.warning {
    background: #f59e0b;
}

.btn-delete {
    margin-left: 8px;
    padding: 4px 8px;
    background: #ef4444;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
}

.btn-delete:hover {
    background: #dc2626;
}

.recuperacao {
    background: #f59e0b;
    color: #ffffff;
    padding: 10px 16px;
    border-radius: 8px;
    font-weight: 700;
    display: inline-block;
    box-shadow: 0 6px 20px rgba(245, 158, 11, 0.28);
    animation: pulseYellow 2.4s infinite;
}

@keyframes pulseYellow {
    0%{ transform: translateY(0); box-shadow: 0 6px 20px rgba(245, 158, 11, 0.28); }
    50%{ transform: translateY(-2px); box-shadow: 0 14px 30px rgba(245, 158, 11, 0.35); }
    100%{ transform: translateY(0); box-shadow: 0 6px 20px rgba(245, 158, 11, 0.28); }
}
`;
document.head.appendChild(style);

const anoSalvo = localStorage.getItem("anoLetivo");
if(anoSalvo) {
    document.getElementById("anoExibido").innerText = "📅 Ano Letivo: " + anoSalvo;
}

atualizarDashboard();

// ==================== GRÁFICOS E VISUALIZAÇÕES ====================
let chartPerformance = null;
let chartDistribution = null;

function atualizarGraficos() {
    const ctx1 = document.getElementById('chartPerformance');
    const ctx2 = document.getElementById('chartDistribution');
    
    if(!ctx1 || !ctx2) return;
    
    // Coletar dados dos alunos
    let aprovados = 0, recuperacao = 0, reprovados = 0;
    let medias = [];
    
    Object.values(notasAlunos).forEach(data => {
        let notas = data.notas;
        let b1 = (notas[0]+notas[1])/2;
        let b2 = (notas[2]+notas[3])/2;
        let b3 = (notas[4]+notas[5])/2;
        let b4 = (notas[6]+notas[7])/2;
        
        let sem1 = (b1+b2)/2;
        let sem2 = (b3+b4)/2;
        
        if(data.rec1 > sem1) sem1 = data.rec1;
        if(data.rec2 > sem2) sem2 = data.rec2;
        
        let media = (sem1+sem2)/2;
        if(media < 6) media = (media + data.prova_final)/2;
        
        medias.push(media);
        
        if(media >= 7) aprovados++;
        else if(media >= 5) recuperacao++;
        else reprovados++;
    });
    
    // Destruir gráficos anteriores
    if(chartPerformance) chartPerformance.destroy();
    if(chartDistribution) chartDistribution.destroy();
    
    // Gráfico 1: Distribuição de Status
    chartPerformance = new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: ['Aprovados ✅', 'Recuperação ⚠️', 'Reprovados ❌'],
            datasets: [{
                data: [aprovados, recuperacao, reprovados],
                backgroundColor: ['#16a34a', '#f59e0b', '#ef4444'],
                borderColor: ['#15803d', '#d97706', '#dc2626'],
                borderWidth: 2,
                hoverOffset: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { padding: 16, font: { size: 13, weight: 'bold' } } },
                tooltip: { padding: 12, titleFont: { size: 14 }, bodyFont: { size: 13 } }
            }
        }
    });
    
    // Gráfico 2: Histograma de Médias
    let faixas = [0, 0, 0, 0]; // <5, 5-6, 6-7, 7+
    medias.forEach(m => {
        if(m < 5) faixas[0]++;
        else if(m < 6) faixas[1]++;
        else if(m < 7) faixas[2]++;
        else faixas[3]++;
    });
    
    chartDistribution = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['< 5', '5-6', '6-7', '≥ 7'],
            datasets: [{
                label: 'Alunos',
                data: faixas,
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#16a34a'],
                borderColor: ['#dc2626', '#d97706', '#2563eb', '#15803d'],
                borderWidth: 2,
                borderRadius: 6,
                hoverBackgroundColor: ['#dc2626', '#d97706', '#2563eb', '#15803d']
            }]
        },
        options: {
            indexAxis: 'x',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
    
    showNotification("📈 Gráficos atualizados com sucesso!", 'success');
}

function filtrarPorStatus() {
    const status = document.getElementById('filterStatus').value;
    const resultados = document.getElementById('resultadosStatus');
    resultados.innerHTML = '';
    
    if(!status) return;
    
    let alunosFiltrados = [];
    
    Object.entries(notasAlunos).forEach(([aluno, data]) => {
        let notas = data.notas;
        let b1 = (notas[0]+notas[1])/2;
        let b2 = (notas[2]+notas[3])/2;
        let b3 = (notas[4]+notas[5])/2;
        let b4 = (notas[6]+notas[7])/2;
        
        let sem1 = (b1+b2)/2;
        let sem2 = (b3+b4)/2;
        
        if(data.rec1 > sem1) sem1 = data.rec1;
        if(data.rec2 > sem2) sem2 = data.rec2;
        
        let media = (sem1+sem2)/2;
        if(media < 6) media = (media + data.prova_final)/2;
        
        let alunoStatus = (media >= 7) ? 'aprovado' : (media >= 5) ? 'recuperacao' : 'reprovado';
        
        if(alunoStatus === status) {
            let emoji = status === 'aprovado' ? '✅' : status === 'recuperacao' ? '⚠️' : '❌';
            alunosFiltrados.push({
                aluno,
                media: media.toFixed(2),
                emoji,
                turma: data.turma,
                componente: data.componente
            });
        }
    });
    
    if(alunosFiltrados.length === 0) {
        resultados.innerHTML = '<li style="color:#999;">Nenhum aluno encontrado com este status</li>';
        return;
    }
    
    alunosFiltrados.forEach(item => {
        resultados.innerHTML += `<li>${item.emoji} <strong>${item.aluno}</strong> (${item.turma} - ${item.componente}) <span style="color: #2563eb; font-weight: bold;">${item.media}</span></li>`;
    });
}

// ==================== INICIALIZAÇÃO ====================
setTimeout(() => {
    atualizarGraficos();
}, 500);
