<script setup>
import { marked } from 'marked'
import AppHeader from '@/components/global/AppHeader.vue'
import AppFooter from '@/components/global/AppFooter.vue'

const markdownContent = `# Termos de Uso  
**Agenda Doutor**  
Última atualização: 2 de dezembro de 2026

Estes Termos valem em conjunto com as [Diretrizes do Software](/diretrizes), a [Política de Privacidade](/privacidade) e a página de [LGPD](/lgpd). Em caso de dúvida, as Diretrizes detalham as regras de assinatura, dados, WhatsApp, disponibilidade e uso do sistema.

---

## 1. Aceitação dos Termos
Ao acessar, criar uma conta ou utilizar a plataforma **Agenda Doutor**, o usuário declara que leu, compreendeu e concorda com estes Termos e com as Diretrizes do Software. Quem não concorda deve interromper o uso imediatamente.

Estes Termos formam um contrato entre o usuário (a clínica, o consultório ou o profissional contratante) e o Agenda Doutor.

---

## 2. O que é o Agenda Doutor
O Agenda Doutor é um sistema online de gestão para clínicas e consultórios. Ele oferece, conforme o plano contratado:
- agenda de atendimentos por profissional;
- cadastro de pacientes, prontuário eletrônico e anamnese;
- termos de consentimento com assinatura digital;
- galeria de fotos e documentos dos pacientes;
- gestão financeira e administrativa;
- confirmações e lembretes de consulta por WhatsApp.

O Agenda Doutor é uma ferramenta de apoio à gestão. Ele não presta atendimento de saúde, não substitui o julgamento do profissional e não é responsável pelas decisões clínicas tomadas com o seu uso.

---

## 3. Cadastro e Conta
O usuário declara que:
- tem capacidade legal para contratar;
- fornece informações verdadeiras, completas e atualizadas;
- é responsável por manter esses dados corretos.

O acesso é pessoal. O usuário responde por sua senha e por tudo o que for feito com o seu login, e deve avisar o suporte imediatamente se suspeitar de acesso indevido. O Agenda Doutor pode suspender contas com dados falsos ou incompletos.

---

## 4. Responsabilidades da Clínica
A clínica contratante é responsável por:
- todos os dados de pacientes e de terceiros que inserir no sistema, e pela licitude da sua coleta;
- obter dos pacientes as autorizações necessárias, inclusive para contato por WhatsApp;
- cadastrar apenas profissionais e equipe autorizados, dentro do limite do plano;
- cumprir as normas do seu conselho profissional e a legislação de saúde, incluindo o sigilo e a guarda do prontuário;
- manter cópia própria das informações que a lei exigir que guarde.

---

## 5. Planos, Pagamentos e Cancelamento
Os planos, seus preços e limites são os exibidos na plataforma no momento da contratação. Os detalhes, como teste grátis, taxa de instalação, inadimplência e reembolso, estão nas [Diretrizes do Software](/diretrizes).

Em resumo:
- a cobrança é **mensal e recorrente**, processada pela Stripe;
- o cancelamento pode ser feito a qualquer momento pelo portal e vale ao fim do período já pago;
- há reembolso em até **7 dias** da contratação, nos termos da lei;
- reajustes de preço são avisados com **7 dias** de antecedência.

---

## 6. Uso Proibido
É proibido, entre outras condutas, usar a plataforma para fins ilegais, tentar acessar áreas restritas, fazer engenharia reversa, copiar o sistema, extrair dados em massa (*scraping*), revender o acesso ou comprometer a segurança e a disponibilidade do serviço. A lista completa e as penalidades estão nas [Diretrizes do Software](/diretrizes).

---

## 7. Propriedade Intelectual
O software, as marcas, o layout, os textos e as funcionalidades do Agenda Doutor são de propriedade exclusiva dele e protegidos pela legislação brasileira e internacional. O usuário recebe apenas uma licença de uso, limitada, não exclusiva, intransferível e revogável, enquanto a assinatura estiver ativa.

Os dados que a clínica insere continuam sendo da clínica.

---

## 8. Limitação de Responsabilidade
O Agenda Doutor se esforça para manter o serviço estável e seguro, mas não responde por:
- falhas de serviços de terceiros, como WhatsApp/Meta, Stripe, provedores de hospedagem, internet e operadoras;
- bloqueio ou banimento do número de WhatsApp da clínica;
- uso indevido da plataforma pelo usuário ou pela equipe dele;
- lucros cessantes e danos indiretos;
- perda de informações causada por ação ou omissão do usuário.

Nos limites da lei, a responsabilidade total do Agenda Doutor fica limitada ao valor pago pelo usuário nos 3 meses anteriores ao fato. Esta cláusula não afasta direitos do consumidor que a lei não permita limitar.

---

## 9. Suspensão e Encerramento
O Agenda Doutor pode suspender ou encerrar a conta em caso de descumprimento destes Termos ou das Diretrizes, de inadimplência ou de uso que ponha o serviço ou terceiros em risco. O usuário pode encerrar a conta a qualquer momento, conforme a seção de cancelamento.

---

## 10. Alterações dos Termos
Estes Termos podem ser atualizados. Mudanças relevantes serão comunicadas pela plataforma ou pelo WhatsApp. O uso continuado após a mudança indica concordância; quem não concordar pode cancelar a assinatura.

---

## 11. Lei Aplicável e Foro
Estes Termos seguem as leis do Brasil. Fica eleito o foro da comarca de **Recife, Pernambuco**, ressalvado o foro do domicílio do consumidor quando a lei assim determinar.

---

## 12. Contato
Dúvidas sobre estes Termos podem ser enviadas pelo WhatsApp de suporte: [(11) 92192-3978](https://wa.me/5511921923978).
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
