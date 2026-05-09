# 우리반 독서기록장 📚

React + Vite + Firebase로 만든 학급 독서기록 관리 애플리케이션입니다.

## 기능

✅ **학생 기능**
- 회원가입/로그인
- 독서록 작성 (책 제목, 줄거리, 생각과 느낌)
- 나의 독서기록 조회
- 독서기록 삭제

✅ **선생님 기능**
- 전체 학생의 독서기록 조회
- 개별 학생별 독서기록 필터링
- 학생 회원 관리

## 기술 스택

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore, Authentication)
- **Icons**: Lucide React

## 설치 및 실행

### 1. 프로젝트 설정

```bash
# 저장소 클론
git clone <repository-url>
cd reading

# 의존성 설치
npm install
```

### 2. Firebase 설정

1. [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
2. 프로젝트 설정 페이지에서 Web 앱 추가
3. Firebase 설정 정보 복사

### 3. 환경 변수 설정

`.env.local` 파일을 생성하고 Firebase 설정 정보를 입력하세요:

```
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_DATABASE_URL=YOUR_DATABASE_URL
VITE_APP_ID=default-app-id
```

또는 `index.html` 파일의 `__firebase_config` 변수를 직접 수정할 수 있습니다.

### 4. Firestore 컬렉션 생성

Firebase Console에서 다음 컬렉션을 생성하세요:

```
artifacts/{APP_ID}/public/data/users
artifacts/{APP_ID}/public/data/logs
```

각 컬렉션의 문서 구조:

**users 컬렉션:**
```json
{
  "name": "홍길동",
  "username": "hongkildong",
  "password": "password123",
  "role": "student", // 또는 "teacher"
  "createdAt": "2024-05-09T12:00:00Z"
}
```

**logs 컬렉션:**
```json
{
  "authorId": "documentId",
  "authorName": "홍길동",
  "date": "2024-05-09",
  "title": "어린 왕자",
  "summary": "이 책은...",
  "thoughts": "나는 이 책에서...",
  "createdAt": "2024-05-09T12:00:00Z"
}
```

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173`을 열어 앱을 확인하세요.

### 6. 빌드

```bash
npm run build
```

## 사용자 설정

### 선생님 가입 코드
기본 선생님 가입 코드: **1004** (App.jsx에서 변경 가능)

## GitHub에 배포

### 저장소 초기화

```bash
git init
git add .
git commit -m "Initial commit: Reading log app"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### GitHub Pages로 배포

1. GitHub 저장소 Settings > Pages 이동
2. Source: `Deploy from a branch`
3. Branch: `main` / `/ (root)` 선택

또는 GitHub Actions를 이용한 자동 배포:

```bash
npm run build
```

## 보안 주의사항

⚠️ 현재 코드는 개발용입니다. 프로덕션 배포 시 다음을 고려하세요:

- 비밀번호를 해싱하여 저장하세요 (평문 저장 금지)
- Firebase Security Rules를 설정하세요
- 환경변수는 안전하게 관리하세요
- HTTPS를 사용하세요

## Firebase Security Rules 예시

Firestore Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 라이선스

MIT License

## 지원

문제가 발생하면 GitHub Issues에 보고해 주세요.
