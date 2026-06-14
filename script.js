document.addEventListener('DOMContentLoaded', () => {
    // Standard Placeholder setup
    const defaults = [
        { id: 1, url: 'https://picsum.photos/id/15/800/800', date: '2026-06-12', category: 'travel' },
        { id: 2, url: 'https://picsum.photos/id/1062/800/800', date: '2026-06-10', category: 'nature' },
        { id: 3, url: 'https://picsum.photos/id/1025/800/800', date: '2026-05-14', category: 'personal' }
    ];

    let images = JSON.parse(localStorage.getItem('pastel_gallery_imgs')) || defaults;
    let currentViewMode = 'date'; 
    let activeLightboxIndex = -1;
    let filteredImages = [...images]; 

    const container = document.getElementById('gallery-container');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const searchBar = document.getElementById('searchBar');
    const dateInput = document.getElementById('imgDate');

    // Auto set date picker to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // --- RENDER FUNCTION ---
    function renderGallery() {
        container.innerHTML = '';
        const searchKeyword = searchBar.value.toLowerCase().trim();
        filteredImages = images.filter(img => img.category.toLowerCase().includes(searchKeyword));

        if (filteredImages.length === 0) {
            container.innerHTML = `<p style="text-align:center; color: #a0aba8; width:100%; padding: 40px;">No memories found in this section.</p>`;
            return;
        }

        const groupings = {};
        filteredImages.forEach(img => {
            const key = currentViewMode === 'date' ? img.date : img.date.substring(0, 7); 
            if (!groupings[key]) groupings[key] = [];
            groupings[key].push(img);
        });

        Object.keys(groupings).sort().reverse().forEach(key => {
            const section = document.createElement('section');
            section.className = 'gallery-section';

            let headerTitleStr = key;
            if (currentViewMode === 'month') {
                const dateOptions = { month: 'long', year: 'numeric', timeZone: 'UTC' };
                headerTitleStr = new Date(key + "-02").toLocaleString('default', dateOptions);
            }

            section.innerHTML = `
                <h2 class="section-title">${headerTitleStr}</h2>
                <div class="gallery-grid"></div>
            `;

            const grid = section.querySelector('.gallery-grid');
            groupings[key].forEach(img => {
                const card = document.createElement('div');
                card.className = 'gallery-item';
                card.innerHTML = `<img src="${img.url}" alt="Image" loading="lazy">`;
                card.onclick = () => openLightbox(filteredImages.indexOf(img));
                grid.appendChild(card);
            });

            container.appendChild(section);
        });

        localStorage.setItem('pastel_gallery_imgs', JSON.stringify(images));
    }

    // --- UPLOAD LOGIC ---
    const fileUpload = document.getElementById('fileUpload');
    const dropzone = document.getElementById('dropzone');
    const categoryInput = document.getElementById('imgCategory');

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length) processFile(e.dataTransfer.files[0]);
    });

    fileUpload.addEventListener('change', (e) => {
        if (e.target.files.length) processFile(e.target.files[0]);
    });

    function processFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            images.push({
                id: Date.now(),
                url: reader.result,
                date: dateInput.value || today,
                category: categoryInput.value
            });
            renderGallery();
        };
    }

    // --- LIGHTBOX INTERACTION ---
    function openLightbox(index) {
        activeLightboxIndex = index;
        lightboxImg.src = filteredImages[index].url;
        lightbox.classList.add('active');
    }

    function closeLightbox() { lightbox.classList.remove('active'); }

    function jumpCarousel(direction) {
        if (filteredImages.length <= 1) return;
        activeLightboxIndex = (activeLightboxIndex + direction + filteredImages.length) % filteredImages.length;
        lightboxImg.src = filteredImages[activeLightboxIndex].url;
    }

    // --- BUTTON BINDINGS ---
    document.getElementById('viewDateBtn').onclick = (e) => {
        document.getElementById('viewMonthBtn').classList.remove('active');
        e.target.classList.add('active');
        currentViewMode = 'date';
        renderGallery();
    };

    document.getElementById('viewMonthBtn').onclick = (e) => {
        document.getElementById('viewDateBtn').classList.remove('active');
        e.target.classList.add('active');
        currentViewMode = 'month';
        renderGallery();
    };

    searchBar.addEventListener('input', renderGallery);
    document.getElementById('closeBtn').onclick = closeLightbox;
    document.getElementById('nextBtn').onclick = () => jumpCarousel(1);
    document.getElementById('prevBtn').onclick = () => jumpCarousel(-1);
    
    document.getElementById('deleteBtn').onclick = () => {
        if (confirm('Delete this image permanently?')) {
            const targetID = filteredImages[activeLightboxIndex].id;
            images = images.filter(img => img.id !== targetID);
            closeLightbox();
            renderGallery();
        }
    };

    document.getElementById('shareBtn').onclick = () => {
        navigator.clipboard.writeText(filteredImages[activeLightboxIndex].url);
        alert('Image data string link copied to clipboard!');
    };

    lightbox.onclick = (e) => { if (e.target === lightbox) closeLightbox(); };

    // Initial load execution
    renderGallery();
});