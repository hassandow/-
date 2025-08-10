// متغيرات عامة
let currentUser = null;
let members = [];
let users = [
    { id: 1, username: 'admin', password: '123456', role: 'admin', createdAt: new Date(), lastLogin: null }
];
let activities = [];
let backupHistory = [];

// تحميل البيانات من التخزين المحلي
function loadData() {
    const savedMembers = localStorage.getItem('members');
    const savedUsers = localStorage.getItem('users');
    const savedActivities = localStorage.getItem('activities');
    const savedBackupHistory = localStorage.getItem('backupHistory');

    if (savedMembers) {
        members = JSON.parse(savedMembers);
    }
    if (savedUsers) {
        users = JSON.parse(savedUsers);
    }
    if (savedActivities) {
        activities = JSON.parse(savedActivities);
    }
    if (savedBackupHistory) {
        backupHistory = JSON.parse(savedBackupHistory);
    }
}

// حفظ البيانات في التخزين المحلي
function saveData() {
    localStorage.setItem('members', JSON.stringify(members));
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('activities', JSON.stringify(activities));
    localStorage.setItem('backupHistory', JSON.stringify(backupHistory));
}

// إضافة نشاط جديد
function addActivity(description) {
    activities.unshift({
        id: Date.now(),
        description: description,
        timestamp: new Date(),
        user: currentUser.username
    });
    
    // الاحتفاظ بآخر 50 نشاط فقط
    if (activities.length > 50) {
        activities = activities.slice(0, 50);
    }
    
    saveData();
    updateRecentActivities();
}

// تحديث النشاطات الأخيرة
function updateRecentActivities() {
    const activitiesContainer = document.getElementById('recentActivities');
    if (!activitiesContainer) return;

    if (activities.length === 0) {
        activitiesContainer.innerHTML = '<p style="text-align: center; color: #666;">لا توجد نشاطات حتى الآن</p>';
        return;
    }

    const activitiesHTML = activities.slice(0, 10).map(activity => `
        <div class="activity-item" style="padding: 10px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between;">
            <span>${activity.description}</span>
            <small style="color: #666;">${formatDateTime(activity.timestamp)} - ${activity.user}</small>
        </div>
    `).join('');

    activitiesContainer.innerHTML = activitiesHTML;
}

// تحويل الأرقام إلى الإنجليزية
function toEnglishNumbers(str) {
    const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    
    let result = str.toString();
    for (let i = 0; i < arabicNumbers.length; i++) {
        result = result.replace(new RegExp(arabicNumbers[i], 'g'), englishNumbers[i]);
    }
    return result;
}

// تنسيق التاريخ والوقت
function formatDateTime(date) {
    const d = new Date(date);
    const day = toEnglishNumbers(d.getDate().toString().padStart(2, '0'));
    const month = toEnglishNumbers((d.getMonth() + 1).toString().padStart(2, '0'));
    const year = toEnglishNumbers(d.getFullYear().toString());
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return `${day}/${month}/${year} ${time}`;
}

// تنسيق التاريخ فقط
function formatDate(date) {
    const d = new Date(date);
    const day = toEnglishNumbers(d.getDate().toString().padStart(2, '0'));
    const month = toEnglishNumbers((d.getMonth() + 1).toString().padStart(2, '0'));
    const year = toEnglishNumbers(d.getFullYear().toString());
    return `${day}/${month}/${year}`;
}

// تحديث الوقت والتاريخ
function updateDateTime() {
    const now = new Date();
    const timeElement = document.getElementById('currentTime');
    const dateElement = document.getElementById('currentDate');
    
    // أيام الأسبوع بالعربي
    const arabicDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    
    // الشهور بالعربي
    const arabicMonths = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        });
    }
    
    if (dateElement) {
        const dayName = arabicDays[now.getDay()];
        const day = toEnglishNumbers(now.getDate().toString());
        const monthName = arabicMonths[now.getMonth()];
        const year = toEnglishNumbers(now.getFullYear().toString());
        
        dateElement.textContent = `${dayName}، ${day} ${monthName} ${year}`;
    }
}

// تسجيل الدخول
function login(username, password) {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = user;
        user.lastLogin = new Date();
        saveData();
        
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'flex';
        document.getElementById('currentUser').textContent = user.username;
        
        updateStats();
        updateRecentActivities();
        updateUsersTable();
        updateMembersTable();
        
        addActivity(`تسجيل دخول المستخدم ${username}`);
        
        return true;
    }
    return false;
}

// تسجيل الخروج
function logout() {
    if (currentUser) {
        addActivity(`تسجيل خروج المستخدم ${currentUser.username}`);
    }
    
    currentUser = null;
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    
    // إعادة تعيين النموذج
    document.getElementById('loginForm').reset();
}

// عرض قسم معين
function showSection(sectionId) {
    // إخفاء جميع الأقسام
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // إزالة الفئة النشطة من جميع عناصر القائمة
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    
    // عرض القسم المطلوب
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.classList.add('fade-in');
    }
    
    // تفعيل عنصر القائمة المناسب
    const activeMenuItem = document.querySelector(`[onclick="showSection('${sectionId}')"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
    }
    
    // تحديث البيانات حسب القسم
    switch(sectionId) {
        case 'members':
            updateMembersTable();
            break;
        case 'users':
            updateUsersTable();
            break;
        case 'backup':
            updateBackupHistory();
            break;
        case 'dashboard':
            updateStats();
            updateRecentActivities();
            break;
    }
}

// تحديث الإحصائيات
function updateStats() {
    document.getElementById('totalMembers').textContent = toEnglishNumbers(members.length.toString());
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newMembersToday = members.filter(member => {
        const memberDate = new Date(member.createdAt);
        memberDate.setHours(0, 0, 0, 0);
        return memberDate.getTime() === today.getTime();
    }).length;
    
    document.getElementById('newMembersToday').textContent = toEnglishNumbers(newMembersToday.toString());
    const totalFamilyMembers = members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0);
    document.getElementById('totalFamilies').textContent = toEnglishNumbers(totalFamilyMembers.toString());
}

// إضافة عضو جديد
function addMember(memberData) {
    // التحقق من صحة البيانات
    const validation = validateMemberData(memberData);
    if (!validation.valid) {
        displayValidationErrors(validation.errors);
        return false;
    }
    
    // التحقق من عدم تكرار الرقم الوطني
    if (members.some(member => member.nationalId === memberData.nationalId)) {
        showAlert('الرقم الوطني موجود مسبقاً!', 'error');
        return false;
    }
    
    const newMember = {
        id: Date.now(),
        ...memberData,
        createdAt: new Date(),
        updatedAt: new Date()
    };
    
    members.push(newMember);
    saveData();
    updateMembersTable();
    updateStats();
    
    addActivity(`تم إضافة عضو جديد: ${memberData.fullName}`);
    showAlert('تم إضافة العضو بنجاح!', 'success');
    
    return true;
}

// تحديث بيانات عضو
function updateMember(id, memberData) {
    const memberIndex = members.findIndex(member => member.id === parseInt(id));
    if (memberIndex !== -1) {
        // التحقق من صحة البيانات
        const validation = validateMemberData(memberData);
        if (!validation.valid) {
            displayValidationErrors(validation.errors);
            return false;
        }
        
        // التحقق من عدم تكرار الرقم الوطني (باستثناء العضو الحالي)
        if (members.some(member => member.nationalId === memberData.nationalId && member.id !== parseInt(id))) {
            showAlert('الرقم الوطني موجود مسبقاً!', 'error');
            return false;
        }
        
        members[memberIndex] = {
            ...members[memberIndex],
            ...memberData,
            updatedAt: new Date()
        };
        
        saveData();
        updateMembersTable();
        updateStats();
        
        addActivity(`تم تحديث بيانات العضو: ${memberData.fullName}`);
        showAlert('تم تحديث البيانات بنجاح!', 'success');
        
        return true;
    }
    return false;
}

// حذف عضو
function deleteMember(id) {
    if (confirm('هل أنت متأكد من حذف هذا العضو؟')) {
        const memberIndex = members.findIndex(member => member.id === parseInt(id));
        if (memberIndex !== -1) {
            const memberName = members[memberIndex].fullName;
            members.splice(memberIndex, 1);
            saveData();
            updateMembersTable();
            updateStats();
            
            addActivity(`تم حذف العضو: ${memberName}`);
            showAlert('تم حذف العضو بنجاح!', 'success');
        }
    }
}

// تحديث جدول الأعضاء
function updateMembersTable() {
    const tableBody = document.getElementById('membersTableBody');
    if (!tableBody) return;
    
    if (members.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: #666;">لا توجد أعضاء مسجلين حتى الآن</td></tr>';
        return;
    }
    
    const tableHTML = members.map(member => `
        <tr>
            <td>${member.fullName}</td>
            <td>${member.nationalId}</td>
            <td>${member.registrationNumber}</td>
            <td>${member.civilRegistryNumber}</td>
            <td>${member.familyMembers}</td>
            <td>${member.civilRegistry}</td>
            <td>${formatDate(member.createdAt)}</td>
            <td>
                <div class="action-buttons-table">
                    <button class="btn-edit" onclick="editMember(${member.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteMember(${member.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    tableBody.innerHTML = tableHTML;
}

// تعديل عضو
function editMember(id) {
    const member = members.find(m => m.id === parseInt(id));
    if (!member) return;
    
    // ملء النموذج بالبيانات الحالية
    document.getElementById('editMemberId').value = member.id;
    document.getElementById('editFullName').value = member.fullName;
    document.getElementById('editNationalId').value = member.nationalId;
    document.getElementById('editRegistrationNumber').value = member.registrationNumber;
    document.getElementById('editCivilRegistryNumber').value = member.civilRegistryNumber;
    document.getElementById('editFamilyMembers').value = member.familyMembers;
    document.getElementById('editCivilRegistry').value = member.civilRegistry;
    
    // عرض النافذة المنبثقة
    document.getElementById('editMemberModal').style.display = 'block';
}

// البحث في الأعضاء
function searchMembers(query) {
    if (!query) {
        updateMembersTable();
        return;
    }
    
    const filteredMembers = members.filter(member => 
        member.fullName.toLowerCase().includes(query.toLowerCase()) ||
        member.nationalId.includes(query) ||
        member.registrationNumber.includes(query) ||
        member.civilRegistryNumber.includes(query)
    );
    
    const tableBody = document.getElementById('membersTableBody');
    if (filteredMembers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: #666;">لا توجد نتائج للبحث</td></tr>';
        return;
    }
    
    const tableHTML = filteredMembers.map(member => `
        <tr>
            <td>${member.fullName}</td>
            <td>${member.nationalId}</td>
            <td>${member.registrationNumber}</td>
            <td>${member.civilRegistryNumber}</td>
            <td>${member.familyMembers}</td>
            <td>${member.civilRegistry}</td>
            <td>${formatDate(member.createdAt)}</td>
            <td>
                <div class="action-buttons-table">
                    <button class="btn-edit" onclick="editMember(${member.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteMember(${member.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    tableBody.innerHTML = tableHTML;
}

// إدارة المستخدمين
function addUser(userData) {
    // التحقق من صحة البيانات
    const validation = validateUserData(userData);
    if (!validation.valid) {
        displayValidationErrors(validation.errors);
        return false;
    }
    
    // التحقق من عدم تكرار اسم المستخدم
    if (users.some(user => user.username === userData.username)) {
        showAlert('اسم المستخدم موجود مسبقاً!', 'error');
        return false;
    }
    
    const newUser = {
        id: Date.now(),
        ...userData,
        createdAt: new Date(),
        lastLogin: null
    };
    
    users.push(newUser);
    saveData();
    updateUsersTable();
    
    addActivity(`تم إضافة مستخدم جديد: ${userData.username}`);
    showAlert('تم إضافة المستخدم بنجاح!', 'success');
    
    return true;
}

function deleteUser(id) {
    if (users.length <= 1) {
        showAlert('لا يمكن حذف آخر مستخدم في النظام!', 'error');
        return;
    }
    
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        const userIndex = users.findIndex(user => user.id === parseInt(id));
        if (userIndex !== -1) {
            const username = users[userIndex].username;
            users.splice(userIndex, 1);
            saveData();
            updateUsersTable();
            
            addActivity(`تم حذف المستخدم: ${username}`);
            showAlert('تم حذف المستخدم بنجاح!', 'success');
        }
    }
}

function updateUsersTable() {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;
    
    const tableHTML = users.map(user => `
        <tr>
            <td>${user.username}</td>
            <td>${user.role === 'admin' ? 'مدير' : 'مستخدم'}</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>${user.lastLogin ? formatDateTime(user.lastLogin) : 'لم يسجل دخول بعد'}</td>
            <td>
                <div class="action-buttons-table">
                    ${users.length > 1 ? `
                        <button class="btn-delete" onclick="deleteUser(${user.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
    
    tableBody.innerHTML = tableHTML;
}

// تغيير كلمة المرور
function changePassword(currentPassword, newPassword) {
    if (currentUser.password !== currentPassword) {
        showAlert('كلمة المرور الحالية غير صحيحة!', 'error');
        return false;
    }
    
    // التحقق من صحة كلمة المرور الجديدة
    const validation = validatePassword(newPassword);
    if (!validation.valid) {
        showAlert(validation.message, 'error');
        return false;
    }
    
    currentUser.password = newPassword;
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
    }
    
    saveData();
    addActivity('تم تغيير كلمة المرور');
    showAlert('تم تغيير كلمة المرور بنجاح!', 'success');
    
    return true;
}

// النسخ الاحتياطي
function createBackup() {
    const backupData = {
        members: members,
        users: users,
        activities: activities,
        timestamp: new Date(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    // إضافة إلى سجل النسخ الاحتياطية
    backupHistory.unshift({
        id: Date.now(),
        timestamp: new Date(),
        size: dataStr.length,
        user: currentUser.username
    });
    
    saveData();
    updateBackupHistory();
    addActivity('تم إنشاء نسخة احتياطية');
    showAlert('تم إنشاء النسخة الاحتياطية بنجاح!', 'success');
}

function restoreBackup(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const backupData = JSON.parse(e.target.result);
            
            if (confirm('هل أنت متأكد من استعادة النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية!')) {
                members = backupData.members || [];
                users = backupData.users || users; // الاحتفاظ بالمستخدمين الحاليين إذا لم توجد بيانات
                activities = backupData.activities || [];
                
                saveData();
                updateMembersTable();
                updateUsersTable();
                updateStats();
                updateRecentActivities();
                
                addActivity('تم استعادة النسخة الاحتياطية');
                showAlert('تم استعادة النسخة الاحتياطية بنجاح!', 'success');
            }
        } catch (error) {
            showAlert('خطأ في قراءة ملف النسخة الاحتياطية!', 'error');
        }
    };
    reader.readAsText(file);
}

function updateBackupHistory() {
    const historyContainer = document.getElementById('backupHistory');
    if (!historyContainer) return;
    
    if (backupHistory.length === 0) {
        historyContainer.innerHTML = '<p style="text-align: center; color: #666;">لا توجد نسخ احتياطية</p>';
        return;
    }
    
    const historyHTML = backupHistory.slice(0, 10).map(backup => `
        <div class="backup-item" style="padding: 10px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between;">
            <div>
                <strong>نسخة احتياطية</strong><br>
                <small>الحجم: ${(backup.size / 1024).toFixed(2)} KB</small>
            </div>
            <div style="text-align: left;">
                <div>${formatDateTime(backup.timestamp)}</div>
                <small>بواسطة: ${backup.user}</small>
            </div>
        </div>
    `).join('');
    
    historyContainer.innerHTML = historyHTML;
}

// التقارير والطباعة
function generateFullReport() {
    const reportWindow = window.open('', '_blank');
    const reportHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير شامل - جمعية المرج رقم 13</title>
            <style>
                body { font-family: 'Arial', sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { color: #667eea; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #667eea; color: white; }
                .stats { display: flex; justify-content: space-around; margin-bottom: 30px; }
                .stat-box { text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>جمعية المرج رقم 13</h1>
                <h2>تقرير شامل للأعضاء</h2>
                <p>تاريخ التقرير: ${formatDateTime(new Date())}</p>
            </div>
            
            <div class="stats">
                <div class="stat-box">
                    <h3>${members.length}</h3>
                    <p>إجمالي الأعضاء</p>
                </div>
                <div class="stat-box">
                    <h3>${members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0)}</h3>
                    <p>إجمالي أفراد الأسر</p>
                </div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>الاسم الرباعي</th>
                        <th>الرقم الوطني</th>
                        <th>رقم القيد</th>
                        <th>رقم ورقة العائلة</th>
                        <th>عدد أفراد الأسرة</th>
                        <th>السجل المدني</th>
                        <th>تاريخ التسجيل</th>
                    </tr>
                </thead>
                <tbody>
                    ${members.map(member => `
                        <tr>
                            <td>${member.fullName}</td>
                            <td>${member.nationalId}</td>
                            <td>${member.registrationNumber}</td>
                            <td>${member.civilRegistryNumber}</td>
                            <td>${member.familyMembers}</td>
                            <td>${member.civilRegistry}</td>
                            <td>${formatDate(member.createdAt)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `;
    
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
    reportWindow.print();
    
    addActivity('تم إنشاء تقرير شامل للأعضاء');
}

function generateStatsReport() {
    const reportWindow = window.open('', '_blank');
    const totalFamilyMembers = members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0);
    const avgFamilySize = members.length > 0 ? (totalFamilyMembers / members.length).toFixed(2) : 0;
    
    const reportHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير إحصائي - جمعية المرج رقم 13</title>
            <style>
                body { font-family: 'Arial', sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { color: #667eea; }
                .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
                .stat-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; border: 2px solid #667eea; }
                .stat-card h3 { color: #667eea; font-size: 2em; margin: 0; }
                .stat-card p { margin: 10px 0 0 0; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>جمعية المرج رقم 13</h1>
                <h2>التقرير الإحصائي</h2>
                <p>تاريخ التقرير: ${formatDateTime(new Date())}</p>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>${members.length}</h3>
                    <p>إجمالي الأعضاء المسجلين</p>
                </div>
                <div class="stat-card">
                    <h3>${totalFamilyMembers}</h3>
                    <p>إجمالي أفراد الأسر</p>
                </div>
                <div class="stat-card">
                    <h3>${avgFamilySize}</h3>
                    <p>متوسط حجم الأسرة</p>
                </div>
                <div class="stat-card">
                    <h3>${users.length}</h3>
                    <p>عدد مستخدمي النظام</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
    reportWindow.print();
    
    addActivity('تم إنشاء تقرير إحصائي');
}

function generateNewMembersReport() {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    const newMembers = members.filter(member => new Date(member.createdAt) >= thirtyDaysAgo);
    
    const reportWindow = window.open('', '_blank');
    const reportHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير الأعضاء الجدد - جمعية المرج رقم 13</title>
            <style>
                body { font-family: 'Arial', sans-serif; margin: 20px; color: #000000 !important; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { color: #000000 !important; }
                .header h2 { color: #000000 !important; }
                .header p { color: #000000 !important; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #000000; padding: 8px; text-align: right; color: #000000 !important; }
                th { background-color: #f0f0f0 !important; color: #000000 !important; }
                * { color: #000000 !important; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>جمعية المرج رقم 13</h1>
                <h2>تقرير الأعضاء الجدد (آخر 30 يوم)</h2>
                <p>تاريخ التقرير: ${formatDateTime(new Date())}</p>
                <p>عدد الأعضاء الجدد: ${newMembers.length}</p>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>الاسم الرباعي</th>
                        <th>الرقم الوطني</th>
                        <th>رقم القيد</th>
                        <th>عدد أفراد الأسرة</th>
                        <th>تاريخ التسجيل</th>
                    </tr>
                </thead>
                <tbody>
                    ${newMembers.map(member => `
                        <tr>
                            <td>${member.fullName}</td>
                            <td>${member.nationalId}</td>
                            <td>${member.registrationNumber}</td>
                            <td>${member.familyMembers}</td>
                            <td>${formatDate(member.createdAt)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `;
    
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
    reportWindow.print();
    
    addActivity('تم إنشاء تقرير الأعضاء الجدد');
}

function printReport() {
    generateFullReport();
}

// عرض الرسائل
function showAlert(message, type = 'info') {
    // إزالة الرسائل السابقة
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    // إضافة الرسالة في أعلى المحتوى الرئيسي
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.insertBefore(alertDiv, mainContent.firstChild);
        
        // إزالة الرسالة بعد 5 ثوان
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }
}

// إدارة النوافذ المنبثقة
function showChangePassword() {
    document.getElementById('changePasswordModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    
    // إعادة تعيين النماذج
    const forms = document.querySelectorAll(`#${modalId} form`);
    forms.forEach(form => form.reset());
}

// معالجات الأحداث
document.addEventListener('DOMContentLoaded', function() {
    // تحميل البيانات
    loadData();
    
    // تحديث الوقت كل ثانية
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // معالج تسجيل الدخول
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (login(username, password)) {
            showAlert('تم تسجيل الدخول بنجاح!', 'success');
        } else {
            showAlert('اسم المستخدم أو كلمة المرور غير صحيحة!', 'error');
        }
    });
    
    // معالج إضافة عضو جديد
    document.getElementById('memberForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const memberData = Object.fromEntries(formData);
        
        if (addMember(memberData)) {
            this.reset();
            showSection('members');
        }
    });
    
    // معالج تعديل العضو
    document.getElementById('editMemberForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const id = document.getElementById('editMemberId').value;
        const memberData = {
            fullName: document.getElementById('editFullName').value,
            nationalId: document.getElementById('editNationalId').value,
            registrationNumber: document.getElementById('editRegistrationNumber').value,
            civilRegistryNumber: document.getElementById('editCivilRegistryNumber').value,
            familyMembers: document.getElementById('editFamilyMembers').value,
            civilRegistry: document.getElementById('editCivilRegistry').value
        };
        
        if (updateMember(id, memberData)) {
            closeModal('editMemberModal');
        }
    });
    
    // معالج البحث
    document.getElementById('searchInput').addEventListener('input', function(e) {
        searchMembers(e.target.value);
    });
    
    // معالج تغيير كلمة المرور
    document.getElementById('changePasswordForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPasswordInput').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (newPassword !== confirmPassword) {
            showAlert('كلمة المرور الجديدة وتأكيدها غير متطابقين!', 'error');
            return;
        }
        
        if (changePassword(currentPassword, newPassword)) {
            closeModal('changePasswordModal');
        }
    });
    
    // معالج إضافة مستخدم جديد
    document.getElementById('addUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const userData = {
            username: document.getElementById('newUsername').value,
            password: document.getElementById('newPassword').value,
            role: document.getElementById('userRole').value
        };
        
        if (addUser(userData)) {
            this.reset();
        }
    });
    
    // معالج استعادة النسخة الاحتياطية
    document.getElementById('backupFile').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            restoreBackup(file);
        }
    });
    
    // إغلاق النوافذ المنبثقة عند النقر خارجها
    window.addEventListener('click', function(e) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // عرض القسم الافتراضي
    showSection('dashboard');
    
    // إضافة التحقق المباشر للحقول
    addRealTimeValidation();
});

// تصدير الوظائف للاستخدام العام
window.showSection = showSection;
window.logout = logout;
window.showChangePassword = showChangePassword;
window.closeModal = closeModal;
window.editMember = editMember;
window.deleteMember = deleteMember;
window.deleteUser = deleteUser;
window.createBackup = createBackup;
window.generateFullReport = generateFullReport;
window.generateStatsReport = generateStatsReport;
window.generateNewMembersReport = generateNewMembersReport;
window.printReport = printReport;