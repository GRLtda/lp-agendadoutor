<script setup>
import { RouterLink } from 'vue-router'
import logoInsta from '@/assets/logo_insta.svg'
import logoWhatsapp from '@/assets/logo_whatsapp.svg'
</script>

<template>
  <footer id="footer" class="landing-footer">
    <div class="footer-bg-logo">
      <img src="@/assets/logo_texto.svg" alt="" aria-hidden="true" width="632" height="315" loading="lazy" decoding="async" />
    </div>
    
    <div class="container footer-content">
      <div class="footer-col brand-col">
        <div class="logo-wrapper-footer">
          <img src="@/assets/logo_dark.svg" alt="Agenda Doutor" class="logo-footer-img" width="79" height="32" loading="lazy" decoding="async" />
        </div>
        <p class="brand-tagline">Transformando a gestão em todo o Brasil.</p>
        
        <iframe
          class="system-status"
          src="https://status.agendadoutor.com/badge?theme=light"
          title="Status dos serviços Agenda Doutor"
          width="250"
          height="30"
          frameborder="0"
          scrolling="no"
          style="color-scheme: normal"
        ></iframe>
      </div>
      
      <div class="footer-col links-col">
        <h4>Produto</h4>
        <a href="/#funcionalidades" data-track-click="footer_produto_funcionalidades">Funcionalidades</a>
        <a href="/#beneficios" data-track-click="footer_produto_beneficios">Benefícios</a>
        <a href="/login" data-track-click="footer_produto_area_cliente">Área do Cliente</a>
        <a href="/blog" data-track-click="footer_produto_blog">Blog</a>
      </div>
      
      <div class="footer-col links-col">
        <h4>Suporte</h4>
        <a href="https://wa.me/5511921923978" data-track-click="footer_suporte_central_ajuda">Central de Ajuda</a>
        <a href="https://wa.me/5511921923978" data-track-click="footer_suporte_fale_conosco">Fale Conosco</a>
        <a href="https://wa.me/5511921923978" data-track-click="footer_suporte_whatsapp">WhatsApp</a>
      </div>

      <div class="footer-col links-col">
        <h4>Legal</h4>
        <router-link to="/termos" data-track-click="footer_legal_termos">Termos de Uso</router-link>
        <router-link to="/diretrizes" data-track-click="footer_legal_diretrizes">Diretrizes</router-link>
        <router-link to="/privacidade" data-track-click="footer_legal_privacidade">Privacidade</router-link>
        <router-link to="/lgpd" data-track-click="footer_legal_lgpd">LGPD</router-link>
      </div>
    </div>
    
    <div class="footer-bottom container">
      <div class="copyright">
        © {{ new Date().getFullYear() }} Agenda Doutor. Todos os direitos reservados...
      </div>
      <div class="social-links">
          <a href="https://instagram.com/agendadoutor" data-track-click="footer_social_instagram" class="social-icon" aria-label="Instagram">
            <img :src="logoInsta" alt="" class="social-icon-img" width="20" height="20" />
          </a>
          <a href="https://wa.me/5511921923978" data-track-click="footer_social_whatsapp" target="_blank" rel="noopener noreferrer" class="social-icon" aria-label="WhatsApp">
            <img :src="logoWhatsapp" alt="" class="social-icon-img" width="20" height="20" />
          </a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.landing-footer {
  background: #f8fafc;
  color: #475569;
  padding: 10rem 0 2rem;
  position: relative;
  z-index: 10; /* Lower than CTA but establishes context */
  overflow: hidden;
  font-family: 'Inter', sans-serif;
  --primary: #2563eb;
}

.footer-bg-logo {
  position: absolute;
  top: 80%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 110%;
  pointer-events: none;
  z-index: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  mask-image: linear-gradient(to bottom, transparent 20%, black 30%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 20%, black 30%);
}
.footer-bg-logo img {
  width: 100%;
  height: auto;
  opacity: .026;
  filter: grayscale(100%) brightness(0);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.footer-content {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 4rem;
  margin-bottom: 4rem;
}

.brand-col {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.logo-wrapper-footer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-footer-img {
  height: 32px;
  width: auto;
}

.brand-tagline {
  font-size: 0.95rem;
  line-height: 1.6;
  max-width: 300px;
  color: #64748b;
}

.system-status {
  display: block;
  width: 250px;
  max-width: 100%;
  height: 30px;
  border: 0;
}

.footer-col h4 {
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1.5rem;
}

.links-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.links-col a {
  font-size: 0.95rem;
  color: #64748b;
  text-decoration: none;
  transition: 0.3s;
}

.links-col a:hover {
  color: var(--primary);
  transform: translateX(2px);
}

.footer-bottom {
  position: relative;
  z-index: 1;
  border-top: 1px solid #e2e8f0;
  padding-top: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #64748b;
}

.social-links {
  display: flex;
  gap: 1rem;
}
.social-icon {
  width: 40px;
  height: 40px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.3s, transform 0.3s;
}
.social-icon:hover {
  border-color: #bfdbfe;
  transform: translateY(-2px);
}
.social-icon-img {
  width: 20px;
  height: 20px;
  display: block;
  opacity: 0.62;
  transition: opacity 0.3s, transform 0.3s;
}
.social-icon:hover .social-icon-img {
  opacity: 0.95;
  transform: scale(1.03);
}

@media(max-width: 900px) {
  .landing-footer {
    padding-top: 6rem;
  }
  .footer-content {
    grid-template-columns: repeat(3, 1fr);
    row-gap: 3rem;
    column-gap: 1.5rem;
  }
  .brand-col {
    grid-column: span 3;
    text-align: left;
    align-items: flex-start;
    margin-bottom: 1rem;
  }
  .brand-tagline {
    margin: 0;
  }
  .footer-bottom {
    flex-direction: column-reverse;
    gap: 1.5rem;
    text-align: center;
  }
}

@media(max-width: 600px) {
  .landing-footer {
    padding-top: 6rem; /* More space for the bg logo */
    overflow: hidden; 
  }
  .footer-bg-logo {
    display: flex;
    width: 150%; /* Larger on mobile */
    top: 60%;
    opacity: 0.5; /* Slightly more visible if needed, or keep same opacity but larger */
  }
  .footer-content {
    grid-template-columns: 1fr 1fr;
    gap: 2.5rem 1rem;
    margin-bottom: 3rem;
    text-align: left;
  }
  .brand-col {
    grid-column: 1 / -1;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 2rem;
    margin-bottom: 0;
    align-items: flex-start; /* Ensure left alignment */
  }
  .links-col {
    align-items: flex-start;
  }
  
  .footer-col h4 {
    font-size: 0.85rem;
    margin-bottom: 1rem;
  }
  .links-col a {
    font-size: 0.9rem;
    padding: 0.2rem 0;
  }
}
</style>
