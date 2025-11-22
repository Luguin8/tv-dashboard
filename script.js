document.addEventListener('DOMContentLoaded', () => {
    // Referencias DOM
    const container = document.getElementById('categories-container');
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
        if (!url.startsWith('http')) url = 'https://' + url;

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

    function loadLinks() {
        container.innerHTML = '';
        const links = JSON.parse(localStorage.getItem('martinTvLinks')) || [];

        if (links.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:#555;">No hay nada por aquí. ¡Añade algo!</p>';
            return;
        }

        // Agrupar por categorías
        const categories = ['Deportes', 'Peliculas', 'Series', 'Otros'];
        const groups = {};
        categories.forEach(cat => groups[cat] = []);

        links.forEach(link => {
            const cat = link.category || 'Otros';
            if (!groups[cat]) groups[cat] = []; // por si acaso
            groups[cat].push(link);
        });

        // Renderizar HTML
        categories.forEach(cat => {
            const catLinks = groups[cat];
            if (catLinks && catLinks.length > 0) {
                // Crear sección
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

                    const delBtn = document.createElement('button');
                    delBtn.className = 'delete-btn';
                    delBtn.innerHTML = '✕';
                    delBtn.onclick = (e) => {
                        e.stopPropagation();
                        if (confirm('¿Borrar ' + link.name + '?')) deleteLinkByContent(link);
                    };

                    card.onclick = () => { window.location.href = link.url; };

                    card.appendChild(iconImg);
                    card.appendChild(nameSpan);
                    card.appendChild(delBtn);
                    grid.appendChild(card);
                });

                section.appendChild(grid);
                container.appendChild(section);
            }
        });
    }
});