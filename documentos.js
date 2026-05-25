/* ==========================================
   SCRIPT PARA PÁGINA DE DOCUMENTOS
   CON FILTROS DINÁMICOS DESDE GOOGLE SHEETS
   Y BUSCADOR EN TIEMPO REAL
   VERSIÓN CON VALIDACIÓN DE ENLACES DE DESCARGA
========================================== */

// ========== CONFIGURACIÓN DE GOOGLE SHEETS ==========
const SHEETS_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQGmgC3nKfqVGVG5xj72qDqoN5d1VrqPTYgV2NwAcZfNMy6RIVam8J2PkzZ_iWpOK4aug_cvNDe5LDp/pub?gid=0&single=true&output=csv';

// ========== ELEMENTOS DEL DOM ==========
const grid = document.getElementById('documentsGrid');
const filtersContainer = document.getElementById('filtersContainer');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');

let documentos = [];
let categoriasUnicas = [];
let filtroActual = 'todos';
let busquedaActual = '';

// ========== FUNCIÓN PARA VALIDAR ENLACE DEL DOCUMENTO ==========
function validarEnlaceDocumento(enlace) {
    if (!enlace || enlace.trim() === '') {
        return false;
    }
    // Verificar si parece un enlace válido (que no sea la página actual)
    const enlaceLimpio = enlace.trim().toLowerCase();
    if (enlaceLimpio === 'index.html' || 
        enlaceLimpio === 'documentos.html' ||
        enlaceLimpio === '' ||
        enlaceLimpio === '#') {
        return false;
    }
    return true;
}

// ========== FUNCIÓN PARA MANEJAR LA DESCARGA CON VALIDACIÓN ==========
function manejarDescarga(event, doc) {
    event.preventDefault();
    event.stopPropagation();
    
    const enlace = doc.archivo;
    
    if (!validarEnlaceDocumento(enlace)) {
        mostrarNotificacion(
            'Documento no disponible', 
            `Lo sentimos, "${doc.titulo || 'este documento'}" no está disponible en este momento.`,
            'error'
        );
        return false;
    }
    
    const enlaceCompleto = enlace.startsWith('http') ? enlace : enlace;
    
    // Verificar si el recurso existe antes de descargar
    fetch(enlaceCompleto, { method: 'HEAD' })
        .then(response => {
            if (response.ok) {
                const link = document.createElement('a');
                link.href = enlaceCompleto;
                link.download = '';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                mostrarNotificacion(
                    'Descarga iniciada', 
                    `Descargando "${doc.titulo || 'documento'}"...`,
                    'success'
                );
            } else {
                mostrarNotificacion(
                    'Documento no encontrado', 
                    `No pudimos encontrar "${doc.titulo || 'este documento'}". Por favor, contacta al administrador.`,
                    'error'
                );
            }
        })
        .catch(() => {
            mostrarNotificacion(
                'Error de conexión', 
                `No se pudo acceder a "${doc.titulo || 'este documento'}". Verifica tu conexión o intenta más tarde.`,
                'error'
            );
        });
    
    return false;
}

// ========== FUNCIÓN PARA MOSTRAR NOTIFICACIONES ELEGANTES ==========
function mostrarNotificacion(titulo, mensaje, tipo = 'info') {
    const notificacionExistente = document.querySelector('.custom-notification');
    if (notificacionExistente) {
        notificacionExistente.remove();
    }
    
    const notificacion = document.createElement('div');
    notificacion.className = `custom-notification ${tipo}`;
    
    let icono = '';
    switch(tipo) {
        case 'success':
            icono = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icono = '<i class="fas fa-exclamation-triangle"></i>';
            break;
        default:
            icono = '<i class="fas fa-info-circle"></i>';
    }
    
    notificacion.innerHTML = `
        <div class="notification-content">
            ${icono}
            <div class="notification-text">
                <strong>${titulo}</strong>
                <p>${mensaje}</p>
            </div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        </div>
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.classList.add('show');
    }, 10);
    
    const closeBtn = notificacion.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notificacion.classList.remove('show');
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    });
    
    setTimeout(() => {
        if (notificacion.parentElement) {
            notificacion.classList.remove('show');
            setTimeout(() => {
                if (notificacion.parentElement) {
                    notificacion.remove();
                }
            }, 300);
        }
    }, 4000);
}

// ========== FUNCIÓN PARA EXTRAER CATEGORÍAS ÚNICAS ==========
function extraerCategorias() {
    const categorias = new Set();
    categorias.add('todos');
    documentos.forEach(doc => {
        if (doc.categoria && doc.categoria.trim() !== '') {
            categorias.add(doc.categoria);
        }
    });
    return Array.from(categorias);
}

// ========== FUNCIÓN PARA RENDERIZAR FILTROS DINÁMICOS ==========
function renderizarFiltros() {
    if (!filtersContainer) return;
    
    const getNombreCategoria = (cat) => {
        if (cat === 'todos') return 'Todos';
        const nombres = {
            'preuniversitario': 'Preuniversitario',
            'universitario': 'Universitario',
            'formulas': 'Fórmulas',
            'simulacros': 'Simulacros',
            'solucionarios': 'Solucionarios'
        };
        return nombres[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
    };
    
    let html = '';
    categoriasUnicas.forEach(cat => {
        const nombreMostrar = getNombreCategoria(cat);
        const activeClass = (filtroActual === cat) ? 'active' : '';
        html += `<button class="filter-btn ${activeClass}" data-filter="${cat}">${nombreMostrar}</button>`;
    });
    
    filtersContainer.innerHTML = html;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filtroActual = btn.getAttribute('data-filter');
            renderizarDocumentos();
        });
    });
}

// ========== FUNCIÓN PARA OBTENER SÍMBOLO MATEMÁTICO SEGÚN CATEGORÍA ==========
function getMathSymbol(categoria) {
    const symbols = {
        'preuniversitario': '∑',
        'universitario': '∫',
        'formulas': 'π',
        'simulacros': '√',
        'solucionarios': '∞'
    };
    return symbols[categoria] || 'Σ';
}

// ========== FUNCIÓN PARA OBTENER ÍCONO SEGÚN CATEGORÍA ==========
function getCategoryIcon(categoria) {
    const icons = {
        'preuniversitario': 'fa-graduation-cap',
        'universitario': 'fa-university',
        'formulas': 'fa-square-root-alt',
        'simulacros': 'fa-file-alt',
        'solucionarios': 'fa-check-double'
    };
    return icons[categoria] || 'fa-book';
}

// ========== FUNCIÓN PARA VERIFICAR SI EL DOCUMENTO ESTÁ DISPONIBLE ==========
function isDocumentoDisponible(doc) {
    return validarEnlaceDocumento(doc.archivo);
}

// ========== FUNCIÓN PARA ESCAPAR HTML ==========
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ========== FUNCIÓN PARA RENDERIZAR DOCUMENTOS ==========
function renderizarDocumentos() {
    if (!grid) return;
    
    let documentosFiltrados = filtroActual === 'todos' 
        ? documentos 
        : documentos.filter(doc => doc.categoria === filtroActual);
    
    if (busquedaActual.trim() !== '') {
        const busquedaLower = busquedaActual.toLowerCase().trim();
        documentosFiltrados = documentosFiltrados.filter(doc => 
            doc.titulo && doc.titulo.toLowerCase().includes(busquedaLower)
        );
    }
    
    if (documentosFiltrados.length === 0) {
        grid.innerHTML = `
            <div style="text-align:center; padding:60px; grid-column:1/-1;">
                <i class="fas fa-search" style="font-size:48px; color:var(--lambda-gold); opacity:0.5;"></i>
                <p style="margin-top:15px; color:var(--gray);">No se encontraron documentos${busquedaActual ? ` con "${busquedaActual}"` : ' en esta categoría'}</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    documentosFiltrados.forEach((doc, index) => {
        let categoriaNombre = '';
        switch(doc.categoria) {
            case 'preuniversitario': categoriaNombre = 'Preuniversitario'; break;
            case 'universitario': categoriaNombre = 'Universitario'; break;
            case 'formulas': categoriaNombre = 'Fórmulas'; break;
            case 'simulacros': categoriaNombre = 'Simulacros'; break;
            case 'solucionarios': categoriaNombre = 'Solucionarios'; break;
            default: categoriaNombre = doc.categoria || 'Recurso';
        }
        
        const mathSymbol = getMathSymbol(doc.categoria);
        const categoryIcon = getCategoryIcon(doc.categoria);
        const disponible = isDocumentoDisponible(doc);
        
        html += `
            <div class="doc-card ${!disponible ? 'documento-no-disponible' : ''}" data-categoria="${doc.categoria}" data-index="${index}">
                <div class="doc-card-header">
                    <div class="doc-category-wrapper">
                        <div class="doc-category-icon">
                            <i class="fas ${categoryIcon}"></i>
                        </div>
                        <span class="doc-category">${escapeHTML(categoriaNombre)}</span>
                    </div>
                    <span class="doc-math-symbol" aria-hidden="true">${mathSymbol}</span>
                </div>
                <div class="doc-card-body">
                    <h3 class="doc-title">${escapeHTML(doc.titulo || '')}</h3>
                    ${doc.subtitulo ? `<div class="doc-subtitle">${escapeHTML(doc.subtitulo)}</div>` : ''}
                    <p class="doc-description">${escapeHTML(doc.descripcion || '')}</p>
                    <div class="doc-meta">
                        <span><i class="fas fa-file-alt"></i> ${doc.paginas || 0} páginas</span>
                        <span><i class="fas fa-database"></i> ${escapeHTML(doc.tamaño || '')}</span>
                    </div>
                    ${disponible ? 
                        `<button class="btn-download-doc" data-documento-index="${index}">
                            <i class="fas fa-download" aria-hidden="true"></i>
                            Descargar
                        </button>` :
                        `<button class="btn-download-doc btn-disabled" disabled>
                            <i class="fas fa-ban" aria-hidden="true"></i>
                            No disponible
                        </button>`
                    }
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    
    document.querySelectorAll('.btn-download-doc[data-documento-index]').forEach(btn => {
        const index = parseInt(btn.getAttribute('data-documento-index'));
        const doc = documentosFiltrados[index];
        if (doc && validarEnlaceDocumento(doc.archivo)) {
            btn.addEventListener('click', (e) => manejarDescarga(e, doc));
        }
    });
    
    initScrollAnimations();
}

// ========== CARGAR DATOS DESDE GOOGLE SHEETS ==========
async function cargarDesdeSheets() {
    try {
        if (grid) grid.innerHTML = '<div style="text-align:center; padding:40px; grid-column:1/-1;">Cargando material académico... </div>';
        
        const response = await fetch(SHEETS_URL);
        const csvText = await response.text();
        
        documentos = parseCSV(csvText);
        categoriasUnicas = extraerCategorias();
        renderizarFiltros();
        renderizarDocumentos();
        
        console.log(`✅ Cargados ${documentos.length} documentos desde Google Sheets`);
        
    } catch (error) {
        console.error('❌ Error al cargar desde Google Sheets:', error);
        if (grid) grid.innerHTML = '<div style="text-align:center; padding:40px; color:red;">Error al cargar los documentos. Por favor, recarga la página.</div>';
    }
}

// ========== FUNCIÓN PARA CONVERTIR CSV A OBJETOS ==========
function parseCSV(csvText) {
    const lines = csvText.split(/\r?\n/);
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.replace(/^["']|["']$/g, '').trim());
    const resultados = [];
    
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        
        const values = [];
        let currentValue = '';
        let insideQuotes = false;
        
        for (let char of lines[i]) {
            if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === ',' && !insideQuotes) {
                values.push(currentValue.trim());
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        values.push(currentValue.trim());
        
        const cleanValues = values.map(v => v.replace(/^["']|["']$/g, ''));
        
        const doc = {};
        headers.forEach((header, index) => {
            if (index < cleanValues.length) {
                doc[header] = cleanValues[index];
            } else {
                doc[header] = '';
            }
        });
        
        if (doc.paginas) doc.paginas = parseInt(doc.paginas) || 0;
        resultados.push(doc);
    }
    
    return resultados;
}

// ========== INICIALIZAR BUSCADOR ==========
function initSearch() {
    if (!searchInput) return;
    
    const handleSearch = () => {
        busquedaActual = searchInput.value;
        if (clearSearch) {
            clearSearch.style.display = busquedaActual ? 'block' : 'none';
        }
        renderizarDocumentos();
    };
    
    searchInput.addEventListener('input', handleSearch);
    
    if (clearSearch) {
        clearSearch.addEventListener('click', () => {
            searchInput.value = '';
            busquedaActual = '';
            clearSearch.style.display = 'none';
            renderizarDocumentos();
        });
    }
}

// ========== MODAL DE APOYO (QR) ==========
const modal = document.getElementById('modalQR');
const btnSupport = document.getElementById('btnSupport');
const closeModal = document.getElementById('closeModal');

function initSupportModal() {
    if (!btnSupport || !modal || !closeModal) return;
    
    btnSupport.addEventListener('click', () => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    closeModal.addEventListener('click', () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ========== NAVBAR SCROLL ==========
const navbar = document.querySelector('.navbar');
const backToTopBtn = document.getElementById('backToTop');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const menu = document.querySelector('.menu');

function handleNavbarScroll() {
    if (navbar) {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
}

function handleBackToTopVisibility() {
    if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', window.scrollY > 400);
    }
}

let ticking = false;

function onScroll() {
    if (!ticking) {
        requestAnimationFrame(() => {
            handleNavbarScroll();
            handleBackToTopVisibility();
            ticking = false;
        });
        ticking = true;
    }
}

function initMobileMenu() {
    if (!mobileMenuBtn || !menu) return;

    mobileMenuBtn.addEventListener('click', () => {
        const icon = mobileMenuBtn.querySelector('i');
        const isActive = menu.classList.toggle('active');
        
        if (icon) {
            icon.classList.toggle('fa-times', isActive);
            icon.classList.toggle('fa-bars', !isActive);
        }
        
        mobileMenuBtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        document.body.classList.toggle('menu-open', isActive);
    });
}

function initBackToTop() {
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function initScrollAnimations() {
    const cards = document.querySelectorAll('.doc-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
}

// ========== INICIALIZACIÓN PRINCIPAL ==========
async function init() {
    await cargarDesdeSheets();
    initSearch();
    initSupportModal();
    window.addEventListener('scroll', onScroll, { passive: true });
    handleNavbarScroll();
    handleBackToTopVisibility();
    initMobileMenu();
    initBackToTop();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}