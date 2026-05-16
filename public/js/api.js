const API_BASE = '/api';

class Api {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || '请求失败');
            }

            return data;
        } catch (error) {
            throw error;
        }
    }

    async login(username, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
    }

    async register(username, password, email) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, password, email })
        });
    }

    async search(keyword) {
        return this.request(`/knowledge/search?keyword=${encodeURIComponent(keyword)}`);
    }

    async getCategories() {
        return this.request('/knowledge/categories');
    }

    async getKnowledgeByCategory(category, subcategory) {
        let url = `/knowledge/category/${encodeURIComponent(category)}`;
        if (subcategory) {
            url += `?subcategory=${encodeURIComponent(subcategory)}`;
        }
        return this.request(url);
    }

    async getKnowledgeById(id) {
        return this.request(`/knowledge/${id}`);
    }

    async addKnowledge(data) {
        return this.request('/knowledge', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateKnowledge(id, data) {
        return this.request(`/knowledge/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deleteKnowledge(id) {
        return this.request(`/knowledge/${id}`, {
            method: 'DELETE'
        });
    }

    async getFavorites() {
        return this.request('/favorites');
    }

    async addFavorite(knowledgeId) {
        return this.request(`/favorites/${knowledgeId}`, {
            method: 'POST'
        });
    }

    async removeFavorite(knowledgeId) {
        return this.request(`/favorites/${knowledgeId}`, {
            method: 'DELETE'
        });
    }

    async getDailyTip() {
        return this.request('/daily/today');
    }

    async getCarouselTips() {
        return this.request('/daily/carousel');
    }

    async getQuizQuestions(level, limit) {
        let url = '/quiz/questions';
        const params = [];
        if (level) params.push(`level=${level}`);
        if (limit) params.push(`limit=${limit}`);
        if (params.length) url += '?' + params.join('&');
        return this.request(url);
    }

    async submitQuiz(answers) {
        return this.request('/quiz/submit', {
            method: 'POST',
            body: JSON.stringify({ answers })
        });
    }

    async getRank() {
        return this.request('/quiz/rank');
    }

    async share(knowledgeId, platform) {
        return this.request('/share', {
            method: 'POST',
            body: JSON.stringify({ knowledgeId, platform })
        });
    }
}

const api = new Api();
