# GitHub 저장소 설정 가이드 🚀

이 가이드는 프로젝트를 GitHub에 배포하고 관리하는 방법을 설명합니다.

## 1️⃣ GitHub 저장소 생성

1. [GitHub.com](https://github.com) 로그인
2. 우상단 **"+"** 버튼 → **"New repository"** 클릭
3. 저장소 이름: `reading`
4. 설명: `Class Reading Record Management App`
5. 공개/비공개 선택
6. **"Create repository"** 클릭

## 2️⃣ 로컬 저장소 초기화

```bash
# 프로젝트 디렉토리로 이동
cd reading

# Git 초기화
git init

# 원격 저장소 연결 (YOUR_USERNAME은 본인의 GitHub 계정명)
git remote add origin https://github.com/YOUR_USERNAME/reading.git

# 기본 브랜치를 main으로 변경
git branch -M main

# 모든 파일 스테이징
git add .

# 첫 커밋
git commit -m "Initial commit: Reading record management app"

# 원격 저장소에 푸시
git push -u origin main
```

## 3️⃣ 환경 변수 설정

### GitHub Secrets 추가

Firebase 설정 정보를 안전하게 저장하려면:

1. GitHub 저장소 페이지 → **Settings** → **Secrets and variables** → **Actions**
2. **"New repository secret"** 클릭
3. 다음 정보들을 추가:

| 변수명 | 값 |
|------|-----|
| `FIREBASE_API_KEY` | Firebase API Key |
| `FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `FIREBASE_PROJECT_ID` | Firebase Project ID |
| `FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `FIREBASE_APP_ID` | Firebase App ID |

> 각 값은 Firebase Console의 프로젝트 설정에서 찾을 수 있습니다.

## 4️⃣ GitHub Pages 배포 설정

### 자동 배포 활성화

1. **Settings** → **Pages**
2. **Source** 섹션에서:
   - Deploy from a branch 선택
   - Branch: `gh-pages` 선택
   - Folder: `/ (root)` 선택
3. **Save** 클릭

이제 `main` 브랜치에 푸시할 때마다 자동으로 배포됩니다!

### 배포 상태 확인

1. **Actions** 탭 클릭
2. **"Deploy to GitHub Pages"** 워크플로우 확인
3. 초록색 체크 = 배포 성공 ✅
4. 빨간색 X = 배포 실패 ❌

## 5️⃣ 커밋 가이드

좋은 커밋 메시지 작성:

```bash
# 기능 추가
git commit -m "feat: Add student reading log functionality"

# 버그 수정
git commit -m "fix: Fix login validation error"

# 문서 수정
git commit -m "docs: Update Firebase setup guide"

# 스타일 수정
git commit -m "style: Update Tailwind colors"

# 리팩토링
git commit -m "refactor: Reorganize component structure"
```

## 6️⃣ 브랜치 관리

### 새 기능 추가 시

```bash
# main 브랜치에서 새 브랜치 생성
git checkout -b feature/new-feature

# 작업 완료 후 커밋
git add .
git commit -m "feat: Add new feature"

# 원격 브랜치에 푸시
git push origin feature/new-feature

# GitHub에서 Pull Request 생성
# → main 브랜치로 merge
```

## 7️⃣ 일반적인 Git 명령어

```bash
# 변경사항 확인
git status

# 특정 파일만 스테이징
git add src/App.jsx

# 커밋 히스토리 보기
git log --oneline

# 마지막 커밋 수정
git commit --amend

# 푸시 전 커밋 취소
git reset HEAD~1

# 원격 저장소에서 최신 업데이트 가져오기
git pull origin main

# 태그 생성 (버전 관리)
git tag -a v1.0.0 -m "Version 1.0.0"
git push origin v1.0.0
```

## 8️⃣ GitHub Issues & Pull Requests

### 이슈 생성

프로젝트에 버그나 기능 요청이 있을 때:

1. **Issues** 탭 → **"New issue"**
2. 제목과 설명 작성
3. 라벨 추가 (bug, enhancement, documentation 등)
4. **"Submit new issue"**

### Pull Request 생성

```bash
# 1. 브랜치 생성 및 작업
git checkout -b fix/issue-name

# 2. 커밋
git commit -m "fix: Description of fix"

# 3. 푸시
git push origin fix/issue-name

# 4. GitHub에서 PR 생성
```

## 9️⃣ 저장소 보호

**Settings → Branches** 에서:

1. "Add rule" 클릭
2. Branch name pattern: `main`
3. 다음 옵션 체크:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging
   - ✅ Require branches to be up to date before merging

## 🔟 README 최적화

좋은 README는 프로젝트의 얼굴입니다:

- 🎯 명확한 프로젝트 설명
- 🔧 설치 및 사용 방법
- 📸 스크린샷/데모
- 📝 라이선스 정보
- 🤝 기여 방법
- 📞 연락처

## 🔗 유용한 리소스

- [GitHub 공식 가이드](https://docs.github.com)
- [Git 치트시트](https://github.github.com/training-kit/downloads/github-git-cheat-sheet.pdf)
- [Markdown 가이드](https://guides.github.com/features/mastering-markdown/)
- [GitHub Pages](https://pages.github.com)

## ✅ 체크리스트

- [ ] GitHub 저장소 생성
- [ ] 로컬 Git 설정
- [ ] 초기 커밋 및 푸시
- [ ] GitHub Pages 활성화
- [ ] 배포 확인
- [ ] README 작성
- [ ] .gitignore 설정
- [ ] GitHub Actions 워크플로우 확인

---

**Happy coding! 🎉**

질문이 있으면 이슈를 생성해 주세요.
