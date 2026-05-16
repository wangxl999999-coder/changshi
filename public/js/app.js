class App {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'home';
        this.currentCategory = null;
        this.currentSubcategory = null;
        this.carouselIndex = 0;
        this.carouselData = [];
        this.quizQuestions = [];
        this.currentQuestionIndex = 0;
        this.quizAnswers = [];
        this.init();
    }

    async init() {
        this.checkAuth();
        this.bindEvents();
        await this.loadCarousel();
        await this.loadTodayTip();
        await this.loadCategories();
        await this.loadQuizStats();
        await this.loadRank();
    }

    checkAuth() {
        const userData = localStorage.getItem('user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
            this.updateUserArea();
        }
    }

    updateUserArea() {
        const userArea = document.getElementById('userArea');
        if (this.currentUser) {
            userArea.innerHTML = `
                <span>欢迎，${this.currentUser.username}</span>
                <button class="btn btn-outline" id="logoutBtn">退出</button>
            `;
            document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        } else {
            userArea.innerHTML = `
                <button class="btn btn-primary" id="loginBtn">登录</button>
                <button class="btn btn-outline" id="registerBtn">注册</button>
            `;
            document.getElementById('loginBtn').addEventListener('click', () => this.openAuthModal('login'));
            document.getElementById('registerBtn').addEventListener('click', () => this.openAuthModal('register'));
        }
    }

    bindEvents() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateTo(link.dataset.page);
            });
        });

        document.getElementById('menuToggle').addEventListener('click', () => {
            document.querySelector('.nav').classList.toggle('open');
        });

        document.getElementById('searchBtn').addEventListener('click', () => this.search());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.search();
        });

        document.getElementById('prevBtn').addEventListener('click', () => this.prevSlide());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSlide());

        document.getElementById('modalClose').addEventListener('click', () => this.closeAuthModal());
        document.getElementById('detailClose').addEventListener('click', () => this.closeDetailModal());

        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById('emailGroup').style.display = 
                    tab.dataset.type === 'register' ? 'block' : 'none';
            });
        });

        document.getElementById('authForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuth();
        });

        document.getElementById('startQuizBtn').addEventListener('click', () => this.startQuiz());
        document.getElementById('nextQuestionBtn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('submitQuizBtn').addEventListener('click', () => this.submitQuiz());
        document.getElementById('restartQuizBtn').addEventListener('click', () => this.restartQuiz());

        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
                document.getElementById(`admin-${tab.dataset.tab}`).classList.add('active');
            });
        });

        document.getElementById('addNewBtn').addEventListener('click', () => {
            document.querySelector('[data-tab="add"]').click();
        });

        document.getElementById('cancelFormBtn').addEventListener('click', () => {
            document.getElementById('knowledgeForm').reset();
            document.querySelector('[data-tab="list"]').click();
        });

        document.getElementById('knowledgeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveKnowledge();
        });
    }

    navigateTo(page) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.page === page);
        });
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');
        document.querySelector('.nav').classList.remove('open');
        this.currentPage = page;

        if (page === 'categories' && !this.currentCategory) {
            this.loadCategoryPage();
        }
        if (page === 'favorites') {
            this.loadFavorites();
        }
        if (page === 'admin') {
            this.loadAdminList();
        }
    }

    async search() {
        const keyword = document.getElementById('searchInput').value.trim();
        if (!keyword) return;

        try {
            const result = await api.search(keyword);
            this.renderSearchResults(result.data);
        } catch (error) {
            alert(error.message);
        }
    }

    renderSearchResults(results) {
        const container = document.getElementById('searchResults');
        
        if (results.length === 0) {
            container.innerHTML = '<p class="empty-tip">未找到相关内容</p>';
            return;
        }

        container.innerHTML = results.map(item => `
            <div class="result-card ${item.canEat ? 'can-eat' : 'cannot-eat'}">
                <div class="result-header">
                    <span class="result-title">${item.title}</span>
                    <span class="can-eat-badge ${item.canEat ? 'yes' : 'no'}">
                        ${item.canEat ? '✓ 可以' : '✗ 不可以'}
                    </span>
                </div>
                <div class="result-section">
                    <h4>📝 详细说明</h4>
                    <p>${item.content}</p>
                </div>
                ${item.harm ? `
                <div class="result-section">
                    <h4>⚠️ 危害说明</h4>
                    <p>${item.harm}</p>
                </div>
                ` : ''}
                ${item.correctMethod ? `
                <div class="result-section">
                    <h4>✅ 正确做法</h4>
                    <p>${item.correctMethod}</p>
                </div>
                ` : ''}
                <div class="result-actions">
                    <button class="btn btn-outline" onclick="app.toggleFavorite(${item.id})">
                        ⭐ 收藏
                    </button>
                    <button class="btn btn-outline" onclick="app.share(${item.id})">
                        📤 分享
                    </button>
                </div>
            </div>
        `).join('');
    }

    async loadCarousel() {
        try {
            const result = await api.getCarouselTips();
            this.carouselData = result.data;
            this.renderCarousel();
            setInterval(() => this.nextSlide(), 5000);
        } catch (error) {
            console.error('加载轮播失败:', error);
        }
    }

    renderCarousel() {
        const container = document.getElementById('carouselContainer');
        const dotsContainer = document.getElementById('carouselDots');

        container.innerHTML = this.carouselData.map(item => `
            <div class="carousel-item">
            <h3>💡 生活小知识</h3>
            <p>${item.content}</p>
            <small>来源：${item.source}</small>
        </div>
        `).join('');

        dotsContainer.innerHTML = this.carouselData.map((_, i) => `
            <div class="carousel-dot ${i === 0 ? 'active' : ''}" onclick="app.goToSlide(${i})"></div>
        `).join('');
    }

    goToSlide(index) {
        this.carouselIndex = index;
        const container = document.getElementById('carouselContainer');
        container.style.transform = `translateX(-${index * 100}%)`;
        
        document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    nextSlide() {
        this.goToSlide((this.carouselIndex + 1) % this.carouselData.length);
    }

    prevSlide() {
        this.goToSlide((this.carouselIndex - 1 + this.carouselData.length) % this.carouselData.length);
    }

    async loadTodayTip() {
        try {
            const result = await api.getDailyTip();
            document.getElementById('todayTip').innerHTML = `
                <p>${result.data.content}</p>
                <small>来源：${result.data.source}</small>
            `;
        } catch (error) {
            console.error('加载每日常识失败:', error);
        }
    }

    async loadCategories() {
        try {
            const result = await api.getCategories();
            const categories = result.data;

            const icons = {
                '食材安全': '🥗',
                '家居生活': '🏠',
                '健康养生': '💪',
                '育儿常识': '👶',
                '养老常识': '👴',
                '节气时令': '🌾'
            };

            const grid = document.getElementById('categoryGrid');
            grid.innerHTML = categories.map(cat => `
                <div class="category-card" onclick="app.goToCategory('${cat.name}')">
                    <div class="category-icon">${icons[cat.name] || '📚'}</div>
                    <div class="category-name">${cat.name}</div>
                </div>
            `).join('');
        } catch (error) {
            console.error('加载分类失败:', error);
        }
    }

    goToCategory(category) {
        this.currentCategory = category;
        this.navigateTo('categories');
    }

    async loadCategoryPage() {
        try {
            const result = await api.getCategories();
            const categories = result.data;

            const tabs = document.getElementById('categoryTabs');
            tabs.innerHTML = categories.map(cat => `
                <button class="category-tab ${cat.name === this.currentCategory ? 'active' : ''}" 
                        onclick="app.selectCategory('${cat.name}')">
                    ${cat.name}
                </button>
            `).join('');

            if (this.currentCategory) {
                const category = categories.find(c => c.name === this.currentCategory);
                this.renderSubcategories(category.subcategories);
                await this.loadKnowledgeList();
            }
        } catch (error) {
            console.error('加载分类页面失败:', error);
        }
    }

    selectCategory(category) {
        this.currentCategory = category;
        this.currentSubcategory = null;
        this.loadCategoryPage();
    }

    renderSubcategories(subcategories) {
        const container = document.getElementById('subcategoryFilter');
        container.innerHTML = `
            <button class="subcategory-btn active" onclick="app.selectSubcategory(null)">全部</button>
            ${subcategories.map(sub => `
                <button class="subcategory-btn" onclick="app.selectSubcategory('${sub}')">${sub}</button>
            `).join('')}
        `;
    }

    selectSubcategory(subcategory) {
        this.currentSubcategory = subcategory;
        document.querySelectorAll('.subcategory-btn').forEach(btn => {
            btn.classList.toggle('active', 
                (subcategory === null && btn.textContent === '全部') || 
                btn.textContent === subcategory);
        });
        this.loadKnowledgeList();
    }

    async loadKnowledgeList() {
        try {
            const result = await api.getKnowledgeByCategory(this.currentCategory, this.currentSubcategory);
            const list = document.getElementById('knowledgeList');

            if (result.data.length === 0) {
                list.innerHTML = '<p class="empty-tip">暂无内容</p>';
                return;
            }

            list.innerHTML = result.data.map(item => `
                <div class="knowledge-card" onclick="app.showDetail(${item.id})">
                    <h3>${item.title}</h3>
                    <p>${item.content.substring(0, 100)}...</p>
                    <div class="knowledge-meta">
                        <span>📂 ${item.subcategory}</span>
                        <span class="can-eat-badge ${item.canEat ? 'yes' : 'no'}">
                            ${item.canEat ? '✓ 可以' : '✗ 不可以'}
                        </span>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('加载知识列表失败:', error);
        }
    }

    async showDetail(id) {
        try {
            const result = await api.getKnowledgeById(id);
            const item = result.data;
            
            document.getElementById('detailContent').innerHTML = `
                <h2>${item.title}</h2>
                <div class="result-section">
                    <h4>📝 详细说明</h4>
                    <p>${item.content}</p>
                </div>
                ${item.harm ? `
                <div class="result-section">
                    <h4>⚠️ 危害说明</h4>
                    <p>${item.harm}</p>
                </div>
                ` : ''}
                ${item.correctMethod ? `
                <div class="result-section">
                    <h4>✅ 正确做法</h4>
                    <p>${item.correctMethod}</p>
                </div>
                ` : ''}
                <div class="result-actions">
                    <button class="btn btn-outline" onclick="app.toggleFavorite(${item.id}); app.closeDetailModal();">
                        ⭐ 收藏
                    </button>
                    <button class="btn btn-outline" onclick="app.share(${item.id})">
                        📤 分享
                    </button>
                </div>
            `;
            
            document.getElementById('detailModal').classList.add('active');
        } catch (error) {
            alert(error.message);
        }
    }

    closeDetailModal() {
        document.getElementById('detailModal').classList.remove('active');
    }

    openAuthModal(type) {
        document.getElementById('authModal').classList.add('active');
        document.querySelector(`[data-type="${type}"]`).click();
        document.getElementById('authForm').reset();
    }

    closeAuthModal() {
        document.getElementById('authModal').classList.remove('active');
    }

    async handleAuth() {
        const username = document.getElementById('authUsername').value;
        const password = document.getElementById('authPassword').value;
        const email = document.getElementById('authEmail').value;
        const type = document.querySelector('.auth-tab.active').dataset.type;

        try {
            let result;
            if (type === 'login') {
                result = await api.login(username, password);
            } else {
                result = await api.register(username, password, email);
            }

            if (result.token) {
                api.setToken(result.token);
                this.currentUser = result.user;
                localStorage.setItem('user', JSON.stringify(result.user));
                this.updateUserArea();
                this.closeAuthModal();
                alert('登录成功！');
            } else {
                alert('注册成功，请登录！');
                document.querySelector('[data-type="login"]').click();
            }
        } catch (error) {
            alert(error.message);
        }
    }

    logout() {
        api.setToken(null);
        this.currentUser = null;
        localStorage.removeItem('user');
        this.updateUserArea();
        alert('已退出登录');
    }

    async toggleFavorite(knowledgeId) {
        if (!this.currentUser) {
            this.openAuthModal('login');
            return;
        }

        try {
            await api.addFavorite(knowledgeId);
            alert('收藏成功！');
        } catch (error) {
            if (error.message.includes('已经收藏过了')) {
                await api.removeFavorite(knowledgeId);
                alert('已取消收藏');
            } else {
                alert(error.message);
            }
        }
    }

    async loadFavorites() {
        if (!this.currentUser) {
            document.getElementById('favoritesList').innerHTML = 
                '<p class="empty-tip">请先登录后查看收藏内容</p>';
            return;
        }

        try {
            const result = await api.getFavorites();
            const list = document.getElementById('favoritesList');

            if (result.data.length === 0) {
                list.innerHTML = '<p class="empty-tip">暂无收藏内容</p>';
                return;
            }

            list.innerHTML = result.data.map(item => `
                <div class="knowledge-card" onclick="app.showDetail(${item.knowledge.id})">
                    <h3>${item.knowledge.title}</h3>
                    <p>${item.knowledge.content.substring(0, 100)}...</p>
                    <div class="knowledge-meta">
                        <span>📂 ${item.knowledge.category}</span>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('加载收藏失败:', error);
        }
    }

    async share(knowledgeId) {
        if (!this.currentUser) {
            this.openAuthModal('login');
            return;
        }

        const platform = prompt('请输入分享平台（如：微信、微博）');
        if (platform) {
            try {
                await api.share(knowledgeId, platform);
                alert('分享成功！');
            } catch (error) {
                alert(error.message);
            }
        }
    }

    async loadQuizStats() {
        try {
            const result = await api.getQuizQuestions();
            document.getElementById('totalQuestions').textContent = result.data.length;
        } catch (error) {
            console.error('加载题目数量失败:', error);
        }
    }

    async startQuiz() {
        if (!this.currentUser) {
            this.openAuthModal('login');
            return;
        }

        try {
            const result = await api.getQuizQuestions(null, 10);
            this.quizQuestions = result.data;
            this.currentQuestionIndex = 0;
            this.quizAnswers = [];

            document.getElementById('quizIntro').style.display = 'none';
            document.getElementById('quizGame').style.display = 'block';
            document.getElementById('quizResult').style.display = 'none';

            this.renderQuestion();
        } catch (error) {
            alert(error.message);
        }
    }

    renderQuestion() {
        const question = this.quizQuestions[this.currentQuestionIndex];
        const progress = ((this.currentQuestionIndex + 1) / this.quizQuestions.length) * 100;
        
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressText').textContent = 
            `${this.currentQuestionIndex + 1}/${this.quizQuestions.length}`;

        const card = document.getElementById('questionCard');
        card.innerHTML = `
            <div class="question-text">${question.question}</div>
            <div class="options-list">
                ${question.options.map((opt, i) => `
                    <div class="option-item" onclick="app.selectOption(${i})">${opt}</div>
                `).join('')}
            </div>
        `;

        document.getElementById('quizActions').style.display = 'none';
    }

    selectOption(index) {
        const options = document.querySelectorAll('.option-item');
        options.forEach((opt, i) => {
            opt.classList.toggle('selected', i === index);
        });

        this.quizAnswers[this.currentQuestionIndex] = {
            questionId: this.quizQuestions[this.currentQuestionIndex].id,
            selected: index
        };

        document.getElementById('quizActions').style.display = 'flex';
        document.getElementById('nextQuestionBtn').style.display = 
            this.currentQuestionIndex < this.quizQuestions.length - 1 ? 'block' : 'none';
        document.getElementById('submitQuizBtn').style.display = 
            this.currentQuestionIndex === this.quizQuestions.length - 1 ? 'block' : 'none';
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        this.renderQuestion();
    }

    async submitQuiz() {
        try {
            const result = await api.submitQuiz(this.quizAnswers);
            
            document.getElementById('quizGame').style.display = 'none';
            document.getElementById('quizResult').style.display = 'block';
            document.getElementById('finalScore').textContent = result.data.score;
            
            await this.loadRank();
        } catch (error) {
            alert(error.message);
        }
    }

    restartQuiz() {
        document.getElementById('quizResult').style.display = 'none';
        document.getElementById('quizIntro').style.display = 'block';
    }

    async loadRank() {
        try {
            const result = await api.getRank();
            const list = document.getElementById('rankList');

            if (result.data.length === 0) {
                list.innerHTML = '<p class="empty-tip">暂无排名数据</p>';
                return;
            }

            list.innerHTML = result.data.map((item, i) => `
                <div class="rank-item">
                    <div class="rank-number">${i + 1}</div>
                    <div class="rank-username">${item.username}</div>
                    <div class="rank-score">${item.totalScore}分</div>
                </div>
            `).join('');
        } catch (error) {
            console.error('加载排行榜失败:', error);
        }
    }

    async loadAdminList() {
        if (!this.currentUser || this.currentUser.role !== 'admin') {
            document.getElementById('page-admin').innerHTML = 
                '<p class="empty-tip">需要管理员权限才能访问此页面</p>';
            return;
        }

        try {
            const allKnowledge = [];
            const categories = ['食材安全', '家居生活', '健康养生', '育儿常识', '养老常识', '节气时令'];
            
            for (const cat of categories) {
                try {
                    const result = await api.getKnowledgeByCategory(cat);
                    allKnowledge.push(...result.data);
                } catch (e) {
                    continue;
                }
            }

            const list = document.getElementById('adminList');
            if (allKnowledge.length === 0) {
                list.innerHTML = '<p class="empty-tip">暂无内容</p>';
                return;
            }

            list.innerHTML = allKnowledge.map(item => `
                <div class="admin-item">
                    <div class="admin-item-info">
                        <div class="admin-item-title">${item.title}</div>
                        <div class="admin-item-meta">${item.category} - ${item.subcategory}</div>
                    </div>
                    <div class="admin-item-actions">
                        <button class="btn btn-outline" onclick="app.editKnowledge(${item.id})">编辑</button>
                        <button class="btn btn-danger" onclick="app.deleteKnowledge(${item.id})">删除</button>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('加载管理列表失败:', error);
        }
    }

    async editKnowledge(id) {
        try {
            const result = await api.getKnowledgeById(id);
            const item = result.data;

            document.getElementById('formCategory').value = item.category;
            document.getElementById('formSubcategory').value = item.subcategory;
            document.getElementById('formTitle').value = item.title;
            document.getElementById('formContent').value = item.content;
            document.getElementById('formCanEat').value = item.canEat.toString();
            document.getElementById('formHarm').value = item.harm || '';
            document.getElementById('formCorrectMethod').value = item.correctMethod || '';
            document.getElementById('formTags').value = item.tags ? item.tags.join(',') : '';

            document.querySelector('[data-tab="add"]').click();
        } catch (error) {
            alert(error.message);
        }
    }

    async deleteKnowledge(id) {
        if (!confirm('确定要删除这条内容吗？')) return;

        try {
            await api.deleteKnowledge(id);
            alert('删除成功！');
            this.loadAdminList();
        } catch (error) {
            alert(error.message);
        }
    }

    async saveKnowledge() {
        const data = {
            category: document.getElementById('formCategory').value,
            subcategory: document.getElementById('formSubcategory').value,
            title: document.getElementById('formTitle').value,
            content: document.getElementById('formContent').value,
            canEat: document.getElementById('formCanEat').value === 'true',
            harm: document.getElementById('formHarm').value,
            correctMethod: document.getElementById('formCorrectMethod').value,
            tags: document.getElementById('formTags').value.split(',').map(t => t.trim()).filter(t => t)
        };

        try {
            await api.addKnowledge(data);
            alert('保存成功！');
            document.getElementById('knowledgeForm').reset();
            document.querySelector('[data-tab="list"]').click();
            this.loadAdminList();
        } catch (error) {
            alert(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    window.app = new App();
});
