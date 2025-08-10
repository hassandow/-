// إدارة البيانات - التصدير والاستيراد

// تصدير البيانات إلى Excel (CSV)
function exportToCSV() {
    if (members.length === 0) {
        showAlert('لا توجد بيانات للتصدير!', 'error');
        return;
    }
    
    // إنشاء رؤوس الأعمدة
    const headers = [
        'الاسم الرباعي',
        'الرقم الوطني',
        'رقم القيد',
        'رقم ورقة العائلة',
        'عدد أفراد الأسرة',
        'السجل المدني',
        'تاريخ التسجيل'
    ];
    
    // تحويل البيانات إلى صفوف CSV
    const csvRows = [
        headers.join(','), // رؤوس الأعمدة
        ...members.map(member => [
            `"${member.fullName}"`,
            `"${member.nationalId}"`,
            `"${member.registrationNumber}"`,
            `"${member.civilRegistryNumber}"`,
            member.familyMembers,
            `"${member.civilRegistry}"`,
            `"${formatDate(member.createdAt)}"`
        ].join(','))
    ];
    
    // إنشاء ملف CSV
    const csvContent = '\uFEFF' + csvRows.join('\n'); // إضافة BOM للدعم العربي
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // تحميل الملف
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `members_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    addActivity('تم تصدير البيانات إلى ملف CSV');
    showAlert('تم تصدير البيانات بنجاح!', 'success');
}

// استيراد البيانات من CSV
function importFromCSV(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const csv = e.target.result;
            const lines = csv.split('\n');
            
            // تخطي رؤوس الأعمدة
            const dataLines = lines.slice(1).filter(line => line.trim());
            
            let importedCount = 0;
            let skippedCount = 0;
            
            dataLines.forEach(line => {
                const values = parseCSVLine(line);
                
                if (values.length >= 6) {
                    const memberData = {
                        fullName: values[0].replace(/"/g, ''),
                        nationalId: values[1].replace(/"/g, ''),
                        registrationNumber: values[2].replace(/"/g, ''),
                        civilRegistryNumber: values[3].replace(/"/g, ''),
                        familyMembers: values[4],
                        civilRegistry: values[5].replace(/"/g, '')
                    };
                    
                    // التحقق من عدم وجود الرقم الوطني مسبقاً
                    if (!members.some(member => member.nationalId === memberData.nationalId)) {
                        const validation = validateMemberData(memberData);
                        if (validation.valid) {
                            const newMember = {
                                id: Date.now() + Math.random(),
                                ...memberData,
                                createdAt: new Date(),
                                updatedAt: new Date()
                            };
                            members.push(newMember);
                            importedCount++;
                        } else {
                            skippedCount++;
                        }
                    } else {
                        skippedCount++;
                    }
                }
            });
            
            saveData();
            updateMembersTable();
            updateStats();
            
            addActivity(`تم استيراد ${importedCount} عضو من ملف CSV`);
            showAlert(`تم استيراد ${importedCount} عضو بنجاح. تم تخطي ${skippedCount} سجل.`, 'success');
            
        } catch (error) {
            showAlert('خطأ في قراءة ملف CSV!', 'error');
        }
    };
    reader.readAsText(file, 'UTF-8');
}

// تحليل سطر CSV
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    
    result.push(current);
    return result;
}

// تصدير تقرير PDF (محاكاة)
function exportToPDF() {
    // نظراً لأن إنشاء PDF يتطلب مكتبات خارجية، سنقوم بإنشاء HTML للطباعة
    const reportWindow = window.open('', '_blank');
    const reportHTML = generatePDFReport();
    
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
    
    // محاولة الطباعة تلقائياً
    setTimeout(() => {
        reportWindow.print();
    }, 1000);
    
    addActivity('تم إنشاء تقرير PDF');
    showAlert('تم إنشاء التقرير للطباعة!', 'success');
}

// إنشاء تقرير HTML للطباعة كـ PDF
function generatePDFReport() {
    return `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير جمعية المرج رقم 13</title>
            <style>
                @page {
                    size: A4;
                    margin: 2cm;
                }
                body {
                    font-family: 'Arial', sans-serif;
                    font-size: 12px;
                    line-height: 1.4;
                    color: #333;
                }
                .header {
                    text-align: center;
                    margin-bottom: 30px;
                    border-bottom: 2px solid #667eea;
                    padding-bottom: 20px;
                }
                .header h1 {
                    color: #667eea;
                    font-size: 24px;
                    margin: 0;
                }
                .header h2 {
                    color: #666;
                    font-size: 18px;
                    margin: 10px 0;
                }
                .stats {
                    display: flex;
                    justify-content: space-around;
                    margin-bottom: 30px;
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                }
                .stat-item {
                    text-align: center;
                }
                .stat-number {
                    font-size: 20px;
                    font-weight: bold;
                    color: #667eea;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                    font-size: 10px;
                }
                th, td {
                    border: 1px solid #000;
                    padding: 6px;
                    text-align: right;
                    color: #000;
                    font-weight: bold;
                }
                th {
                    background-color: #f0f0f0;
                    color: #000;
                    font-weight: bold;
                    border: 2px solid #000;
                }
                td {
                    font-weight: bold;
                    color: #000;
                }
                tr:nth-child(even) {
                    background-color: #f9f9f9;
                }
                .serial-number {
                    font-weight: bold;
                    color: #000;
                    text-align: center;
                    background-color: #f5f5f5;
                    font-size: 12px;
                    border: 2px solid #000;
                    width: 40px;
                }
                .footer {
                    margin-top: 30px;
                    text-align: center;
                    font-size: 10px;
                    color: #000;
                    border-top: 2px solid #000;
                    padding-top: 15px;
                    font-weight: bold;
                }
                @media print {
                    body { 
                        margin: 0; 
                        color: #000 !important;
                    }
                    .no-print { display: none; }
                    th, td {
                        color: #000 !important;
                        font-weight: bold !important;
                        border: 1px solid #000 !important;
                    }
                    th {
                        background-color: #f0f0f0 !important;
                        color: #000 !important;
                        border: 2px solid #000 !important;
                    }
                    .serial-number {
                        font-weight: bold !important;
                        color: #000 !important;
                        text-align: center !important;
                        background-color: #f5f5f5 !important;
                        font-size: 12px !important;
                        border: 2px solid #000 !important;
                    }
                    .footer {
                        color: #000 !important;
                        font-weight: bold !important;
                    }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>جمعية المرج رقم 13</h1>
                <h2>تقرير شامل للأعضاء</h2>
                <p>تاريخ التقرير: ${formatDateTime(new Date())}</p>
            </div>
            
            <div class="stats">
                <div class="stat-item">
                    <div class="stat-number">${members.length}</div>
                    <div>إجمالي الأعضاء</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0)}</div>
                    <div>إجمالي أفراد الأسر</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${members.length > 0 ? (members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0) / members.length).toFixed(1) : 0}</div>
                    <div>متوسط حجم الأسرة</div>
                </div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th style="font-weight: bold; color: #000; text-align: center; background-color: #f0f0f0; border: 2px solid #000; width: 50px;">م</th>
                        <th style="font-weight: bold; color: #000;">الاسم الرباعي</th>
                        <th style="font-weight: bold; color: #000;">الرقم الوطني</th>
                        <th style="font-weight: bold; color: #000;">رقم القيد</th>
                        <th style="font-weight: bold; color: #000;">رقم ورقة العائلة</th>
                        <th style="font-weight: bold; color: #000;">عدد أفراد الأسرة</th>
                        <th style="font-weight: bold; color: #000;">السجل المدني</th>
                        <th style="font-weight: bold; color: #000;">تاريخ التسجيل</th>
                    </tr>
                </thead>
                <tbody>
                    ${members.map((member, index) => `
                        <tr>
                            <td class="serial-number" style="font-weight: bold; color: #000; text-align: center; background-color: #f5f5f5; border: 2px solid #000;">${index + 1}</td>
                            <td style="font-weight: bold; color: #000;">${member.fullName}</td>
                            <td style="font-weight: bold; color: #000;">${member.nationalId}</td>
                            <td style="font-weight: bold; color: #000;">${member.registrationNumber}</td>
                            <td style="font-weight: bold; color: #000;">${member.civilRegistryNumber}</td>
                            <td style="font-weight: bold; color: #000; text-align: center;">${member.familyMembers}</td>
                            <td style="font-weight: bold; color: #000;">${member.civilRegistry}</td>
                            <td style="font-weight: bold; color: #000;">${formatDate(member.createdAt)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="footer">
                <p>تم إنشاء هذا التقرير بواسطة منظومة جمعية المرج رقم 13</p>
                <p>© 2024 جمعية المرج رقم 13 - جميع الحقوق محفوظة</p>
            </div>
        </body>
        </html>
    `;
}

// إنشاء نسخة احتياطية متقدمة مع ضغط
function createAdvancedBackup() {
    const backupData = {
        metadata: {
            version: '1.0',
            timestamp: new Date().toISOString(),
            totalMembers: members.length,
            totalUsers: users.length,
            totalActivities: activities.length,
            creator: currentUser.username
        },
        data: {
            members: members,
            users: users.map(user => ({
                ...user,
                password: '***' // إخفاء كلمات المرور في النسخة الاحتياطية
            })),
            activities: activities.slice(0, 100), // آخر 100 نشاط فقط
            settings: {
                lastBackup: new Date(),
                backupVersion: '1.0'
            }
        }
    };
    
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `advanced_backup_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`;
    link.click();
    
    // إضافة إلى سجل النسخ الاحتياطية
    backupHistory.unshift({
        id: Date.now(),
        timestamp: new Date(),
        size: dataStr.length,
        user: currentUser.username,
        type: 'advanced',
        membersCount: members.length
    });
    
    saveData();
    updateBackupHistory();
    addActivity('تم إنشاء نسخة احتياطية متقدمة');
    showAlert('تم إنشاء النسخة الاحتياطية المتقدمة بنجاح!', 'success');
}

// تنظيف البيانات القديمة
function cleanupOldData() {
    if (confirm('هل تريد تنظيف البيانات القديمة؟ سيتم حذف النشاطات القديمة وتحسين الأداء.')) {
        // الاحتفاظ بآخر 50 نشاط فقط
        activities = activities.slice(0, 50);
        
        // الاحتفاظ بآخر 20 نسخة احتياطية فقط
        backupHistory = backupHistory.slice(0, 20);
        
        saveData();
        updateRecentActivities();
        updateBackupHistory();
        
        addActivity('تم تنظيف البيانات القديمة');
        showAlert('تم تنظيف البيانات القديمة بنجاح!', 'success');
    }
}

// إحصائيات متقدمة
function generateAdvancedStats() {
    const stats = {
        totalMembers: members.length,
        totalFamilyMembers: members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0),
        averageFamilySize: members.length > 0 ? (members.reduce((sum, member) => sum + parseInt(member.familyMembers || 0), 0) / members.length).toFixed(2) : 0,
        
        // إحصائيات زمنية
        membersThisMonth: members.filter(member => {
            const memberDate = new Date(member.createdAt);
            const now = new Date();
            return memberDate.getMonth() === now.getMonth() && memberDate.getFullYear() === now.getFullYear();
        }).length,
        
        membersThisYear: members.filter(member => {
            const memberDate = new Date(member.createdAt);
            const now = new Date();
            return memberDate.getFullYear() === now.getFullYear();
        }).length,
        
        // إحصائيات حجم الأسرة
        smallFamilies: members.filter(member => parseInt(member.familyMembers) <= 3).length,
        mediumFamilies: members.filter(member => parseInt(member.familyMembers) > 3 && parseInt(member.familyMembers) <= 6).length,
        largeFamilies: members.filter(member => parseInt(member.familyMembers) > 6).length,
        
        // إحصائيات النظام
        totalUsers: users.length,
        totalActivities: activities.length,
        lastBackup: backupHistory.length > 0 ? backupHistory[0].timestamp : null
    };
    
    return stats;
}

// عرض الإحصائيات المتقدمة
function showAdvancedStats() {
    const stats = generateAdvancedStats();
    
    const statsWindow = window.open('', '_blank', 'width=800,height=600');
    const statsHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>إحصائيات متقدمة - جمعية المرج رقم 13</title>
            <style>
                body { font-family: 'Arial', sans-serif; margin: 20px; background: #f8f9fa; }
                .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
                .header { text-align: center; margin-bottom: 30px; color: #667eea; }
                .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
                .stat-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center; }
                .stat-number { font-size: 2em; font-weight: bold; margin-bottom: 5px; }
                .stat-label { font-size: 0.9em; opacity: 0.9; }
                .section { margin-bottom: 30px; }
                .section h3 { color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
                .chart-placeholder { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; color: #666; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>إحصائيات متقدمة</h1>
                    <p>جمعية المرج رقم 13</p>
                    <small>تم إنشاؤها في: ${formatDateTime(new Date())}</small>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${stats.totalMembers}</div>
                        <div class="stat-label">إجمالي الأعضاء</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.totalFamilyMembers}</div>
                        <div class="stat-label">إجمالي أفراد الأسر</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.averageFamilySize}</div>
                        <div class="stat-label">متوسط حجم الأسرة</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.membersThisMonth}</div>
                        <div class="stat-label">أعضاء هذا الشهر</div>
                    </div>
                </div>
                
                <div class="section">
                    <h3>توزيع الأسر حسب الحجم</h3>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-number">${stats.smallFamilies}</div>
                            <div class="stat-label">أسر صغيرة (1-3 أفراد)</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.mediumFamilies}</div>
                            <div class="stat-label">أسر متوسطة (4-6 أفراد)</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.largeFamilies}</div>
                            <div class="stat-label">أسر كبيرة (7+ أفراد)</div>
                        </div>
                    </div>
                </div>
                
                <div class="section">
                    <h3>إحصائيات النظام</h3>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-number">${stats.totalUsers}</div>
                            <div class="stat-label">عدد المستخدمين</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.totalActivities}</div>
                            <div class="stat-label">إجمالي النشاطات</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.membersThisYear}</div>
                            <div class="stat-label">أعضاء هذا العام</div>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;
    
    statsWindow.document.write(statsHTML);
    statsWindow.document.close();
    
    addActivity('تم عرض الإحصائيات المتقدمة');
}

// تصدير الوظائف للاستخدام العام
if (typeof window !== 'undefined') {
    window.exportToCSV = exportToCSV;
    window.importFromCSV = importFromCSV;
    window.exportToPDF = exportToPDF;
    window.createAdvancedBackup = createAdvancedBackup;
    window.cleanupOldData = cleanupOldData;
    window.showAdvancedStats = showAdvancedStats;
}