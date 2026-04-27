// =====================================================
// PLATAFORMA DE CURSOS ONLINE - LAB03
// =====================================================

// ---------- CLASSES (Modelo de Dados) ----------
class Usuario {
  constructor(id, nome, email, senha) {
    this.id = id;
    this.nomeCompleto = nome;
    this.email = email;
    this.senhaHash = btoa(senha); // simulação simples de hash
    this.dataCadastro = new Date().toLocaleDateString();
  }
}

class Categoria {
  constructor(id, nome, descricao) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
  }
}

class Curso {
  constructor(id, titulo, descricao, idInstrutor, idCategoria, nivel) {
    this.id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.idInstrutor = idInstrutor;
    this.idCategoria = idCategoria;
    this.nivel = nivel;
    this.dataPublicacao = new Date().toLocaleDateString();
    this.totalAulas = 0;
    this.totalHoras = 0;
  }
}

class Modulo {
  constructor(id, idCurso, titulo, ordem) {
    this.id = id;
    this.idCurso = idCurso;
    this.titulo = titulo;
    this.ordem = ordem;
  }
}

class Aula {
  constructor(id, idModulo, titulo, tipo, url, duracao, ordem) {
    this.id = id;
    this.idModulo = idModulo;
    this.titulo = titulo;
    this.tipoConteudo = tipo;
    this.urlConteudo = url;
    this.duracaoMinutos = duracao;
    this.ordem = ordem;
  }
}

class Matricula {
  constructor(id, idUsuario, idCurso) {
    this.id = id;
    this.idUsuario = idUsuario;
    this.idCurso = idCurso;
    this.dataMatricula = new Date().toLocaleDateString();
    this.dataConclusao = null;
  }
}

class ProgressoAula {
  constructor(idUsuario, idAula) {
    this.idUsuario = idUsuario;
    this.idAula = idAula;
    this.dataConclusao = new Date().toLocaleDateString();
    this.status = "Concluído";
  }
}

class Avaliacao {
  constructor(id, idUsuario, idCurso, nota, comentario) {
    this.id = id;
    this.idUsuario = idUsuario;
    this.idCurso = idCurso;
    this.nota = nota;
    this.comentario = comentario;
    this.dataAvaliacao = new Date().toLocaleDateString();
  }
}

class Trilha {
  constructor(id, titulo, descricao, idCategoria) {
    this.id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.idCategoria = idCategoria;
  }
}

class TrilhaCurso {
  constructor(idTrilha, idCurso, ordem) {
    this.idTrilha = idTrilha;
    this.idCurso = idCurso;
    this.ordem = ordem;
  }
}

class Certificado {
  constructor(id, idUsuario, idCurso) {
    this.id = id;
    this.idUsuario = idUsuario;
    this.idCurso = idCurso;
    this.idTrilha = null;
    this.codigoVerificacao = "CERT-" + Math.random().toString(36).substring(2, 10).toUpperCase();
    this.dataEmissao = new Date().toLocaleDateString();
  }
}

class Plano {
  constructor(id, nome, descricao, preco, meses) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.duracaoMeses = meses;
  }
}

class Assinatura {
  constructor(id, idUsuario, idPlano, meses) {
    this.id = id;
    this.idUsuario = idUsuario;
    this.idPlano = idPlano;
    const inicio = new Date();
    const fim = new Date();
    fim.setMonth(fim.getMonth() + meses);
    this.dataInicio = inicio.toLocaleDateString();
    this.dataFim = fim.toLocaleDateString();
  }
}

class Pagamento {
  constructor(id, idAssinatura, valor, metodo) {
    this.id = id;
    this.idAssinatura = idAssinatura;
    this.valorPago = valor;
    this.dataPagamento = new Date().toLocaleDateString();
    this.metodoPagamento = metodo;
    this.idTransacao = "TXN" + Date.now();
  }
}

// ---------- "BANCO DE DADOS" EM MEMÓRIA ----------
const db = {
  usuarios: [],
  categorias: [],
  cursos: [],
  modulos: [],
  aulas: [],
  matriculas: [],
  progressos: [],
  avaliacoes: [],
  trilhas: [],
  trilhasCursos: [],
  certificados: [],
  planos: [],
  assinaturas: [],
  pagamentos: []
};

// Próximos IDs
const ids = {
  usuario: 1, categoria: 1, curso: 1, modulo: 1, aula: 1,
  matricula: 1, avaliacao: 1, trilha: 1, certificado: 1,
  plano: 1, assinatura: 1, pagamento: 1
};

// ---------- FUNÇÕES UTILITÁRIAS ----------
function $(id) { return document.getElementById(id); }

function buscarPorId(lista, id) {
  return lista.find(item => item.id === Number(id));
}

function preencherSelect(selectId, lista, textoFn, valorPadrao = "") {
  const sel = $(selectId);
  if (!sel) return;
  const valorAtual = sel.value;
  sel.innerHTML = `<option value="">${valorPadrao || "Selecione..."}</option>`;
  lista.forEach(item => {
    sel.innerHTML += `<option value="${item.id}">${textoFn(item)}</option>`;
  });
  sel.value = valorAtual;
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Remove um item por ID (usado pelos botões "Remover")
function remover(tipo, id) {
  if (!confirm("Deseja realmente remover este registro?")) return;
  db[tipo] = db[tipo].filter(item => item.id !== Number(id));
  // Cascata simples: se remover trilha, remove também as associações
  if (tipo === "trilhas") {
    db.trilhasCursos = db.trilhasCursos.filter(tc => tc.idTrilha !== Number(id));
  }
  renderTudo();
}

// Remove progresso (chave composta usuario+aula)
function removerProgresso(idUsuario, idAula) {
  if (!confirm("Deseja realmente remover este registro?")) return;
  db.progressos = db.progressos.filter(p => !(p.idUsuario === idUsuario && p.idAula === idAula));
  renderTudo();
}

// Botão padrão de remover
function btnRemover(tipo, id) {
  return `<button class="btn btn-sm btn-danger" onclick="remover('${tipo}', ${id})">Remover</button>`;
}

// ---------- USUÁRIOS ----------
$("form-usuario").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = $("u-nome").value.trim();
  const email = $("u-email").value.trim();
  const senha = $("u-senha").value;

  if (!validarEmail(email)) {
    alert("E-mail inválido!");
    return;
  }
  if (db.usuarios.some(u => u.email === email)) {
    alert("E-mail já cadastrado!");
    return;
  }

  db.usuarios.push(new Usuario(ids.usuario++, nome, email, senha));
  e.target.reset();
  renderTudo();
});

function renderUsuarios() {
  const tb = $("tabela-usuarios");
  tb.innerHTML = "";
  db.usuarios.forEach(u => {
    tb.innerHTML += `<tr><td>${u.id}</td><td>${u.nomeCompleto}</td><td>${u.email}</td><td>${u.dataCadastro}</td><td>${btnRemover("usuarios", u.id)}</td></tr>`;
  });
}

// ---------- CATEGORIAS ----------
$("form-categoria").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = $("c-nome").value.trim();
  const desc = $("c-desc").value.trim();

  if (db.categorias.some(c => c.nome.toLowerCase() === nome.toLowerCase())) {
    alert("Categoria já existe!");
    return;
  }

  db.categorias.push(new Categoria(ids.categoria++, nome, desc));
  e.target.reset();
  renderTudo();
});

function renderCategorias() {
  const tb = $("tabela-categorias");
  tb.innerHTML = "";
  db.categorias.forEach(c => {
    tb.innerHTML += `<tr><td>${c.id}</td><td>${c.nome}</td><td>${c.descricao}</td><td>${btnRemover("categorias", c.id)}</td></tr>`;
  });
}

// ---------- CURSOS ----------
$("form-curso").addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = $("cu-titulo").value.trim();
  const desc = $("cu-desc").value.trim();
  const instrutor = Number($("cu-instrutor").value);
  const categoria = Number($("cu-categoria").value);
  const nivel = $("cu-nivel").value;

  if (!instrutor || !categoria) {
    alert("Selecione instrutor e categoria!");
    return;
  }

  db.cursos.push(new Curso(ids.curso++, titulo, desc, instrutor, categoria, nivel));
  e.target.reset();
  renderTudo();
});

function renderCursos() {
  const tb = $("tabela-cursos");
  const filtro = $("filtro-categoria").value;
  tb.innerHTML = "";
  let lista = db.cursos;
  if (filtro) lista = lista.filter(c => c.idCategoria === Number(filtro));

  lista.forEach(c => {
    const cat = buscarPorId(db.categorias, c.idCategoria);
    const inst = buscarPorId(db.usuarios, c.idInstrutor);
    tb.innerHTML += `<tr>
      <td>${c.id}</td>
      <td>${c.titulo}</td>
      <td>${cat ? cat.nome : "-"}</td>
      <td>${inst ? inst.nomeCompleto : "-"}</td>
      <td>${c.nivel}</td>
      <td>${c.dataPublicacao}</td>
      <td>${btnRemover("cursos", c.id)}</td>
    </tr>`;
  });
}

$("filtro-categoria").addEventListener("change", renderCursos);

// ---------- MÓDULOS ----------
$("form-modulo").addEventListener("submit", (e) => {
  e.preventDefault();
  const idCurso = Number($("m-curso").value);
  const titulo = $("m-titulo").value.trim();
  const ordem = Number($("m-ordem").value);

  if (!idCurso) {
    alert("Selecione um curso!");
    return;
  }

  db.modulos.push(new Modulo(ids.modulo++, idCurso, titulo, ordem));
  e.target.reset();
  renderTudo();
});

function renderModulos() {
  const tb = $("tabela-modulos");
  tb.innerHTML = "";
  const ordenados = [...db.modulos].sort((a, b) => a.ordem - b.ordem);
  ordenados.forEach(m => {
    const curso = buscarPorId(db.cursos, m.idCurso);
    tb.innerHTML += `<tr>
      <td>${m.id}</td>
      <td>${curso ? curso.titulo : "-"}</td>
      <td>${m.titulo}</td>
      <td>${m.ordem}</td>
      <td>${btnRemover("modulos", m.id)}</td>
    </tr>`;
  });
}

// ---------- AULAS ----------
$("form-aula").addEventListener("submit", (e) => {
  e.preventDefault();
  const idModulo = Number($("a-modulo").value);
  const titulo = $("a-titulo").value.trim();
  const tipo = $("a-tipo").value;
  const url = $("a-url").value.trim();
  const duracao = Number($("a-duracao").value) || 0;
  const ordem = Number($("a-ordem").value);

  if (!idModulo) {
    alert("Selecione um módulo!");
    return;
  }

  db.aulas.push(new Aula(ids.aula++, idModulo, titulo, tipo, url, duracao, ordem));

  // Atualizar contadores do curso
  const modulo = buscarPorId(db.modulos, idModulo);
  if (modulo) {
    const curso = buscarPorId(db.cursos, modulo.idCurso);
    if (curso) {
      curso.totalAulas++;
      curso.totalHoras = (curso.totalHoras + duracao / 60).toFixed(1) * 1;
    }
  }

  e.target.reset();
  renderTudo();
});

function renderAulas() {
  const tb = $("tabela-aulas");
  tb.innerHTML = "";
  const ordenadas = [...db.aulas].sort((a, b) => a.ordem - b.ordem);
  ordenadas.forEach(a => {
    const m = buscarPorId(db.modulos, a.idModulo);
    tb.innerHTML += `<tr>
      <td>${a.id}</td>
      <td>${m ? m.titulo : "-"}</td>
      <td>${a.titulo}</td>
      <td>${a.tipoConteudo}</td>
      <td>${a.duracaoMinutos} min</td>
      <td>${a.ordem}</td>
      <td>${btnRemover("aulas", a.id)}</td>
    </tr>`;
  });
}

// ---------- MATRÍCULAS ----------
$("form-matricula").addEventListener("submit", (e) => {
  e.preventDefault();
  const idUsuario = Number($("mt-usuario").value);
  const idCurso = Number($("mt-curso").value);

  if (!idUsuario || !idCurso) {
    alert("Selecione usuário e curso!");
    return;
  }
  if (db.matriculas.some(m => m.idUsuario === idUsuario && m.idCurso === idCurso)) {
    alert("Usuário já matriculado neste curso!");
    return;
  }

  db.matriculas.push(new Matricula(ids.matricula++, idUsuario, idCurso));
  e.target.reset();
  renderTudo();
});

function renderMatriculas() {
  const tb = $("tabela-matriculas");
  tb.innerHTML = "";
  db.matriculas.forEach(m => {
    const u = buscarPorId(db.usuarios, m.idUsuario);
    const c = buscarPorId(db.cursos, m.idCurso);
    tb.innerHTML += `<tr>
      <td>${m.id}</td>
      <td>${u ? u.nomeCompleto : "-"}</td>
      <td>${c ? c.titulo : "-"}</td>
      <td>${m.dataMatricula}</td>
      <td>${m.dataConclusao || "-"}</td>
      <td>${btnRemover("matriculas", m.id)}</td>
    </tr>`;
  });
}

// ---------- PROGRESSO ----------
$("form-progresso").addEventListener("submit", (e) => {
  e.preventDefault();
  const idUsuario = Number($("p-usuario").value);
  const idAula = Number($("p-aula").value);

  if (!idUsuario || !idAula) {
    alert("Selecione usuário e aula!");
    return;
  }
  if (db.progressos.some(p => p.idUsuario === idUsuario && p.idAula === idAula)) {
    alert("Aula já marcada como concluída!");
    return;
  }

  db.progressos.push(new ProgressoAula(idUsuario, idAula));
  e.target.reset();
  renderTudo();
});

function renderProgressos() {
  const tb = $("tabela-progresso");
  tb.innerHTML = "";
  db.progressos.forEach(p => {
    const u = buscarPorId(db.usuarios, p.idUsuario);
    const a = buscarPorId(db.aulas, p.idAula);
    tb.innerHTML += `<tr>
      <td>${u ? u.nomeCompleto : "-"}</td>
      <td>${a ? a.titulo : "-"}</td>
      <td><span class="badge bg-success">${p.status}</span></td>
      <td>${p.dataConclusao}</td>
      <td><button class="btn btn-sm btn-danger" onclick="removerProgresso(${p.idUsuario}, ${p.idAula})">Remover</button></td>
    </tr>`;
  });
}

// ---------- AVALIAÇÕES ----------
$("form-avaliacao").addEventListener("submit", (e) => {
  e.preventDefault();
  const idUsuario = Number($("av-usuario").value);
  const idCurso = Number($("av-curso").value);
  const nota = Number($("av-nota").value);
  const comentario = $("av-comentario").value.trim();

  if (nota < 1 || nota > 5) {
    alert("Nota deve ser entre 1 e 5!");
    return;
  }

  db.avaliacoes.push(new Avaliacao(ids.avaliacao++, idUsuario, idCurso, nota, comentario));
  e.target.reset();
  renderTudo();
});

function renderAvaliacoes() {
  const tb = $("tabela-avaliacoes");
  tb.innerHTML = "";
  db.avaliacoes.forEach(av => {
    const u = buscarPorId(db.usuarios, av.idUsuario);
    const c = buscarPorId(db.cursos, av.idCurso);
    tb.innerHTML += `<tr>
      <td>${av.id}</td>
      <td>${u ? u.nomeCompleto : "-"}</td>
      <td>${c ? c.titulo : "-"}</td>
      <td>${"⭐".repeat(av.nota)}</td>
      <td>${av.comentario || "-"}</td>
      <td>${av.dataAvaliacao}</td>
      <td>${btnRemover("avaliacoes", av.id)}</td>
    </tr>`;
  });
}

// ---------- TRILHAS ----------
$("form-trilha").addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = $("t-titulo").value.trim();
  const desc = $("t-desc").value.trim();
  const idCategoria = Number($("t-categoria").value);

  if (!idCategoria) {
    alert("Selecione uma categoria!");
    return;
  }

  db.trilhas.push(new Trilha(ids.trilha++, titulo, desc, idCategoria));
  e.target.reset();
  renderTudo();
});

$("form-trilha-curso").addEventListener("submit", (e) => {
  e.preventDefault();
  const idTrilha = Number($("tc-trilha").value);
  const idCurso = Number($("tc-curso").value);
  const ordem = Number($("tc-ordem").value);

  if (!idTrilha || !idCurso) {
    alert("Selecione trilha e curso!");
    return;
  }
  if (db.trilhasCursos.some(tc => tc.idTrilha === idTrilha && tc.idCurso === idCurso)) {
    alert("Curso já está nesta trilha!");
    return;
  }

  db.trilhasCursos.push(new TrilhaCurso(idTrilha, idCurso, ordem));
  e.target.reset();
  renderTudo();
});

function renderTrilhas() {
  const tb = $("tabela-trilhas");
  tb.innerHTML = "";
  db.trilhas.forEach(t => {
    const cat = buscarPorId(db.categorias, t.idCategoria);
    const cursos = db.trilhasCursos
      .filter(tc => tc.idTrilha === t.id)
      .sort((a, b) => a.ordem - b.ordem)
      .map(tc => {
        const c = buscarPorId(db.cursos, tc.idCurso);
        return c ? `${tc.ordem}. ${c.titulo}` : "";
      })
      .join("<br>");
    tb.innerHTML += `<tr>
      <td>${t.id}</td>
      <td>${t.titulo}</td>
      <td>${cat ? cat.nome : "-"}</td>
      <td>${cursos || "<em>nenhum</em>"}</td>
      <td>${btnRemover("trilhas", t.id)}</td>
    </tr>`;
  });
}

// ---------- CERTIFICADOS ----------
$("form-certificado").addEventListener("submit", (e) => {
  e.preventDefault();
  const idUsuario = Number($("ce-usuario").value);
  const idCurso = Number($("ce-curso").value);

  if (!idUsuario || !idCurso) {
    alert("Selecione usuário e curso!");
    return;
  }
  if (!db.matriculas.some(m => m.idUsuario === idUsuario && m.idCurso === idCurso)) {
    alert("Usuário precisa estar matriculado no curso!");
    return;
  }

  db.certificados.push(new Certificado(ids.certificado++, idUsuario, idCurso));
  e.target.reset();
  renderTudo();
});

function renderCertificados() {
  const div = $("lista-certificados");
  div.innerHTML = "";
  db.certificados.forEach(ce => {
    const u = buscarPorId(db.usuarios, ce.idUsuario);
    const c = buscarPorId(db.cursos, ce.idCurso);
    div.innerHTML += `
      <div class="col-md-6">
        <div class="certificado">
          <h3>🏆 Certificado de Conclusão</h3>
          <p>Certificamos que</p>
          <h4>${u ? u.nomeCompleto : "-"}</h4>
          <p>concluiu o curso</p>
          <h5><em>${c ? c.titulo : "-"}</em></h5>
          <p>em ${ce.dataEmissao}</p>
          <p>Código: <span class="codigo">${ce.codigoVerificacao}</span></p>
          <button class="btn btn-sm btn-danger mt-2" onclick="remover('certificados', ${ce.id})">Remover</button>
        </div>
      </div>`;
  });
}

// ---------- PLANOS ----------
$("form-plano").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = $("pl-nome").value.trim();
  const desc = $("pl-desc").value.trim();
  const preco = parseFloat($("pl-preco").value);
  const meses = Number($("pl-meses").value);

  db.planos.push(new Plano(ids.plano++, nome, desc, preco, meses));
  e.target.reset();
  renderTudo();
});

function renderPlanos() {
  const tb = $("tabela-planos");
  tb.innerHTML = "";
  db.planos.forEach(p => {
    tb.innerHTML += `<tr>
      <td>${p.id}</td>
      <td>${p.nome}</td>
      <td>${p.descricao}</td>
      <td>R$ ${p.preco.toFixed(2)}</td>
      <td>${p.duracaoMeses} meses</td>
      <td>${btnRemover("planos", p.id)}</td>
    </tr>`;
  });
}

// ---------- CHECKOUT (Assinatura + Pagamento) ----------
$("form-checkout").addEventListener("submit", (e) => {
  e.preventDefault();
  const idUsuario = Number($("ck-usuario").value);
  const idPlano = Number($("ck-plano").value);
  const metodo = $("ck-metodo").value;

  if (!idUsuario || !idPlano || !metodo) {
    alert("Preencha todos os campos!");
    return;
  }

  const plano = buscarPorId(db.planos, idPlano);
  const assinatura = new Assinatura(ids.assinatura++, idUsuario, idPlano, plano.duracaoMeses);
  db.assinaturas.push(assinatura);

  const pagamento = new Pagamento(ids.pagamento++, assinatura.id, plano.preco, metodo);
  db.pagamentos.push(pagamento);

  alert(`Compra realizada!\nTransação: ${pagamento.idTransacao}\nValor: R$ ${pagamento.valorPago.toFixed(2)}`);
  e.target.reset();
  renderTudo();
});

function renderAssinaturas() {
  const tb = $("tabela-assinaturas");
  tb.innerHTML = "";
  db.assinaturas.forEach(a => {
    const u = buscarPorId(db.usuarios, a.idUsuario);
    const p = buscarPorId(db.planos, a.idPlano);
    tb.innerHTML += `<tr>
      <td>${a.id}</td>
      <td>${u ? u.nomeCompleto : "-"}</td>
      <td>${p ? p.nome : "-"}</td>
      <td>${a.dataInicio}</td>
      <td>${a.dataFim}</td>
      <td>${btnRemover("assinaturas", a.id)}</td>
    </tr>`;
  });
}

function renderPagamentos() {
  const tb = $("tabela-pagamentos");
  tb.innerHTML = "";
  db.pagamentos.forEach(pg => {
    tb.innerHTML += `<tr>
      <td>${pg.id}</td>
      <td>#${pg.idAssinatura}</td>
      <td>R$ ${pg.valorPago.toFixed(2)}</td>
      <td>${pg.dataPagamento}</td>
      <td>${pg.metodoPagamento}</td>
      <td><code>${pg.idTransacao}</code></td>
      <td>${btnRemover("pagamentos", pg.id)}</td>
    </tr>`;
  });
}

// ---------- ATUALIZAR TODOS OS SELECTS ----------
function atualizarSelects() {
  preencherSelect("cu-instrutor", db.usuarios, u => u.nomeCompleto, "Instrutor");
  preencherSelect("cu-categoria", db.categorias, c => c.nome, "Categoria");
  preencherSelect("filtro-categoria", db.categorias, c => c.nome, "Todas");
  preencherSelect("m-curso", db.cursos, c => c.titulo, "Curso");
  preencherSelect("a-modulo", db.modulos, m => m.titulo, "Módulo");
  preencherSelect("mt-usuario", db.usuarios, u => u.nomeCompleto, "Usuário");
  preencherSelect("mt-curso", db.cursos, c => c.titulo, "Curso");
  preencherSelect("p-usuario", db.usuarios, u => u.nomeCompleto, "Usuário");
  preencherSelect("p-aula", db.aulas, a => a.titulo, "Aula");
  preencherSelect("av-usuario", db.usuarios, u => u.nomeCompleto, "Usuário");
  preencherSelect("av-curso", db.cursos, c => c.titulo, "Curso");
  preencherSelect("t-categoria", db.categorias, c => c.nome, "Categoria");
  preencherSelect("tc-trilha", db.trilhas, t => t.titulo, "Trilha");
  preencherSelect("tc-curso", db.cursos, c => c.titulo, "Curso");
  preencherSelect("ce-usuario", db.usuarios, u => u.nomeCompleto, "Usuário");
  preencherSelect("ce-curso", db.cursos, c => c.titulo, "Curso");
  preencherSelect("ck-usuario", db.usuarios, u => u.nomeCompleto, "Usuário");
  preencherSelect("ck-plano", db.planos, p => `${p.nome} - R$ ${p.preco.toFixed(2)}`, "Plano");
}

// ---------- RENDERIZAR TUDO ----------
function renderTudo() {
  atualizarSelects();
  renderUsuarios();
  renderCategorias();
  renderCursos();
  renderModulos();
  renderAulas();
  renderMatriculas();
  renderProgressos();
  renderAvaliacoes();
  renderTrilhas();
  renderCertificados();
  renderPlanos();
  renderAssinaturas();
  renderPagamentos();
}

// ---------- DADOS DE EXEMPLO (para facilitar teste) ----------
function carregarExemplos() {
  db.usuarios.push(new Usuario(ids.usuario++, "Maria Silva", "maria@email.com", "1234"));
  db.usuarios.push(new Usuario(ids.usuario++, "João Santos", "joao@email.com", "1234"));

  db.categorias.push(new Categoria(ids.categoria++, "Programação", "Cursos de desenvolvimento"));
  db.categorias.push(new Categoria(ids.categoria++, "Design", "Cursos de design gráfico"));

  db.planos.push(new Plano(ids.plano++, "Básico", "Acesso a cursos básicos", 29.90, 1));
  db.planos.push(new Plano(ids.plano++, "Premium", "Acesso ilimitado", 99.90, 12));
}

// ---------- INICIALIZAÇÃO ----------
carregarExemplos();
renderTudo();
