// ==================== Helper Functions ====================
function showMessage(elementId, message, type = 'error') {
    const msgDiv = document.getElementById(elementId);
    if (msgDiv) {
        msgDiv.textContent = message;
        msgDiv.className = type + '-message';
        msgDiv.style.display = 'block';
        setTimeout(() => {
            msgDiv.style.display = 'none';
        }, 5000);
    }
}

function clearErrors() {
    document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
}

// ==================== Validation Functions ====================
function validateEmail(email) {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
}

function validateLoginForm(email, password) {
    clearErrors();
    let isValid = true;
    if (!validateEmail(email)) {
        document.getElementById('emailError').textContent = 'البريد الإلكتروني غير صالح';
        isValid = false;
    }
    if (password.length < 6) {
        document.getElementById('passwordError').textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        isValid = false;
    }
    return isValid;
}

function validateRegisterForm(name, email, password, confirm, role) {
    clearErrors();
    let isValid = true;
    if (name.trim() === '') {
        document.getElementById('nameError').textContent = 'الاسم مطلوب';
        isValid = false;
    }
    if (!validateEmail(email)) {
        document.getElementById('emailError').textContent = 'البريد الإلكتروني غير صالح';
        isValid = false;
    }
    if (password.length < 6) {
        document.getElementById('passwordError').textContent = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        isValid = false;
    }
    if (password !== confirm) {
        document.getElementById('confirmError').textContent = 'كلمتا المرور غير متطابقتين';
        isValid = false;
    }
    if (role === '') {
        document.getElementById('roleError').textContent = 'اختر نوع الحساب';
        isValid = false;
    }
    return isValid;
}

function validateJobForm(title, description, deadline) {
    clearErrors();
    let isValid = true;
    if (title.trim() === '') {
        document.getElementById('titleError').textContent = 'عنوان الوظيفة مطلوب';
        isValid = false;
    }
    if (description.trim() === '') {
        document.getElementById('descriptionError').textContent = 'وصف الوظيفة مطلوب';
        isValid = false;
    }
    if (deadline === '') {
        document.getElementById('deadlineError').textContent = 'آخر موعد للتقديم مطلوب';
        isValid = false;
    } else {
        const today = new Date().toISOString().split('T')[0];
        if (deadline < today) {
            document.getElementById('deadlineError').textContent = 'آخر موعد يجب أن يكون في المستقبل';
            isValid = false;
        }
    }
    return isValid;
}

function validateApplyForm(text) {
    clearErrors();
    if (text.trim() === '') {
        document.getElementById('appTextError').textContent = 'رسالة التقديم مطلوبة';
        return false;
    } else if (text.length < 20) {
        document.getElementById('appTextError').textContent = 'الرسالة قصيرة جداً (20 حرف على الأقل)';
        return false;
    }
    return true;
}

// ==================== API Calls ====================
async function login(email, password) {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const response = await fetch('../api/login.php', {
        method: 'POST',
        body: formData,
        credentials: 'include'
    });
    return response.json();
}

async function register(name, email, password, role) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('role', role);

    const response = await fetch('../api/register.php', {
        method: 'POST',
        body: formData,
        credentials: 'include'
    });
    return response.json();
}

async function logout() {
    const response = await fetch('../api/logout.php', {
        method: 'POST',
        credentials: 'include'
    });
    return response.json();
}

async function getJobs() {
    const response = await fetch('../api/get_jobs.php', { credentials: 'include' });
    return response.json();
}

async function getMyJobs() {
    const response = await fetch('../api/get_my_jobs.php', { credentials: 'include' });
    return response.json();
}

async function postJob(formData) {
    const response = await fetch('../api/post_job.php', {
        method: 'POST',
        body: formData,
        credentials: 'include'
    });
    return response.json();
}

async function apply(jobId, text) {
    const formData = new FormData();
    formData.append('job_id', jobId);
    formData.append('application_text', text);

    const response = await fetch('../api/apply.php', {
        method: 'POST',
        body: formData,
        credentials: 'include'
    });
    return response.json();
}

async function getApplications(jobId = null) {
    let url = '../api/get_applications.php';
    if (jobId) url += `?job_id=${jobId}`;
    const response = await fetch(url, { credentials: 'include' });
    return response.json();
}

// ==================== Event Handlers ====================
document.addEventListener('DOMContentLoaded', () => {
    // --- Login Page ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            if (!validateLoginForm(email, password)) return;

            const result = await login(email, password);
            if (result.success) {
                // Store user info in sessionStorage (optional, but we rely on session cookie)
                sessionStorage.setItem('user_name', result.name);
                sessionStorage.setItem('role', result.role);
                if (result.role === 'employer') {
                    window.location.href = 'admin_dashboard.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            } else {
                showMessage('message', result.message, 'error');
            }
        });
    }

    // --- Register Page ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirm = document.getElementById('confirm_password').value;
            const role = document.getElementById('role').value;
            if (!validateRegisterForm(name, email, password, confirm, role)) return;

            const result = await register(name, email, password, role);
            if (result.success) {
                showMessage('message', 'تم التسجيل بنجاح، يمكنك تسجيل الدخول الآن', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                showMessage('message', result.message, 'error');
            }
        });
    }

    // --- Dashboard (Jobseeker) ---
    if (window.location.pathname.includes('dashboard.html')) {
        // Check if user is logged in (by trying to get jobs, if fails redirect to login)
        getJobs().then(data => {
            if (!data.success) {
                window.location.href = 'index.html';
                return;
            }
            const jobsContainer = document.getElementById('jobsContainer');
            jobsContainer.innerHTML = '';
            data.jobs.forEach(job => {
                const card = document.createElement('div');
                card.className = 'job-card';
                card.innerHTML = `
                    <h3>${escapeHTML(job.title)}</h3>
                    <p><strong>الجهة:</strong> ${escapeHTML(job.employer_name)}</p>
                    <p><strong>الموقع:</strong> ${escapeHTML(job.location || 'غير محدد')}</p>
                    <p><strong>تاريخ النشر:</strong> ${job.posted_at}</p>
                    <p><strong>آخر موعد:</strong> ${job.deadline}</p>
                    <p class="description">${escapeHTML(job.description.substring(0, 150))}...</p>
                    <a href="apply.html?job_id=${job.id}" class="btn">تقديم</a>
                `;
                jobsContainer.appendChild(card);
            });
        }).catch(() => window.location.href = 'index.html');

        document.getElementById('logoutBtn').addEventListener('click', async (e) => {
            e.preventDefault();
            await logout();
            sessionStorage.clear();
            window.location.href = 'index.html';
        });
    }

    // --- Admin Dashboard ---
    if (window.location.pathname.includes('admin_dashboard.html')) {
        getMyJobs().then(data => {
            if (!data.success) {
                window.location.href = 'index.html';
                return;
            }
            const jobsContainer = document.getElementById('jobsContainer');
            if (data.jobs.length === 0) {
                jobsContainer.innerHTML = '<p>لم تقم بنشر أي وظائف بعد. <a href="post_job.html">انشر وظيفتك الأولى</a></p>';
            } else {
                jobsContainer.innerHTML = '';
                data.jobs.forEach(job => {
                    const card = document.createElement('div');
                    card.className = 'job-card';
                    card.innerHTML = `
                        <h3>${escapeHTML(job.title)}</h3>
                        <p><strong>الموقع:</strong> ${escapeHTML(job.location || 'غير محدد')}</p>
                        <p><strong>تاريخ النشر:</strong> ${job.posted_at}</p>
                        <p><strong>آخر موعد:</strong> ${job.deadline}</p>
                        <a href="view_applications.html?job_id=${job.id}" class="btn">عرض المتقدمين</a>
                    `;
                    jobsContainer.appendChild(card);
                });
            }
        }).catch(() => window.location.href = 'index.html');

        document.getElementById('logoutBtn').addEventListener('click', async (e) => {
            e.preventDefault();
            await logout();
            sessionStorage.clear();
            window.location.href = 'index.html';
        });
    }

    // --- Post Job Page ---
    const postJobForm = document.getElementById('postJobForm');
    if (postJobForm) {
        postJobForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value;
            const description = document.getElementById('description').value;
            const deadline = document.getElementById('deadline').value;
            if (!validateJobForm(title, description, deadline)) return;

            const formData = new FormData(postJobForm);
            const result = await postJob(formData);
            if (result.success) {
                showMessage('message', result.message, 'success');
                postJobForm.reset();
                setTimeout(() => {
                    window.location.href = 'admin_dashboard.html';
                }, 2000);
            } else {
                showMessage('message', result.message, 'error');
            }
        });
    }

    // --- Apply Page ---
    if (window.location.pathname.includes('apply.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const jobId = urlParams.get('job_id');
        if (!jobId) {
            window.location.href = 'dashboard.html';
        } else {
            // Optionally fetch job info to display
            document.getElementById('applyForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const text = document.getElementById('application_text').value;
                if (!validateApplyForm(text)) return;

                const result = await apply(jobId, text);
                if (result.success) {
                    showMessage('message', result.message, 'success');
                    setTimeout(() => {
                        window.location.href = 'view_applications.html';
                    }, 2000);
                } else {
                    showMessage('message', result.message, 'error');
                }
            });
        }
    }

    // --- View Applications Page ---
    if (window.location.pathname.includes('view_applications.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const jobId = urlParams.get('job_id');
        getApplications(jobId).then(data => {
            if (!data.success) {
                window.location.href = 'index.html';
                return;
            }
            const container = document.getElementById('applicationsContainer');
            container.innerHTML = '';
            if (data.applications.length === 0) {
                container.innerHTML = '<p>لا توجد طلبات بعد.</p>';
            } else {
                data.applications.forEach(app => {
                    const card = document.createElement('div');
                    card.className = 'application-card';
                    if (data.role === 'employer') {
                        card.innerHTML = `
                            <h3>مقدم الطلب: ${escapeHTML(app.name)}</h3>
                            <p><strong>البريد:</strong> ${escapeHTML(app.email)}</p>
                            <p><strong>تاريخ التقديم:</strong> ${app.applied_at}</p>
                            <p><strong>الحالة:</strong> <span class="status status-${app.status}">${app.status}</span></p>
                            <p><strong>الرسالة:</strong> ${escapeHTML(app.application_text)}</p>
                            <!-- يمكن إضافة أزرار لتغيير الحالة هنا -->
                        `;
                    } else {
                        card.innerHTML = `
                            <h3>الوظيفة: ${escapeHTML(app.job_title)}</h3>
                            <p><strong>صاحب العمل:</strong> ${escapeHTML(app.employer_name)}</p>
                            <p><strong>تاريخ التقديم:</strong> ${app.applied_at}</p>
                            <p><strong>الحالة:</strong> <span class="status status-${app.status}">${app.status}</span></p>
                            <p><strong>الرسالة:</strong> ${escapeHTML(app.application_text)}</p>
                        `;
                    }
                    container.appendChild(card);
                });
            }
            // Set back link
            const backLink = document.getElementById('backLink');
            if (data.role === 'employer') {
                backLink.href = 'admin_dashboard.html';
            } else {
                backLink.href = 'dashboard.html';
            }
        }).catch(() => window.location.href = 'index.html');
    }
});

// Simple escape function to prevent XSS
function escapeHTML(str) {
    return String(str).replace(/[&<>"]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        if (m === '"') return '&quot;';
        return m;
    });
}