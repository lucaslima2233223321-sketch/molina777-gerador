// ====== MESMA LÓGICA DO gerador_codigos_node.js, ADAPTADA PARA NAVEGADOR ======

/**
 * Gera uma lista de códigos fictícios seguindo as mesmas regras do Node:
 *
 * - Total: qtd (padrão 100000)
 * - Número: prefixo (13 dígitos) + sequencial (3 dígitos, 001–999, depois repete)
 * - Validade: começa em 01/26, mês +1 a cada 1000 códigos, volta 1..12
 * - Ano: +1 a cada 11000 códigos (26, 27, 28, ...)
 * - CVV: (Math.floor(i / 3) % 1000).toString().padStart(3, '0')
 */
function generateSequentialIdentifiersBrowser(prefix, total) {
  const identifiers = [];

  let currentMonth = 1; // 01
  let currentYear = 26; // 26

  for (let i = 0; i < total; i++) {
    const sequentialNumber = ((i % 999) + 1).toString().padStart(3, '0');
    const fullNumber = prefix + sequentialNumber;

    const cvv = (Math.floor(i / 3) % 1000).toString().padStart(3, '0');
    const expiryDate =
      `${currentMonth.toString().padStart(2, '0')}/${currentYear.toString().padStart(2, '0')}`;

    identifiers.push({
      number: fullNumber,
      expiryDate,
      cvv
    });

    // A cada 1000 códigos, incrementa o mês
    if ((i + 1) % 1000 === 0) {
      currentMonth++;
      if (currentMonth > 12) {
        currentMonth = 1;
      }
    }

    // A cada 11000 códigos, incrementa o ano
    if ((i + 1) % 11000 === 0) {
      currentYear++;
    }
  }

  return identifiers;
}

/**
 * Mesmo formato do Node:
 * [NUMERO]  [VALIDADE]  [CVV]
 */
function formatIdentifierBrowser(identifier) {
  return `${identifier.number}  ${identifier.expiryDate}  ${identifier.cvv}`;
}

// ====== UI / FRONTEND ======

const form = document.getElementById('formGerador');
const prefixInput = document.getElementById('prefixInput');
const qtdInput = document.getElementById('qtdInput');
const output = document.getElementById('output');
const contagemLabel = document.getElementById('contagemLabel');
const btnBaixar = document.getElementById('btnBaixar');
const sampleBox = document.getElementById('sampleBox');
const sampleText = document.getElementById('sampleText');
const toast = document.getElementById('toast');

let ultimosIdentifiers = [];

// Toast simples
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 2500);
}

// Valida prefixo de 13 dígitos
function validarPrefixo(prefix) {
  return /^\d{13}$/.test(prefix);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const prefix = prefixInput.value.trim();
  const qtd = parseInt(qtdInput.value, 10);

  if (!validarPrefixo(prefix)) {
    showToast('O prefixo deve ter exatamente 13 dígitos numéricos.');
    prefixInput.focus();
    return;
  }

  if (isNaN(qtd) || qtd < 1 || qtd > 100000) {
    showToast('Quantidade inválida. Use entre 1 e 100.000.');
    qtdInput.focus();
    return;
  }

  const startTime = performance.now();
  showToast('Gerando códigos, aguarde...');

  const identifiers = generateSequentialIdentifiersBrowser(prefix, qtd);
  ultimosIdentifiers = identifiers;

  const lines = identifiers.map(formatIdentifierBrowser);
  output.value = lines.join('\n');
  contagemLabel.textContent =
    `${qtd.toLocaleString('pt-BR')} códigos gerados para o prefixo ${prefix}.`;

  // Amostra igual ao Node (primeiros 10 / últimos 10)
  const sampleLines = [];
  const total = identifiers.length;

  sampleLines.push('Primeiros 10:');
  sampleLines.push('='.repeat(40));
  for (let i = 0; i < Math.min(10, total); i++) {
    sampleLines.push(formatIdentifierBrowser(identifiers[i]));
  }
  sampleLines.push('');
  sampleLines.push('Últimos 10:');
  sampleLines.push('='.repeat(40));
  for (let i = Math.max(0, total - 10); i < total; i++) {
    sampleLines.push(formatIdentifierBrowser(identifiers[i]));
  }

  sampleText.textContent = sampleLines.join('\n');
  sampleBox.hidden = false;

  btnBaixar.disabled = identifiers.length === 0;

  const endTime = performance.now();
  const secs = ((endTime - startTime) / 1000).toFixed(2);

  showToast(`Geração concluída em ${secs}s.`);
});

// Download .txt
btnBaixar.addEventListener('click', () => {
  if (!ultimosIdentifiers.length) return;

  const prefix = prefixInput.value.trim();
  const now = new Date();

  let content = '='.repeat(80) + '\n';
  content += 'CÓDIGOS FICTÍCIOS PARA TESTES (GERADOS NO NAVEGADOR)\n';
  content += '='.repeat(80) + '\n';
  content += `Prefixo: ${prefix}\n`;
  content += `Total: ${ultimosIdentifiers.length} códigos\n`;
  content += `Gerado em: ${now.toLocaleString('pt-BR')}\n`;
  content += '='.repeat(80) + '\n\n';
  content += 'IMPORTANTE: Estes códigos são COMPLETAMENTE FICTÍCIOS para testes.\n';
  content += 'NÃO são válidos como cartões reais e NÃO seguem algoritmo de Luhn.\n\n';
  content += '='.repeat(80) + '\n\n';

  ultimosIdentifiers.forEach((id) => {
    content += formatIdentifierBrowser(id) + '\n';
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const pad = (n) => String(n).padStart(2, '0');
  const filename =
    `codigos_${prefix}_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(
      now.getSeconds()
    )}.txt`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Arquivo .txt baixado com sucesso.');
});