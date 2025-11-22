document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('link-grid');
    const btnAddMode = document.getElementById('btn-add-mode');
    const formContainer = document.getElementById('add-form-container');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const inputName = document.getElementById('input-name');
    const inputUrl = document.getElementById('input-url');

    // Cargar links guardados al iniciar
    loadLinks();

    // Mostrar formulario
    btnAddMode.addEventListener('click', () => {
        formContainer.classList.remove('hidden');
        btnAddMode.classList.add('hidden');
    });

    // Ocultar formulario
    btnCancel.addEventListener('click', () => {
        formContainer.classList.add('hidden');
        btnAddMode.classList.remove('hidden');
        clearInputs();
    });

    // Guardar nuevo link
    btnSave.addEventListener('click', () => {
        const name = inputName.value.trim();
        let url = inputUrl.value.trim();

        if (!name || !url) return alert('Completa ambos campos');

        // Asegurar que tenga https://
        if (!url.startsWith('http')) {
            url = 'https://' + url;
        }

        saveLink({ name, url });
        clearInputs();
        formContainer.classList.add('hidden');
        btnAddMode.classList.remove('hidden');
        loadLinks(); // Recargar la grilla
    });

    function saveLink(linkObj) {
        let links = JSON.parse(localStorage.getItem('myTvLinks')) || [];
        links.push(linkObj);
        localStorage.setItem('myTvLinks', JSON.stringify(links));
    }

    function deleteLink(index) {
        let links = JSON.parse(localStorage.getItem('myTvLinks')) || [];
        links.splice(index, 1);
        localStorage.setItem('myTvLinks', JSON.stringify(links));
        loadLinks();
    }

    function loadLinks() {
        grid.innerHTML = '';
        const links = JSON.parse(localStorage.getItem('myTvLinks')) || [];

        if (links.length === 0) {
            grid.innerHTML = '<p style="width:100%; color:#555;">No hay sitios guardados aún.</p>';
            return;
        }

        links.forEach((link, index) => {
            const card = document.createElement('div');
            card.className = 'link-card';

            // El texto del sitio
            const title = document.createElement('span');
            title.textContent = link.name;

            // Botón de borrar
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.innerHTML = '✕';
            delBtn.onclick = (e) => {
                e.stopPropagation(); // Evitar que abra el link al borrar
                if (confirm('¿Borrar ' + link.name + '?')) deleteLink(index);
            };

            // Acción al hacer clic en la tarjeta: Abrir link
            card.onclick = () => {
                window.location.href = link.url;
            };

            card.appendChild(delBtn);
            card.appendChild(title);
            grid.appendChild(card);
        });
    }

    function clearInputs() {
        inputName.value = '';
        inputUrl.value = '';
    }
});