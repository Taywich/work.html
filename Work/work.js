// ===================== INITIALIZATION =====================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSidebar();
    initSearch();
    initSorting();
    initRefresh();
    initChart();
});

// ===================== THEME FUNCTIONALITY =====================
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;
    
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme') || 'light-mode';
    applyTheme(savedTheme);
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'dark-mode' : 'light-mode';
        const newTheme = currentTheme === 'dark-mode' ? 'light-mode' : 'dark-mode';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

function applyTheme(theme) {
    const body = document.body;
    const themeToggle = document.getElementById('themeToggle');
    
    if (theme === 'dark-mode') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        body.classList.remove('dark-mode');
        themeToggle.textContent = '🌙';
    }
}

// ===================== SIDEBAR FUNCTIONALITY =====================
function initSidebar() {
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const sidebarToggleClose = document.querySelector('.sidebar-toggle-close');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.querySelector('.sidebar-overlay');
    const container = document.querySelector('.container');
    const navItems = document.querySelectorAll('.nav-item');
    
    // Toggle sidebar on button click
    sidebarToggle?.addEventListener('click', () => {
        const isDesktop = window.innerWidth > 1024;
        
        if (isDesktop) {
            // Desktop: collapse/expand sidebar
            sidebar.classList.toggle('collapsed');
            container.classList.toggle('sidebar-collapsed');
            localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
        } else {
            // Mobile/Tablet: slide sidebar in/out
            sidebar.classList.toggle('active');
            sidebarOverlay.classList.toggle('active');
        }
    });
    
    // Close sidebar on close button (mobile/tablet only)
    sidebarToggleClose?.addEventListener('click', () => {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
    });
    
    // Close sidebar on overlay click (mobile/tablet only)
    sidebarOverlay?.addEventListener('click', () => {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
    });
    
    // Handle nav item clicks
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Close sidebar on mobile
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
                sidebarOverlay.classList.remove('active');
            }
        });
    });
    
    // Restore collapsed state from localStorage on desktop
    const wasCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    if (window.innerWidth > 1024 && wasCollapsed) {
        sidebar.classList.add('collapsed');
        container.classList.add('sidebar-collapsed');
    }
    
    // Handle window resize
    window.addEventListener('resize', () => {
        const isDesktop = window.innerWidth > 1024;
        
        if (isDesktop) {
            // Reset mobile state on resize to desktop
            sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        } else {
            // Reset desktop state on resize to mobile
            sidebar.classList.remove('collapsed');
            container.classList.remove('sidebar-collapsed');
        }
    });
}

// ===================== SEARCH FUNCTIONALITY =====================
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const table = document.getElementById('dataTable');
    const rows = table.querySelectorAll('tbody tr');
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            if (text.includes(searchTerm)) {
                row.classList.remove('hidden');
            } else {
                row.classList.add('hidden');
            }
        });
    });
}

// ===================== SORTING FUNCTIONALITY =====================
function initSorting() {
    const table = document.getElementById('dataTable');
    const headers = table.querySelectorAll('th.sortable');
    let currentSort = { column: null, direction: 'asc' };
    
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const column = header.dataset.column;
            const columnIndex = Array.from(headers).findIndex(h => h.dataset.column === column);
            
            // Toggle sort direction
            if (currentSort.column === column) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.column = column;
                currentSort.direction = 'asc';
            }
            
            // Update visual indicators
            headers.forEach(h => {
                h.classList.remove('sort-asc', 'sort-desc');
            });
            header.classList.add(`sort-${currentSort.direction}`);
            
            // Sort table
            sortTable(table, columnIndex, currentSort.direction);
        });
    });
}

function sortTable(table, columnIndex, direction) {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr:not(.hidden)'));
    
    rows.sort((a, b) => {
        const aValue = a.children[columnIndex].innerText.trim();
        const bValue = b.children[columnIndex].innerText.trim();
        
        // Try to parse as number
        const aNum = parseFloat(aValue);
        const bNum = parseFloat(bValue);
        
        let comparison = 0;
        if (!isNaN(aNum) && !isNaN(bNum)) {
            comparison = aNum - bNum;
        } else {
            // String comparison
            comparison = aValue.localeCompare(bValue);
        }
        
        return direction === 'asc' ? comparison : -comparison;
    });
    
    // Re-append sorted rows
    rows.forEach(row => tbody.appendChild(row));
}

// ===================== KPI REFRESH & AUTO-UPDATE =====================
function initRefresh() {
    const refreshBtn = document.getElementById('refreshBtn');
    
    // Manual refresh
    refreshBtn.addEventListener('click', () => {
        refreshBtn.style.transform = 'rotate(360deg)';
        updateKPIValues();
        setTimeout(() => {
            refreshBtn.style.transform = 'rotate(0deg)';
        }, 300);
    });
    
    // Auto-update every 5 seconds
    setInterval(updateKPIValues, 5000);
    
    // Initial update
    updateKPIValues();
}

function updateKPIValues() {
    const kpiElements = document.querySelectorAll('[data-kpi]');
    
    kpiElements.forEach(element => {
        const kpiType = element.dataset.kpi;
        const newValue = generateKPIValue(kpiType);
        
        // Animate the change
        element.style.opacity = '0.5';
        setTimeout(() => {
            element.textContent = newValue;
            element.style.opacity = '1';
        }, 150);
    });
    
    // Update chart
    updateChart();
}

function generateKPIValue(type) {
    const variations = {
        revenue: () => `$${Math.floor(Math.random() * 50000 + 30000)}`,
        orders: () => Math.floor(Math.random() * 2000 + 800).toString(),
        users: () => Math.floor(Math.random() * 8000 + 3000).toString(),
        conversion: () => (Math.random() * 5 + 1).toFixed(2) + '%'
    };
    
    return variations[type] ? variations[type]() : '0';
}

// ===================== CHART FUNCTIONALITY =====================
function initChart() {
    updateChart();
}

function updateChart() {
    const canvas = document.getElementById('salesChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.parentElement.offsetWidth;
    const height = 300;
    
    // Set canvas size
    canvas.width = width;
    canvas.height = height;
    
    // Generate random data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = months.map(() => Math.floor(Math.random() * 8000 + 2000));
    
    drawChart(ctx, months, data, width, height);
}

function drawChart(ctx, labels, data, width, height) {
    // Clear canvas
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg-color').trim() || '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // Compute scales
    const maxValue = Math.max(...data);
    const padding = 50;
    const graphHeight = height - padding * 2;
    const graphWidth = width - padding * 2;
    const barWidth = graphWidth / data.length;
    const barSpacing = barWidth * 0.8;
    const barActualWidth = barSpacing / 2;
    
    // Colors based on theme
    const isDarkMode = document.body.classList.contains('dark-mode');
    const textColor = isDarkMode ? '#ffffff' : '#333333';
    const gridColor = isDarkMode ? '#404040' : '#e0e0e0';
    const barColor = '#0066ff';
    const barHoverColor = '#0052cc';
    
    // Draw grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (graphHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // Draw bars
    ctx.fillStyle = barColor;
    data.forEach((value, index) => {
        const x = padding + (barWidth * index) + (barSpacing - barActualWidth) / 2;
        const barHeight = (value / maxValue) * graphHeight;
        const y = height - padding - barHeight;
        
        ctx.fillRect(x, y, barActualWidth, barHeight);
    });
    
    // Draw labels
    ctx.fillStyle = textColor;
    ctx.font = '12px Segoe UI';
    ctx.textAlign = 'center';
    
    labels.forEach((label, index) => {
        const x = padding + (barWidth * index) + barWidth / 2;
        const y = height - padding + 20;
        ctx.fillText(label, x, y);
    });
    
    // Draw Y-axis values
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const y = padding + (graphHeight / 5) * i;
        const value = Math.round((maxValue / 5) * (5 - i));
        ctx.fillText(value.toString(), padding - 10, y + 4);
    }
    
    // Draw axes
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding / 2, height - padding);
    ctx.stroke();
}

// ===================== RESPONSIVE HANDLING =====================
window.addEventListener('resize', () => {
    updateChart();
});

// ===================== SMOOTH TRANSITIONS =====================
// Add transition animation to elements on load
const style = document.createElement('style');
style.textContent = `
    * {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
    }
`;
document.head.appendChild(style);
