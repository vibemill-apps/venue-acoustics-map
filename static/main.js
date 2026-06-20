// VenueVibe — Map interaction logic

(function() {
    'use strict';

    const map = L.map('map').setView([40.7128, -74.0060], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
    }).addTo(map);

    let markers = {};
    let pointsData = [];
    let activeMarkerId = null;

    // Fetch points from API
    async function loadPoints() {
        const res = await fetch('/api/points');
        pointsData = await res.json();
        renderList(pointsData);
        renderMarkers(pointsData);
    }

    function renderMarkers(points) {
        // Clear existing markers
        Object.values(markers).forEach(m => map.removeLayer(m));
        markers = {};

        points.forEach(p => {
            const starSummary = `${p.acoustics}/5 acoustics | ${p.vibe}/5 vibe`;
            const popupContent = `
                <strong>${p.name}</strong><br>
                <em>${p.category}</em><br>
                🎤 Acoustics: ${'★'.repeat(p.acoustics)}${'☆'.repeat(5-p.acoustics)}<br>
                🎸 Stage: ${'★'.repeat(p.stage)}${'☆'.repeat(5-p.stage)}<br>
                👥 Vibe: ${'★'.repeat(p.vibe)}${'☆'.repeat(5-p.vibe)}<br>
                🎧 Engineer: ${'★'.repeat(p.engineer)}${'☆'.repeat(5-p.engineer)}<br>
                ${p.notes ? '<br>📝 '+p.notes : ''}
            `;
            const marker = L.marker([p.lat, p.lng])
                .addTo(map)
                .bindPopup(popupContent);

            marker.on('click', () => {
                highlightCard(p.id);
                activeMarkerId = p.id;
            });

            markers[p.id] = marker;
        });
    }

    function renderList(points) {
        const container = document.getElementById('points-list');
        container.innerHTML = '';
        points.forEach(p => {
            const card = document.createElement('div');
            card.className = 'point-card';
            card.dataset.id = p.id;
            card.innerHTML = `
                <h3>${p.name}</h3>
                <div class="cat">${p.category}</div>
                <div class="stars">
                    <span><span class="star-label">Acoustics</span> <span class="star-val">${p.acoustics}</span></span>
                    <span><span class="star-label">Stage</span> <span class="star-val">${p.stage}</span></span>
                    <span><span class="star-label">Vibe</span> <span class="star-val">${p.vibe}</span></span>
                    <span><span class="star-label">Engineer</span> <span class="star-val">${p.engineer}</span></span>
                </div>
            `;
            card.addEventListener('click', () => {
                const marker = markers[p.id];
                if (marker) {
                    map.setView([p.lat, p.lng], 15);
                    marker.openPopup();
                }
                highlightCard(p.id);
            });
            container.appendChild(card);
        });
    }

    function highlightCard(id) {
        document.querySelectorAll('.point-card').forEach(c => c.classList.remove('active'));
        const card = document.querySelector(`.point-card[data-id="${id}"]`);
        if (card) card.classList.add('active');
    }

    // Filter
    document.getElementById('filter-select').addEventListener('change', function() {
        const cat = this.value;
        const filtered = cat === 'all' ? pointsData : pointsData.filter(p => p.category === cat);
        renderList(filtered);
        renderMarkers(filtered);
    });

    // Add new venue
    document.getElementById('submit-new').addEventListener('click', async function() {
        const name = document.getElementById('new-name').value.trim();
        const lat = parseFloat(document.getElementById('new-lat').value);
        const lng = parseFloat(document.getElementById('new-lng').value);
        const category = document.getElementById('new-category').value;
        const acoustics = parseInt(document.getElementById('new-acoustics').value) || 3;
        const stage = parseInt(document.getElementById('new-stage').value) || 3;
        const vibe = parseInt(document.getElementById('new-vibe').value) || 3;
        const engineer = parseInt(document.getElementById('new-engineer').value) || 3;
        const notes = document.getElementById('new-notes').value.trim();

        if (!name || isNaN(lat) || isNaN(lng)) {
            alert('Please fill in name, lat, and lng.');
            return;
        }

        const body = { name, lat, lng, category, acoustics, stage, vibe, engineer, notes };

        const res = await fetch('/api/points', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(body)
        });

        if (res.status === 201) {
            // Reload all points
            loadPoints();
            // Clear form
            document.getElementById('new-name').value = '';
            document.getElementById('new-lat').value = '';
            document.getElementById('new-lng').value = '';
            document.getElementById('new-notes').value = '';
            // Reset filter to all
            document.getElementById('filter-select').value = 'all';
        } else {
            const err = await res.json();
            alert('Error: ' + (err.error || 'Unknown error'));
        }
    });

    // Initialize
    loadPoints();
})();
