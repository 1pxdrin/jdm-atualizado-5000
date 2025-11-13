const Login = {
  init() {
    this.modal = document.querySelector("#login-modal");
    this.form = document.querySelector("#login-form");
    this.status = document.querySelector("#login-status");
    this.btnAbrir = document.querySelector(".login-area"); 
    this.btnFechar = document.querySelector("#btn-fechar-login");
    this.btnLogout = document.querySelector("#btn-logout");

    this.carregarUsuario();
    this.addEventos();
  },

  addEventos() {
    if (this.btnAbrir) this.btnAbrir.addEventListener("click", () => this.abrirModal());
    if (this.btnFechar) this.btnFechar.addEventListener("click", () => this.fecharModal());
    if (this.form) this.form.addEventListener("submit", (e) => this.fazerLogin(e));
    if (this.btnLogout) this.btnLogout.addEventListener("click", () => this.fazerLogout());
  },

  abrirModal() { this.modal.style.display = "flex"; },
  fecharModal() { this.modal.style.display = "none"; },

  fazerLogin(e) {
    e.preventDefault();
    const usuario = document.querySelector("#login-usuario").value;
    const senha = document.querySelector("#login-senha").value;

    if (usuario === "admin" && senha === "1234") {
      localStorage.setItem("usuarioLogado", usuario);
      this.status.textContent = `Logado como: ${usuario}`;
      alert("Login realizado com sucesso!");
      this.fecharModal();
    } else {
      alert("Usuário ou senha inválidos! Tente admin / 1234");
    }

    this.form.reset();
  },

  fazerLogout() {
    localStorage.removeItem("usuarioLogado");
    this.status.textContent = "Não logado";
    alert("Logout realizado!");
  },

  carregarUsuario() {
    const usuario = localStorage.getItem("usuarioLogado");
    this.status.textContent = usuario ? `Logado como: ${usuario}` : "Não logado";
  },
};
document.addEventListener("DOMContentLoaded", () => Login.init());


// ==================== PESQUISA ==================== //
const Pesquisa = {
  init() {
    this.botao = document.querySelector(".icon-search");
    this.box   = document.querySelector("#search-box");
    this.input = document.querySelector("#pesquisa");
    this.addEventos();
  },

  addEventos() {
    if (this.botao) this.botao.addEventListener("click", () => this.togglePesquisa());
    if (this.input) this.input.addEventListener("input", () => this.filtrarProdutos());

    // fecha clicando no fundo escuro (overlay)
    if (this.box) {
      this.box.addEventListener("click", (e) => {
        if (e.target === this.box) this.fecharPesquisa();
      });
    }

    // fecha com ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.fecharPesquisa();
    });
  },

  abrirPesquisa() {
    if (!this.box) return;
    this.box.classList.add("ativo");
    document.body.classList.add("no-scroll");
    if (this.input) this.input.focus();
  },

  fecharPesquisa() {
    if (!this.box) return;
    this.box.classList.remove("ativo");
    document.body.classList.remove("no-scroll");
    if (this.input) {
      this.input.value = "";
      this.filtrarProdutos(); // volta a mostrar todos
    }
  },

  togglePesquisa() {
    if (!this.box) return;
    if (this.box.classList.contains("ativo")) this.fecharPesquisa();
    else this.abrirPesquisa();
  },

  filtrarProdutos() {
    if (!this.input) return;
    const termo = this.input.value.toLowerCase();
    const produtos = document.querySelectorAll(".produto");
    produtos.forEach(p => {
      const nome = (p.querySelector("h3")?.textContent || "").toLowerCase();
      p.style.display = nome.includes(termo) ? "block" : "none";
    });
  }
};
document.addEventListener("DOMContentLoaded", () => Pesquisa.init());


// ==================== AVALIAÇÃO ==================== //
const Avaliacao = {
  init() {
    this.estrelas = document.querySelectorAll(".estrela");
    this.addEventos();
  },
  addEventos() {
    this.estrelas.forEach((estrela, i) => {
      estrela.addEventListener("click", () => this.selecionar(i));
    });
  },
  selecionar(index) {
    this.estrelas.forEach((estrela, i) => {
      estrela.classList.toggle("ativa", i <= index);
    });
    localStorage.setItem("avaliacao", index + 1);
  }
};
document.addEventListener("DOMContentLoaded", () => Avaliacao.init());


// ==================== COOKIES ==================== //
(function () {
  const KEY = 'cookieConsent';
  const DAYS = 180; // validade em dias

  function hide() {
    const b = document.getElementById('cookie-consent');
    if (b) b.style.display = 'none';
  }
  function show() {
    const b = document.getElementById('cookie-consent');
    if (b) b.style.display = 'block';
  }

  function setConsent(status) {
    const data = { status, ts: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(data));
    document.cookie = `${KEY}=${encodeURIComponent(status)}; max-age=${DAYS * 86400}; path=/; SameSite=Lax`;
    hide();
  }

  function getConsent() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function isExpired(data) {
    if (!data || !data.ts) return true;
    const age = Date.now() - data.ts;
    const max = DAYS * 24 * 60 * 60 * 1000;
    return age > max;
  }

  function bind() {
    const banner = document.getElementById('cookie-consent');
    if (!banner) return;

    banner.addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON') {
        const text = (e.target.textContent || '').toLowerCase();
        if (text.includes('aceitar')) setConsent('accepted');
        if (text.includes('recusar')) setConsent('declined');
      }
    });

    window.acceptCookies = () => setConsent('accepted');
    window.declineCookies = () => setConsent('declined');
    window.resetCookieBanner = () => {
      localStorage.removeItem(KEY);
      document.cookie = `${KEY}=; max-age=0; path=/; SameSite=Lax`;
      show();
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const data = getConsent();
    if (!data || isExpired(data)) {
      show();
    } else {
      hide();
    }
    bind();
  });
})();


// ==================== CARRINHO ==================== //
const cartModal = document.getElementById("cart-modal");
const closeCart = document.querySelector("#btn-fechar-carrinho");
const cartItemsList = document.getElementById("cart-items");
const finalizarCompraBtn = document.getElementById("checkout-btn");

// abrir carrinho
function openCart() {
  renderCart();
  cartModal.style.display = "flex";
}

// fechar carrinho
if (closeCart) {
  closeCart.onclick = () => cartModal.style.display = "none";
}

window.onclick = (e) => { 
  if (e.target === cartModal) cartModal.style.display = "none"; 
};

// renderizar carrinho
function renderCart() {
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  if (cartItemsList) {
    cartItemsList.innerHTML = "";
  }
  let total = 0;

  carrinho.forEach((item, index) => {
    let precoNum = parseFloat(item.preco);
    if (!isNaN(precoNum)) total += precoNum;

    if (cartItemsList) {
      let li = document.createElement("li");
      li.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0;">
          <div>
            <strong>${item.nome}</strong><br>
            <span style="color: #4CAF50; font-weight: bold;">R$ ${precoNum.toFixed(2).replace(".", ",")}</span>
          </div>
          <button class="remove-item" onclick="removeItem(${index})" style="background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">Remover</button>
        </div>
      `;
      cartItemsList.appendChild(li);
    }
  });

  // Adicionar total ao final da lista
  if (cartItemsList && total > 0) {
    let totalLi = document.createElement("li");
    totalLi.innerHTML = `
      <div style="text-align: center; padding: 15px 0; border-top: 2px solid #4CAF50; margin-top: 10px;">
        <strong style="font-size: 18px; color: #4CAF50;">Total: R$ ${total.toFixed(2).replace(".", ",")}</strong>
      </div>
    `;
    cartItemsList.appendChild(totalLi);
  }
}

// remover item
function removeItem(index) {
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  carrinho.splice(index, 1);
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
  renderCart();
  updateCartCount();
}

// finalizar compra
if (finalizarCompraBtn) {
  finalizarCompraBtn.onclick = () => {
    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    if (carrinho.length === 0) {
      alert("Seu carrinho está vazio!");
      return;
    }

    localStorage.removeItem("carrinho");
    updateCartCount();
    cartModal.style.display = "none";
    alert("Compra finalizada com sucesso! Obrigado pela preferência.");
    window.location.href = "index.html";
  };
}

// atualizar ícone carrinho
function updateCartCount() {
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const count = document.getElementById("cart-count");
  if (count) count.textContent = carrinho.length;
}

// atualizar ao carregar
document.addEventListener("DOMContentLoaded", updateCartCount);
async function buscarCEP() {
  const cep = document.getElementById('cep').value.replace(/\D/g, '');
  const resultado = document.getElementById('resultado');

  if (cep.length !== 8) {
    resultado.innerHTML = "❌ CEP inválido. Digite 8 números.";
    return;
  }

  resultado.innerHTML = "🔍 Buscando informações...";

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await response.json();

    if (data.erro) {
      resultado.innerHTML = "❌ CEP não encontrado.";
      return;
    }

    // Simulação simples de cálculo de frete
    const freteBase = 12.90;
    const numeroAleatorio = Math.floor(Math.random() * 10);
    const frete = (freteBase + numeroAleatorio).toFixed(2);

    resultado.innerHTML = `
      <strong>Endereço encontrado:</strong><br>
      ${data.logradouro}, ${data.bairro}<br>
      ${data.localidade} - ${data.uf}<br><br>
      🚚 <strong>Frete estimado:</strong> R$ ${frete}
    `;
  } catch (error) {
    resultado.innerHTML = "❌ Erro ao buscar o CEP. Tente novamente.";
  }
}
// Seletores principais
const modal = document.getElementById("modalAgendamento");
const fechar = document.querySelector(".fechar");
const botoesAgendar = document.querySelectorAll(".btn-agendar");
const form = document.getElementById("formAgendamento");

// Abrir modal ao clicar em "Agendar"
botoesAgendar.forEach(btn => {
  btn.addEventListener("click", () => {
    const tipo = btn.getAttribute("data-servico");
    document.getElementById("tipoServico").value = tipo;
    modal.style.display = "flex";
  });
});

// Fechar modal
fechar.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", e => { if (e.target == modal) modal.style.display = "none"; });

// Submeter formulário
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const email = document.getElementById("email").value.trim();
  const data = document.getElementById("data").value;
  const hora = document.getElementById("hora").value;

  if (!nome || !telefone || !email || !data || !hora) {
    mostrarMensagem("⚠️ Preencha todos os campos!", true);
    return;
  }

  mostrarMensagem("✅ Agendamento realizado com sucesso!", false);
  form.reset();
});

// Exibir mensagem
function mostrarMensagem(texto, erro) {
  const msg = document.getElementById("mensagem");
  msg.textContent = texto;
  msg.style.color = erro ? "red" : "green";
}
const filterButtons = document.querySelectorAll('.filter-btn');
const products = document.querySelectorAll('.product');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.getAttribute('data-filter');

    products.forEach(product => {
      if (filter === 'all' || product.classList.contains(filter)) {
        product.style.display = 'block';
      } else {
        product.style.display = 'none';
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const marcaSelect = document.getElementById("marcaSelect");
  const tipoSelect = document.getElementById("tipoSelect");
  const filtrarBtn = document.getElementById("filtrarBtn");
  const produtos = document.querySelectorAll(".produto");

  filtrarBtn.addEventListener("click", () => {
    const marcaSelecionada = marcaSelect.value.toLowerCase();
    const tipoSelecionado = tipoSelect.value.toLowerCase();

    produtos.forEach((produto) => {
      const classes = produto.className.toLowerCase();

      const temMarca =
        marcaSelecionada === "all" || classes.includes(marcaSelecionada);
      const temTipo =
        tipoSelecionado === "all" || classes.includes(tipoSelecionado);

      if (temMarca && temTipo) {
        produto.style.display = "block";
      } else {
        produto.style.display = "none";
      }
    });
  });
});

