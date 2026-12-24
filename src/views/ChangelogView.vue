<script setup>
// Novidades do produto. Design aprovado, regras e origem dos dados: docs/novidades.md
import { computed, nextTick, onMounted, ref } from 'vue'
import AppHeader from '@/components/global/AppHeader.vue'
import AppFooter from '@/components/global/AppFooter.vue'
import { carregarNovidades } from '@/services/novidades'
import { ICONES, ICONE_PADRAO } from '@/components/novidades/icones'

const TIPOS = { novo: ['Novo', 'Novidades'], melhoria: ['Melhoria', 'Melhorias'], correcao: ['Correção', 'Correções'] }
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const ITENS_POR_VERSAO = 6
const VERSOES_NO_INICIO = 5
const ESQUELETO = [['38%', '72%'], ['30%', '64%'], ['44%', '78%'], ['34%', '58%'], ['40%', '70%']]

const situacao = ref('carregando') // carregando | erro | lista
const versoes = ref([])
const pagina = ref(0)
const temMaisNaApi = ref(false)
const buscandoAntigas = ref(false)
const erroAntigas = ref(false)

const tipo = ref('todos')
const area = ref('')
const busca = ref('')
const abertas = ref(new Set())
const mostrarAntigas = ref(false)

const semAcento = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const ancora = (versao) => `v${versao.replaceAll('.', '-')}`

async function buscarPagina() {
  const { items, pagination } = await carregarNovidades(pagina.value + 1)
  versoes.value.push(...items.map((v) => {
    const [ano, mes, dia] = v.data.split('-').map(Number)
    return {
      ...v,
      id: ancora(v.versao),
      ano,
      dia: `${dia} de ${MESES[mes - 1]}`,
      itens: v.itens.filter((item) => TIPOS[item.tipo]).map((item) => ({
        ...item,
        icone: ICONES[item.area] || ICONE_PADRAO,
        procura: semAcento(`${item.titulo} ${item.area} ${item.markdown.replace(/\*\*/g, '')}`),
      })),
    }
  }))
  pagina.value = pagination.page
  temMaisNaApi.value = pagination.hasMore
}

async function carregar() {
  situacao.value = 'carregando'
  try {
    await buscarPagina()
    situacao.value = 'lista'
    await irParaVersao()
  } catch (erro) {
    console.error('[novidades] lista não carregada', erro)
    situacao.value = 'erro'
  }
}

// Link direto (/atualizacao#v1-10-0): a versão só existe na página depois que a lista chega.
async function irParaVersao() {
  const id = window.location.hash.slice(1)
  const posicao = versoes.value.findIndex((v) => v.id === id)
  if (posicao < 0) return
  if (posicao >= VERSOES_NO_INICIO) mostrarAntigas.value = true
  await nextTick()
  document.getElementById(id)?.scrollIntoView()
}

const filtrando = computed(() => Boolean(busca.value.trim() || area.value || tipo.value !== 'todos'))
const porAreaEBusca = computed(() => {
  const termo = semAcento(busca.value.trim())
  return versoes.value.map((v) => ({
    ...v,
    itens: v.itens.filter((item) => (!area.value || item.area === area.value) && (!termo || item.procura.includes(termo))),
  }))
})
const achadas = computed(() => porAreaEBusca.value
  .map((v) => ({ ...v, itens: v.itens.filter((item) => tipo.value === 'todos' || item.tipo === tipo.value) }))
  .filter((v) => v.itens.length))
const lista = computed(() => {
  const visiveis = filtrando.value || mostrarAntigas.value ? achadas.value : achadas.value.slice(0, VERSOES_NO_INICIO)
  return visiveis.map((v) => {
    // Sobrando um item só, mostra direto: o botão ocuparia o mesmo espaço.
    const tudo = filtrando.value || abertas.value.has(v.versao) || v.itens.length <= ITENS_POR_VERSAO + 1
    return { ...v, itens: tudo ? v.itens : v.itens.slice(0, ITENS_POR_VERSAO), escondidos: tudo ? 0 : v.itens.length - ITENS_POR_VERSAO }
  })
})

const filtros = computed(() => [['todos', 'Tudo'], ...Object.entries(TIPOS).map(([id, [, plural]]) => [id, plural])].map(([id, nome]) => {
  const total = porAreaEBusca.value.reduce((soma, v) => soma + v.itens.filter((item) => id === 'todos' || item.tipo === id).length, 0)
  // O "+" diz que há versões mais antigas ainda não consultadas.
  return { id, nome, total: situacao.value === 'lista' ? `${total}${temMaisNaApi.value ? '+' : ''}` : '' }
}))
const areas = computed(() => [...new Set(versoes.value.flatMap((v) => v.itens.map((item) => item.area)))].sort((a, b) => a.localeCompare(b, 'pt-BR')))
const atual = computed(() => versoes.value[0])
const atualizadaEm = computed(() => atual.value?.data.split('-').reverse().join('/'))

const haAntigas = computed(() => temMaisNaApi.value || (!filtrando.value && !mostrarAntigas.value && achadas.value.length > VERSOES_NO_INICIO))
async function verAntigas() {
  if (!filtrando.value && !mostrarAntigas.value && achadas.value.length > VERSOES_NO_INICIO) {
    mostrarAntigas.value = true
    return
  }
  buscandoAntigas.value = true
  erroAntigas.value = false
  try {
    await buscarPagina()
    mostrarAntigas.value = true
  } catch (erro) {
    console.error('[novidades] versões antigas não carregadas', erro)
    erroAntigas.value = true
  } finally {
    buscandoAntigas.value = false
  }
}

function limpar() {
  tipo.value = 'todos'
  area.value = ''
  busca.value = ''
}

onMounted(carregar)
</script>

<template>
  <div class="novidades">
    <AppHeader />
    <!-- Mesmo fundo da abertura da home (HomeHero). -->
    <div class="fundo" aria-hidden="true"><span class="fundo-grade"></span><span class="fundo-brilho"></span></div>

    <main>
      <div class="abertura">
        <div class="abertura-texto">
          <h1>O que há de novo no Agenda Doutor</h1>
          <p>Funções novas, melhorias e correções que já estão no sistema, explicadas em poucas palavras.</p>
        </div>
        <div v-if="situacao === 'lista' && atual" class="versao-atual">
          <span class="versao-icone" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1 M22 4L12 14l-3-3" /></svg>
          </span>
          <div>
            <div class="versao-numero">Versão {{ atual.versao }}</div>
            <div class="versao-data">Atualizada em {{ atualizadaEm }}</div>
          </div>
        </div>
      </div>

      <section class="filtros" aria-label="Filtros">
        <div class="tipos" role="group" aria-label="Tipo de novidade">
          <button v-for="f in filtros" :key="f.id" type="button" :aria-pressed="tipo === f.id" @click="tipo = f.id">
            {{ f.nome }}<span>{{ f.total }}</span>
          </button>
        </div>
        <div class="procura">
          <label class="busca">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="M19 11a8 8 0 1 1-16 0a8 8 0 0 1 16 0 M21 21l-4.3-4.3" /></svg>
            <input v-model="busca" type="search" aria-label="Buscar novidade" placeholder="Buscar" />
          </label>
          <select v-model="area" aria-label="Área do sistema">
            <option value="">Todas as áreas</option>
            <option v-for="nome in areas" :key="nome" :value="nome">{{ nome }}</option>
          </select>
        </div>
      </section>

      <div v-if="situacao === 'carregando'" class="esqueleto" role="status" aria-label="Carregando novidades">
        <div v-for="([titulo, texto], i) in ESQUELETO" :key="i" class="esqueleto-item">
          <div class="esqueleto-icone"></div>
          <div class="esqueleto-linhas">
            <div class="esqueleto-titulo" :style="{ width: titulo }"></div>
            <div class="esqueleto-texto" :style="{ width: texto }"></div>
          </div>
        </div>
      </div>

      <div v-else-if="situacao === 'erro'" class="aviso" role="alert">
        <h2>Não foi possível carregar as novidades</h2>
        <p>A conexão foi interrompida antes de a lista chegar. Verifique sua internet e tente de novo.</p>
        <button type="button" class="botao-azul" @click="carregar">Tentar de novo</button>
      </div>

      <template v-else>
        <div v-if="!lista.length" class="aviso" role="status">
          <template v-if="filtrando">
            <h2>Nenhuma novidade encontrada</h2>
            <p>Nada combina com os filtros escolhidos. Tente outra palavra ou veja a lista completa.</p>
            <button type="button" class="botao-claro" @click="limpar">Limpar filtros</button>
          </template>
          <template v-else>
            <h2>As novidades vão aparecer aqui</h2>
            <p>Assim que o sistema receber uma atualização, você encontra os detalhes nesta página.</p>
          </template>
        </div>

        <div v-else class="versoes">
          <section
            v-for="v in lista"
            :id="v.id"
            :key="v.versao"
            class="versao"
            :class="{ 'com-mais': v.escondidos }"
            :aria-label="`${v.dia} de ${v.ano}, versão ${v.versao}`"
          >
            <div class="versao-dia">
              <h2>{{ v.dia }}</h2>
              <div class="versao-linha">
                <span>{{ v.ano }}</span><span aria-hidden="true">·</span><a :href="`#${v.id}`">Versão {{ v.versao }}</a>
              </div>
              <div v-if="v.versao === atual.versao" class="recente">Mais recente</div>
            </div>
            <div class="arvore">
              <article v-for="item in v.itens" :key="item.titulo">
                <div class="galho" aria-hidden="true">
                  <div class="galho-icone"><svg width="20" height="20" viewBox="0 0 24 24"><path :d="item.icone" /></svg></div>
                  <div class="galho-linha"></div>
                </div>
                <div class="item">
                  <div class="item-topo"><span class="selo" :class="item.tipo">{{ TIPOS[item.tipo][0] }}</span><span>{{ item.area }}</span></div>
                  <h3>{{ item.titulo }}</h3>
                  <!-- HTML já limpo pela API (mesmo conversor do blog). -->
                  <div class="item-texto" v-html="item.html"></div>
                </div>
              </article>
              <button v-if="v.escondidos" type="button" class="ver-mais" @click="abertas.add(v.versao)">
                Ver mais {{ v.escondidos }} desta versão
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
              </button>
            </div>
          </section>
        </div>

        <div v-if="haAntigas" class="antigas">
          <button type="button" class="botao-claro" :disabled="buscandoAntigas" @click="verAntigas">
            {{ buscandoAntigas ? 'Buscando...' : filtrando ? 'Buscar nas mais antigas' : 'Ver mais antigas' }}
          </button>
          <p v-if="erroAntigas" role="alert">Não foi possível buscar as versões antigas porque a conexão foi interrompida. Tente de novo.</p>
        </div>
      </template>

      <section class="convite" aria-labelledby="convite-titulo">
        <div class="convite-texto">
          <h2 id="convite-titulo">Sentiu falta de alguma coisa?</h2>
          <p>Conte para a nossa equipe o que ajudaria no dia a dia da sua clínica.</p>
        </div>
        <a href="https://wa.me/5511921923978" target="_blank" rel="noopener" data-track-click="novidades_whatsapp">Falar pelo WhatsApp</a>
      </section>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.novidades {
  --primary: #2563eb; /* usado pelo cabeçalho e pelo rodapé do site */
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  background: linear-gradient(180deg, #ffffff 0, #f6f9ff 560px, #f8fafc 1100px);
  color: #1e293b;
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.55;
}
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible { outline: 2px solid #0057ff; outline-offset: 2px; }

.fundo { position: absolute; inset: 0 0 auto; height: 1000px; z-index: -1; overflow: hidden; pointer-events: none; }
.fundo-grade {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(0, 87, 255, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 87, 255, 0.055) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 70% 60% at 62% 38%, #000 0%, transparent 75%);
  -webkit-mask-image: radial-gradient(ellipse 70% 60% at 62% 38%, #000 0%, transparent 75%);
}
.fundo-brilho {
  position: absolute;
  width: min(900px, 90vw);
  aspect-ratio: 1;
  right: -12%;
  top: 4%;
  background: radial-gradient(circle, rgba(27, 105, 255, 0.09) 0%, rgba(27, 105, 255, 0) 62%);
}

/* 80px é a altura do cabeçalho fixo do site. */
main { max-width: 1200px; margin: 0 auto; padding: calc(80px + 56px) 24px 72px; }
.abertura { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 28px 48px; }
.abertura-texto { flex: 1 1 320px; max-width: 640px; }
h1 { font-size: 50px; font-weight: 600; line-height: 1.08; letter-spacing: -0.025em; color: #0f172a; text-wrap: balance; }
.abertura-texto p { margin-top: 18px; font-size: 18px; color: #475569; text-wrap: pretty; }
.versao-atual { background: #ffffff; display: flex; align-items: center; gap: 14px; padding: 14px 20px 14px 14px; border: 1px solid #e2e8f0; border-radius: 12px; }
.versao-icone { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 10px; background: #edf3ff; color: #0057ff; }
.versao-numero { font-size: 17px; font-weight: 600; line-height: 1.3; color: #0f172a; }
.versao-data { font-size: 14px; color: #64748b; }

.filtros { margin-top: 44px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 16px; }
.tipos { background: #ffffff; display: grid; grid-template-columns: repeat(4, auto); gap: 4px; padding: 4px; border: 1px solid #e2e8f0; border-radius: 12px; }
.tipos button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 34px; padding: 0 14px; border-radius: 8px; background: transparent; color: #475569; font-size: 15px; font-weight: 500; }
.tipos button[aria-pressed='true'] { background: #edf3ff; color: #0046cc; }
.tipos span { font-size: 13px; font-variant-numeric: tabular-nums; }
.procura { flex: 1 1 300px; max-width: 440px; display: flex; flex-wrap: wrap; gap: 12px; }
.busca { background: #ffffff; flex: 1 1 150px; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 10px; color: #64748b; }
.busca:focus-within { border-color: #0057ff; }
.busca svg { flex: none; }
.busca input { flex: 1; min-width: 0; height: 40px; background: transparent; color: #1e293b; font-size: 16px; outline: none; }
.busca input::placeholder { color: #64748b; }
.procura select { flex: 1 1 150px; min-width: 0; height: 44px; padding: 0 10px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff; color: #334155; font-size: 16px; }

.esqueleto { margin-top: 48px; display: flex; flex-direction: column; gap: 32px; }
.esqueleto-item { display: flex; gap: 18px; animation: pulso 1.6s ease-in-out infinite; }
.esqueleto-icone { flex: none; width: 44px; height: 44px; border-radius: 12px; background: #e2e8f0; }
.esqueleto-linhas { flex: 1; display: flex; flex-direction: column; gap: 12px; padding-top: 4px; }
.esqueleto-titulo { height: 18px; border-radius: 6px; background: #e2e8f0; }
.esqueleto-texto { height: 14px; border-radius: 6px; background: #f1f5f9; }
@keyframes pulso { 50% { opacity: 0.55; } }

.aviso { background: #ffffff; margin-top: 48px; padding: 56px 24px; border: 1px solid #e2e8f0; border-radius: 16px; text-align: center; }
.aviso h2, .convite h2 { font-size: 20px; font-weight: 600; color: #0f172a; }
.aviso p { max-width: 420px; margin: 8px auto 0; color: #475569; }
.aviso button { margin-top: 20px; }
.botao-azul, .botao-claro { height: 44px; padding: 0 20px; border-radius: 10px; font-size: 16px; font-weight: 500; }
.botao-azul { background: #0057ff; color: #ffffff; }
.botao-claro { border: 1px solid #e2e8f0; background: #ffffff; color: #334155; }
.botao-azul:hover, .convite a:hover { background: #0046cc; }
.botao-claro:hover, .ver-mais:hover { background: #f8fafc; }

.versoes { margin-top: 20px; }
.versao { scroll-margin-top: 60px; display: flex; flex-wrap: wrap; gap: 24px 40px; padding: 44px 0 10px; border-bottom: 1px solid #e2e8f0; }
.versao.com-mais { padding-bottom: 44px; }
.versao-dia { flex: 1 0 200px; }
.versao-dia h2 { font-size: 22px; font-weight: 600; line-height: 1.25; letter-spacing: -0.015em; color: #0f172a; }
.versao-linha { margin-top: 6px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 15px; color: #64748b; }
.versao-linha a { color: #475569; font-variant-numeric: tabular-nums; text-decoration: underline; text-underline-offset: 3px; }
.versao-linha a:hover { color: #0046cc; }
.recente { margin-top: 14px; display: inline-flex; padding: 3px 11px; border-radius: 999px; background: #0057ff; color: #ffffff; font-size: 13px; font-weight: 500; }
.arvore { flex: 999 1 520px; min-width: 0; }
article { display: flex; gap: 18px; }
.galho { flex: none; display: flex; flex-direction: column; align-items: center; width: 44px; }
.galho-icone { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #dbe6ff; border-radius: 12px; background: #f5f8ff; color: #0057ff; }
.galho-linha { flex: 1; width: 2px; background: #dbe6ff; }
article:last-of-type .galho-linha { background: transparent; }
.item { flex: 1; min-width: 0; padding-bottom: 34px; }
.item-topo { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; color: #64748b; }
.selo { padding: 2px 9px; border-radius: 999px; font-size: 13px; font-weight: 500; }
.selo.novo { background: #edf3ff; color: #0046cc; }
.selo.melhoria { background: #ecfdf5; color: #047857; }
.selo.correcao { background: #fffbeb; color: #92400e; }
h3 { margin-top: 7px; font-size: 18px; font-weight: 600; line-height: 1.35; color: #0f172a; }
.item-texto { margin-top: 5px; color: #475569; overflow-wrap: anywhere; }
.item-texto :deep(p) { max-width: 62ch; text-wrap: pretty; }
.item-texto :deep(strong) { font-weight: 600; }
.item-texto :deep(a) { color: #0057ff; text-decoration: underline; text-underline-offset: 3px; }
.item-texto :deep(ul), .item-texto :deep(ol) { margin-top: 10px; padding-left: 20px; max-width: 60ch; display: flex; flex-direction: column; gap: 4px; list-style: disc; }
.item-texto :deep(ol) { list-style: decimal; }
.item-texto :deep(img) { max-width: 100%; margin-top: 10px; border-radius: 10px; }
.ver-mais { margin-left: 62px; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff; color: #0046cc; font-size: 15px; font-weight: 500; text-align: left; }
.ver-mais svg { flex: none; }
.antigas { padding-top: 36px; text-align: center; }
.antigas button { height: 48px; padding: 0 24px; }
.antigas button:disabled { color: #64748b; cursor: default; }
.antigas p { margin-top: 12px; color: #b91c1c; }

.convite { margin-top: 56px; padding: 32px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px 40px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; }
.convite-texto { flex: 1 1 300px; }
.convite p { margin-top: 6px; color: #475569; }
.convite a { display: inline-flex; align-items: center; height: 48px; padding: 0 22px; border-radius: 10px; background: #0057ff; color: #ffffff; font-weight: 500; }

@media (max-width: 759px) {
  main { padding-top: calc(80px + 32px); }
  .convite { padding: 24px; }
  h1 { font-size: 36px; }
  .tipos { flex: 1 1 100%; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tipos button { height: 44px; }
  .procura { max-width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .esqueleto-item { animation: none; }
}
</style>
