/* =========================================== */
/* ملف JavaScript الرئيسي - منصة تعليم الأطفال الصم */
/* =========================================== */

// تعريف الفئة الرئيسية للمنصة التعليمية
class DeafLearningPlatform {
    constructor() {
        this.currentUser = null;
        this.currentSubject = null;
        this.currentLesson = null;
        this.userProgress = {};
        this.behaviorData = [];
        this.initialize();
    }

    // تهيئة المنصة
    initialize() {
        this.loadUserData();
        this.setupEventListeners();
        this.setupAnimations();
        this.checkPagePermissions();
        this.setupServiceWorker();
        this.initializeSpeechRecognition();
    }

    /* =========================================== */
    /* إدارة بيانات المستخدم */
    /* =========================================== */

    // تحميل بيانات المستخدم من التخزين المحلي
    loadUserData() {
        try {
            const savedUser = localStorage.getItem('deafPlatformUser');
            const savedProgress = localStorage.getItem('userProgress');
            const savedBehavior = localStorage.getItem('behaviorData');
            
            if (savedUser) {
                this.currentUser = JSON.parse(savedUser);
                this.updateUserInterface();
            }
            
            if (savedProgress) {
                this.userProgress = JSON.parse(savedProgress);
            }
            
            if (savedBehavior) {
                this.behaviorData = JSON.parse(savedBehavior);
            }
        } catch (error) {
            console.error('خطأ في تحميل بيانات المستخدم:', error);
            this.resetToDefault();
        }
    }

    // حفظ بيانات المستخدم
    saveUserData() {
        try {
            localStorage.setItem('deafPlatformUser', JSON.stringify(this.currentUser));
            localStorage.setItem('userProgress', JSON.stringify(this.userProgress));
            localStorage.setItem('behaviorData', JSON.stringify(this.behaviorData));
        } catch (error) {
            console.error('خطأ في حفظ بيانات المستخدم:', error);
        }
    }

    // تسجيل مستخدم جديد
    registerUser(userData) {
        const newUser = {
            id: this.generateUserId(),
            name: userData.name,
            avatar: userData.avatar || '👦',
            type: userData.type || 'child',
            createdAt: new Date().toISOString(),
            level: 1,
            points: 0,
            streak: 0,
            settings: {
                soundEnabled: true,
                vibrationEnabled: true,
                notificationsEnabled: true,
                difficulty: 'easy'
            }
        };

        this.currentUser = newUser;
        this.saveUserData();
        this.showNotification('تم إنشاء الحساب بنجاح!', 'success');
        return newUser;
    }

    // تسجيل الدخول
    login(userName, userType) {
        const user = {
            id: 'guest_' + Date.now(),
            name: userName,
            avatar: this.getDefaultAvatar(userType),
            type: userType,
            createdAt: new Date().toISOString(),
            level: 1,
            points: 100,
            streak: 1
        };

        this.currentUser = user;
        this.saveUserData();
        this.vibrate(200); // اهتزاز تأكيد
        this.playSound('login');
        return user;
    }

    /* =========================================== */
    /* إدارة الدروس والمواد */
    /* =========================================== */

    // تحميل المواد الدراسية
    loadSubjects() {
        const subjects = {
            'arabic': {
                id: 'arabic',
                name: 'اللغة العربية',
                icon: '📘',
                color: '#1a5fb4',
                description: 'تعلم القراءة والكتابة بلغة الإشارة',
                difficulty: 'easy',
                lessons: 12,
                completed: 0,
                progress: 0
            },
            'math': {
                id: 'math',
                name: 'الرياضيات',
                icon: '🧮',
                color: '#26a269',
                description: 'تعلم العمليات الحسابية',
                difficulty: 'medium',
                lessons: 15,
                completed: 0,
                progress: 0
            },
            'science': {
                id: 'science',
                name: 'العلوم',
                icon: '🔬',
                color: '#c64600',
                description: 'استكشف عالم العلوم',
                difficulty: 'easy',
                lessons: 10,
                completed: 0,
                progress: 0
            }
        };

        return subjects;
    }

    // اختيار مادة
    selectSubject(subjectId) {
        const subjects = this.loadSubjects();
        this.currentSubject = subjects[subjectId];
        
        if (!this.userProgress[subjectId]) {
            this.userProgress[subjectId] = {
                lessonsCompleted: [],
                currentLesson: 1,
                totalScore: 0,
                lastAccessed: new Date().toISOString()
            };
        }
        
        this.saveUserData();
        return this.currentSubject;
    }

    // تحميل دروس المادة
    loadLessons(subjectId) {
        const lessonStructure = {
            1: {
                id: 1,
                title: 'مقدمة في الإشارات',
                duration: 10,
                difficulty: 'easy',
                objectives: ['تعلم الإشارات الأساسية', 'التعرف على الحروف'],
                videoUrl: 'lessons/intro.mp4',
                activities: 3,
                points: 100
            },
            2: {
                id: 2,
                title: 'التحية والتقديم',
                duration: 15,
                difficulty: 'easy',
                objectives: ['تعلم التحية', 'التعريف بالنفس'],
                videoUrl: 'lessons/greetings.mp4',
                activities: 4,
                points: 150
            }
        };

        return lessonStructure;
    }

    // بدء درس جديد
    startLesson(lessonId) {
        const lesson = this.loadLessons(this.currentSubject.id)[lessonId];
        if (!lesson) return null;

        this.currentLesson = {
            ...lesson,
            startTime: new Date().toISOString(),
            activitiesCompleted: [],
            score: 0,
            behavior: {}
        };

        // تسجيل بداية الدرس في التقدم
        if (!this.userProgress[this.currentSubject.id].lessonsCompleted.includes(lessonId)) {
            this.userProgress[this.currentSubject.id].currentLesson = lessonId;
        }

        this.saveUserData();
        return this.currentLesson;
    }

    // إكمال نشاط في الدرس
    completeActivity(activityType, score, data) {
        if (!this.currentLesson) return;

        const activity = {
            type: activityType,
            score: score,
            timestamp: new Date().toISOString(),
            data: data
        };

        this.currentLesson.activitiesCompleted.push(activity);
        this.currentLesson.score += score;

        // تحديث النقاط
        if (this.currentUser) {
            this.currentUser.points += score;
        }

        this.saveUserData();
        
        // تشغيل صوت النجاح
        this.playSound('success');
        
        // عرض إشعار النجاح
        this.showActivityFeedback(activityType, score);
        
        return activity;
    }

    // إنهاء الدرس
    finishLesson() {
        if (!this.currentLesson || !this.currentSubject) return;

        const lessonId = this.currentLesson.id;
        const subjectId = this.currentSubject.id;

        // تحديث التقدم
        if (!this.userProgress[subjectId].lessonsCompleted.includes(lessonId)) {
            this.userProgress[subjectId].lessonsCompleted.push(lessonId);
            this.userProgress[subjectId].totalScore += this.currentLesson.score;
        }

        // حساب التقدم العام
        const totalLessons = this.currentSubject.lessons;
        const completedLessons = this.userProgress[subjectId].lessonsCompleted.length;
        this.currentSubject.progress = Math.round((completedLessons / totalLessons) * 100);
        this.currentSubject.completed = completedLessons;

        // تحديث المتتالية
        if (this.currentUser) {
            this.currentUser.streak += 1;
            this.checkForAchievements();
        }

        // حفظ التقييم السلوكي إذا كان موجوداً
        if (this.currentLesson.behavior) {
            this.saveBehaviorData(this.currentLesson.behavior);
        }

        this.saveUserData();
        
        // عرض نتيجة الدرس
        this.showLessonResult();
        
        return {
            score: this.currentLesson.score,
            completedActivities: this.currentLesson.activitiesCompleted.length,
            totalPoints: this.currentUser?.points || 0
        };
    }

    /* =========================================== */
    /* الألعاب التعليمية */
    /* =========================================== */

    // لعبة مطابقة الإشارات
    startMatchingGame() {
        const gameConfig = {
            type: 'matching',
            difficulty: this.currentUser?.settings.difficulty || 'easy',
            timeLimit: 120, // ثانيتين
            pairs: 6,
            scorePerMatch: 50,
            bonusTime: 10
        };

        const signs = this.generateSignsForGame(gameConfig.difficulty);
        return {
            ...gameConfig,
            signs: signs,
            startTime: Date.now(),
            matchesFound: 0,
            score: 0
        };
    }

    // توليد إشارات للعبة
    generateSignsForGame(difficulty) {
        const signsDatabase = {
            easy: [
                { id: 1, word: 'كتاب', sign: '📖', emoji: '🤲' },
                { id: 2, word: 'قلم', sign: '✏️', emoji: '✍️' },
                { id: 3, word: 'ماء', sign: '💧', emoji: '🤲' }
            ],
            medium: [
                { id: 4, word: 'مدرسة', sign: '🏫', emoji: '👩‍🏫' },
                { id: 5, word: 'عائلة', sign: '👨‍👩‍👧‍👦', emoji: '❤️' },
                { id: 6, word: 'صداقة', sign: '🤝', emoji: '😊' }
            ],
            hard: [
                { id: 7, word: 'مستقبل', sign: '🔮', emoji: '🚀' },
                { id: 8, word: 'تعاون', sign: '🤲', emoji: '🌟' },
                { id: 9, word: 'إبداع', sign: '💡', emoji: '🎨' }
            ]
        };

        return signsDatabase[difficulty] || signsDatabase.easy;
    }

    // التحقق من مطابقة في اللعبة
    checkMatch(gameState, selectedPair) {
        const isMatch = selectedPair[0].id === selectedPair[1].id;
        
        if (isMatch) {
            gameState.matchesFound++;
            gameState.score += gameState.scorePerMatch;
            
            // مكافأة الوقت الإضافي
            if (gameState.timeLimit > 0) {
                gameState.timeLimit += gameState.bonusTime;
            }
            
            this.playSound('match');
            this.vibrate(100);
        } else {
            this.playSound('error');
            this.vibrate([50, 50, 50]);
        }

        return {
            isMatch: isMatch,
            gameState: gameState,
            isGameComplete: gameState.matchesFound === gameState.pairs
        };
    }

    /* =========================================== */
    /* التقييم السلوكي */
    /* =========================================== */

    // حفظ بيانات التقييم السلوكي
    saveBehaviorData(behavior) {
        const behaviorRecord = {
            id: this.generateId(),
            userId: this.currentUser?.id,
            subjectId: this.currentSubject?.id,
            lessonId: this.currentLesson?.id,
            timestamp: new Date().toISOString(),
            ...behavior
        };

        this.behaviorData.push(behaviorRecord);
        this.saveUserData();
        
        // إرسال البيانات للسحابة (إن أمكن)
        this.syncBehaviorData(behaviorRecord);
        
        return behaviorRecord;
    }

    // تحليل البيانات السلوكية
    analyzeBehaviorData() {
        if (this.behaviorData.length === 0) return null;

        const analysis = {
            totalRecords: this.behaviorData.length,
            averageAttention: 0,
            averageInteraction: 0,
            averagePersistence: 0,
            trends: [],
            recommendations: []
        };

        let totalAttention = 0;
        let totalInteraction = 0;
        let totalPersistence = 0;

        this.behaviorData.forEach(record => {
            const attentionScore = this.behaviorScoreToNumber(record.attention);
            const interactionScore = this.behaviorScoreToNumber(record.interaction);
            const persistenceScore = this.behaviorScoreToNumber(record.persistence);

            totalAttention += attentionScore;
            totalInteraction += interactionScore;
            totalPersistence += persistenceScore;
        });

        analysis.averageAttention = totalAttention / this.behaviorData.length;
        analysis.averageInteraction = totalInteraction / this.behaviorData.length;
        analysis.averagePersistence = totalPersistence / this.behaviorData.length;

        // توليد توصيات
        analysis.recommendations = this.generateBehaviorRecommendations(analysis);

        return analysis;
    }

    // توليد توصيات بناءً على التحليل
    generateBehaviorRecommendations(analysis) {
        const recommendations = [];

        if (analysis.averageAttention < 2) {
            recommendations.push({
                type: 'attention',
                message: 'يحتاج الطفل إلى أنشطة أكثر تفاعلية لجذب انتباهه',
                priority: 'high'
            });
        }

        if (analysis.averageInteraction < 2) {
            recommendations.push({
                type: 'interaction',
                message: 'شجع الطفل على المشاركة في الأنشطة الجماعية',
                priority: 'medium'
            });
        }

        if (analysis.averagePersistence < 2) {
            recommendations.push({
                type: 'persistence',
                message: 'قسّم المهام إلى أجزاء صغيرة لزيادة المثابرة',
                priority: 'medium'
            });
        }

        return recommendations;
    }

    /* =========================================== */
    /* النظام التحفيزي والإنجازات */
    /* =========================================== */

    // التحقق من الإنجازات
    checkForAchievements() {
        if (!this.currentUser) return;

        const achievements = [];
        const user = this.currentUser;

        // إنجاز المستوى
        if (user.points >= 1000 && user.level < 2) {
            achievements.push(this.unlockAchievement('level_2', 'الوصول إلى المستوى 2'));
        }

        // إنجاز المتتالية
        if (user.streak >= 7) {
            achievements.push(this.unlockAchievement('weekly_streak', 'متتالية أسبوعية'));
        }

        // إنجاز الدروس
        const totalCompletedLessons = Object.values(this.userProgress)
            .reduce((total, subject) => total + subject.lessonsCompleted.length, 0);
        
        if (totalCompletedLessons >= 10) {
            achievements.push(this.unlockAchievement('fast_learner', 'متعلم سريع'));
        }

        // عرض الإنجازات
        if (achievements.length > 0) {
            this.showAchievements(achievements);
        }
    }

    // فتح إنجاز جديد
    unlockAchievement(achievementId, achievementName) {
        const achievement = {
            id: achievementId,
            name: achievementName,
            timestamp: new Date().toISOString(),
            points: 100
        };

        if (this.currentUser) {
            if (!this.currentUser.achievements) {
                this.currentUser.achievements = [];
            }
            
            this.currentUser.achievements.push(achievement);
            this.currentUser.points += achievement.points;
            
            this.saveUserData();
            this.playSound('achievement');
            this.vibrate([100, 50, 100]);
        }

        return achievement;
    }

    /* =========================================== */
    /* الوسائط المتعددة والتأثيرات */
    /* =========================================== */

    // تشغيل الأصوات
    playSound(soundType) {
        if (!this.currentUser?.settings.soundEnabled) return;

        const sounds = {
            'success': { url: 'sounds/success.mp3', volume: 0.5 },
            'error': { url: 'sounds/error.mp3', volume: 0.3 },
            'match': { url: 'sounds/match.mp3', volume: 0.4 },
            'achievement': { url: 'sounds/achievement.mp3', volume: 0.6 },
            'login': { url: 'sounds/login.mp3', volume: 0.4 }
        };

        const soundConfig = sounds[soundType];
        if (!soundConfig) return;

        try {
            const audio = new Audio(soundConfig.url);
            audio.volume = soundConfig.volume;
            audio.play().catch(e => console.log('تعذر تشغيل الصوت:', e));
        } catch (error) {
            console.log('خطأ في تشغيل الصوت:', error);
        }
    }

    // التحكم في الاهتزاز
    vibrate(pattern) {
        if (!this.currentUser?.settings.vibrationEnabled) return;
        
        if (navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }

    // التعرف على الكلام (لأولياء الأمور والمعلمين)
    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            this.speechRecognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            this.speechRecognition.lang = 'ar-SA';
            this.speechRecognition.continuous = false;
            this.speechRecognition.interimResults = false;
            
            this.speechRecognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.handleVoiceCommand(transcript);
            };
            
            this.speechRecognition.onerror = (event) => {
                console.log('خطأ في التعرف على الكلام:', event.error);
            };
        }
    }

    // معالجة الأوامر الصوتية
    handleVoiceCommand(command) {
        const commands = {
            'ابدأ الدرس': () => this.navigateTo('lesson'),
            'عرض المواد': () => this.navigateTo('subjects'),
            'العودة': () => window.history.back(),
            'مساعدة': () => this.showHelp(),
            'حفظ': () => this.saveUserData()
        };

        const normalizedCommand = command.trim().toLowerCase();
        
        for (const [key, action] of Object.entries(commands)) {
            if (normalizedCommand.includes(key.toLowerCase())) {
                action();
                break;
            }
        }
    }

    /* =========================================== */
    /* التنقل والواجهة */
    /* =========================================== */

    // التنقل بين الصفحات
    navigateTo(page, data = {}) {
        const pages = {
            'dashboard': 'dashboard.html',
            'subjects': 'subjects.html',
            'lesson': 'lesson.html',
            'game': 'game.html',
            'teacher': 'teacher.html',
            'parent': 'parent.html',
            'login': 'login.html',
            'avatar': 'avatar.html'
        };

        if (pages[page]) {
            if (Object.keys(data).length > 0) {
                localStorage.setItem('navigationData', JSON.stringify(data));
            }
            
            window.location.href = pages[page];
        }
    }

    // تحديث واجهة المستخدم
    updateUserInterface() {
        if (!this.currentUser) return;

        // تحديث اسم المستخدم
        document.querySelectorAll('.user-name').forEach(element => {
            element.textContent = this.currentUser.name;
        });

        // تحديث الصورة الرمزية
        document.querySelectorAll('.user-avatar').forEach(element => {
            element.textContent = this.currentUser.avatar;
        });

        // تحديث النقاط
        document.querySelectorAll('.user-points').forEach(element => {
            element.textContent = this.currentUser.points;
        });

        // تحديث المستوى
        document.querySelectorAll('.user-level').forEach(element => {
            element.textContent = this.currentUser.level;
        });
    }

    // عرض الإشعارات
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="notification-icon"></i>
                <span>${message}</span>
            </div>
        `;

        // إضافة الأنيميشن
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            z-index: 10000;
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(notification);

        // أنيميشن الدخول
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 10);

        // إزالة الإشعار بعد المدة المحددة
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(-100px)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }

    // عرض نتيجة الدرس
    showLessonResult() {
        if (!this.currentLesson) return;

        const result = {
            score: this.currentLesson.score,
            activities: this.currentLesson.activitiesCompleted.length,
            timeSpent: this.calculateTimeSpent(this.currentLesson.startTime)
        };

        const modal = this.createModal({
            title: '🎉 أحسنت!',
            content: `
                <div style="text-align: center; padding: 20px;">
                    <h2>لقد أكملت الدرس بنجاح!</h2>
                    <div style="font-size: 60px; margin: 20px 0;">${result.score} نقطة</div>
                    <div style="display: flex; justify-content: center; gap: 30px; margin: 30px 0;">
                        <div>
                            <div style="font-size: 24px; font-weight: bold;">${result.activities}</div>
                            <div>أنشطة مكتملة</div>
                        </div>
                        <div>
                            <div style="font-size: 24px; font-weight: bold;">${result.timeSpent}</div>
                            <div>دقيقة</div>
                        </div>
                    </div>
                    <div style="margin-top: 30px;">
                        ${this.generateStars(result.score)}
                    </div>
                </div>
            `,
            buttons: [
                { text: 'مراجعة الدرس', action: () => this.reviewLesson(), type: 'secondary' },
                { text: 'الدرس التالي', action: () => this.nextLesson(), type: 'primary' }
            ]
        });

        this.showModal(modal);
    }

    /* =========================================== */
    /* أدوات مساعدة */
    /* =========================================== */

    // توليد معرف فريد
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // توليد معرف مستخدم
    generateUserId() {
        return 'user_' + this.generateId();
    }

    // تحويل التقييم السلوكي إلى رقم
    behaviorScoreToNumber(score) {
        const scores = {
            'ممتاز': 3,
            'جيد': 2,
            'يحتاج دعم': 1
        };
        return scores[score] || 0;
    }

    // حساب الوقت المستغرق
    calculateTimeSpent(startTime) {
        const start = new Date(startTime);
        const end = new Date();
        const diff = end - start;
        return Math.floor(diff / 60000); // بالدقائق
    }

    // توليد النجوم حسب النتيجة
    generateStars(score) {
        const maxStars = 5;
        const filledStars = Math.min(maxStars, Math.floor(score / 20));
        
        let stars = '';
        for (let i = 0; i < maxStars; i++) {
            stars += i < filledStars ? '⭐' : '☆';
        }
        return stars;
    }

    // الحصول على لون الإشعار
    getNotificationColor(type) {
        const colors = {
            'success': '#4CAF50',
            'error': '#F44336',
            'info': '#2196F3',
            'warning': '#FF9800'
        };
        return colors[type] || colors.info;
    }

    // الحصول على الصورة الرمزية الافتراضية
    getDefaultAvatar(userType) {
        const avatars = {
            'child': '👦',
            'parent': '👨‍👩‍👧‍👦',
            'teacher': '👩‍🏫'
        };
        return avatars[userType] || '👤';
    }

    // إعادة التعيين إلى الإعدادات الافتراضية
    resetToDefault() {
        this.currentUser = null;
        this.currentSubject = null;
        this.currentLesson = null;
        this.userProgress = {};
        this.behaviorData = [];
        
        localStorage.clear();
        this.showNotification('تم إعادة التعيين', 'info');
    }

    /* =========================================== */
    /* إعدادات المتصفح والأحداث */
    /* =========================================== */

    setupEventListeners() {
        // أحداث التركيز
        document.addEventListener('focusin', (e) => {
            if (e.target.matches('input, textarea, select, button')) {
                e.target.classList.add('focused');
            }
        });

        document.addEventListener('focusout', (e) => {
            if (e.target.matches('input, textarea, select, button')) {
                e.target.classList.remove('focused');
            }
        });

        // أحداث التحميل
        window.addEventListener('load', () => {
            this.handlePageLoad();
        });

        window.addEventListener('beforeunload', () => {
            this.saveUserData();
        });

        // أحداث لوحة المفاتيح
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    setupAnimations() {
        // إضافة فئة للأنيميشن عند التحميل
        document.addEventListener('DOMContentLoaded', () => {
            document.body.classList.add('loaded');
        });
    }

    handlePageLoad() {
        // تحميل البيانات حسب الصفحة
        const currentPage = window.location.pathname.split('/').pop();
        
        switch(currentPage) {
            case 'dashboard.html':
                this.loadDashboard();
                break;
            case 'subjects.html':
                this.loadSubjectsPage();
                break;
            case 'lesson.html':
                this.loadLessonPage();
                break;
            case 'game.html':
                this.loadGamePage();
                break;
            case 'teacher.html':
                this.loadTeacherPage();
                break;
            case 'parent.html':
                this.loadParentPage();
                break;
        }
    }

    handleKeyboardShortcuts(e) {
        // اختصارات لوحة المفاتيح
        const shortcuts = {
            'Escape': () => this.closeModal(),
            'ArrowRight': () => this.navigateNext(),
            'ArrowLeft': () => this.navigatePrevious(),
            'Space': () => this.togglePlayPause(),
            'KeyH': () => this.showHelp()
        };

        if (shortcuts[e.code]) {
            e.preventDefault();
            shortcuts[e.code]();
        }
    }

    /* =========================================== */
    /* الخدمات المتقدمة */
    /* =========================================== */

    setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('Service Worker مسجل بنجاح:', registration.scope);
                })
                .catch(error => {
                    console.log('فشل تسجيل Service Worker:', error);
                });
        }
    }

    syncBehaviorData(record) {
        // محاكاة مزامنة البيانات مع السحابة
        setTimeout(() => {
            console.log('تم مزامنة بيانات التقييم:', record);
        }, 1000);
    }

    checkPagePermissions() {
        // التحقق من صلاحيات الصفحة
        if (window.location.pathname.includes('teacher') && !this.isTeacher()) {
            this.showNotification('يجب أن تكون معلماً للوصول لهذه الصفحة', 'error');
            this.navigateTo('dashboard');
        }
        
        if (window.location.pathname.includes('parent') && !this.isParent()) {
            this.showNotification('يجب أن تكون ولي أمر للوصول لهذه الصفحة', 'error');
            this.navigateTo('dashboard');
        }
    }

    isTeacher() {
        return this.currentUser?.type === 'teacher';
    }

    isParent() {
        return this.currentUser?.type === 'parent';
    }

    /* =========================================== */
    /* الوظائف العامة للاستخدام */
    /* =========================================== */

    // تصدير البيانات
    exportData(format = 'json') {
        const data = {
            user: this.currentUser,
            progress: this.userProgress,
            behavior: this.behaviorData,
            exportDate: new Date().toISOString()
        };

        if (format === 'json') {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `deaf-platform-data-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
        
        return data;
    }

    // استيراد البيانات
    importData(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.validateImportedData(data);
                
                this.currentUser = data.user;
                this.userProgress = data.progress;
                this.behaviorData = data.behavior;
                
                this.saveUserData();
                this.showNotification('تم استيراد البيانات بنجاح', 'success');
            } catch (error) {
                this.showNotification('خطأ في تنسيق البيانات', 'error');
            }
        };
        
        reader.readAsText(file);
    }

    validateImportedData(data) {
        const requiredFields = ['user', 'progress', 'behavior'];
        requiredFields.forEach(field => {
            if (!data[field]) {
                throw new Error(`حقل ${field} مفقود`);
            }
        });
    }

    // الحصول على إحصائيات المنصة
    getPlatformStatistics() {
        return {
            totalUsers: this.getTotalUsers(),
            totalLessonsCompleted: this.getTotalLessonsCompleted(),
            averageScore: this.getAverageScore(),
            mostPopularSubject: this.getMostPopularSubject(),
            behaviorTrends: this.getBehaviorTrends()
        };
    }

    /* =========================================== */
    /* التهيئة العامة */
    /* =========================================== */

    // إنشاء نموذج
    createModal(config) {
        const modal = document.createElement('div');
        modal.className = 'platform-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${config.title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${config.content}
                </div>
                <div class="modal-footer">
                    ${config.buttons.map(btn => `
                        <button class="btn btn-${btn.type}" onclick="(${btn.action})()">
                            ${btn.text}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        
        return modal;
    }

    showModal(modal) {
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.querySelector('.platform-modal');
        if (modal) {
            modal.remove();
            document.body.style.overflow = 'auto';
        }
    }

    // الصفحات المخصصة (يتم تعريفها حسب الحاجة)
    loadDashboard() { /* ... */ }
    loadSubjectsPage() { /* ... */ }
    loadLessonPage() { /* ... */ }
    loadGamePage() { /* ... */ }
    loadTeacherPage() { /* ... */ }
    loadParentPage() { /* ... */ }
    showHelp() { /* ... */ }
    showActivityFeedback() { /* ... */ }
    showAchievements() { /* ... */ }
    reviewLesson() { /* ... */ }
    nextLesson() { /* ... */ }
    navigateNext() { /* ... */ }
    navigatePrevious() { /* ... */ }
    togglePlayPause() { /* ... */ }
    getTotalUsers() { /* ... */ }
    getTotalLessonsCompleted() { /* ... */ }
    getAverageScore() { /* ... */ }
    getMostPopularSubject() { /* ... */ }
    getBehaviorTrends() { /* ... */ }
}

/* =========================================== */
/* التهيئة العامة للمنصة */
/* =========================================== */

// إنشاء مثيل واحد من المنصة
let platformInstance = null;

function initializePlatform() {
    if (!platformInstance) {
        platformInstance = new DeafLearningPlatform();
        window.deafLearningPlatform = platformInstance;
    }
    return platformInstance;
}

// التهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initializePlatform);

// جعل المنصة متاحة عالمياً
if (typeof window !== 'undefined') {
    window.DeafLearningPlatform = DeafLearningPlatform;
    window.initPlatform = initializePlatform;
}

/* =========================================== */
/* تصدير الوحدة (للاستخدام في المشاريع الكبيرة) */
/* =========================================== */

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DeafLearningPlatform,
        initializePlatform
    };
}