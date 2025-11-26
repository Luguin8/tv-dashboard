document.addEventListener('DOMContentLoaded', () => {
    // Referencias DOM
    const mainContainer = document.getElementById('categories-container');
    const serverContainer = document.getElementById('server-grid'); // Nuevo contenedor Sidebar

    const btnAddMode = document.getElementById('btn-add-mode');
    const formContainer = document.getElementById('add-form-container');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');

    // Inputs
    const inputName = document.getElementById('input-name');
    const inputUrl = document.getElementById('input-url');
    const inputCategory = document.getElementById('input-category');

    // CARGAR LINKS AL INICIO
    loadLinks();

    // EVENTOS DEL FORMULARIO
    btnAddMode.addEventListener('click', () => {
        formContainer.classList.remove('hidden');
        btnAddMode.classList.add('hidden');
        inputName.focus();
    });

    btnCancel.addEventListener('click', () => {
        hideForm();
    });

    btnSave.addEventListener('click', () => {
        const name = inputName.value.trim();
        let url = inputUrl.value.trim();
        const category = inputCategory.value;

        if (!name || !url) return alert('Falta nombre o URL');
        if (!url.startsWith('http')) url = 'http://' + url; // Asumo http para local, o https

        saveLink({ name, url, category });
        hideForm();
        loadLinks();
    });

    function hideForm() {
        formContainer.classList.add('hidden');
        btnAddMode.classList.remove('hidden');
        inputName.value = '';
        inputUrl.value = '';
    }

    function saveLink(obj) {
        let links = JSON.parse(localStorage.getItem('martinTvLinks')) || [];
        links.push(obj);
        localStorage.setItem('martinTvLinks', JSON.stringify(links));
    }

    function deleteLinkByContent(linkToDelete) {
        let links = JSON.parse(localStorage.getItem('martinTvLinks')) || [];
        // Filtramos para quitar el que coincida
        const newLinks = links.filter(l => l.url !== linkToDelete.url || l.name !== linkToDelete.name);
        localStorage.setItem('martinTvLinks', JSON.stringify(newLinks));
        loadLinks();
    }

    function getFavicon(url) {
        try {
            const domain = new URL(url).hostname;
            return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
        } catch (e) {
            return 'https://via.placeholder.com/24';
        }
    }

    // LÓGICA DE ICONOS PARA SERVER (Mapeo manual)
    function getServerIcon(name) {
        const lowerName = name.toLowerCase();

        if (lowerName.includes('portainer') || lowerName.includes('docker')) return 'fa-brands fa-docker';
        if (lowerName.includes('adguard') || lowerName.includes('pihole')) return 'fa-solid fa-shield-halved';
        if (lowerName.includes('home') || lowerName.includes('dashboard')) return 'fa-solid fa-house-signal';
        if (lowerName.includes('memos') || lowerName.includes('notes')) return 'fa-solid fa-note-sticky';
        if (lowerName.includes('file') || lowerName.includes('browser')) return 'fa-solid fa-folder-open';
        if (lowerName.includes('kuma') || lowerName.includes('uptime')) return 'fa-solid fa-heart-pulse';
        if (lowerName.includes('proxmox')) return 'fa-solid fa-server';
        if (lowerName.includes('jellyfin') || lowerName.includes('plex')) return 'fa-solid fa-film';

        return 'fa-solid fa-server'; // Icono por defecto
    }

    function loadLinks() {
        mainContainer.innerHTML = '';
        serverContainer.innerHTML = ''; // Limpiamos sidebar

        const links = JSON.parse(localStorage.getItem('martinTvLinks')) || [];

        if (links.length === 0) {
            mainContainer.innerHTML = '<p style="text-align:center; color:#555;">No hay nada por aquí. ¡Añade algo!</p>';
            return;
        }

        // 1. Separar Server del resto
        const serverLinks = links.filter(l => l.category === 'Server');
        const mainLinks = links.filter(l => l.category !== 'Server');

        // --- RENDERIZAR MAIN (Izquierda) ---
        const categories = ['Deportes', 'Peliculas', 'Series', 'Otros'];
        const groups = {};
        categories.forEach(cat => groups[cat] = []);

        mainLinks.forEach(link => {
            const cat = link.category || 'Otros';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(link);
        });

        categories.forEach(cat => {
            const catLinks = groups[cat];
            if (catLinks && catLinks.length > 0) {
                const section = document.createElement('div');
                section.className = 'category-section';

                const title = document.createElement('div');
                title.className = 'category-title';
                title.textContent = cat === 'Peliculas' ? 'Películas' : cat;
                section.appendChild(title);

                const grid = document.createElement('div');
                grid.className = 'grid';

                catLinks.forEach(link => {
                    const card = document.createElement('div');
                    card.className = 'link-card';

                    const iconImg = document.createElement('img');
                    iconImg.src = getFavicon(link.url);
                    iconImg.className = 'site-icon';

                    const nameSpan = document.createElement('span');
                    nameSpan.className = 'site-name';
                    nameSpan.textContent = link.name;

                    const delBtn = createDeleteBtn(link); // Refactoricé el botón borrar

                    card.onclick = () => { window.location.href = link.url; };

                    card.appendChild(iconImg);
                    card.appendChild(nameSpan);
                    card.appendChild(delBtn);
                    grid.appendChild(card);
                });

                section.appendChild(grid);
                mainContainer.appendChild(section);
            }
        });

        // --- RENDERIZAR SERVER (Sidebar Derecha) ---
        if (serverLinks.length > 0) {
            document.getElementById('server-sidebar').classList.remove('hidden'); // Asegurarnos que se vea

            serverLinks.forEach(link => {
                const card = document.createElement('div');
                card.className = 'server-card';

                // Usamos FontAwesome
                const iconClass = getServerIcon(link.name);
                const icon = document.createElement('i');
                icon.className = iconClass;

                const nameSpan = document.createElement('span');
                nameSpan.className = 'server-name';
                nameSpan.textContent = link.name;

                const delBtn = createDeleteBtn(link);

                card.onclick = () => { window.location.href = link.url; };

                card.appendChild(icon);
                card.appendChild(nameSpan);
                card.appendChild(delBtn);
                serverContainer.appendChild(card);
            });
        } else {
            // Opcional: Ocultar sidebar si no hay servers, o mostrar mensaje vacío
            // serverContainer.innerHTML = '<p style="font-size:0.8rem; color:#555; text-align:center">Sin servicios</p>';
        }
    }

    // Helper para crear botón borrar
    function createDeleteBtn(link) {
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.innerHTML = '✕';
        delBtn.onclick = (e) => {
            e.stopPropagation();
            if (confirm('¿Borrar ' + link.name + '?')) deleteLinkByContent(link);
        };
        return delBtn;
    }
});