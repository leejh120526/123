# 우리반 독서기록장 🎓

[![React](https://img.shields.io/badge/React-19.2-61dafb?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0-646cff?logo=vite)](https://vitejs.dev)
[![Firebase](https://img.shields.io/badge/Firebase-12.13-ffca3a?logo=firebase)](https://firebase.google.com)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.3-38bdf8?logo=tailwindcss)](https://tailwindcss.com)

학급 전체의 독서 기록을 효율적으로 관리하는 웹 애플리케이션입니다.

🔗 **[온라인 데모](http://localhost:5174)** (로컬에서 실행 시)

## 📸 주요 기능

### 👤 학생
- 📝 독서록 작성 (책 제목, 줄거리, 생각과 느낌)
- 📚 개인 독서 기록 조회
- 🗑️ 내 기록 삭제
- 📊 총 읽은 책 수 통계

### 👨‍🏫 선생님
- 👥 학급 전체 독서기록 관리
- 🔍 학생별 기록 필터링
- 📋 학생별 읽은 책 모니터링

## 🛠️ 기술 스택

| 카테고리 | 기술 |
|---------|------|
| **Frontend** | React 19, Vite 8 |
| **UI/UX** | Tailwind CSS 4, Lucide Icons |
| **Backend** | Firebase (Firestore, Auth) |
| **Database** | Cloud Firestore |
| **Package Manager** | npm |

## 📦 설치 가이드

### 1️⃣ 저장소 클론

```bash
git clone https://github.com/yourusername/reading.git
cd reading
```

### 2️⃣ 의존성 설치

```bash
npm install
```

### 3️⃣ Firebase 설정

**방법 1: 환경변수 사용** (권장)

```bash
# .env.local 파일 생성
cp .env.example .env.local
```

`.env.local` 파일을 수정하여 Firebase 설정 정보를 입력하세요:

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_DATABASE_URL=YOUR_DATABASE_URL
```

**방법 2: HTML 수정**

`index.html`의 `__firebase_config` 변수를 직접 수정:

```html
<script>
  window.__firebase_config = JSON.stringify({
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    // ... 나머지 설정
  });
</script>
```

### 3-1️⃣ Firebase 온라인 모드 체크 순서 (필수)

아래 순서대로 점검하면 `CONFIGURATION_NOT_FOUND`, `auth/operation-not-allowed` 문제를 빠르게 해결할 수 있습니다.

1. Firebase Console > 프로젝트 `reading-a219d` 선택
2. 프로젝트 설정 > 일반 > 내 앱 > 웹 앱 선택
3. `firebaseConfig` 값 6개를 확인
: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`
4. 프로젝트 루트의 `.env.local` 값과 1:1로 비교
5. Authentication > Sign-in method > `익명(Anonymous)` 활성화
6. Firestore Database가 생성되어 있는지 확인
7. Rules 탭에서 프로젝트의 `firestore.rules` 내용 배포
8. 개발 서버 재시작 (`npm run dev`)
9. 브라우저 강력 새로고침 (Ctrl+F5)

`CONFIGURATION_NOT_FOUND`가 계속 뜨면 대부분 `apiKey`가 다른 프로젝트 키이거나, 현재 계정이 해당 Firebase 프로젝트 멤버가 아닌 상태입니다.

### 4️⃣ Firestore 컬렉션 설정

Firebase Console에서 다음 경로에 컬렉션을 생성하세요:

```
artifacts/{APP_ID}/public/data/users
artifacts/{APP_ID}/public/data/logs
```

**users 컬렉션 예시:**
```json
{
  "name": "홍길동",
  "username": "hongkildong",
  "password": "password123",  // ⚠️ 개발용 (프로덕션에서는 해싱 필수)
  "role": "student",          // "student" 또는 "teacher"
  "createdAt": "2024-05-09T12:00:00Z"
}
```

**logs 컬렉션 예시:**
```json
{
  "authorId": "documentId",
  "authorName": "홍길동",
  "date": "2024-05-09",
  "title": "어린 왕자",
  "summary": "이 책의 줄거리는...",
  "thoughts": "이 책을 읽고 나는 생각했다...",
  "createdAt": "2024-05-09T12:00:00Z"
}
```

### 5️⃣ 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173`을 열어 앱을 확인하세요.

## 🚀 배포

### 로컬 빌드

```bash
npm run build
npm run preview
```

### GitHub Pages 배포

1. GitHub 저장소 생성
2. `package.json`의 `homepage` 필드 추가 (선택사항)
3. 저장소에 푸시
4. GitHub Pages 활성화 (Settings > Pages)

## 👥 기본 계정 정보

> 🔐 **프로덕션 배포 시 반드시 변경하세요!**

**선생님 가입 코드:** `1004`

테스트용 계정:
- 아이디: `teacher`
- 비밀번호: `1004`
- 역할: Teacher

## ⚠️ 보안 주의사항

현재 코드는 **개발/학습용**입니다. 프로덕션 배포 시:

- [ ] 비밀번호를 **bcrypt** 등으로 해싱
- [ ] Firebase Security Rules 설정
- [ ] HTTPS 사용 필수
- [ ] 환경변수 안전 관리
- [ ] API 레이트 제한 설정
- [ ] 입력 데이터 검증 강화

**권장 Firebase Security Rules:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if false;
    }

    match /artifacts/{appId}/public/data/logs/{logId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.authorUid == request.auth.uid;
      allow update: if false;
      allow delete: if request.auth != null
        && resource.data.authorUid == request.auth.uid;
    }
  }
}
```

프로젝트 루트에 있는 [firestore.rules](firestore.rules), [firebase.json](firebase.json) 파일을 사용해 배포할 수 있습니다.

## 🔧 스크립트

```bash
npm run dev      # 개발 서버 시작
npm run build    # 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
npm run lint     # ESLint 실행
```

## 📁 프로젝트 구조

```
reading/
├── src/
│   ├── App.jsx           # 메인 컴포넌트
│   ├── App.css           # 컴포넌트 스타일
│   ├── index.css         # 전역 스타일 (Tailwind)
│   ├── main.jsx          # React 진입점
│   └── assets/           # 이미지 등 정적 파일
├── index.html            # HTML 템플릿
├── package.json          # 의존성 정의
├── vite.config.js        # Vite 설정
├── tailwind.config.js    # Tailwind CSS 설정
├── postcss.config.js     # PostCSS 설정
├── .env.example          # 환경변수 예시
└── SETUP.md              # 상세 설치 가이드
```

## 📚 학습 자료

- [React 공식 문서](https://react.dev)
- [Vite 가이드](https://vitejs.dev)
- [Firebase 튜토리얼](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com)

## 🤝 기여하기

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 **MIT License** 하에 배포됩니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 📞 지원

문제나 제안이 있으신가요?

- 🐛 [이슈 보고](../../issues)
- 💬 [토론 시작](../../discussions)
- 📧 문의사항은 이메일로 연락해 주세요

---

**Made with ❤️ for classroom reading management**
