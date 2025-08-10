// وظائف التحقق من صحة البيانات

// التحقق من الرقم الوطني
function validateNationalId(nationalId) {
    // التحقق من أن الرقم يحتوي على أرقام فقط
    if (!/^\d+$/.test(nationalId)) {
        return { valid: false, message: 'الرقم الوطني يجب أن يحتوي على أرقام فقط' };
    }
    
    // التحقق من طول الرقم (عادة 10-14 رقم)
    if (nationalId.length < 10 || nationalId.length > 14) {
        return { valid: false, message: 'الرقم الوطني يجب أن يكون بين 10-14 رقم' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من الاسم الرباعي
function validateFullName(fullName) {
    // التحقق من وجود النص
    if (!fullName || fullName.trim().length === 0) {
        return { valid: false, message: 'الاسم الرباعي مطلوب' };
    }
    
    // التحقق من أن الاسم يحتوي على حروف عربية أو إنجليزية فقط
    if (!/^[\u0600-\u06FFa-zA-Z\s]+$/.test(fullName)) {
        return { valid: false, message: 'الاسم يجب أن يحتوي على حروف عربية أو إنجليزية فقط' };
    }
    
    // التحقق من وجود على الأقل كلمتين (اسم وكنية)
    const words = fullName.trim().split(/\s+/);
    if (words.length < 2) {
        return { valid: false, message: 'يرجى إدخال الاسم الرباعي كاملاً' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من رقم القيد
function validateRegistrationNumber(regNumber) {
    if (!regNumber || regNumber.trim().length === 0) {
        return { valid: false, message: 'رقم القيد مطلوب' };
    }
    
    // يمكن أن يحتوي على أرقام وحروف
    if (!/^[a-zA-Z0-9\u0600-\u06FF]+$/.test(regNumber)) {
        return { valid: false, message: 'رقم القيد يحتوي على رموز غير صالحة' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من رقم السجل المدني
function validateCivilRegistryNumber(civilRegNumber) {
    if (!civilRegNumber || civilRegNumber.trim().length === 0) {
        return { valid: false, message: 'رقم السجل المدني مطلوب' };
    }
    
    // التحقق من أن الرقم يحتوي على أرقام فقط
    if (!/^\d+$/.test(civilRegNumber)) {
        return { valid: false, message: 'رقم السجل المدني يجب أن يحتوي على أرقام فقط' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من عدد أفراد الأسرة
function validateFamilyMembers(familyMembers) {
    const num = parseInt(familyMembers);
    
    if (isNaN(num) || num < 1) {
        return { valid: false, message: 'عدد أفراد الأسرة يجب أن يكون رقم أكبر من صفر' };
    }
    
    if (num > 50) {
        return { valid: false, message: 'عدد أفراد الأسرة يبدو كبيراً جداً، يرجى التحقق' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من السجل المدني
function validateCivilRegistry(civilRegistry) {
    if (!civilRegistry || civilRegistry.trim().length === 0) {
        return { valid: false, message: 'السجل المدني مطلوب' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من كلمة المرور
function validatePassword(password) {
    if (!password || password.length < 6) {
        return { valid: false, message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
    }
    
    return { valid: true, message: '' };
}

// التحقق من اسم المستخدم
function validateUsername(username) {
    if (!username || username.trim().length === 0) {
        return { valid: false, message: 'اسم المستخدم مطلوب' };
    }
    
    if (username.length < 3) {
        return { valid: false, message: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' };
    }
    
    // التحقق من أن اسم المستخدم يحتوي على حروف وأرقام فقط
    if (!/^[a-zA-Z0-9\u0600-\u06FF]+$/.test(username)) {
        return { valid: false, message: 'اسم المستخدم يجب أن يحتوي على حروف وأرقام فقط' };
    }
    
    return { valid: true, message: '' };
}

// التحقق الشامل من بيانات العضو
function validateMemberData(memberData) {
    const validations = [
        validateFullName(memberData.fullName),
        validateNationalId(memberData.nationalId),
        validateRegistrationNumber(memberData.registrationNumber),
        validateCivilRegistryNumber(memberData.civilRegistryNumber),
        validateFamilyMembers(memberData.familyMembers),
        validateCivilRegistry(memberData.civilRegistry)
    ];
    
    const errors = validations.filter(v => !v.valid);
    
    if (errors.length > 0) {
        return { valid: false, errors: errors.map(e => e.message) };
    }
    
    return { valid: true, errors: [] };
}

// التحقق الشامل من بيانات المستخدم
function validateUserData(userData) {
    const validations = [
        validateUsername(userData.username),
        validatePassword(userData.password)
    ];
    
    const errors = validations.filter(v => !v.valid);
    
    if (errors.length > 0) {
        return { valid: false, errors: errors.map(e => e.message) };
    }
    
    return { valid: true, errors: [] };
}

// عرض أخطاء التحقق
function displayValidationErrors(errors) {
    const errorMessage = errors.join('\n');
    showAlert(errorMessage, 'error');
}

// إضافة التحقق المباشر للحقول
function addRealTimeValidation() {
    // التحقق من الرقم الوطني
    const nationalIdInput = document.getElementById('nationalId');
    if (nationalIdInput) {
        nationalIdInput.addEventListener('blur', function() {
            const validation = validateNationalId(this.value);
            if (!validation.valid) {
                this.style.borderColor = '#dc3545';
                showFieldError(this, validation.message);
            } else {
                this.style.borderColor = '#28a745';
                clearFieldError(this);
            }
        });
    }
    
    // التحقق من الاسم الرباعي
    const fullNameInput = document.getElementById('fullName');
    if (fullNameInput) {
        fullNameInput.addEventListener('blur', function() {
            const validation = validateFullName(this.value);
            if (!validation.valid) {
                this.style.borderColor = '#dc3545';
                showFieldError(this, validation.message);
            } else {
                this.style.borderColor = '#28a745';
                clearFieldError(this);
            }
        });
    }
    
    // التحقق من عدد أفراد الأسرة
    const familyMembersInput = document.getElementById('familyMembers');
    if (familyMembersInput) {
        familyMembersInput.addEventListener('blur', function() {
            const validation = validateFamilyMembers(this.value);
            if (!validation.valid) {
                this.style.borderColor = '#dc3545';
                showFieldError(this, validation.message);
            } else {
                this.style.borderColor = '#28a745';
                clearFieldError(this);
            }
        });
    }
}

// عرض خطأ في حقل معين
function showFieldError(field, message) {
    clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#dc3545';
    errorDiv.style.fontSize = '12px';
    errorDiv.style.marginTop = '5px';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

// إزالة خطأ من حقل معين
function clearFieldError(field) {
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// تنظيف جميع أخطاء الحقول
function clearAllFieldErrors() {
    const errors = document.querySelectorAll('.field-error');
    errors.forEach(error => error.remove());
    
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.style.borderColor = '';
    });
}

// تصدير الوظائف
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateNationalId,
        validateFullName,
        validateRegistrationNumber,
        validateCivilRegistryNumber,
        validateFamilyMembers,
        validateCivilRegistry,
        validatePassword,
        validateUsername,
        validateMemberData,
        validateUserData,
        displayValidationErrors,
        addRealTimeValidation,
        clearAllFieldErrors
    };
}