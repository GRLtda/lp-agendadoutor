<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import AppButton from './AppButton.vue'

// Destino externo opcional do "Começar agora" (ex.: cadastro com campanha na LP /evento).
// Sem valor, mantém a rota interna /register.
const props = defineProps({
  registerHref: { type: String, default: null },
  // Esconde o header (ex.: enquanto a seção escura da home ocupa o topo).
  // Ao rolar para cima ele reaparece; ao voltar a descer, some de novo.
  // Com o menu do celular aberto, ele continua visível.
  hidden: { type: Boolean, default: false },
})

const router = useRouter()
const route = useRoute()
const isMobileMenuOpen = ref(false)
const isScrolled = ref(false)
// Rolagem para cima revela o header mesmo quando props.hidden está ativo.
const isPeeking = ref(false)
let lastScrollY = 0
const isHidden = computed(() => props.hidden && !isPeeking.value && !isMobileMenuOpen.value)

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
  document.body.style.overflow = isMobileMenuOpen.value ? 'hidden' : ''
}

function handleScroll() {
  const y = window.scrollY
  isScrolled.value = y > 20
  const delta = y - lastScrollY
  // Pequena tolerância para não piscar com variações mínimas (trackpad, barra do celular).
  if (delta < -6) isPeeking.value = true
  else if (delta > 6) isPeeking.value = false
  if (Math.abs(delta) > 6) lastScrollY = y
}

function scrollToSection(id) {
  if (isMobileMenuOpen.value) toggleMobileMenu()
  // Se não estiver na home, vai para a home primeiro
  if (route.path !== '/') {
    router.push({ path: '/', hash: `#${id}` })
    return
  }

  const element = document.getElementById(id)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
    if (isMobileMenuOpen.value) toggleMobileMenu()
  }
}

onMounted(() => {
  lastScrollY = window.scrollY
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header
    data-track-section="menu"
    class="landing-header"
    :class="{ 'is-scrolled': isScrolled, 'is-hidden': isHidden }"
    :inert="isHidden"
  >
      <div class="header-container">
        <div class="logo">
          <router-link to="/" data-track-click="header_logo">
            <img src="@/assets/logo_dark.svg" alt="Agenda Doutor" width="79" height="32" fetchpriority="high" />
          </router-link>
        </div>

        <nav class="desktop-nav" aria-label="Menu principal">
          <a href="/#funcionalidades" data-track-click="header_menu_funcionalidades" @click.prevent="scrollToSection('funcionalidades')">Funcionalidades</a>
          <a href="/#beneficios" data-track-click="header_menu_beneficios" @click.prevent="scrollToSection('beneficios')">Benefícios</a>
          <a href="/#faq" data-track-click="header_menu_faq" @click.prevent="scrollToSection('faq')">FAQ</a>
          <a href="/blog" data-track-click="header_menu_blog" :aria-current="route.path.startsWith('/blog') ? 'page' : undefined">Blog</a>
          <a href="/#footer" data-track-click="header_menu_contato" @click.prevent="scrollToSection('footer')">Contato</a>
        </nav>

        <div class="header-actions">
          <AppButton to="/login" variant="ghost" size="md" data-track-click="header_login">Login</AppButton>
          <AppButton :to="props.registerHref ? null : '/register'" :href="props.registerHref" variant="primary" size="md" data-track-click="header_register_comecar_agora">
            Começar agora
          </AppButton>
        </div>

        <!-- Mobile Toggle -->
        <button
          class="mobile-toggle"
          type="button"
          :aria-label="isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-navigation"
          @click="toggleMobileMenu"
        >
          <Menu v-if="!isMobileMenuOpen" />
          <X v-else />
        </button>
      </div>

      <!-- Mobile Menu -->
      <div v-if="isMobileMenuOpen" id="mobile-navigation" class="mobile-menu">
        <nav aria-label="Menu principal">
          <a href="/#funcionalidades" data-track-click="mobile_menu_funcionalidades" @click.prevent="scrollToSection('funcionalidades')">Funcionalidades</a>
          <a href="/#beneficios" data-track-click="mobile_menu_beneficios" @click.prevent="scrollToSection('beneficios')">Benefícios</a>
          <a href="/#faq" data-track-click="mobile_menu_faq" @click.prevent="scrollToSection('faq')">FAQ</a>
          <a href="/blog" data-track-click="mobile_menu_blog">Blog</a>
          <div class="mobile-actions-list">
            <AppButton to="/login" variant="outline" size="lg" class="mobile-full" data-track-click="mobile_menu_login">Login</AppButton>
            <AppButton :to="props.registerHref ? null : '/register'" :href="props.registerHref" variant="primary" size="lg" class="mobile-full" data-track-click="mobile_menu_register_comecar_agora">
              Começar agora
            </AppButton>
          </div>
        </nav>
      </div>
    </header>
</template>

<style scoped>
/* Header Styles moved from LandingView.vue */
.landing-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 80px;
  display: flex;
  align-items: center;
  z-index: 100;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
}
.landing-header.is-hidden {
  transform: translateY(-110%);
  opacity: 0;
  pointer-events: none;
}
.landing-header.is-scrolled {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0,0,0,0.05);
  height: 60px;
}
/* No celular o blur refeito a cada frame pesava no scroll: fundo quase opaco */
@media (max-width: 899px) {
  .landing-header.is-scrolled {
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: none;
  }
}
.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  position: relative; /* Context for absolute nav */
}
.logo { display: flex; align-items: center; gap: 0.75rem; font-weight: 700; font-size: 1.25rem; color: #0f172a; }

.desktop-nav { 
  display: flex; 
  gap: 2rem; 
  align-items: center; 
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}
.desktop-nav a { font-weight: 500; font-size: 0.95rem; color: #475569; position: relative; cursor: pointer; text-decoration: none; }
.desktop-nav a:hover { color: var(--primary); }

.header-actions { display: flex; align-items: center; gap: 0.75rem; }

.mobile-toggle { display: none; background: none; border: none; cursor: pointer; color: #0f172a; }

/* Mobile Menu */
.mobile-menu {
  position: absolute; top: 100%; left: 0; right: 0;
  background: white; padding: 2rem;
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
  display: flex; flex-direction: column; gap: 1rem;
}
.mobile-menu nav > a { font-size: 1.1rem; padding: 0.5rem 0; border-bottom: 1px solid #f1f5f9; display: block; text-decoration: none; color: #1e293b; }
.mobile-actions-list { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem; }
.mobile-full { width: 100%; text-align: center; }

@media(max-width: 900px) {
  .desktop-nav, .header-actions { display: none; }
  .mobile-toggle { display: block; }
}
</style>
