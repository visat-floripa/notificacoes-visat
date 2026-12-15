// Configuração da Ficha Digital v2 (alterar aqui, sem mexer no restante do código).
window.NOTIFICA_CONFIG = {
  versaoModelo: "v2.0",
  emailDestino: "saudetrab.sms.pmf@floripa.sc.gov.br",
  urlEnvio: "https://script.google.com/macros/s/AKfycbzt2u_jNNZrFn1Wr5nRDcoChXNszvD1WR45qJu2ryKy0IErM41UIk4rw4KdLYVkqVm_/exec",  // serviço de protocolo da VISAT (Apps Script)
  dados: "data",
  receita: /\.github\.io$/.test(location.hostname) ? "../../site-visat/data/cnpj-floripa" : "https://tuanypereira02-tech.github.io/notificacoes-visat/site-visat/data/cnpj-floripa" // base regional da Receita Federal (Grande Florianópolis), em partes
};
