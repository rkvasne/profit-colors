// Funções utilitárias compartilhadas
import { resolveLanguage } from './color-core.js';

// --- I18N (Internationalization) ---
const translations = {
    'pt-BR': {
        // Shared / Nav
        'nav.features': 'Recursos',
        'nav.developer': 'Desenvolvedor',
        'nav.github': 'GitHub',
        'nav.open_app': 'Abrir App',
        'nav.home': 'Início',

        // Index.html specific
        'hero.badge': 'Atualização v0.2.0',
        'hero.title_prefix': 'Customize seu',
        'hero.title_suffix': 'como um Profissional',
        'hero.subtitle': 'Evite tentativa e erro: selecione a cor e gere o código inteiro do Profit rapidamente (RGB, Hex e seletor visual).',
        'hero.cta_primary': 'Abrir Conversor',
        'hero.cta_secondary': 'Ver Código Fonte',
        'features.title': 'Feito para usar no dia a dia',
        'features.subtitle': 'Tudo o que você precisa para padronizar as cores do seu setup',
        'features.card1.title': 'Conversão Bidirecional',
        'features.card1.desc': 'Converta nos dois sentidos entre RGB, Hex, RGB String e o código inteiro do ProfitChart (0–16777215) ou use o seletor visual.',
        'features.card2.title': 'Histórico Inteligente',
        'features.card2.desc': 'Suas últimas cores ficam salvas no navegador para reaproveitar no setup.',
        'features.card3.title': '100% Responsivo',
        'features.card3.desc': 'Use no PC do trading ou no celular: funciona igual em qualquer tela.',
        'features.card4.title': 'Open Source',
        'features.card4.desc': 'Código aberto, simples e auditável. Sem trackers e sem coleta de dados.',
        'faq.title': 'Perguntas Frequentes',
        'faq.subtitle': 'Dúvidas comuns sobre o uso da ferramenta',
        'faq.q1': 'Preciso instalar algo?',
        'faq.a1': 'Não. É só abrir e usar no navegador.',
        'faq.q2': 'Funciona offline?',
        'faq.a2': 'O aplicativo roda 100% no navegador, mas não possui Service Worker offline — fontes (Google Fonts) e ícones (Font Awesome) dependem de conexão ou do cache HTTP do navegador.',
        'faq.q3': 'Funciona em qualquer versão do ProfitChart?',
        'faq.a3': 'Sim. O código gerado é o valor inteiro usado pelo ProfitChart para cores.',
        'faq.q4': 'O que fica salvo?',
        'faq.a4': 'Apenas o histórico de cores (colorHistory) e sua preferência de idioma (profit_lang) no localStorage do navegador. Nada é enviado para servidores.',
        'faq.q5': 'O ProfitColors é gratuito?',
        'faq.a5': 'Sim. O projeto é gratuito e de código aberto. Você pode usar à vontade e contribuir no GitHub.',
        'dev.role': 'Full Stack Developer & Trader',
        'dev.bio_prefix': 'Especialista em criar ferramentas que unem produtividade e design. Criador do',
        'dev.bio_and': 'e',
        'dev.bio_suffix': 'Focado em simplicidade e usabilidade.',
        'dev.contact': 'Contato',
        'footer.developed_by': 'Desenvolvido com 💙 por',
        'footer.privacy': 'Sem login. Sem telemetria. Seus dados ficam no seu navegador.',
        'footer.disclaimer': 'Este projeto não possui afiliação oficial com a Nelogica.',

        // App.html specific
        'app.title': 'Conversor RGB',
        'app.share': 'Compartilhar',
        'shortcuts.title': 'Atalhos de Teclado',
        'shortcuts.copy': 'Copiar Código',
        'shortcuts.hex': 'Ir para Hex',
        'shortcuts.rgb': 'Ir para RGB',
        'shortcuts.reset': 'Resetar',
        'input.hex': 'Hex Code',
        'input.rgb_string': 'RGB String',
        'input.profit_code': 'Código Profit',
        'preview.title': 'Cor Atual',
        'preview.copy': 'Copiar Código Profit',
        'result.profit': 'Profit:',
        'accordion.default': 'Cores Padrão ProfitChart',
        'accordion.table': 'Tabela de Cores (Hue)',
        'history.title': 'Histórico Recente',
        'history.save_error': 'Não foi possível salvar o histórico',
        'tooltip.title': 'Atalhos de Teclado',
        'tooltip.copy': 'Copiar Código',
        'tooltip.hex': 'Focar Hex',
        'tooltip.rgb': 'Focar R/G/B',
        'tooltip.reset': 'Limpar/Resetar',
        'copy.success': 'Copiado!',
        'copy.profit_success': 'Código Profit copiado!',
        'copy.error': 'Não foi possível copiar',
        'share.title': 'ProfitColors',
        'share.text': 'Converta cores RGB para o ProfitChart',
        'share.copied': 'Link copiado!'
    },
    'en': {
        // Shared / Nav
        'nav.features': 'Features',
        'nav.developer': 'Developer',
        'nav.github': 'GitHub',
        'nav.open_app': 'Open App',
        'nav.home': 'Home',

        // Index.html specific
        'hero.badge': 'Update v0.2.0',
        'hero.title_prefix': 'Customize your',
        'hero.title_suffix': 'like a Pro',
        'hero.subtitle': 'Avoid trial and error: select the color and generate the full Profit code quickly (RGB, Hex and visual picker).',
        'hero.cta_primary': 'Open Converter',
        'hero.cta_secondary': 'View Source Code',
        'features.title': 'Made for daily use',
        'features.subtitle': 'Everything you need to standardize your setup colors',
        'features.card1.title': 'Bidirectional Conversion',
        'features.card1.desc': 'Convert both ways between RGB, Hex, RGB String and the ProfitChart integer code (0–16777215) or use the visual picker.',
        'features.card2.title': 'Smart History',
        'features.card2.desc': 'Your last colors are saved in the browser to reuse in your setup.',
        'features.card3.title': '100% Responsive',
        'features.card3.desc': 'Use on your trading PC or mobile: works the same on any screen.',
        'features.card4.title': 'Open Source',
        'features.card4.desc': 'Open source, simple and auditable. No trackers and no data collection.',
        'faq.title': 'Frequently Asked Questions',
        'faq.subtitle': 'Common questions about using the tool',
        'faq.q1': 'Do I need to install anything?',
        'faq.a1': 'No. Just open and use in your browser.',
        'faq.q2': 'Does it work offline?',
        'faq.a2': 'The app runs 100% in the browser, but has no offline Service Worker — fonts (Google Fonts) and icons (Font Awesome) depend on connectivity or the browser HTTP cache.',
        'faq.q3': 'Does it work on any ProfitChart version?',
        'faq.a3': 'Yes. The generated code is the integer value used by ProfitChart for colors.',
        'faq.q4': 'What is saved?',
        'faq.a4': 'Only the color history (colorHistory) and your language preference (profit_lang) in browser localStorage. Nothing is sent to servers.',
        'faq.q5': 'Is ProfitColors free?',
        'faq.a5': 'Yes. The project is free and open source. You can use it freely and contribute on GitHub.',
        'dev.role': 'Full Stack Developer & Trader',
        'dev.bio_prefix': 'Specialist in creating tools that combine productivity and design. Creator of',
        'dev.bio_and': 'and',
        'dev.bio_suffix': 'Focused on simplicity and usability.',
        'dev.contact': 'Contact',
        'footer.developed_by': 'Developed with 💙 by',
        'footer.privacy': 'No login. No telemetry. Your data stays in your browser.',
        'footer.disclaimer': 'This project has no official affiliation with Nelogica.',

        // App.html specific
        'app.title': 'RGB Converter',
        'app.share': 'Share',
        'shortcuts.title': 'Keyboard Shortcuts',
        'shortcuts.copy': 'Copy Code',
        'shortcuts.hex': 'Go to Hex',
        'shortcuts.rgb': 'Go to RGB',
        'shortcuts.reset': 'Reset',
        'input.hex': 'Hex Code',
        'input.rgb_string': 'RGB String',
        'input.profit_code': 'Profit Code',
        'preview.title': 'Current Color',
        'preview.copy': 'Copy Profit Code',
        'result.profit': 'Profit:',
        'accordion.default': 'ProfitChart Default Colors',
        'accordion.table': 'Color Table (Hue)',
        'history.title': 'Recent History',
        'history.save_error': 'Could not save history',
        'tooltip.title': 'Keyboard Shortcuts',
        'tooltip.copy': 'Copy Code',
        'tooltip.hex': 'Focus Hex',
        'tooltip.rgb': 'Focus R/G/B',
        'tooltip.reset': 'Clear/Reset',
        'copy.success': 'Copied!',
        'copy.profit_success': 'Profit code copied!',
        'copy.error': 'Could not copy',
        'share.title': 'ProfitColors',
        'share.text': 'Convert RGB colors for ProfitChart',
        'share.copied': 'Link copied!'
    }
};

const SUPPORTED_LANGS = Object.keys(translations);
const DEFAULT_LANG = 'pt-BR';

function readStoredLang() {
    try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem('profit_lang') : null;
    } catch {
        return null;
    }
}

function writeStoredLang(lang) {
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('profit_lang', lang);
        }
    } catch {
        // Fallback em memória quando localStorage não estiver disponível
    }
}

let currentLang = resolveLanguage(readStoredLang(), SUPPORTED_LANGS, DEFAULT_LANG);

export function t(key, fallback = '') {
    return translations[currentLang]?.[key] || fallback;
}

export function updateLanguage(lang) {
    const safeLang = resolveLanguage(lang, SUPPORTED_LANGS, DEFAULT_LANG);
    currentLang = safeLang;
    writeStoredLang(safeLang);
    document.documentElement.lang = safeLang;
    
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        langToggle.textContent = safeLang === 'pt-BR' ? 'EN' : 'PT';
    }

    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (key && Object.prototype.hasOwnProperty.call(translations[safeLang], key)) {
            element.textContent = translations[safeLang][key];
        }
    });

    // Translate attributes (title)
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
        const key = element.getAttribute('data-i18n-title');
        if (key && Object.prototype.hasOwnProperty.call(translations[safeLang], key)) {
            element.setAttribute('title', translations[safeLang][key]);
        }
    });
}

function fallbackCopyText(text) {
    if (typeof document === 'undefined' || !document.body) {
        return false;
    }

    const textarea = document.createElement('textarea');
    textarea.value = String(text ?? '');
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    let copied = false;
    try {
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        copied = typeof document.execCommand === 'function' && document.execCommand('copy');
    } catch {
        copied = false;
    } finally {
        if (textarea.parentNode) {
            textarea.parentNode.removeChild(textarea);
        }
    }
    return Boolean(copied);
}

// Copiar para clipboard com feedback
export function copyToClipboard(text, messageKey = 'copy.success') {
    const message = translations[currentLang]?.[messageKey] || translations[currentLang]?.['copy.success'] || 'Copiado!';
    const errorMsg = translations[currentLang]?.['copy.error'] || 'Não foi possível copiar';
    const value = String(text ?? '');

    const canUseClipboardApi =
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function' &&
        (typeof window === 'undefined' || window.isSecureContext !== false);

    if (canUseClipboardApi) {
        try {
            navigator.clipboard.writeText(value)
                .then(() => {
                    showCopyMessage(message);
                })
                .catch(() => {
                    showCopyMessage(fallbackCopyText(value) ? message : errorMsg);
                });
            return;
        } catch {
            // Segue para o fallback legado
        }
    }

    showCopyMessage(fallbackCopyText(value) ? message : errorMsg);
}

let copyMessageTimer = null;

// Mostrar mensagem toast
export function showCopyMessage(msg) {
    const messageEl = document.getElementById('copyMessage');
    if (!messageEl) return;

    if (copyMessageTimer !== null) {
        clearTimeout(copyMessageTimer);
    }

    messageEl.textContent = msg;
    messageEl.classList.add('show');

    copyMessageTimer = setTimeout(() => {
        messageEl.classList.remove('show');
        copyMessageTimer = null;
    }, 2000);
}

// Compartilhar URL
export function shareUrl() {
    const title = translations[currentLang]?.['share.title'] || 'ProfitColors';
    const text = translations[currentLang]?.['share.text'] || 'Converta cores RGB para o ProfitChart';
    
    if (navigator.share) {
        navigator.share({
            title: title,
            text: text,
            url: window.location.href
        }).catch(() => {
            copyToClipboard(window.location.href, 'share.copied');
        });
    } else {
        copyToClipboard(window.location.href, 'share.copied');
    }
}

// Lógica da FAQ na Landing Page e Init Geral
document.addEventListener('DOMContentLoaded', () => {
    // Init language
    updateLanguage(currentLang);
    
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        langToggle.addEventListener('click', () => {
            const newLang = currentLang === 'pt-BR' ? 'en' : 'pt-BR';
            updateLanguage(newLang);
        });
    }

    const shareBtn = document.getElementById('shareButton');
    shareBtn?.addEventListener('click', shareUrl);

    // FAQ
    const faqItems = document.querySelectorAll('.faq-item');
    function toggleFaqItem(item) {
        const willOpen = !item.classList.contains('active');
        faqItems.forEach(other => {
            const isOpen = other === item && willOpen;
            other.classList.toggle('active', isOpen);
            other.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    faqItems.forEach(item => {
        item.addEventListener('click', () => {
            toggleFaqItem(item);
        });
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFaqItem(item);
            }
        });
    });

    // Atualizar ano copyright
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});
