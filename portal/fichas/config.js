// Configuração da Ficha Digital v2 (alterar aqui, sem mexer no restante do código).
window.NOTIFICA_CONFIG = {
  versaoModelo: "v2.0",
  emailDestino: "saudetrab.sms.pmf@floripa.sc.gov.br",
  urlEnvio: "https://script.google.com/macros/s/AKfycbzt2u_jNNZrFn1Wr5nRDcoChXNszvD1WR45qJu2ryKy0IErM41UIk4rw4KdLYVkqVm_/exec",  // serviço de protocolo da VISAT (Apps Script)
  dados: "data",
  receita: /\.github\.io$/.test(location.hostname) ? "../../site-visat/data/cnpj-floripa" : "https://visat-floripa.github.io/notificacoes-visat/site-visat/data/cnpj-floripa" // base regional da Receita Federal (Grande Florianópolis), em partes
};

// Ambiente de testes (réplica do Posit Connect e computador local): conta Gmail de homologação,
// com planilha e numeração próprias. A escolha é feita pelo endereço aberto; o portal oficial
// usa sempre o serviço institucional acima, mesmo quando a previa é integrada à main.
if (["01a21622-b3d6-40e8-d434-347e3a615066.share.connect.posit.cloud", "localhost", "127.0.0.1"].includes(location.hostname)) {
  window.NOTIFICA_CONFIG.emailDestino = "saudetrab.sms.pmf@gmail.com";
  window.NOTIFICA_CONFIG.urlEnvio = "https://script.google.com/macros/s/AKfycbyT7I18rzRqG0kdet4uyyZ1KMXqMfRX5vXrw6r0YCpuBC1YVx2VX9wsMHmNnbq8-6C3_Q/exec";
}
