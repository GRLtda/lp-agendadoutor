<script setup>
import { marked } from 'marked'
import AppHeader from '@/components/global/AppHeader.vue'
import AppFooter from '@/components/global/AppFooter.vue'

const markdownContent = `# Diretrizes do Software  
**Agenda Doutor**  
Última atualização: 2 de dezembro de 2026

Estas Diretrizes explicam, em linguagem direta, como o Agenda Doutor funciona no dia a dia: assinatura, dados, WhatsApp, disponibilidade e uso correto do sistema. Elas fazem parte dos [Termos de Uso](/termos).

---

## 1. Assinaturas

### 1.1 Planos e limites
Cada plano define quantos profissionais podem atender e quanto espaço de armazenamento a clínica tem. Os valores abaixo são os vigentes nesta data e podem mudar conforme o item 1.7.

| Plano | Profissionais | Armazenamento | Valor mensal |
| --- | --- | --- | --- |
| Essencial | 1 | 10 GB | R$ 99,90 |
| Equipe | até 3 | 15 GB | R$ 159,00 |
| Clínica | até 5 | 25 GB | R$ 199,00 |
| Enterprise Plus | até 11 | 50 GB | sob medida |

### 1.2 Cobrança
- A cobrança é **mensal e recorrente**, feita pela Stripe no cartão cadastrado.
- Há uma **taxa de instalação única de R$ 100,00**, cobrada junto com a primeira mensalidade, depois do período de teste. Ela pode ser dispensada em campanhas ou acordos comerciais.
- Impostos eventualmente devidos pelo usuário são de responsabilidade dele.

### 1.3 Teste grátis
- Alguns cadastros recebem um período de teste. Quando o teste é concedido por convite, não é preciso cartão e o acesso termina na data combinada.
- Em campanhas de autocadastro, o teste (30 dias, por padrão) exige cartão. Nada é cobrado no início; a primeira mensalidade e a taxa de instalação são cobradas **automaticamente ao fim do teste**, a menos que a assinatura seja cancelada antes.
- O teste não pode ser reiniciado pelo próprio usuário.

### 1.4 Cancelamento
Você pode cancelar a qualquer momento pelo portal de assinatura, sem fidelidade. O acesso continua até o **fim do período já pago**, e não há nova cobrança depois disso.

### 1.5 Reembolso
Você pode pedir reembolso em até **7 dias** após a contratação, conforme o direito de arrependimento do Código de Defesa do Consumidor. Passado esse prazo, não há devolução de mensalidades já iniciadas, nem da taxa de instalação, salvo falha comprovada do serviço.

### 1.6 Falta de pagamento
Se a cobrança falhar, a assinatura fica em atraso e o acesso continua por **3 dias de carência**. Sem a regularização nesse prazo, o acesso é bloqueado até o pagamento. Os dados da clínica continuam preservados enquanto isso (veja o item 2.4).

### 1.7 Reajuste de preços
Mudanças de preço, de plano ou de limites são avisadas com **7 dias de antecedência**, pela plataforma ou pelo WhatsApp. Quem não concordar pode cancelar antes de a mudança valer.

---

## 2. Armazenamento de Dados

### 2.1 Quem é responsável por quê
- A **clínica** é a controladora dos dados dos pacientes que insere no sistema. Ela decide o que coletar e para quê, e responde por ter base legal e autorização para isso.
- O **Agenda Doutor** é o operador desses dados: guarda e processa o que a clínica inserir, só para fornecer o serviço.
- Para os dados dos próprios usuários (login, contato, cobrança), o Agenda Doutor é o controlador.

### 2.2 O que é armazenado e onde
Ficam na plataforma, conforme o uso: cadastros de pacientes, agenda, prontuários, anamneses, termos assinados, imagens e documentos, dados financeiros e registros de mensagens enviadas. As informações ficam em banco de dados e armazenamento em nuvem em provedores com medidas de segurança, e os arquivos (fotos, documentos, assinaturas) ficam em armazenamento de objetos com controle de acesso.

### 2.3 Segurança e backup
- O acesso é protegido por login, senha com criptografia e controle de permissões por usuário.
- Fazemos **backups diários**.
- Toda ação sensível é registrada para fins de auditoria e segurança.
- Em caso de incidente com risco aos titulares, comunicamos os envolvidos e as autoridades, quando a lei exigir.

### 2.4 Dados após o cancelamento
Quando a assinatura é cancelada, **os dados da clínica não são excluídos**. Eles ficam preservados, sem acesso à plataforma enquanto não houver assinatura ativa, e a clínica recupera tudo ao voltar a assinar. A clínica ou o titular pode pedir a exclusão a qualquer momento, e o pedido será atendido nos prazos legais, ressalvadas as informações que a lei obriga a guardar (por exemplo, o prontuário). A responsabilidade pela guarda legal do prontuário é da clínica; recomendamos manter cópia própria.

### 2.5 Cota de armazenamento
Cada plano tem uma cota. Fotos de perfil, identidade visual da clínica e imagens de assinatura de termos **não contam** na cota. Ao atingir a cota, novos envios de imagens e documentos clínicos são bloqueados até que a clínica libere espaço ou mude de plano. Os dados já guardados não são apagados.

### 2.6 Direitos dos titulares
Pacientes e usuários podem pedir acesso, correção, portabilidade e exclusão de dados. Pedidos de pacientes devem ser feitos primeiro à clínica, que é a controladora. Veja mais na [Política de Privacidade](/privacidade) e na página de [LGPD](/lgpd).

---

## 3. WhatsApp

### 3.1 Como funciona
O Agenda Doutor permite que a clínica conecte o **próprio número de WhatsApp** por meio de leitura de QR Code, para enviar confirmações de consulta, lembretes, aniversários, anamneses, termos e mensagens manuais. A integração **não é a API oficial da Meta** (WhatsApp Business Platform): ela conecta uma sessão do WhatsApp Web ao sistema.

### 3.2 Risco de bloqueio e banimento
Por não ser integração oficial, o uso envolve risco de a Meta restringir ou banir o número. **O Agenda Doutor não se responsabiliza por bloqueio, suspensão ou banimento do número de WhatsApp da clínica**, nem pelos prejuízos decorrentes (como perda de contatos, de conversas ou de agendamentos). Para reduzir o risco, recomendamos:
- usar um número dedicado à clínica;
- enviar só para pacientes que têm relacionamento com a clínica;
- evitar mensagens repetidas e em volume anormal;
- respeitar pedidos de parar de receber mensagens.

### 3.3 Consentimento e conteúdo
A clínica é a única responsável por:
- ter autorização do paciente para o contato, conforme a LGPD, e oferecer um jeito de parar de receber mensagens (*opt-out*);
- todo o conteúdo que envia, inclusive modelos de mensagem editados por ela;
- **não usar o sistema para spam**, mensagens em massa não solicitadas, propaganda enganosa ou qualquer conteúdo ilegal ou ofensivo.

### 3.4 Mensagens guardadas
O sistema guarda o registro das mensagens enviadas (paciente, tipo, status de envio e entrega) para que a clínica acompanhe o que foi enviado. Esse registro é **mantido por 1 mês**. Depois disso, ele deixa de ser necessário para o serviço. O que fica no aparelho ou na conta de WhatsApp da clínica segue as regras do próprio WhatsApp.

### 3.5 Limites e falhas
Hoje não há limite diário de envios pelo Agenda Doutor, mas a Meta pode aplicar limites e bloqueios próprios. Falhas, atrasos ou indisponibilidade do WhatsApp não são de responsabilidade do Agenda Doutor. A conexão pode cair, e a clínica deve ler o QR Code de novo quando isso acontecer.

---

## 4. Disponibilidade do Serviço

### 4.1 Meta de disponibilidade
Nosso objetivo é manter o sistema no ar **99% do tempo**. Essa é uma meta de esforço, não uma garantia contratual, e não gera crédito ou indenização automática se não for atingida.

### 4.2 Manutenção
Manutenções programadas são avisadas com **24 horas de antecedência**, quando possível em horários de menor uso. Correções críticas, como falhas de segurança ou problemas que ponham os dados em risco, podem ser feitas **sem aviso prévio**.

### 4.3 Falhas de terceiros
O sistema depende de serviços externos, como hospedagem, armazenamento em nuvem, Stripe, WhatsApp/Meta e a internet do usuário. Interrupções nesses serviços estão fora do nosso controle, e o Agenda Doutor não responde por elas, mas trabalha para restabelecer o serviço o quanto antes.

### 4.4 Suporte
O suporte funciona **24 horas por dia pelo WhatsApp**: [(11) 92192-3978](https://wa.me/5511921923978). Pedidos urgentes, como acesso bloqueado ou falha que impeça o atendimento, têm prioridade.

---

## 5. Uso Correto, Abuso e Cópia do Sistema

### 5.1 É proibido
- fazer engenharia reversa, descompilar, copiar, reproduzir ou tentar obter o código, a estrutura ou o funcionamento do sistema;
- usar robôs, *scraping* ou automações não autorizadas para extrair dados ou telas;
- acessar a API ou o sistema por meios não oferecidos oficialmente;
- revender, sublicenciar, alugar ou ceder o acesso a terceiros, ou usá-lo para montar um produto concorrente;
- compartilhar o login com pessoas de fora da clínica ou usar uma conta para atender várias clínicas;
- exceder o número de profissionais do plano contratado;
- tentar burlar limites, cota de armazenamento, cobrança ou período de teste;
- testar vulnerabilidades, sobrecarregar o sistema ou inserir código malicioso;
- usar a plataforma para fins ilegais, para violar direitos de terceiros ou para tratar dados sem base legal.

### 5.2 Consequências
Conforme a gravidade, o Agenda Doutor pode:
1. avisar o usuário e pedir a correção;
2. suspender a conta ou limitar funções, inclusive **de imediato** quando houver risco à segurança, a terceiros ou ao sistema;
3. cancelar a conta, **sem reembolso** dos valores pagos;
4. cobrar indenização pelos prejuízos e tomar as medidas judiciais e criminais cabíveis, incluindo as previstas na Lei de Direitos Autorais e na Lei de Software.

### 5.3 Segurança responsável
Se você encontrar uma falha de segurança, avise o suporte antes de divulgar. Relatos de boa-fé, sem acesso a dados de terceiros, não serão tratados como abuso.

---

## 6. Contato e Atualizações
Estas Diretrizes podem ser atualizadas, e mudanças relevantes serão comunicadas conforme os [Termos de Uso](/termos). Dúvidas: WhatsApp de suporte, [(11) 92192-3978](https://wa.me/5511921923978).
`

const compiledMarkdown = marked(markdownContent)
</script>

<template>
  <div class="page-container landing-theme">
    <AppHeader />
    
    <!-- Background Blobs -->
    <div class="hero-bg-blobs"></div>

    <main class="content-wrapper">
      <div class="document-container glass-panel animate-slide-up">
        <div class="markdown-body" v-html="compiledMarkdown"></div>
      </div>
    </main>
    
    <AppFooter />
  </div>
</template>

<style scoped>
.landing-theme {
  font-family: 'Inter', sans-serif;
  --primary: #2563eb;
  --glass-bg: rgba(255, 255, 255, 0.7);
}

.page-container {
  min-height: 100vh;
  background-color: #f8fafc;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.hero-bg-blobs {
  position: absolute; top: -10%; left: 50%; transform: translateX(-50%);
  width: 800px; height: 800px;
  background: radial-gradient(circle, rgba(59,130,246,0.1) 0%, rgba(255,255,255,0) 60%);
  border-radius: 50%; z-index: 0; pointer-events: none;
}

.content-wrapper {
  flex: 1;
  padding-top: 120px; /* Mais espaço para o header */
  position: relative;
  z-index: 1;
}

.document-container {
  max-width: 800px;
  margin: 0 auto;
}

/* Estilização do Markdown Renderizado */
.markdown-body {
  color: #374151;
  line-height: 1.8;
}

:deep(h1) {
  font-family: var(--fonte-titulo);
  font-size: 2.5rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  text-align: center;
}

:deep(h2) {
  font-family: var(--fonte-titulo);
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin-top: 3rem;
  margin-bottom: 1rem;
}

:deep(p) {
  margin-bottom: 1.25rem;
  color: #475569;
  font-size: 1.05rem;
}

:deep(ul) {
  list-style-type: disc;
  padding-left: 1.5rem;
  margin-bottom: 1.5rem;
  color: #475569;
}

:deep(li) {
  margin-bottom: 0.5rem;
}

:deep(strong) {
  font-weight: 600;
  color: #0f172a;
}


:deep(h3) {
  font-family: var(--fonte-titulo);
  font-size: 1.2rem;
  font-weight: 600;
  color: #1e293b;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
}

:deep(ol) {
  list-style-type: decimal;
  padding-left: 1.5rem;
  margin-bottom: 1.5rem;
  color: #475569;
}

:deep(a) {
  color: var(--primary);
  text-decoration: underline;
}

:deep(table) {
  display: block;
  overflow-x: auto;
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}

:deep(th),
:deep(td) {
  border: 1px solid #e2e8f0;
  padding: 0.6rem 0.8rem;
  text-align: left;
  color: #475569;
}

:deep(th) {
  background: #f1f5f9;
  color: #0f172a;
  font-weight: 600;
}

/* CSS removed as it is now in AppFooter */

/* Animation */
.animate-slide-up { animation: slideUp 0.8s ease forwards; opacity: 0; transform: translateY(20px); }
@keyframes slideUp { to { opacity: 1; transform: translateY(0); } }

@media (max-width: 768px) {
  .document-container {
    padding: 2rem;
    margin: 0 1rem;
  }
  
  :deep(h1) {
    font-size: 2rem;
  }
}
</style>
