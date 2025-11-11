// Função principal para a busca centralizada
function realizarBusca() {
    const termo = document.getElementById('buscaRapida').value.toLowerCase();
    if (termo.length < 3) {
        alert("Por favor, digite pelo menos 3 caracteres para pesquisar.");
        return;
    }
    window.location.href = `resultados.html?termo=${encodeURIComponent(termo)}`;
}

// Função que será executada na página resultados.html
function exibirResultados() {
    const params = new URLSearchParams(window.location.search);
    const termoBusca = params.get('termo');
    const tipoBusca = params.get('tipo'); 
    
    const resultadosDiv = document.getElementById('resultados-container');
    resultadosDiv.innerHTML = ''; 

    // ------------------------------------------------
    // 1. BUSCA POR TIPO (Quando clica em um cartão) - Lógica de Lista Completa
    // ------------------------------------------------
    if (tipoBusca) {
        let titulo = ''; 
        if (tipoBusca === 'especialistas') { titulo = 'Busca de Especialistas/Clínicas'; }
        else if (tipoBusca === 'ramais') { titulo = 'Ramais e Contatos Internos'; }
        else if (tipoBusca === 'protocolos') { titulo = 'Protocolos de Atendimento'; }
        else if (tipoBusca === 'cobranca') { titulo = 'Regras de Cobrança'; }
        else if (tipoBusca === 'termos') { titulo = 'Termos e Nomenclaturas'; }
        else if (tipoBusca === 'faq') { titulo = 'Dúvidas Gerais (FAQ)'; }


        resultadosDiv.innerHTML += `<h2 class="mt-4">📋 Lista Completa: ${titulo}</h2><hr>`;
        
        if (tipoBusca === 'ramais') {
            exibirTabelaRamais(resultadosDiv, DATA.ramais);
        } 
        else if (tipoBusca === 'especialistas') {
            exibirTabelaEspecialistas(resultadosDiv, DATA.especialistas);
        }
        else if (tipoBusca === 'protocolos' || tipoBusca === 'termos' || tipoBusca === 'cobranca' || tipoBusca === 'faq') {
            exibirListaProtocolos(resultadosDiv, tipoBusca);
        }
        
    // ------------------------------------------------
    // 2. BUSCA POR TERMO (Quando usa a barra de pesquisa) - Lógica de Busca Rápida
    // ------------------------------------------------
    } else if (termoBusca) {
        resultadosDiv.innerHTML += `<h2 class="mt-4">🔎 Resultados da Busca Rápida por: "${termoBusca}"</h2><hr>`;
        realizarBuscaRapida(resultadosDiv, termoBusca);
    }
}

// --- Funções de Exibição Detalhada (em formato de tabela/card) ---

// NOVO: Exibe todas as colunas de especialistas com 4 quadrados
function exibirTabelaEspecialistas(container, especialistas) {
    let tabelaHTML = `
        <table class="table table-striped table-hover table-especialistas">
            <thead>
                <tr>
                    <th>Nome e Especialidade</th>
                    <th>CRMV e Contato</th>
                    <th>Forma de Pagamento</th>
                    <th>Agendamento / Notas</th>
                </tr>
            </thead>
            <tbody>
    `;
    especialistas.sort((a, b) => a.nome.localeCompare(b.nome)).forEach(e => {
        const crmvInfo = e.crmv ? 'CRMV: ' + e.crmv : 'CRMV Não Informado';
        const agendamentoInfo = e.notas.includes("Verificar disponibilidade") ? "Verificar disponibilidade" : e.notas;

        tabelaHTML += `
            <tr>
                <td><strong>${e.nome}</strong><br><small>${e.especialidade}</small></td>
                <td>${crmvInfo}</td>
                <td><strong>${e.pagamento}</strong></td>
                <td>${agendamentoInfo}</td>
            </tr>
        `;
    });
    tabelaHTML += `</tbody></table>`;
    container.innerHTML += tabelaHTML;
}

// Mantendo as outras funções de exibição...
function exibirTabelaRamais(container, ramais) {
    let tabelaHTML = `
        <table class="table table-striped table-hover">
            <thead>
                <tr>
                    <th>Ramal</th>
                    <th>Setor / Função</th>
                    <th>Categoria</th>
                    <th>Notas</th>
                </tr>
            </thead>
            <tbody>
    `;
    ramais.sort((a, b) => a.numero.localeCompare(b.numero)).forEach(r => {
        tabelaHTML += `
            <tr>
                <td><strong>${r.numero}</strong></td>
                <td>${r.setor}</td>
                <td>${r.categoria}</td>
                <td>${r.notas}</td>
            </tr>
        `;
    });
    tabelaHTML += `</tbody></table>`;
    container.innerHTML += tabelaHTML;
}

function exibirListaProtocolos(container, categoria) {
    let protocolosFiltrados = DATA.protocolos.filter(p => {
        // Lógica de filtragem para agrupar categorias
        if (categoria === 'protocolos' && p.categoria.includes('Protocolos')) return true;
        if (categoria === 'cobranca' && p.categoria.includes('Cobrança')) return true;
        if (categoria === 'termos' && p.categoria.includes('Contratos')) return true;
        if (categoria === 'faq' && p.categoria.includes('FAQ')) return true;
        return false;
    });

    if (protocolosFiltrados.length === 0) {
        container.innerHTML += `<div class="alert-info">Nenhum item encontrado na categoria.</div>`;
        return;
    }

    protocolosFiltrados.forEach(p => {
        container.innerHTML += `
            <div class="resultado-card">
                <h4>${p.titulo}</h4>
                <p><strong>Categoria:</strong> ${p.categoria}</p>
                <p>${p.conteudo}</p>
            </div>
        `;
    });
}

function realizarBuscaRapida(container, termoBusca) {
    const termo = termoBusca;

    // Busca em ESPECIALISTAS
    const especialistas = DATA.especialistas.filter(e => 
        e.nome.toLowerCase().includes(termo) || 
        e.especialidade.toLowerCase().includes(termo)
    );
    if (especialistas.length > 0) {
        container.innerHTML += `<h3>🧑‍⚕️ Especialistas Encontrados (${especialistas.length})</h3>`;
        exibirTabelaEspecialistas(container, especialistas);
    }

    // Busca em RAMAIS
    const ramais = DATA.ramais.filter(r => 
        r.setor.toLowerCase().includes(termo) || 
        r.numero.includes(termo)
    );
    if (ramais.length > 0) {
        container.innerHTML += `<h3 class="mt-4">📞 Ramais Encontrados (${ramais.length})</h3>`;
        exibirTabelaRamais(container, ramais);
    }
    
    // Busca em PROTOCOLOS/TERMOS/FAQ
    const protocolos = DATA.protocolos.filter(p => 
        p.titulo.toLowerCase().includes(termo) || 
        p.conteudo.toLowerCase().includes(termo) || 
        p.categoria.toLowerCase().includes(termo)
    );
    if (protocolos.length > 0) {
        container.innerHTML += `<h3 class="mt-4">📋 Protocolos, Termos e Regras Encontrados (${protocolos.length})</h3>`;
        protocolos.forEach(p => {
            container.innerHTML += `<div class="resultado-card"><h4>${p.titulo} (${p.categoria})</h4><p>${p.conteudo}</p></div>`;
        });
    }
    
    if (especialistas.length + ramais.length + protocolos.length === 0) {
        container.innerHTML += `<div class="alert-warning">Nenhuma informação encontrada para o termo: "${termoBusca}".</div>`;
    }
}