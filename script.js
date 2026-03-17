document.addEventListener('DOMContentLoaded', () => {
    // --- Инициализация колеса навыков (Hard Skills) ---
    function initWheel(svgElement, tooltipElement, skills) {
        const svgNS = "http://www.w3.org/2000/svg";
        const centerX = 150;
        const centerY = 150;
        const maxRadius = 120;

        svgElement.innerHTML = '';

        // Сетка (окружности)
        [40, 80, 120].forEach(r => {
            const circle = document.createElementNS(svgNS, "circle");
            circle.setAttribute("cx", centerX);
            circle.setAttribute("cy", centerY);
            circle.setAttribute("r", r);
            circle.setAttribute("class", "wheel-grid");
            svgElement.appendChild(circle);
        });

        // Оси
        const angles = [0, 60, 120, 180, 240, 300].map(deg => deg * Math.PI / 180);
        angles.forEach(angle => {
            const x2 = centerX + maxRadius * Math.cos(angle - Math.PI/2);
            const y2 = centerY + maxRadius * Math.sin(angle - Math.PI/2);
            const line = document.createElementNS(svgNS, "line");
            line.setAttribute("x1", centerX);
            line.setAttribute("y1", centerY);
            line.setAttribute("x2", x2);
            line.setAttribute("y2", y2);
            line.setAttribute("class", "wheel-axis");
            svgElement.appendChild(line);
        });

        // Полигон навыков
        const polygon = document.createElementNS(svgNS, "polygon");
        polygon.setAttribute("class", "wheel-polygon");
        svgElement.appendChild(polygon);

        const pointsGroup = document.createElementNS(svgNS, "g");
        svgElement.appendChild(pointsGroup);

        // Центральный круг
        const centerCircle = document.createElementNS(svgNS, "circle");
        centerCircle.setAttribute("cx", centerX);
        centerCircle.setAttribute("cy", centerY);
        centerCircle.setAttribute("r", "20");
        centerCircle.setAttribute("class", "wheel-center");
        svgElement.appendChild(centerCircle);

        const centerText = document.createElementNS(svgNS, "text");
        centerText.setAttribute("x", centerX);
        centerText.setAttribute("y", centerY);
        centerText.setAttribute("class", "wheel-center-text");
        centerText.textContent = "STATS";
        svgElement.appendChild(centerText);

        const angleStep = (2 * Math.PI) / skills.length;
        const startPoints = [];

        skills.forEach((skill, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const radius = (skill.value / 100) * maxRadius;

            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            startPoints.push(`${centerX},${centerY}`);

            // Метка навыка
            const labelRadius = maxRadius + 22;
            const lx = centerX + labelRadius * Math.cos(angle);
            const ly = centerY + labelRadius * Math.sin(angle);
            const text = document.createElementNS(svgNS, "text");
            text.setAttribute("x", lx);
            text.setAttribute("y", ly);
            text.setAttribute("class", "wheel-label");
            text.textContent = skill.label;
            pointsGroup.appendChild(text);

            // Точка навыка
            const circle = document.createElementNS(svgNS, "circle");
            circle.setAttribute("cx", x);
            circle.setAttribute("cy", y);
            circle.setAttribute("r", "6");
            circle.setAttribute("class", "wheel-point");
            circle.setAttribute("fill", skill.color);
            circle.setAttribute("stroke", "#fff");

            // Тултип
            circle.addEventListener('mouseenter', (e) => {
                tooltipElement.style.opacity = 1;
                tooltipElement.innerHTML = `<strong>${skill.label}</strong>: ${skill.value}/100`;
                updateTooltipPosition(e, tooltipElement, svgElement);
            });
            circle.addEventListener('mousemove', (e) => updateTooltipPosition(e, tooltipElement, svgElement));
            circle.addEventListener('mouseleave', () => { tooltipElement.style.opacity = 0; });

            pointsGroup.appendChild(circle);
        });

        polygon.setAttribute("points", startPoints.join(" "));

        // Анимация заполнения
        let progress = 0;
        function animate() {
            progress += 0.02;
            if (progress > 1) progress = 1;

            const animatedPoints = skills.map((skill, index) => {
                const angle = index * angleStep - Math.PI / 2;
                const targetRadius = (skill.value / 100) * maxRadius;
                const currentRadius = targetRadius * progress;

                const x = centerX + currentRadius * Math.cos(angle);
                const y = centerY + currentRadius * Math.sin(angle);

                const circle = pointsGroup.querySelectorAll('circle')[index];
                if (circle) {
                    circle.setAttribute("cx", x);
                    circle.setAttribute("cy", y);
                }
                return `${x},${y}`;
            });

            polygon.setAttribute("points", animatedPoints.join(" "));

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }
        setTimeout(animate, 200);
    }

    // Обновление позиции тултипа
    function updateTooltipPosition(e, tooltip, svg) {
        const containerRect = svg.closest('.wheel-svg-container').getBoundingClientRect();
        const mouseX = e.clientX - containerRect.left;
        const mouseY = e.clientY - containerRect.top;
        tooltip.style.left = mouseX + 'px';
        tooltip.style.top = mouseY + 'px';
    }

    // Данные для колёс
    const hardSkills = [
        { label: 'SQL', value: 85, color: '#dc3545' },
        { label: 'API', value: 90, color: '#28a745' },
        { label: 'Test Docs', value: 95, color: '#007bff' },
        { label: 'Tools', value: 80, color: '#ffc107' },
        { label: 'Git', value: 88, color: '#fd7e14' },
        { label: 'Automation', value: 70, color: '#6f42c1' }
    ];

    const softSkills = [
        { label: 'Коммуникация', value: 90, color: '#1e90ff' },
        { label: 'Командная работа', value: 95, color: '#32cd32' },
        { label: 'Решение проблем', value: 88, color: '#ff8c00' },
        { label: 'Адаптивность', value: 85, color: '#9370db' },
        { label: 'Тайм-менеджмент', value: 80, color: '#ff69b4' },
        { label: 'Эмпатия', value: 92, color: '#20b2aa' }
    ];

    // Инициализация колеса
    const hardSvg = document.getElementById('hardSvg');
    const hardTooltip = document.getElementById('hardTooltip');
    if (hardSvg && hardTooltip) initWheel(hardSvg, hardTooltip, hardSkills);

    // Прогресс-бары для мягких навыков
    const softBarsContainer = document.getElementById('softBarsContainer');
    if (softBarsContainer) {
        softSkills.forEach(skill => {
            const barItem = document.createElement('div');
            barItem.className = 'skill-bar-item';

            const header = document.createElement('div');
            header.className = 'skill-bar-header';
            header.innerHTML = `<span>${skill.label}</span><span class="skill-bar-value">${skill.value}%</span>`;

            const bg = document.createElement('div');
            bg.className = 'skill-bar-bg';

            const fill = document.createElement('div');
            fill.className = 'skill-bar-fill';
            fill.style.background = `linear-gradient(90deg, ${skill.color}, ${skill.color}dd)`;
            fill.style.width = '0%';

            bg.appendChild(fill);
            barItem.appendChild(header);
            barItem.appendChild(bg);
            softBarsContainer.appendChild(barItem);

            // Анимация заполнения
            setTimeout(() => {
                fill.style.width = skill.value + '%';
            }, 300);
        });
    }

    // --- 3D-эффект для карточек (с параллаксом) ---
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `scale(1.05) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'scale(1) perspective(1000px) rotateX(0) rotateY(0)';
        });
    });

    // --- Функция для установки портрета (base64) ---
    window.setPortrait = function(base64String) {
        const container = document.getElementById('portraitContainer');
        const img = container.querySelector('img');
        if (img) {
            img.src = base64String;
        } else {
            const newImg = document.createElement('img');
            newImg.src = base64String;
            newImg.alt = 'Павел Ладин';
            newImg.style.cssText = 'width:100%; height:100%; object-fit:cover;';
            container.innerHTML = '';
            container.appendChild(newImg);
        }
        container.classList.add('has-image');
    };
});